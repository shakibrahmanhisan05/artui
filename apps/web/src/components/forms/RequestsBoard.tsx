// S-24 requests board: approved requests with votes, and the new-request form.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Badge, Button, EmptyState, RadioGroup, RequiredMark, Tabs, TextField, Textarea, cue } from '@tarunno/artui';
import { REQUEST_FIELDS, REQUEST_TYPES, validateRequest, type RequestField, type RequestType } from 'validation';
import { ConvexCallError, callConvex } from '../../lib/convex.ts';
import { sessionKey } from '../../lib/counter.ts';
import { closest, loadNames, similar, type Named } from '../../lib/closest.ts';
import { useLiveList } from '../../lib/live-list.ts';
import type { Human } from '../../lib/turnstile.ts';
import { FormDialog } from './FormDialog.tsx';
import { Anchor, useForm, type FormWords } from './useForm.tsx';

type Tab = 'top' | 'new' | 'done';
const TABS: readonly Tab[] = ['top', 'new', 'done'];
export interface RequestStrings {
  new: string; tabs: Record<Tab, string>; tabsLabel: string; types: Record<RequestType, string>; labels: Record<RequestField, string>;
  submit: string; success: string; vote: string; voted: string; votes: string; planned: string; done: string; empty: string;
  duplicate: string; exists: string; unavailable: string; offline: string; retry: string; loading: string; more: string; close: string; words: FormWords;
}
interface Item { id: string; type: RequestType; title: string; details?: string; status: 'approved' | 'planned' | 'done'; votes: number; doneUrl?: string; createdAt: number }

// The server knows who voted by session key, but its public list doesn't say so: this browser remembers its own votes.
const VOTES_KEY = 'artui:votes';
function readVotes(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(VOTES_KEY) ?? '[]') as unknown;
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch { return []; }
}
const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Dhaka' });

function RequestForm({ s, known, onDone, onClose }: { s: RequestStrings; known: Item[]; onDone: () => void; onClose: () => void }) {
  const f = useForm({
    draft: 'artui:draft:request', initial: { type: '', title: '', details: '' }, fields: REQUEST_FIELDS, labels: s.labels, words: s.words,
    validate: validateRequest, action: 'requests:submit', onDone,
    prefill: () => {
      const q = new URLSearchParams(location.search);
      const type = q.get('type');
      const title = q.get('q');
      return { ...(type && (REQUEST_TYPES as readonly string[]).includes(type) && { type }), ...(title && { title: title.slice(0, 60) }) };
    },
  });
  const [names, setNames] = useState<Named[]>([]);
  useEffect(() => { loadNames().then(setNames, () => {}); }, []);
  const title = String(f.values.title);
  const type = String(f.values.type);
  const hint = useMemo(() => {
    if (title.trim().length < 3) return null;
    const asked = known.find((r) => similar(title, r.title));
    if (asked) return { text: s.duplicate, title: asked.title, href: `#req-${asked.id}`, onClick: onClose };
    const shipped = closest(title.toLowerCase(), names.filter((n) => (!type || n.type === type) && similar(title, n.name)), 1)[0];
    return shipped ? { text: s.exists, title: shipped.name, href: shipped.href, onClick: undefined } : null;
  }, [title, type, known, names]); // eslint-disable-line react-hooks/exhaustive-deps
  const [before, after] = hint?.text.split('{title}') ?? [];
  return (
    <form className="form" noValidate onSubmit={f.submit} onFocus={() => void f.wake()}>
      {f.summary}
      <Anchor id={f.idOf('type')}>
        <RadioGroup legend={<>{s.labels.type}<RequiredMark /></>} orientation="horizontal" options={REQUEST_TYPES.map((value) => ({ value, label: s.types[value] }))} value={type} onValueChange={(v) => f.set({ type: v })} error={f.error('type')} />
      </Anchor>
      <TextField id={f.idOf('title')} label={s.labels.title} required value={title} onChange={(e) => f.set({ title: e.target.value })} error={f.error('title')} autoComplete="off" />
      <div aria-live="polite" className="form-hint">{hint && <p>{before}<a href={hint.href} onClick={hint.onClick}>{hint.title}</a>{after}</p>}</div>
      <Textarea id={f.idOf('details')} label={s.labels.details} rows={3} autoGrow value={String(f.values.details)} onChange={(e) => f.set({ details: e.target.value })} error={f.error('details')} />
      {f.footer(s.submit)}
    </form>
  );
}

export default function RequestsBoard({ strings: s }: { strings: RequestStrings }) {
  const [tab, setTab] = useState<Tab>('top');
  const list = useLiveList<Item>('requests:list', { tab }, `artui:requests:${tab}`);
  const [mine, setMine] = useState<string[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [voteError, setVoteError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const human = useRef<Promise<Human> | null>(null);
  const done = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    setMine(readVotes());
    const q = new URLSearchParams(location.search);
    if (q.has('q') || q.has('type')) setOpen(true);
    return () => { void human.current?.then((h) => h.remove()).catch(() => {}); human.current = null; };
  }, []);
  useEffect(() => { if (sent) done.current?.focus(); }, [sent]);

  const wake = () => {
    const el = box.current;
    if (el && !human.current) {
      human.current = import('../../lib/turnstile.ts').then((m) => m.mountTurnstile(el, { quiet: true }));
      human.current.catch(() => { human.current = null; });
    }
    return human.current;
  };
  const setVotes = (id: string, votes: number) => list.setItems((all) => all.map((r) => (r.id === id ? { ...r, votes: Math.max(0, votes) } : r)));
  const remember = (id: string, on: boolean) => {
    const rest = readVotes().filter((x) => x !== id);
    const next = on ? [...rest, id] : rest;
    setMine(next);
    try { localStorage.setItem(VOTES_KEY, JSON.stringify(next)); } catch { /* this page only */ }
  };
  const vote = async (r: Item) => {
    if (busy) return;
    const was = mine.includes(r.id);
    setBusy(r.id);
    setVoteError(null);
    remember(r.id, !was); // shown at once, taken back if it fails
    setVotes(r.id, r.votes + (was ? -1 : 1));
    let step: 'human' | 'send' = 'human';
    try {
      const h = await wake();
      if (!h) throw new Error('turnstile');
      const turnstileToken = await h.token();
      step = 'send';
      const now = await callConvex<{ voted: boolean; votes: number }>('action', 'requests:vote', { sessionKey: sessionKey(), turnstileToken, requestId: r.id }, 15_000);
      remember(r.id, now.voted);
      setVotes(r.id, now.votes);
    } catch (e) {
      remember(r.id, was);
      setVotes(r.id, r.votes);
      const code = e instanceof ConvexCallError ? e.data?.code : undefined;
      setVoteError(code === 'RATE_LIMITED' ? s.words.ratelimited : step === 'human' || code === 'TURNSTILE' ? s.words.turnstile : s.words.server);
      cue('error');
    } finally { setBusy(null); }
  };
  const openForm = () => { setSent(false); setOpen(true); };

  const live = list.state === 'ready';
  const failed = list.state === 'offline' ? s.offline : list.state === 'down' ? s.unavailable : null;
  const panel = (
    <div className="board__panel">
      {failed && <Alert tone="warning" live="polite">{failed} <Button size="sm" variant="ghost" onClick={list.retry}>{s.retry}</Button></Alert>}
      {voteError && <Alert tone="danger" live="assertive">{voteError}</Alert>}
      {/* v2 (PRESS-IT §6.8): no grey blocks while the list loads; one quiet line, then the requests when they arrive. */}
      {list.state === 'loading' && <p role="status" className="board__wait">{s.loading}</p>}
      {live && !list.items.length && <EmptyState title={s.empty} headingLevel={2} actions={<Button variant="outline" onClick={openForm}>{s.new}</Button>} />}
      {list.items.length > 0 && (
        <ul className="board__list" onPointerEnter={() => void wake()}>
          {list.items.map((r) => {
            const on = mine.includes(r.id);
            return (
              <li key={r.id} id={`req-${r.id}`} className="board__item">
                <div className="board__text">
                  <p className="board__meta">
                    <Badge size="sm">{s.types[r.type]}</Badge>
                    {r.status !== 'approved' && <Badge size="sm" tone={r.status === 'done' ? 'success' : 'info'}>{r.status === 'done' ? s.done : s.planned}</Badge>}
                    <time dateTime={new Date(r.createdAt).toISOString()}>{date.format(r.createdAt)}</time>
                  </p>
                  <h2 className="board__title">{r.doneUrl ? <a href={r.doneUrl}>{r.title}</a> : r.title}</h2>
                  {r.details && <p className="board__details">{r.details}</p>}
                </div>
                <div className="board__votes">
                  <span className="board__count">{s.votes.replace('{n}', String(r.votes))}</span>
                  {r.status !== 'done' && (
                    <Button size="sm" variant={on ? 'soft' : 'outline'} aria-pressed={on} disabled={!live || busy === r.id} onClick={(e) => { cue('select', { event: e }); void vote(r); }}>
                      {on ? s.voted : s.vote}<span className="aui-vh">: {r.title}</span>
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {live && list.cursor && <div><Button variant="outline" onClick={list.more}>{s.more}</Button></div>}
    </div>
  );
  return (
    <div className="board">
      <div><Button onClick={openForm} disabled={failed !== null}>{s.new}</Button></div>
      <FormDialog open={open} onOpenChange={setOpen} title={s.new}>
        {sent
          ? <div className="form"><p ref={done} tabIndex={-1} role="status" className="form-done">{s.success}</p><div className="form-actions"><Button variant="outline" onClick={() => setOpen(false)}>{s.close}</Button></div></div>
          : <RequestForm s={s} known={list.items.filter((r) => r.status !== 'done')} onDone={() => setSent(true)} onClose={() => setOpen(false)} />}
      </FormDialog>
      <Tabs.Root value={tab} onValueChange={(v) => setTab(v as Tab)}>
        <Tabs.List label={s.tabsLabel}>{TABS.map((x) => <Tabs.Trigger key={x} value={x}>{s.tabs[x]}</Tabs.Trigger>)}</Tabs.List>
        {TABS.map((x) => <Tabs.Panel key={x} value={x}>{x === tab && panel}</Tabs.Panel>)}
      </Tabs.Root>
      <div ref={box} />
    </div>
  );
}
