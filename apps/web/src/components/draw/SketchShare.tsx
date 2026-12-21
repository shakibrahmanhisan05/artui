// S-06/F2 "Send sketch": the only way a drawing leaves the browser (AC-S06-4). Cloudflare's check loads when the box is
// ticked, not before, and one press sends one sketch: points between 0 and 1, the top match and the registry version.
import { useEffect, useRef, useState } from 'react';
import { Alert, Button, Checkbox, cue } from '@tarunno/artui';
import { SKETCH_MAX_BYTES } from 'validation/sketch';
import { ConvexCallError, callConvex, isOffline } from '../../lib/convex.ts';
import { sessionKey } from '../../lib/counter.ts';
import { SPACE, type Pt } from '../../lib/draw-pad.ts';
import type { Human } from '../../lib/turnstile.ts';
import type { FormWords } from '../forms/useForm.tsx';

export interface ShareStrings extends FormWords { optin: string; send: string; done: string; empty: string }
type Note = 'done' | 'empty' | keyof Pick<FormWords, 'turnstile' | 'ratelimited' | 'server' | 'offline'>;

const MAX_STROKES = 64; // cleanStrokes in packages/validation
const unit = (n: number) => Math.round(Math.min(1, Math.max(0, n / SPACE)) * 1000) / 1000;

/** The sketch as the server takes it; a very long one is thinned, keeping each stroke's last point. */
export function packStrokes(strokes: Pt[][]): string {
  const all = strokes.slice(-MAX_STROKES).map((st) => st.map(([x, y]) => [unit(x), unit(y)]));
  for (let step = 1; ; step *= 2) {
    const json = JSON.stringify(all.map((st) => st.filter((_, i) => i % step === 0 || i === st.length - 1)));
    if (json.length <= SKETCH_MAX_BYTES || step > 4096) return json;
  }
}

export default function SketchShare({ s, strokes, count, topResult, registryVersion }: { s: ShareStrings; strokes: () => Pt[][]; count: number; topResult?: string; registryVersion: string }) {
  const [on, setOn] = useState(false);
  const [sending, setSending] = useState(false);
  const [note, setNote] = useState<Note | null>(null);
  const [offline, setOffline] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const human = useRef<Promise<Human> | null>(null);
  const sent = useRef<Pt[][] | null>(null); // the pad makes a new array for every change, so the same array is the same sketch

  useEffect(() => {
    const sync = () => setOffline(navigator.onLine === false);
    sync();
    addEventListener('online', sync);
    addEventListener('offline', sync);
    return () => { removeEventListener('online', sync); removeEventListener('offline', sync); };
  }, []);
  useEffect(() => setNote(null), [count]);

  const wake = () => {
    const el = box.current!;
    if (!human.current) { human.current = import('../../lib/turnstile.ts').then((m) => m.mountTurnstile(el)); human.current.catch(() => { human.current = null; }); }
    return human.current;
  };
  useEffect(() => {
    if (!on) return;
    void wake().catch(() => {}); // said when they press Send
    return () => { void human.current?.then((h) => h.remove()).catch(() => {}); human.current = null; };
  }, [on]);

  const send = async () => {
    const now = strokes();
    if (!now.length) { setNote('empty'); return; }
    if (now === sent.current) { setNote('done'); return; }
    setNote(null);
    setSending(true);
    const fail = (n: Note) => { setNote(n); cue('error'); };
    try {
      const turnstileToken = await wake().then((h) => h.token()).catch(() => null);
      if (!turnstileToken) { fail(isOffline() ? 'offline' : 'turnstile'); return; }
      await callConvex('action', 'sketches:submit', { sessionKey: sessionKey(), turnstileToken, strokes: packStrokes(now), registryVersion, ...(topResult && { topResult }) }, 15_000);
      sent.current = now;
      setNote('done');
      cue('success');
    } catch (err) {
      const code = err instanceof ConvexCallError ? err.data?.code : undefined;
      fail(code === 'TURNSTILE' ? 'turnstile' : code === 'RATE_LIMITED' ? 'ratelimited' : isOffline(err) ? 'offline' : 'server');
    } finally { setSending(false); }
  };

  const shown = offline ? 'offline' : note;
  return (
    <div className="draw-share">
      <Checkbox label={s.optin} checked={on} onCheckedChange={(v) => { setOn(v); setNote(null); }} />
      {on && (
        <>
          <div ref={box} className="form-human" />
          <Button variant="outline" size="sm" disabled={offline || sending} onClick={() => void send()}>{sending ? s.sending : s.send}</Button>
          {shown && <Alert tone={shown === 'done' ? 'success' : shown === 'empty' ? 'info' : shown === 'offline' ? 'warning' : 'danger'} live="polite">{s[shown]}</Alert>}
        </>
      )}
    </div>
  );
}
