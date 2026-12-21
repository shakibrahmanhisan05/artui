// S-14 (client:visible): the live preview frame with its device, palette and mode controls, and the start command for the
// palette on show. The screenshot is server-rendered and stays until the frame reports ready; later changes reach the
// frame by postMessage, so nothing reloads (AC-S14-2).
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Button, CodeBlock, SegmentedControl, Select, Tabs } from '@tarunno/artui';
import { trackEvent } from '../lib/counter.ts';
import { lowDataOn, readPrefs } from '../lib/prefs.ts';

export type TryoutStrings = Record<
  'preview' | 'device' | 'desktop' | 'phone' | 'palette' | 'mode' | 'light' | 'dark' | 'open' | 'load' | 'frame' | 'error' | 'offline' |
  'use' | 'hint' | 'target' | 'github', string
>;
interface Target { id: string; label: string; cmd: string }
interface Props {
  slug: string; palettes: { slug: string; name: string; mode: 'light' | 'dark' }[]; targets: Target[];
  shots: { desktop?: string; phone?: string }; github?: string; s: TryoutStrings;
}
type Mode = 'light' | 'dark';
const FRAME_W = 1280;
const TIMEOUT = 8000;

/** Runs `go` once the page is idle and nobody has scrolled for `quiet` ms; returns a cancel function. */
function whenCalm(go: () => void, quiet = 300): () => void {
  const EVENTS = ['scroll', 'wheel', 'touchmove'] as const;
  let timer = 0;
  let idle = 0;
  const idleOk = typeof requestIdleCallback === 'function'; // not in every Safari
  const later = (f: () => void) => (idleOk ? requestIdleCallback(f, { timeout: 2000 }) : window.setTimeout(f, 1));
  const unlater = (id: number) => (idleOk ? cancelIdleCallback(id) : clearTimeout(id));
  const off = () => { for (const e of EVENTS) removeEventListener(e, arm); clearTimeout(timer); unlater(idle); };
  function arm() { clearTimeout(timer); unlater(idle); timer = window.setTimeout(() => { idle = later(() => { off(); go(); }); }, quiet); }
  for (const e of EVENTS) addEventListener(e, arm, { passive: true });
  arm();
  return off;
}

export default function TemplateTryout({ slug, palettes, targets, shots, github, s }: Props) {
  const first = palettes[0]!;
  const [st, setSt] = useState<{ palette: string; mode: Mode }>({ palette: first.slug, mode: first.mode });
  const [device, setDevice] = useState('desktop');
  const [target, setTarget] = useState(targets[0]!.id);
  const [narrow, setNarrow] = useState(false);
  const [scale, setScale] = useState(1);
  const [src, setSrc] = useState<string>();
  const [state, setState] = useState<'waiting' | 'loading' | 'settling' | 'ready' | 'error' | 'offline'>('loading');
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const now = useRef(st);
  now.current = st;

  // A palette opens in its own mode, which is also what `create --palette` writes; the toggle shows the other one.
  const pick = (palette: string) => setSt({ palette, mode: palettes.find((p) => p.slug === palette)!.mode });
  const load = (from = now.current) => {
    if (!navigator.onLine) { setState('offline'); return; }
    const p = readPrefs();
    const reduce = p.motion === 'reduce' || matchMedia('(prefers-reduced-motion: reduce)').matches;
    setSrc(`/templates/${slug}/preview?${new URLSearchParams({ ...from, ...(reduce ? { motion: 'reduce' } : {}), ...(p.sound ? { sound: '1' } : {}) })}`);
    setState('loading');
  };

  useEffect(() => {
    const asked = palettes.find((p) => p.slug === new URL(location.href).searchParams.get('palette'));
    if (asked) setSt({ palette: asked.slug, mode: asked.mode });
    // The frame runs on this page's main thread (same origin), so it starts when that is free: no stutter mid-scroll.
    const stop = lowDataOn() ? (setState('waiting'), () => {}) : whenCalm(() => load());
    const mq = matchMedia('(max-width: 600px)');
    const f = () => setNarrow(mq.matches);
    f();
    mq.addEventListener('change', f);
    const ro = new ResizeObserver(([e]) => setScale(e!.contentRect.width / FRAME_W));
    ro.observe(stage.current!);
    const on = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.source !== frame.current?.contentWindow) return;
      if (e.data?.type === 'artui-demo-ready') setState((v) => (v === 'loading' ? 'settling' : v));
      if (e.data?.type === 'artui-demo-error') setState('error');
    };
    addEventListener('message', on);
    return () => { stop(); mq.removeEventListener('change', f); ro.disconnect(); removeEventListener('message', on); };
  }, []);
  // Its first paint is the whole template at once: show it when nobody is scrolling, and keep the screenshot until then.
  useEffect(() => (state === 'settling' ? whenCalm(() => setState('ready'), 200) : undefined), [state]);
  useEffect(() => {
    if (state !== 'offline') return;
    const again = () => load();
    addEventListener('online', again);
    return () => removeEventListener('online', again);
  }, [state]);
  useEffect(() => {
    if (state !== 'loading' || !src) return;
    const id = setTimeout(() => setState('error'), TIMEOUT);
    return () => clearTimeout(id);
  }, [state, src]);
  useEffect(() => {
    if (state === 'ready') frame.current?.contentWindow?.postMessage({ type: 'artui-demo', ...st }, location.origin);
  }, [state, st]);

  const code = (t: Target) => <CodeBlock language="bash" code={st.palette === first.slug ? t.cmd : `${t.cmd} --palette ${st.palette}`} />;
  // The copy button is CodeBlock's own; this only counts the copy (S-39 template_use).
  const count = (e: React.MouseEvent) => { if ((e.target as HTMLElement).closest('.aui-code button')) void trackEvent(`template:${slug}:template_use`); };

  return (
    <>
      <section className="comp-block" aria-labelledby="h-preview">
        <h2 id="h-preview">{s.preview}</h2>
        <div className="tpl-tools">
          <Select size="sm" label={s.palette} value={st.palette} onValueChange={pick} options={palettes.map((p) => ({ value: p.slug, label: p.name }))} />
          <SegmentedControl size="sm" label={s.mode} value={st.mode} onValueChange={(m) => setSt({ ...st, mode: m as Mode })} options={[{ value: 'light', label: s.light }, { value: 'dark', label: s.dark }]} />
          <div className="tpl-tools__device">
            <SegmentedControl size="sm" label={s.device} value={device} onValueChange={setDevice} options={[{ value: 'desktop', label: s.desktop }, { value: 'phone', label: s.phone }]} />
          </div>
          <a className="aui-link tpl-tools__open" href={`/templates/${slug}/preview?${new URLSearchParams(st)}`}>{s.open}</a>
        </div>
        <div ref={stage} className="tpl-stage" data-device={device} data-state={state} style={{ '--k': scale } as CSSProperties}>
          {shots.desktop && (
            <picture>
              {shots.phone && <source media="(max-width: 600px)" srcSet={shots.phone} />}
              <img className="tpl-stage__shot" src={shots.desktop} alt="" width="1280" height="800" />
            </picture>
          )}
          {src && <iframe ref={frame} className="tpl-stage__frame" src={src} title={s.frame} />}
          {state === 'waiting' && <Button className="tpl-stage__load" onClick={() => load()}>{s.load}</Button>}
          <p className="tpl-stage__note" role="status">{state === 'error' ? s.error : state === 'offline' ? s.offline : ''}</p>
        </div>
      </section>
      <section className="comp-block" id="use" aria-labelledby="h-use" onClickCapture={count}>
        <h2 id="h-use">{s.use}</h2>
        <p className="tpl-use__hint">{s.hint}</p>
        {narrow ? (
          <div className="tpl-use__narrow">
            <Select label={s.target} hideLabel value={target} onValueChange={setTarget} options={targets.map((t) => ({ value: t.id, label: t.label }))} />
            {code(targets.find((t) => t.id === target)!)}
          </div>
        ) : (
          <Tabs value={target} onValueChange={setTarget}>
            <Tabs.List label={s.target}>{targets.map((t) => <Tabs.Trigger key={t.id} value={t.id}>{t.label}</Tabs.Trigger>)}</Tabs.List>
            {targets.map((t) => <Tabs.Panel key={t.id} value={t.id}>{code(t)}</Tabs.Panel>)}
          </Tabs>
        )}
        {github && <p className="tpl-use__more"><a className="aui-link" href={github}>{s.github}</a></p>}
      </section>
    </>
  );
}
