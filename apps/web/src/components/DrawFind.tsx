// S-06 Draw to find, v2 (PRESS-IT.md §6.3): a dare, the pad, matches straight under it while the finger moves, and the
// snap. The canvas, the strokes and the matcher are lib/draw-pad.ts (ADR-06); the snap's icon and the share picture are
// lib/draw-snap.ts. The text field runs the same search as /icons (Articon's searchIcons, AC-S06-5).
// Sketches stay in the browser unless the visitor ticks the box and presses "Send sketch" (draw/SketchShare.tsx,
// AC-S06-4); "Share my drawing" makes its picture on the device.
// Offline: /sw.js (written at build by integrations/service-worker.mjs) keeps the page, its scripts and the
// features; this island hands it the fonts and other files the page loaded.
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type CSSProperties } from 'react';
import { SearchField, ToastProvider, cue, useToast } from '@tarunno/artui';
import { DARES, findDare, type Dare } from 'registry/draw-dares';
import { followDisplay } from '../lib/display.ts';
import Key from './site/Key.tsx';
import SketchShare, { type ShareStrings } from './draw/SketchShare.tsx';
import type { Picture, PictureStrings } from './draw/SharePicture.tsx';
import { createDrawPad, type DrawPad, type PadStatus, type PadWidth, type Result } from '../lib/draw-pad.ts';
import { dataUrl, iconPaths, makePicture, resolveColour } from '../lib/draw-snap.ts';

const SharePicture = lazy(() => import('./draw/SharePicture.tsx'));

export interface DrawStrings {
  canvas: string; tools: string; undo: string; clear: string; stroke: string; thin: string; bold: string;
  text: string; title: string; match: string; empty: string; weak: string; none: string; request: string;
  loading: string; errFeatures: string; errWorker: string; offline: string; live: string; noText: string; notifications: string;
  dare: string; dareAn: string; another: string; best: string; get: string; again: string; shareMine: string; snapLive: string;
  drew: string; found: string; more: string; picture: PictureStrings;
}
type SearchFn = (q: string, o: { limit: number }) => { name: string }[];
type Snap = { name: string; flood: number; paths: string[] | null | undefined };

const WEAK = 35;
const STILL_MS = 900; // the snap waits this long after the last stroke (PRESS-IT.md §6.3)
const LINES_MS = 700; // the icon's own lines, if they come later than this, give way to the sprite (no drawing)
const FLOODS = 4;
const REST = 11; // matches after the best one: 8 show on desktop (4 × 3 with the best 2 × 2), all 11 swipe on phones
const OFFLINE_KEY = 'artui:draw:offline';
const SPRITE = '/sprites/outline.svg';
let searchP: Promise<SearchFn> | undefined;
const loadSearch = () => (searchP ??= import('@tarunno/articon/search').then((m) => m.searchIcons as SearchFn));
const isTyping = (el: EventTarget | null) => el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
const Glyph = ({ name, size }: { name: string; size: number }) => (
  <svg className="dr-glyph" width={size} height={size} aria-hidden="true" focusable="false"><use href={`${SPRITE}#${name}`} /></svg>
);

interface Props { s: DrawStrings; share: ShareStrings; registryVersion: string }

export default function DrawFind(props: Props) {
  // On phones and tablets the after-snap keys sit at the bottom of the first screen: notes appear at the top there.
  const [where, setWhere] = useState<ComponentProps<typeof ToastProvider>['position']>('bottom-end');
  useEffect(() => { if (matchMedia('(max-width: 959px)').matches) setWhere('top-center'); }, []);
  return <ToastProvider label={props.s.notifications} position={where}><Draw {...props} /></ToastProvider>;
}

function Draw({ s, share, registryVersion }: Props) {
  const { toast } = useToast();
  const canvas = useRef<HTMLCanvasElement>(null);
  const padBox = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const strip = useRef<HTMLUListElement>(null);
  const pad = useRef<DrawPad | null>(null);
  const cued = useRef(false);
  const received = useRef(0);
  const drawing = useRef(false);
  const upAt = useRef(0);
  const latest = useRef<{ found: Result[]; final: boolean }>({ found: [], final: false });
  const timer = useRef<number | undefined>(undefined);
  const floods = useRef(-1);
  const [dare, setDare] = useState<Dare>(DARES[0]!);
  const [count, setCount] = useState(0); // strokes on the canvas (drives Undo/Clear and the empty state)
  const [width, setWidth] = useState<PadWidth>('thin');
  const [status, setStatus] = useState<PadStatus>('loading');
  const [results, setResults] = useState<Result[]>([]);
  const [snap, setSnap] = useState<Snap | null>(null);
  const [q, setQ] = useState('');
  const [text, setText] = useState<{ q: string; names: string[] }>({ q: '', names: [] });
  const [live, setLive] = useState('');
  const [warm, setWarm] = useState(false);
  const [pic, setPic] = useState<Picture | null>(null);
  const [picOpen, setPicOpen] = useState(false);
  const [making, setMaking] = useState(false);

  // ---- the snap ----
  const snapTo = (name: string) => {
    window.clearTimeout(timer.current);
    upAt.current = 0;
    floods.current = (floods.current + 1) % FLOODS;
    const flood = floods.current;
    setSnap({ name, flood, paths: undefined });
    setLive(s.snapLive.replace('{name}', name));
    cue('success', { key: 'draw-snap' });
    const late = new Promise<null>((ok) => window.setTimeout(() => ok(null), LINES_MS));
    void Promise.race([iconPaths(name), late]).then((paths) => setSnap((cur) => (cur && cur.name === name && cur.flood === flood && cur.paths === undefined ? { ...cur, paths } : cur)));
  };
  const trySnap = () => {
    if (drawing.current || !upAt.current) return;
    const wait = STILL_MS - (performance.now() - upAt.current);
    window.clearTimeout(timer.current);
    if (wait > 0) { timer.current = window.setTimeout(trySnap, wait); return; }
    const best = latest.current.final ? latest.current.found[0] : undefined;
    if (best) snapTo(best.name);
  };
  const unsnap = () => { window.clearTimeout(timer.current); upAt.current = 0; setSnap(null); };

  // ---- canvas and matcher ----
  useEffect(() => {
    followDisplay();
    const p = createDrawPad(canvas.current!, {
      onStart: () => { drawing.current = true; unsnap(); strip.current?.scrollTo({ left: 0 }); },
      onEnd: () => { drawing.current = false; upAt.current = performance.now(); trySnap(); },
      onStatus: setStatus,
      onCount: (n) => {
        setCount(n);
        if (!n) { setResults([]); setLive(''); cued.current = false; latest.current = { found: [], final: false }; unsnap(); }
      },
      onResults: (found, final) => {
        received.current = performance.now();
        latest.current = { found, final };
        setResults(found);
        if (final && found[0]) setLive(s.live.replace('{n}', String(found.length)).replace('{name}', found[0].name));
        if (!cued.current && found.length) { cued.current = true; cue('select', { key: 'draw-results' }); }
        if (final) { if (found[0]) void iconPaths(found[0].name); trySnap(); } // fetch the best one's lines before the snap
      },
    });
    pad.current = p;
    p.load();
    // The dare from the link (/draw?dare=rocket).
    const d = findDare(new URLSearchParams(location.search).get('dare'));
    if (d) setDare(d);
    // The match keys use the outline sprite: fetch it while the visitor reads the dare, not on the first match.
    const idle = (window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 1200))) as (f: () => void) => number;
    idle(() => setWarm(true));
    return () => { p.destroy(); pad.current = null; window.clearTimeout(timer.current); };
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
    // Ask for the "ready" reply only until the note has been shown: a reply that lands after the visitor has gone on to
    // an icon makes Chrome drop this page from its back cache, and Back would then lose the drawing.
    let told = false;
    try { told = !!localStorage.getItem(OFFLINE_KEY); } catch { /* storage blocked: ask */ }
    void navigator.serviceWorker.ready.then((reg) => {
      const urls = performance.getEntriesByType('resource').map((r) => r.name).filter((u) => u.startsWith(location.origin));
      reg.active?.postMessage({ type: 'draw', urls, reply: !told }); // the Shell registers the worker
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

  const nextDare = () => {
    const others = DARES.filter((d) => d.name !== dare.name);
    const d = others[Math.floor(Math.random() * others.length)]!;
    setDare(d);
    try { history.replaceState(history.state, '', `?dare=${d.name}`); } catch { /* sandboxed */ }
    return d;
  };
  const drawAnother = () => {
    pad.current?.clear();
    unsnap();
    nextDare();
    heading.current?.focus(); // the buttons that held focus are gone; the new dare is read out
  };

  const sharePicture = async () => {
    if (!snap || making) return;
    setMaking(true);
    try {
      const paths = snap.paths ?? (await iconPaths(snap.name));
      const box = padBox.current!;
      const css = getComputedStyle(box);
      const col = (v: string) => resolveColour(box, css.getPropertyValue(v).trim());
      const blob = await makePicture({
        strokes: pad.current?.strokes() ?? [], width, name: snap.name, paths: paths ?? [],
        colours: { paper: col('--dr-paper'), grid: col('--dr-grid'), ink: col('--dr-ink'), pencil: col('--dr-pencil'), flood: col('--dr-flood'), floodInk: col('--dr-flood-ink'), floodSide: col('--dr-flood-side') },
        drew: s.drew, found: s.found, address: `${location.host}/draw`,
        fonts: { display: getComputedStyle(heading.current!).fontFamily, mono: css.getPropertyValue('--aui-font-code').trim() || 'monospace' },
      });
      // A data: address, not blob: — the site's img-src allows 'self' and data: only (security headers stay as they are).
      const file = new File([blob], `artui-${snap.name}.png`, { type: 'image/png' });
      setPic({ url: await dataUrl(blob), file, name: snap.name, link: `${location.origin}/draw?dare=${dare.name}` });
      setPicOpen(true);
    } catch {
      toast({ title: s.errWorker, tone: 'danger' });
    } finally { setMaking(false); }
  };

  const onText = (value: string) => {
    setQ(value);
    const query = value.trim();
    void loadSearch().then((search) => setText({ q: query, names: query ? search(query, { limit: 12 }).map((r) => r.name) : [] }));
  };

  // ---- what to show ----
  const textDone = q.trim() !== '' && text.q === q.trim();
  const noText = textDone && !text.names.length ? s.noText.replace('{q}', text.q) : null;
  const announce = live || (textDone ? noText ?? s.live.replace('{n}', String(text.names.length)).replace('{name}', text.names[0]!) : '');
  const message = status === 'worker' ? s.errWorker
    : status === 'features' ? s.errFeatures
    : !count ? s.empty
    : status === 'loading' ? s.loading
    : !results.length ? s.empty
    : null;
  const best = message ? undefined : results[0];
  const rest = message ? [] : results.slice(1, 1 + REST);
  const weak = !!best && best.pct < WEAK;
  const pct = (r: Result) => s.match.replace('{pct}', String(r.pct));
  const requestHref = `/requests?type=icon${q.trim() ? `&q=${encodeURIComponent(q.trim())}` : ''}`;
  const [before, after] = (dare.an ? s.dareAn : s.dare).split('{word}') as [string, string];

  return (
    <div className="dr-app" data-snapped={snap ? '' : undefined}>
      <div className="dr-dare">
        <h1 ref={heading} tabIndex={-1}><span>{before}<em>{dare.word}</em>{after}</span></h1>
        <Key tone="plain" size="sm" onClick={nextDare} aria-label={s.another} title={s.another}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
            <path d="M3 7h3.5c2.6 0 4.2 1.6 5.5 5s2.9 5 5.5 5H21M18 14l3 3-3 3M3 17h3.5c1.4 0 2.5-.5 3.4-1.4M14.1 8.4C15 7.5 16.1 7 17.5 7H21M18 4l3 3-3 3" />
          </svg>
        </Key>
      </div>

      <div className="dr-pad" ref={padBox} data-flood={snap ? snap.flood : undefined}>
        <div className="dr-flood" aria-hidden="true" />
        <canvas ref={canvas} className="dr-canvas" role="img" aria-label={s.canvas} />
        {snap && (snap.paths ? (
          <svg key={`${snap.name}-${snap.flood}`} className="dr-snapicon" viewBox="-1 -1 26 26" aria-hidden="true" focusable="false">
            {(['side', 'ink', 'gloss'] as const).map((layer) => (
              <g key={layer} className={`dr-snapicon__${layer}`}>
                {snap.paths!.map((d, i) => <path key={i} d={d} pathLength={1} style={{ '--i': i } as CSSProperties} />)}
              </g>
            ))}
          </svg>
        ) : snap.paths === null ? (
          <svg key={`${snap.name}-${snap.flood}`} className="dr-snapicon dr-snapicon--sprite" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href={`${SPRITE}#${snap.name}`} /></svg>
        ) : null)}
      </div>

      <section className="dr-matches" aria-labelledby="dr-matches-title" aria-busy={status === 'loading' && count > 0}>
        <h2 id="dr-matches-title" className="dr-matches__title">{s.title}</h2>
        <div className="dr-info">
          {best && <strong className="dr-info__name">{best.name}</strong>}
          <p className="dr-info__note" role={status === 'features' || status === 'worker' ? 'alert' : undefined} data-pct={message || weak ? undefined : ''}>{message ?? (weak ? s.weak : pct(best!))}</p>
        </div>
        {best ? (
          <Key className="dr-best" tone="accent" onClick={() => snapTo(best.name)} data-on={snap?.name === best.name ? '' : undefined}>
            <Glyph name={best.name} size={56} />
            {/* The name is the key's text (seen on desktop, read out everywhere), so the spoken name holds the shown one. */}
            <span className="dr-k__label"><span className="aui-vh">{s.best}: </span><span className="dr-k__name">{best.name}</span> <span className="dr-k__pct">{pct(best)}</span></span>
          </Key>
        ) : (
          <span className="key dr-best" data-tone="plain" data-empty="" aria-hidden="true"><span className="key__top" /></span>
        )}
        {/* Keyed by place, not name: when the order changes, Chrome would scroll the strip to keep a moved item snapped. */}
        <ul className="dr-rest" aria-label={s.title} ref={strip}>
          {rest.length ? rest.map((r, i) => (
            <li key={i}>
              <Key tone="plain" onClick={() => snapTo(r.name)} title={r.name} data-on={snap?.name === r.name ? '' : undefined}>
                <Glyph name={r.name} size={32} />
                <span className="dr-k__label"><span className="dr-k__name">{r.name}</span> <span className="dr-k__pct">{pct(r)}</span></span>
              </Key>
            </li>
          )) : Array.from({ length: 8 }, (_, i) => (
            <li key={i} aria-hidden="true"><span className="key" data-tone="plain" data-empty=""><span className="key__top" /></span></li>
          ))}
        </ul>
      </section>

      {snap ? (
        <div className="dr-tools dr-tools--after">
          <Key tone="primary" size="sm" wide href={`/icons/${snap.name}`}><span className="key__label">{s.get}</span></Key>
          <Key tone="plain" size="sm" wide onClick={drawAnother}><span className="key__label">{s.again}</span></Key>
          <Key tone="accent" size="sm" wide onClick={() => void sharePicture()} aria-busy={making || undefined}><span className="key__label">{s.shareMine}</span></Key>
        </div>
      ) : (
        <div className="dr-tools" role="toolbar" aria-label={s.tools}>
          <Key tone="plain" size="sm" wide onClick={undo} disabled={!count} aria-keyshortcuts="Control+Z Meta+Z"><span className="key__label">{s.undo}</span></Key>
          <Key tone="plain" size="sm" wide onClick={clear} disabled={!count} aria-keyshortcuts="Shift+Delete"><span className="key__label">{s.clear}</span></Key>
          <div className="dr-width" role="radiogroup" aria-label={s.stroke}>
            {(['thin', 'bold'] as const).map((w) => (
              <Key key={w} tone={width === w ? 'text' : 'plain'} size="sm" wide role="radio" aria-checked={width === w} onClick={() => setWidth(w)} data-down={width === w ? '' : undefined}>
                <span className="key__label">{w === 'thin' ? s.thin : s.bold}</span>
              </Key>
            ))}
          </div>
        </div>
      )}

      <section className="dr-more" aria-labelledby="dr-more-title">
        <h2 id="dr-more-title">{s.more}</h2>
        <SearchField label={s.text} value={q} clearable onClear={() => onText('')} onFocus={() => void loadSearch()} onChange={(e) => onText(e.currentTarget.value)} />
        {noText && <p className="dr-more__note">{noText}</p>}
        {textDone && text.names.length > 0 && (
          <ul className="dr-found">
            {text.names.map((name) => (
              <li key={name}><a className="dr-found__tile" href={`/icons/${name}`}><Glyph name={name} size={32} /><span>{name}</span></a></li>
            ))}
          </ul>
        )}
        <p className="dr-more__none">{s.none} <a href={requestHref}>{s.request}</a></p>
        <SketchShare s={share} strokes={() => pad.current?.strokes() ?? []} count={count} topResult={results[0]?.name} registryVersion={registryVersion} />
      </section>

      <div className="aui-vh" aria-live="polite">{announce}</div>
      {warm && <svg className="aui-vh" aria-hidden="true" focusable="false"><use href={`${SPRITE}#${dare.name}`} /></svg>}
      {pic && (
        <Suspense fallback={null}>
          <SharePicture s={s.picture} pic={pic} open={picOpen} onOpenChange={setPicOpen} />
        </Suspense>
      )}
    </div>
  );
}
