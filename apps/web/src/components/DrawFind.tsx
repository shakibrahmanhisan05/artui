// S-06 Draw to find (ADR-06). The canvas, the strokes and the matcher are lib/draw-pad.ts; this island is the page
// around them. The text field runs the same search as /icons (Articon's searchIcons, AC-S06-5).
// Sketches stay in the browser unless the visitor ticks the box and presses "Send sketch" (draw/SketchShare.tsx, AC-S06-4).
// Offline: /sw.js (written at build by integrations/service-worker.mjs) keeps the page, its scripts and the
// features; this island hands it the fonts and other files the page loaded.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Button, SearchField, SegmentedControl, ToastProvider, cue, useToast } from '@tarunno/artui';
import { followDisplay } from '../lib/display.ts';
import SketchShare, { type ShareStrings } from './draw/SketchShare.tsx';
import { createDrawPad, type DrawPad, type PadStatus, type PadWidth, type Result } from '../lib/draw-pad.ts';

export interface DrawStrings {
  canvas: string; tools: string; undo: string; clear: string; stroke: string; thin: string; bold: string;
  text: string; title: string; match: string; empty: string; weak: string; none: string; request: string;
  loading: string; errFeatures: string; errWorker: string; offline: string; live: string; noText: string; notifications: string;
}
type SearchFn = (q: string, o: { limit: number }) => { name: string }[];

const WEAK = 35;
const OFFLINE_KEY = 'artui:draw:offline';
let searchP: Promise<SearchFn> | undefined;
const loadSearch = () => (searchP ??= import('@tarunno/articon/search').then((m) => m.searchIcons as SearchFn));
const isTyping = (el: EventTarget | null) => el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

interface Props { s: DrawStrings; share: ShareStrings; registryVersion: string }

export default function DrawFind(props: Props) {
  return <ToastProvider label={props.s.notifications}><Draw {...props} /></ToastProvider>;
}

function Draw({ s, share, registryVersion }: Props) {
  const { toast } = useToast();
  const canvas = useRef<HTMLCanvasElement>(null);
  const pad = useRef<DrawPad | null>(null);
  const cued = useRef(false);
  const received = useRef(0);
  const [count, setCount] = useState(0); // strokes on the canvas (drives Undo/Clear and the empty state)
  const [width, setWidth] = useState<PadWidth>('thin');
  const [status, setStatus] = useState<PadStatus>('loading');
  const [results, setResults] = useState<Result[]>([]);
  const [q, setQ] = useState('');
  const [text, setText] = useState<{ q: string; names: string[] }>({ q: '', names: [] }); // names: the text results for q
  const [mode, setMode] = useState<'draw' | 'text'>('draw');
  const [live, setLive] = useState('');

  // ---- canvas and matcher ----
  useEffect(() => {
    followDisplay();
    const p = createDrawPad(canvas.current!, {
      onStart: () => setMode('draw'),
      onStatus: setStatus,
      onCount: (n) => { setCount(n); if (!n) { setResults([]); setLive(''); cued.current = false; } },
      onResults: (found, final) => {
        received.current = performance.now();
        setResults(found);
        if (final && found[0]) setLive(s.live.replace('{n}', String(found.length)).replace('{name}', found[0].name));
        if (!cued.current && found.length) { cued.current = true; cue('select', { key: 'draw-results' }); }
      },
    });
    pad.current = p;
    p.load();
    return () => { p.destroy(); pad.current = null; };
  }, []);
  useEffect(() => pad.current?.setWidth(width), [width]);

  // Main-thread time per update: answer received → results committed (S-06 ⟦MEASURE: draw_main_thread⟧).
  useLayoutEffect(() => {
    if (!received.current) return;
    performance.measure('draw-main', { start: received.current, end: performance.now() });
    received.current = 0;
  }, [results]);

  // ---- service worker (production only) ----
  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
    const onMessage = (e: MessageEvent) => {
      if (e.data?.type !== 'draw-offline-ready') return;
      try {
        if (localStorage.getItem(OFFLINE_KEY)) return;
        localStorage.setItem(OFFLINE_KEY, '1');
      } catch { /* storage blocked: show it this time */ }
      toast({ title: s.offline, tone: 'success' });
    };
    navigator.serviceWorker.addEventListener('message', onMessage);
    void navigator.serviceWorker.ready.then((reg) => {
      const urls = performance.getEntriesByType('resource').map((r) => r.name).filter((u) => u.startsWith(location.origin));
      reg.active?.postMessage({ type: 'draw', urls }); // the Shell registers the worker
    });
    return () => navigator.serviceWorker.removeEventListener('message', onMessage);
  }, []);

  // ---- actions ----
  const undo = () => pad.current?.undo();
  const clear = () => pad.current?.clear();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e.target)) return;
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'z') { e.preventDefault(); pad.current?.undo(); }
      else if (e.shiftKey && e.key === 'Delete') { e.preventDefault(); pad.current?.clear(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const onText = (value: string) => {
    setQ(value);
    setMode(value.trim() ? 'text' : 'draw');
    const query = value.trim();
    void loadSearch().then((search) => setText({ q: query, names: query ? search(query, { limit: 12 }).map((r) => r.name) : [] }));
  };

  // ---- results ----
  const showText = mode === 'text' && q.trim() !== '';
  const textDone = showText && text.q === q.trim(); // the search has answered this exact query
  const tiles: Result[] = showText ? (textDone ? text.names : []).map((name) => ({ name, pct: -1 })) : results;
  const noText = textDone && !text.names.length ? s.noText.replace('{q}', text.q) : null;
  // S-06 Accessibility: the same announcement for text results as for drawn ones (the text field is the non-drawing path).
  const announce = !showText ? live
    : !textDone ? ''
    : noText ?? s.live.replace('{n}', String(text.names.length)).replace('{name}', text.names[0]!);
  const message = showText ? noText
    : status === 'worker' ? s.errWorker
    : status === 'features' ? s.errFeatures
    : !count ? s.empty
    : status === 'loading' ? s.loading
    : null;
  const weak = !showText && status === 'ready' && count > 0 && results.length > 0 && results[0]!.pct < WEAK;
  const requestHref = `/requests?type=icon${showText ? `&q=${encodeURIComponent(q.trim())}` : ''}`;

  return (
    <div className="draw-app">
      <div className="draw-text">
        <SearchField label={s.text} value={q} clearable onClear={() => onText('')} onFocus={() => void loadSearch()}
          onChange={(e) => onText(e.currentTarget.value)} />
      </div>
      <div className="draw-pad">
        <canvas ref={canvas} className="draw-canvas" role="img" aria-label={s.canvas} />
        <div className="draw-tools" role="toolbar" aria-label={s.tools}>
          <Button variant="outline" tone="neutral" size="sm" onClick={undo} disabled={!count} aria-keyshortcuts="Control+Z Meta+Z">{s.undo}</Button>
          <Button variant="outline" tone="neutral" size="sm" onClick={clear} disabled={!count} aria-keyshortcuts="Shift+Delete">{s.clear}</Button>
          <SegmentedControl label={s.stroke} size="sm" value={width} onValueChange={(v) => setWidth(v as PadWidth)}
            options={[{ value: 'thin', label: s.thin }, { value: 'bold', label: s.bold }]} />
        </div>
        <SketchShare s={share} strokes={() => pad.current?.strokes() ?? []} count={count} topResult={results[0]?.name} registryVersion={registryVersion} />
      </div>
      <section className="draw-results" aria-labelledby="draw-results-title" aria-busy={status === 'loading' && count > 0}>
        <h2 id="draw-results-title">{s.title}</h2>
        {message && <p className="draw-message" role={status === 'features' || status === 'worker' ? 'alert' : undefined}>{message}</p>}
        {weak && <p className="draw-weak">{s.weak}</p>}
        {!message && tiles.length > 0 && (
          <ul className="draw-grid">
            {tiles.map((r) => (
              <li key={r.name}>
                <a className="draw-tile" href={`/icons/${r.name}`}>
                  <svg className="draw-tile__glyph" width="48" height="48" aria-hidden="true" focusable="false"><use href={`/sprites/outline.svg#${r.name}`} /></svg>
                  <span className="draw-tile__name">{r.name}</span>
                  {r.pct >= 0 && (
                    <span className="draw-tile__match">
                      <span className="draw-tile__bar" aria-hidden="true"><span style={{ inlineSize: `${r.pct}%` }} /></span>
                      <span>{s.match.replace('{pct}', String(r.pct))}</span>
                    </span>
                  )}
                </a>
              </li>
            ))}
          </ul>
        )}
        {(count > 0 || showText) && (
          <p className="draw-none">{s.none} <Button href={requestHref} variant="ghost" size="sm">{s.request}</Button></p>
        )}
        <div className="aui-vh" aria-live="polite">{announce}</div>
      </section>
    </div>
  );
}
