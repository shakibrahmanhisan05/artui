// The drawing surface behind /draw (S-06) and the home teaser (S-02): pointer strokes on a canvas, and the matcher in a
// Web Worker. Strokes are points (never pixels) in a 480 × 480 space; the canvas only shows them. Matching runs on every
// stroke end and every 150 ms while drawing (not under 3 points); answers to older requests are dropped.
// Nothing here sends strokes anywhere (AC-S06-4).
import type { DrawNames } from 'registry/draw';
import type { FromWorker, ToWorker } from '../components/draw/draw.worker.ts';
// The bundled worker's URL only: the page fetches it and starts the worker from a Blob. Chrome did not send a
// dedicated worker's own script request through the /draw service worker when offline (Playwright, Chrome 2026-12);
// the page's own fetches always go through it (AC-S06-3).
import workerUrl from '../components/draw/draw.worker.ts?worker&url';

export type Pt = [number, number];
export type Result = { name: string; pct: number };
export type PadStatus = 'loading' | 'ready' | 'features' | 'worker';
export const WIDTH = { thin: 4, bold: 10 } as const;
export type PadWidth = keyof typeof WIDTH;

export interface PadEvents {
  /** Matches for the newest request; `final` after a stroke ends. */
  onResults: (results: Result[], final: boolean) => void;
  /** `features`: the shapes file didn't load. `worker`: the browser has no Web Workers. */
  onStatus: (status: PadStatus) => void;
  /** Finished strokes on the canvas. */
  onCount: (n: number) => void;
  onStart?: () => void;
  /** A stroke has ended (the finger or pen is up). */
  onEnd?: () => void;
}
export interface DrawPad {
  strokes: () => Pt[][];
  undo: () => void;
  clear: () => void;
  setWidth: (w: PadWidth) => void;
  /** Fetch the shapes and start the matcher (once). The pad calls it itself on the first stroke. */
  load: () => void;
  destroy: () => void;
}

/** Strokes are in a SPACE × SPACE square, whatever size the canvas is drawn at. */
export const SPACE = 480;
const MAX_BITMAP = 2048;
const THROTTLE_MS = 150;
const DATA = '/data/registry/draw/';

export function createDrawPad(c: HTMLCanvasElement, on: PadEvents): DrawPad {
  let strokes: Pt[][] = [];
  let width: PadWidth = 'thin';
  let active: number | null = null;
  let worker: Worker | null = null;
  let blob = '';
  let lastId = 0;
  let lastPost = 0;
  let loading = false;
  let gone = false;

  const paint = () => {
    const g = c.getContext('2d');
    if (!g) return;
    const k = c.width / SPACE;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, c.width, c.height);
    g.setTransform(k, 0, 0, k, 0, 0);
    g.strokeStyle = g.fillStyle = getComputedStyle(c).color;
    g.lineWidth = WIDTH[width];
    g.lineCap = g.lineJoin = 'round';
    for (const st of strokes) {
      g.beginPath();
      g.moveTo(st[0]![0], st[0]![1]);
      if (st.length === 1) g.lineTo(st[0]![0] + 0.01, st[0]![1]);
      for (const [x, y] of st.slice(1)) g.lineTo(x, y);
      g.stroke();
    }
  };
  const fit = () => {
    // The bitmap fills the content box; capped so a missing stylesheet can't feed a resize loop (each pass at
    // DPR > 1 would grow the canvas).
    const side = Math.min(MAX_BITMAP, Math.round(c.clientWidth * (window.devicePixelRatio || 1)));
    if (side > 0 && c.width !== side) { c.width = side; c.height = side; }
    paint();
  };
  fit();
  const ro = new ResizeObserver(fit);
  ro.observe(c);
  // Palette, mode or Display changes recolour the ink.
  const mo = new MutationObserver(paint);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-palette', 'data-mode', 'data-theme', 'class', 'style'] });

  const post = (final: boolean) => {
    if (!worker || strokes.reduce((n, st) => n + st.length, 0) < 3) return; // S-06: no matching under 3 points
    const id = ++lastId;
    lastPost = performance.now();
    performance.mark(`draw-post-${id}`);
    worker.postMessage({ type: 'match', id, strokes, final } satisfies ToWorker);
  };
  const onMessage = (e: MessageEvent<FromWorker>) => {
    const m = e.data;
    if (m.type === 'ready') { on.onStatus('ready'); post(true); return; }
    if (m.type === 'error') { on.onStatus('features'); return; }
    if (m.id !== lastId || !strokes.length) return; // an older request, or cleared since
    try { performance.measure('draw-match', `draw-post-${m.id}`); performance.clearMarks(`draw-post-${m.id}`); } catch { /* mark gone */ }
    on.onResults(m.results, m.final);
  };
  const load = async () => {
    if (loading) return;
    loading = true;
    let script: Blob, names: DrawNames, features: ArrayBuffer;
    try {
      const [rs, rn, rf] = await Promise.all([fetch(workerUrl), fetch(`${DATA}names.json`), fetch(`${DATA}features.bin.gz`)]);
      if (!rs.ok || !rn.ok || !rf.ok) throw new Error('HTTP');
      [script, names, features] = await Promise.all([rs.blob(), rn.json() as Promise<DrawNames>, rf.arrayBuffer()]);
    } catch {
      if (!gone) on.onStatus('features');
      return;
    }
    if (gone) return;
    try {
      blob = URL.createObjectURL(new Blob([script], { type: 'text/javascript' }));
      worker = new Worker(blob);
    } catch {
      on.onStatus('worker');
      return;
    }
    worker.onerror = () => on.onStatus('worker');
    worker.onmessage = onMessage;
    worker.postMessage({ type: 'init', names, features } satisfies ToWorker, [features]);
  };

  const at = (e: { clientX: number; clientY: number }): Pt => {
    const r = c.getBoundingClientRect();
    const [x0, y0] = [r.left + c.clientLeft, r.top + c.clientTop]; // content box: the border is not drawing area
    return [Math.round(((e.clientX - x0) * SPACE * 10) / c.clientWidth) / 10, Math.round(((e.clientY - y0) * SPACE * 10) / c.clientHeight) / 10];
  };
  const down = (e: PointerEvent) => {
    if (active !== null || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault();
    try { c.setPointerCapture(e.pointerId); } catch { /* a stroke played back after it ended (lib/home.ts) */ }
    active = e.pointerId;
    strokes = [...strokes, [at(e)]];
    on.onStart?.();
    void load();
    paint();
  };
  const move = (e: PointerEvent) => {
    if (active !== e.pointerId) return;
    const st = strokes[strokes.length - 1]!;
    const events = e.getCoalescedEvents?.() ?? [e];
    const g = c.getContext('2d')!;
    for (const ev of events.length ? events : [e]) {
      const p = at(ev);
      const last = st[st.length - 1]!;
      if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 1.5) continue;
      st.push(p);
      g.beginPath(); g.moveTo(last[0], last[1]); g.lineTo(p[0], p[1]); g.stroke();
    }
    if (performance.now() - lastPost >= THROTTLE_MS) post(false);
  };
  const up = (e: PointerEvent) => {
    if (active !== e.pointerId) return;
    active = null;
    on.onCount(strokes.length);
    on.onEnd?.();
    post(true);
  };
  const wires = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['lostpointercapture', up]] as const;
  for (const [type, fn] of wires) c.addEventListener(type, fn);

  const set = (next: Pt[][]) => {
    strokes = next;
    paint();
    if (strokes.length) post(true); else lastId++; // drops the answer still on its way
    on.onCount(strokes.length);
  };
  return {
    strokes: () => strokes,
    undo: () => { if (strokes.length) set(strokes.slice(0, -1)); },
    clear: () => { if (strokes.length) set([]); },
    setWidth: (w) => { width = w; paint(); },
    load: () => void load(),
    destroy: () => {
      gone = true;
      worker?.terminate();
      if (blob) URL.revokeObjectURL(blob);
      ro.disconnect();
      mo.disconnect();
      for (const [type, fn] of wires) c.removeEventListener(type, fn);
    },
  };
}
