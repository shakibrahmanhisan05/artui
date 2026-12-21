// The site's three public forms (S-23 hire, S-24 requests, S-25 supporters) share this: S-37 validation from the module
// Convex also uses, one error per field tied to it with aria-describedby, a focused summary (AC-S37-3), Turnstile, the
// S-00 form states, and a draft in sessionStorage so nothing typed is lost.
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Alert, Button, ValidationSummary, cue } from '@tarunno/artui';
import { messageEn, type FieldErrors, type Result } from 'validation';
import { ConvexCallError, callConvex, isOffline } from '../../lib/convex.ts';
import { sessionKey } from '../../lib/counter.ts';
import type { Human } from '../../lib/turnstile.ts';

export interface FormWords { sending: string; offline: string; turnstile: string; ratelimited: string; server: string }
type Status = 'idle' | 'sending' | 'offline' | 'turnstile' | 'ratelimited' | 'server';
type Value = string | boolean;

export interface FormOptions<F extends string, T> {
  draft: string; // sessionStorage key
  initial: Record<F, Value>;
  fields: readonly F[]; // page order, for the summary
  validate: (v: Partial<Record<F, unknown>>) => Result<T, F>;
  action: string;
  extra?: Record<string, unknown>;
  words: FormWords;
  /** Field names for the summary, so several "This field is required." lines can be told apart. */
  labels: Partial<Record<F, string>>;
  /** Read in the browser, after the draft: a link can open the form already filled in. */
  prefill?: () => Partial<Record<F, Value>>;
  onDone: (sent: T) => void;
}

export function useForm<F extends string, T extends object>(o: FormOptions<F, T>) {
  const base = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [values, setValues] = useState(o.initial);
  const [errors, setErrors] = useState<FieldErrors<F>>({});
  const [attempt, setAttempt] = useState(0); // a new summary (and its focus) per failed submit
  const [status, setStatus] = useState<Status>('idle');
  const [offline, setOffline] = useState(false);
  // Server-rendered forms can't be sent until React is here; an early Enter would reload the page and lose the text.
  const [ready, setReady] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const human = useRef<Promise<Human> | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(o.draft) ?? '{}') as Partial<Record<F, Value>>;
      setValues((v) => ({ ...v, ...Object.fromEntries(Object.entries(saved).filter(([k, x]) => k in v && typeof x === typeof v[k as F])) }));
    } catch { /* no draft */ }
    if (o.prefill) { const given = o.prefill(); setValues((v) => ({ ...v, ...given })); }
    setReady(true);
    const sync = () => setOffline(navigator.onLine === false);
    sync();
    addEventListener('online', sync);
    addEventListener('offline', sync);
    return () => {
      removeEventListener('online', sync);
      removeEventListener('offline', sync);
      void human.current?.then((h) => h.remove()).catch(() => {});
      human.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /** Starts the check when the form is first used, so opening the page alone never contacts Cloudflare's widget. */
  const wake = () => {
    const el = box.current;
    if (el && !human.current) { human.current = import('../../lib/turnstile.ts').then((m) => m.mountTurnstile(el)); human.current.catch(() => { human.current = null; }); }
    return human.current;
  };

  const set = (patch: Partial<Record<F, Value>>) => {
    const next = { ...values, ...patch };
    setValues(next);
    try { sessionStorage.setItem(o.draft, JSON.stringify(next)); } catch { /* storage blocked: kept in memory */ }
    const changed = (Object.keys(patch) as F[]).filter((f) => errors[f]);
    if (!changed.length) return;
    const r = o.validate(next); // a field with an error is re-checked as it changes
    const rest: FieldErrors<F> = { ...errors };
    for (const f of changed) {
      const still = r.ok ? undefined : r.errors[f];
      if (still) rest[f] = still; else delete rest[f];
    }
    setErrors(rest);
  };
  const showErrors = (e: FieldErrors<F>) => { setErrors(e); setAttempt((n) => n + 1); setStatus('idle'); cue('error'); };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;
    const r = o.validate(values);
    if (!r.ok) { showErrors(r.errors); return; }
    setErrors({});
    if (offline) return;
    setStatus('sending');
    let turnstileToken: string;
    try {
      const h = await wake();
      if (!h) throw new Error('turnstile');
      turnstileToken = await h.token();
    } catch { setStatus(isOffline() ? 'offline' : 'turnstile'); cue('error'); return; }
    try {
      await callConvex('action', o.action, { sessionKey: sessionKey(), turnstileToken, ...r.value, ...o.extra }, 15_000);
    } catch (err) {
      const data = err instanceof ConvexCallError ? err.data : undefined;
      if (data?.code === 'INVALID' && data.errors) { showErrors(data.errors as FieldErrors<F>); return; }
      setStatus(data?.code === 'TURNSTILE' ? 'turnstile' : data?.code === 'RATE_LIMITED' ? 'ratelimited' : isOffline(err) ? 'offline' : 'server');
      cue('error');
      return;
    }
    try { sessionStorage.removeItem(o.draft); } catch { /* nothing stored */ }
    setStatus('idle');
    setValues(o.initial);
    void human.current?.then((h) => h.remove()).catch(() => {});
    human.current = null;
    cue('success');
    o.onDone(r.value);
  };

  const idOf = (f: F) => `${base}-${f}`;
  const listed = o.fields.filter((f) => errors[f]);
  const failed = offline ? 'offline' : status !== 'idle' && status !== 'sending' ? status : null;
  return {
    values, set, submit, wake, offline,
    sending: status === 'sending',
    idOf,
    error: (f: F) => (errors[f] ? messageEn(errors[f]!) : undefined),
    summary: listed.length > 0 && (
      <ValidationSummary key={attempt} title={messageEn('val.summary', { n: listed.length })} errors={listed.map((f) => ({ id: idOf(f), message: [o.labels[f], messageEn(errors[f]!)].filter(Boolean).join(' — ') }))} />
    ),
    /** The Turnstile box, the state message and the submit button. */
    footer: (label: string, extra?: ReactNode) => (
      <>
        <div ref={box} className="form-human" />
        {failed && <Alert tone={failed === 'offline' ? 'warning' : 'danger'} live="assertive">{o.words[failed]}</Alert>}
        <div className="form-actions">
          <Button type="submit" disabled={!ready || offline || status === 'sending'}>{status === 'sending' ? o.words.sending : label}</Button>
          {extra}
        </div>
      </>
    ),
  };
}

/** Select and RadioGroup take no id, so the summary's link focuses the first control inside this. */
export function Anchor({ id, children }: { id: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} id={id} tabIndex={-1} className="form-anchor" onFocus={(e) => {
      if (e.target === ref.current) ref.current.querySelector<HTMLElement>('input:checked, input, button, select')?.focus();
    }}>{children}</div>
  );
}
