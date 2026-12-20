// S-06 Draw to find (ADR-06). Strokes are points (never pixels) in a 480 × 480 space; the canvas only shows them.
// Matching runs in a Web Worker on every stroke end and every 150 ms while drawing (not under 3 points); answers to
// older requests are dropped. The text field runs the same search as /icons (Articon's searchIcons, AC-S06-5).
// Sketches stay in the browser: nothing here sends strokes anywhere (AC-S06-4). The opt-in "Send sketch" needs
// Turnstile and sketches.submit (Phase 11) and is added with them ⟦ASK: draw_share_phase⟧.
// Offline: /sw.js (scope /draw, written at build by integrations/draw-sw.mjs) keeps the page, its scripts and the
// features; this island registers it and hands it the fonts and other files the page loaded.
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Button, SearchField, SegmentedControl, ToastProvider, configureSound, cue, useToast } from '@tarunno/artui';
import { DEFAULT_VOLUME, followDisplay } from '../lib/display.ts';
import { PREFS_EVENT, readPrefs } from '../lib/prefs.ts';
import type { DrawNames } from 'registry/draw';
import type { FromWorker, ToWorker } from './draw/draw.worker.ts';
// The bundled worker's URL only: the page fetches it and starts the worker from a Blob. Chrome did not send a
// dedicated worker's own script request through the /draw service worker when offline (Playwright, Chrome 2026-12);
// the page's own fetches always go through it (AC-S06-3).
import workerUrl from './draw/draw.worker.ts?worker&url';

export interface DrawStrings {
  canvas: string; tools: string; undo: string; clear: string; stroke: string; thin: string; bold: string;
  text: string; title: string; match: string; empty: string; weak: string; none: string; request: string;
  loading: string; errFeatures: string; errWorker: string; offline: string; live: string; noText: string; notifications: string;
}
type Pt = [number, number];
type Result = { name: string; pct: number };
type Status = 'loading' | 'ready' | 'features' | 'worker';
type SearchFn = (q: string, o: { limit: number }) => { name: string }[];

const SPACE = 480;
const MAX_BITMAP = 2048;
const WIDTH = { thin: 4, bold: 10 } as const;
const THROTTLE_MS = 150;
const WEAK = 35;
const OFFLINE_KEY = 'artui:draw:offline';
const DATA = '/data/registry/draw/';
let searchP: Promise<SearchFn> | undefined;
const loadSearch = () => (searchP ??= import('@tarunno/articon/search').then((m) => m.searchIcons as SearchFn));
const isTyping = (el: EventTarget | null) => el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

/** The site's Sound setting drives ArtUI's cue bus here (S-06 sound-on: one `select` cue per drawing). */
function followSound() {
  const apply = () => { const p = readPrefs(); configureSound({ enabled: p.sound === true, volume: (p.volume ?? DEFAULT_VOLUME) / 100 }); };
  apply();
  window.addEventListener(PREFS_EVENT, apply);
  return () => window.removeEventListener(PREFS_EVENT, apply);
}

export default function DrawFind(props: { s: DrawStrings }) {
  return <ToastProvider label={props.s.notifications}><Draw {...props} /></ToastProvider>;
}

function Draw({ s }: { s: DrawStrings }) {
  const { toast } = useToast();
  const canvas = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Pt[][]>([]);
  const active = useRef<number | null>(null);
  const worker = useRef<Worker | null>(null);
  const lastId = useRef(0);
  const lastPost = useRef(0);
  const cued = useRef(false);
  const received = useRef(0);
  const [count, setCount] = useState(0); // strokes on the canvas (drives Undo/Clear and the empty state)
  const [width, setWidth] = useState<keyof typeof WIDTH>('thin');
  const [status, setStatus] = useState<Status>('loading');
  const [results, setResults] = useState<Result[]>([]);
  const [q, setQ] = useState('');
  const [text, setText] = useState<{ q: string; names: string[] }>({ q: '', names: [] }); // names: the text results for q
  const [mode, setMode] = useState<'draw' | 'text'>('draw');
  const [live, setLive] = useState('');

  // ---- canvas ----
  const paint = () => {
    const c = canvas.current;
    if (!c) return;
    const g = c.getContext('2d');
    if (!g) return;
    const k = c.width / SPACE;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, c.width, c.height);
    g.setTransform(k, 0, 0, k, 0, 0);
    g.strokeStyle = g.fillStyle = getComputedStyle(c).color;
    g.lineWidth = WIDTH[width];
    g.lineCap = g.lineJoin = 'round';
    for (const st of strokes.current) {
      g.beginPath();
      g.moveTo(st[0]![0], st[0]![1]);
      if (st.length === 1) g.lineTo(st[0]![0] + 0.01, st[0]![1]);
      for (const [x, y] of st.slice(1)) g.lineTo(x, y);
      g.stroke();
    }
  };
  const paintRef = useRef(paint);
  paintRef.current = paint;

  useEffect(() => {
    const c = canvas.current!;
    const fit = () => {
      // The bitmap fills the content box; capped so a missing stylesheet can't feed a resize loop (each pass at
      // DPR > 1 would grow the canvas).
      const side = Math.min(MAX_BITMAP, Math.round(c.clientWidth * (window.devicePixelRatio || 1)));
      if (side > 0 && c.width !== side) { c.width = side; c.height = side; }
      paintRef.current();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(c);
    // Palette, mode or Display changes recolour the ink.
    const mo = new MutationObserver(() => paintRef.current());
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-palette', 'data-mode', 'data-theme', 'class', 'style'] });
    return () => { ro.disconnect(); mo.disconnect(); };
  }, []);
  useEffect(paint, [width]);

  // ---- worker ----
  const postMatch = (final: boolean) => {
    const w = worker.current;
    const pts = strokes.current.reduce((n, st) => n + st.length, 0);
    if (!w || pts < 3) return; // S-06: no matching under 3 points
    const id = ++lastId.current;
    lastPost.current = performance.now();
    performance.mark(`draw-post-${id}`);
    w.postMessage({ type: 'match', id, strokes: strokes.current, final } satisfies ToWorker);
  };
  const postRef = useRef(postMatch);
  postRef.current = postMatch;

  useEffect(() => {
    followDisplay();
    const unsound = followSound();
    let w: Worker | null = null;
    let blob = '';
    let gone = false;
    const onMessage = (e: MessageEvent<FromWorker>) => {
      const m = e.data;
      if (m.type === 'ready') { setStatus('ready'); postRef.current(true); return; }
      if (m.type === 'error') { setStatus('features'); return; }
      if (m.id !== lastId.current || !strokes.current.length) return; // an older request, or cleared since
      try { performance.measure('draw-match', `draw-post-${m.id}`); performance.clearMarks(`draw-post-${m.id}`); } catch { /* mark gone */ }
      received.current = performance.now();
      setResults(m.results);
      if (m.final && m.results[0]) setLive(s.live.replace('{n}', String(m.results.length)).replace('{name}', m.results[0].name));
      if (!cued.current && m.results.length) { cued.current = true; cue('select', { key: 'draw-results' }); }
    };
    (async () => {
      let script: Blob, names: DrawNames, features: ArrayBuffer;
      try {
        const [rs, rn, rf] = await Promise.all([fetch(workerUrl), fetch(`${DATA}names.json`), fetch(`${DATA}features.bin.gz`)]);
        if (!rs.ok || !rn.ok || !rf.ok) throw new Error('HTTP');
        [script, names, features] = await Promise.all([rs.blob(), rn.json() as Promise<DrawNames>, rf.arrayBuffer()]);
      } catch {
        if (!gone) setStatus('features');
        return;
      }
      if (gone) return;
      try {
        blob = URL.createObjectURL(new Blob([script], { type: 'text/javascript' }));
        w = new Worker(blob);
      } catch {
        setStatus('worker');
        return;
      }
      worker.current = w;
      w.onerror = () => setStatus('worker');
      w.onmessage = onMessage;
      w.postMessage({ type: 'init', names, features } satisfies ToWorker, [features]);
    })();
    return () => { gone = true; w?.terminate(); worker.current = null; if (blob) URL.revokeObjectURL(blob); unsound(); };
  }, []);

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
    navigator.serviceWorker.register('/sw.js', { scope: '/draw' }).catch(() => { /* offline drawing is a bonus */ });
    void navigator.serviceWorker.ready.then((reg) => {
      const urls = performance.getEntriesByType('resource').map((r) => r.name).filter((u) => u.startsWith(location.origin));
      reg.active?.postMessage({ type: 'cache', urls });
    });
    return () => navigator.serviceWorker.removeEventListener('message', onMessage);
  }, []);

  // ---- actions ----
  const reset = () => { setResults([]); setLive(''); cued.current = false; lastId.current++; };
  const undo = () => {
    if (!strokes.current.length) return;
    strokes.current = strokes.current.slice(0, -1);
    setCount(strokes.current.length);
    paint();
    if (strokes.current.length) postMatch(true); else reset();
  };
  const clear = () => {
    if (!strokes.current.length) return;
    strokes.current = [];
    setCount(0);
    paint();
    reset();
  };
  const keys = useRef({ undo, clear });
  keys.current = { undo, clear };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e.target)) return;
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'z') { e.preventDefault(); keys.current.undo(); }
      else if (e.shiftKey && e.key === 'Delete') { e.preventDefault(); keys.current.clear(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const at = (e: { clientX: number; clientY: number }): Pt => {
    const c = canvas.current!;
    const r = c.getBoundingClientRect();
    const [x0, y0] = [r.left + c.clientLeft, r.top + c.clientTop]; // content box: the border is not drawing area
    return [Math.round(((e.clientX - x0) * SPACE * 10) / c.clientWidth) / 10, Math.round(((e.clientY - y0) * SPACE * 10) / c.clientHeight) / 10];
  };
  const onDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (active.current !== null || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    active.current = e.pointerId;
    strokes.current = [...strokes.current, [at(e)]];
    setMode('draw');
    paint();
  };
  const onMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (active.current !== e.pointerId) return;
    const st = strokes.current[strokes.current.length - 1]!;
    const events = e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent];
    const g = canvas.current!.getContext('2d')!;
    for (const ev of events.length ? events : [e.nativeEvent]) {
      const p = at(ev);
      const last = st[st.length - 1]!;
      if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 1.5) continue;
      st.push(p);
      g.beginPath(); g.moveTo(last[0], last[1]); g.lineTo(p[0], p[1]); g.stroke();
    }
    if (performance.now() - lastPost.current >= THROTTLE_MS) postMatch(false);
  };
  const onUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (active.current !== e.pointerId) return;
    active.current = null;
    setCount(strokes.current.length);
    postMatch(true);
  };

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
        <canvas ref={canvas} className="draw-canvas" role="img" aria-label={s.canvas}
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onLostPointerCapture={onUp} />
        <div className="draw-tools" role="toolbar" aria-label={s.tools}>
          <Button variant="outline" tone="neutral" size="sm" onClick={undo} disabled={!count} aria-keyshortcuts="Control+Z Meta+Z">{s.undo}</Button>
          <Button variant="outline" tone="neutral" size="sm" onClick={clear} disabled={!count} aria-keyshortcuts="Shift+Delete">{s.clear}</Button>
          <SegmentedControl label={s.stroke} size="sm" value={width} onValueChange={(v) => setWidth(v as keyof typeof WIDTH)}
            options={[{ value: 'thin', label: s.thin }, { value: 'bold', label: s.bold }]} />
        </div>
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
