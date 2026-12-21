/**
 * Overlays and gesture surfaces completing the catalogue: inline command menu, full-screen search, document
 * viewer, code / video / audio dialogs, N-pane resizable panels, swipe actions and pull-to-refresh.
 * Every gesture has a visible button equivalent.
 */
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { cx, inlineKey, isRtl, revealNearest, useControllable, useDir } from '../react/hooks';
import { useAnnounce, useCue, renderIcon, type IconSource } from '../react/theme';
import * as G from '../react/glyphs';
import { Button, IconButton } from './buttons';
import { TextField } from './forms';
import { Dialog, scoreCommand, type Command } from './overlays';
import { Tabs } from './navparts';
import { CodeBlock } from './content';
import { AudioPlayer } from './media';
import { VideoPlayer } from './extras';
import { Spinner, EmptyState } from './feedback';

// ── Command menu (inline) ───────────────────────────────────────────────────
/** The CommandPalette's search-and-run list, inline on the page (settings sidebars, empty states, docs). */
export function CommandMenu({ commands, label = 'Commands', placeholder = 'Filter commands…', recent = [], maxHeight = '320px' }: { commands: Command[]; label?: string; placeholder?: string; recent?: string[]; maxHeight?: string }) {
  const [q, setQ] = useState('');
  const [act, setAct] = useState(0);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();
  const cue = useCue();
  const shown = useMemo(() => {
    if (!q.trim()) return [...commands].sort((a, b) => (recent.includes(b.id) ? 1 : 0) - (recent.includes(a.id) ? 1 : 0));
    return commands.map((c) => ({ c, s: scoreCommand(q, c) })).filter((x) => x.s >= 0).sort((a, b) => b.s - a.s).map((x) => x.c);
  }, [q, commands, recent]);
  useEffect(() => { revealNearest(list.current?.querySelector(`[data-i="${act}"]`), 'y'); }, [act]);
  const groups: { name: string; items: { c: Command; i: number }[] }[] = [];
  shown.forEach((c, i) => { const g = q.trim() ? 'Results' : recent.includes(c.id) ? 'Recent' : c.group ?? 'Commands'; let x = groups.find((y) => y.name === g); if (!x) groups.push((x = { name: g, items: [] })); x.items.push({ c, i }); });
  const run = (c: Command, e: React.SyntheticEvent) => { cue('select', e); c.onRun(); };
  return (
    <div className="aui-cmdmenu">
      <TextField label={label} hideLabel type="search" placeholder={placeholder} leadingIcon={<G.Search />} value={q} role="combobox" aria-expanded aria-controls={id} aria-activedescendant={shown[act] ? `${id}-${act}` : undefined} autoComplete="off"
        onChange={(e) => { setQ(e.target.value); setAct(0); }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setAct((a) => Math.max(0, Math.min(shown.length - 1, a + (e.key === 'ArrowDown' ? 1 : -1)))); }
          else if (e.key === 'Enter' && shown[act]) { e.preventDefault(); run(shown[act], e); }
          else if (e.key === 'Home' && e.ctrlKey) { setAct(0); }
        }} />
      <ul ref={list} id={id} role="listbox" aria-label={label} className="aui-cmdk__list" style={{ maxHeight }}>
        {groups.map((g) => (
          <li key={g.name} role="presentation"><p className="aui-cmdk__glabel" aria-hidden="true">{g.name}</p>
            <ul role="group" aria-label={g.name}>
              {g.items.map(({ c, i }) => (
                <li key={c.id} id={`${id}-${i}`} data-i={i} role="option" aria-selected={i === act} className="aui-cmdk__item" onClick={(e) => run(c, e)} onPointerMove={() => setAct(i)}>
                  {c.icon && <span className="aui-cmdk__icon">{renderIcon(c.icon, { size: 16 })}</span>}
                  <span className="aui-cmdk__text">{c.label}{c.description && <span className="aui-muted">{c.description}</span>}</span>
                  {c.shortcut && <kbd className="aui-kbd">{c.shortcut}</kbd>}
                </li>
              ))}
            </ul>
          </li>
        ))}
        {!shown.length && <li role="presentation" className="aui-cmdk__empty">No commands match “{q}”.</li>}
      </ul>
    </div>
  );
}

// ── Search overlay ──────────────────────────────────────────────────────────
export interface SearchResult { id: string; title: string; group: string; description?: string; href?: string; icon?: IconSource }
/**
 * Full-screen search with grouped results, recent searches and real loading / empty / error states.
 * `search` can be async; stale responses are ignored. ↑/↓ move, Enter opens.
 */
export function SearchOverlay({ open, onOpenChange, search, onOpen, recent = [], placeholder = 'Search', title = 'Search' }: { open: boolean; onOpenChange: (o: boolean) => void; search: (q: string) => SearchResult[] | Promise<SearchResult[]>; onOpen: (r: SearchResult) => void; recent?: string[]; placeholder?: string; title?: string }) {
  const [q, setQ] = useState('');
  const [res, setRes] = useState<SearchResult[]>([]);
  const [st, setSt] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [act, setAct] = useState(0);
  const seq = useRef(0);
  const id = useId();
  const announce = useAnnounce();
  useEffect(() => { if (!open) { setQ(''); setRes([]); setSt('idle'); } }, [open]);
  useEffect(() => {
    if (!q.trim()) { setRes([]); setSt('idle'); return; }
    const n = ++seq.current; setSt('loading');
    const t = setTimeout(async () => {
      try { const r = await search(q.trim()); if (n !== seq.current) return; setRes(r); setAct(0); setSt('done'); announce(`${r.length} result${r.length === 1 ? '' : 's'}`); }
      catch { if (n === seq.current) setSt('error'); }
    }, 160);
    return () => clearTimeout(t);
  }, [q]); // eslint-disable-line
  const groups = res.reduce<Record<string, { r: SearchResult; i: number }[]>>((m, r, i) => { (m[r.group] ??= []).push({ r, i }); return m; }, {});
  const pick = (r: SearchResult) => { onOpen(r); onOpenChange(false); };
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={title} hideTitle variant="fullscreen" className="aui-searchov">
      <div className="aui-searchov__inner">
        <TextField label={title} hideLabel type="search" size="lg" autoFocus placeholder={placeholder} leadingIcon={<G.Search />} value={q} autoComplete="off" role="combobox" aria-expanded={res.length > 0} aria-controls={id} aria-activedescendant={res[act] ? `${id}-${act}` : undefined}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setAct((a) => Math.max(0, Math.min(res.length - 1, a + (e.key === 'ArrowDown' ? 1 : -1)))); } else if (e.key === 'Enter' && res[act]) { e.preventDefault(); pick(res[act]); } }}
          trailingAction={st === 'loading' ? <Spinner size={16} label="Searching" /> : undefined} />
        {!q.trim() && recent.length > 0 && (
          <section aria-label="Recent searches" className="aui-searchov__recent"><p className="aui-cmdk__glabel">Recent</p>
            <ul className="aui-cluster">{recent.map((r) => <li key={r}><button type="button" className="aui-chip" data-interactive="" onClick={() => setQ(r)}><G.Clock size={14} />{r}</button></li>)}</ul>
          </section>
        )}
        {st === 'error' && <EmptyState title="Search isn’t responding" description="Check your connection and try again." actions={<Button onClick={() => setQ(q + ' ')}>Try again</Button>} />}
        {st === 'done' && !res.length && <EmptyState title={`Nothing found for “${q}”`} description="Try a shorter or different word." />}
        {res.length > 0 && (
          <ul id={id} role="listbox" aria-label="Results" className="aui-searchov__results">
            {Object.entries(groups).map(([g, items]) => (
              <li key={g} role="presentation"><p className="aui-cmdk__glabel" aria-hidden="true">{g}</p>
                <ul role="group" aria-label={g}>{items.map(({ r, i }) => (
                  <li key={r.id} id={`${id}-${i}`} role="option" aria-selected={i === act} className="aui-cmdk__item" onClick={() => pick(r)} onPointerMove={() => setAct(i)}>
                    {r.icon && <span className="aui-cmdk__icon">{renderIcon(r.icon, { size: 18 })}</span>}
                    <span className="aui-cmdk__text">{r.title}{r.description && <span className="aui-muted">{r.description}</span>}</span>
                  </li>
                ))}</ul>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Dialog>
  );
}

// ── Document viewer ─────────────────────────────────────────────────────────
export interface DocPage { id: string; label?: string; src?: string; content?: ReactNode; width?: number; height?: number }
/**
 * Paged document viewer: page navigation, zoom and fit-to-width, thumbnails, download. It shows pages you
 * supply — images (e.g. PDF pages rasterised by your PDF library) or HTML content — and never fakes a render.
 */
export function DocumentViewer({ title, pages, downloadHref, downloadName, defaultZoom = 'fit', thumbnails = true, height = '560px' }: { title: string; pages: DocPage[]; downloadHref?: string; downloadName?: string; defaultZoom?: number | 'fit'; thumbnails?: boolean; height?: string }) {
  const [page, setPage] = useState(0);
  const [zoom, setZoom] = useState<number | 'fit'>(defaultZoom);
  const [thumbs, setThumbs] = useState(thumbnails);
  const scroller = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(600);
  useEffect(() => { const el = scroller.current; if (!el) return; const ro = new ResizeObserver(() => setW(el.clientWidth)); ro.observe(el); return () => ro.disconnect(); }, []);
  const go = (n: number) => { const p = Math.max(0, Math.min(pages.length - 1, n)); setPage(p); scroller.current?.querySelector<HTMLElement>(`[data-page="${p}"]`)?.scrollIntoView({ block: 'start', behavior: 'auto' }); };
  useEffect(() => {
    const el = scroller.current; if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((es) => { const v = es.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]; if (v) setPage(Number((v.target as HTMLElement).dataset.page)); }, { root: el, threshold: [0.4, 0.7] });
    el.querySelectorAll('[data-page]').forEach((p) => io.observe(p)); return () => io.disconnect();
  }, [pages.length]);
  const pageW = (p: DocPage) => (zoom === 'fit' ? Math.min(w - 48, 900) : (p.width ?? 612) * zoom);
  const z = zoom === 'fit' ? null : zoom;
  return (
    <section className="aui-docview" aria-label={title} style={{ height }}>
      <div className="aui-docview__bar" role="toolbar" aria-label={`${title} tools`}>
        <IconButton label="Thumbnails" aria-pressed={thumbs} icon={<G.Menu />} size="sm" variant="ghost" tone="neutral" onClick={() => setThumbs(!thumbs)} />
        <p className="aui-docview__title">{title}</p>
        <IconButton label="Previous page" icon={<G.ChevronUp />} size="sm" variant="ghost" tone="neutral" disabled={page === 0} onClick={() => go(page - 1)} />
        <label className="aui-docview__page"><span className="aui-vh">Page</span><input className="aui-num" inputMode="numeric" value={page + 1} onChange={(e) => { const n = Number(e.target.value); if (n) go(n - 1); }} aria-label={`Page, of ${pages.length}`} /><span className="aui-muted aui-num">/ {pages.length}</span></label>
        <IconButton label="Next page" icon={<G.ChevronDown />} size="sm" variant="ghost" tone="neutral" disabled={page >= pages.length - 1} onClick={() => go(page + 1)} />
        <span className="aui-toolbar__sep" role="separator" />
        <IconButton label="Zoom out" icon={<G.ZoomOut />} size="sm" variant="ghost" tone="neutral" onClick={() => setZoom(Math.max(0.5, (z ?? 1) - 0.25))} />
        <button type="button" className="aui-docview__zoom aui-num" onClick={() => setZoom(zoom === 'fit' ? 1 : 'fit')} aria-label={`Zoom ${zoom === 'fit' ? 'fit to width' : Math.round(zoom * 100) + '%'}. Toggle fit to width`}>{zoom === 'fit' ? 'Fit' : `${Math.round(zoom * 100)}%`}</button>
        <IconButton label="Zoom in" icon={<G.ZoomIn />} size="sm" variant="ghost" tone="neutral" onClick={() => setZoom(Math.min(3, (z ?? 1) + 0.25))} />
        {downloadHref && <IconButton label="Download" icon={<G.Download />} size="sm" variant="ghost" tone="neutral" href={downloadHref} {...({ download: downloadName ?? true } as any)} />}
      </div>
      <div className="aui-docview__body">
        {thumbs && (
          <nav className="aui-docview__thumbs" aria-label="Pages">
            <ol>{pages.map((p, i) => <li key={p.id}><button type="button" aria-current={i === page ? 'page' : undefined} onClick={() => go(i)}><span className="aui-docview__mini" aria-hidden="true">{p.src ? <img src={p.src} alt="" /> : <span className="aui-docview__minitext">{i + 1}</span>}</span><span className="aui-num"><span className="aui-vh">Page </span>{i + 1}{p.label && <span className="aui-vh">: {p.label}</span>}</span></button></li>)}</ol>
          </nav>
        )}
        <div ref={scroller} className="aui-docview__pages" tabIndex={0} role="region" aria-label="Document pages" onKeyDown={(e) => { if (e.key === 'PageDown') { e.preventDefault(); go(page + 1); } else if (e.key === 'PageUp') { e.preventDefault(); go(page - 1); } }}>
          {pages.map((p, i) => (
            <article key={p.id} data-page={i} className="aui-docview__sheet" aria-label={p.label ?? `Page ${i + 1} of ${pages.length}`} style={{ width: pageW(p), aspectRatio: p.content ? undefined : `${p.width ?? 612} / ${p.height ?? 792}` }}>
              {p.src ? <img src={p.src} alt={p.label ?? `Page ${i + 1}`} /> : <div className="aui-docview__html" style={{ fontSize: zoom === 'fit' ? undefined : `${zoom}em` }}>{p.content}</div>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Code / video / audio dialogs ────────────────────────────────────────────
/** A dialog with Preview and Code tabs (and copy) for examples, embeds and generated snippets. */
export function CodePreviewDialog({ open, onOpenChange, title, code, language = 'tsx', preview, size = 'lg' }: { open: boolean; onOpenChange: (o: boolean) => void; title: ReactNode; code: string; language?: string; preview?: ReactNode; size?: 'md' | 'lg' | 'xl' }) {
  const [tab, setTab] = useState(preview ? 'preview' : 'code');
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={title} size={size}>
      {preview ? (
        <Tabs value={tab} onValueChange={setTab}>
          <Tabs.List label="View"><Tabs.Trigger value="preview">Preview</Tabs.Trigger><Tabs.Trigger value="code">Code</Tabs.Trigger></Tabs.List>
          <Tabs.Panel value="preview"><div className="aui-codeprev__stage">{preview}</div></Tabs.Panel>
          <Tabs.Panel value="code"><CodeBlock code={code} language={language} lineNumbers maxHeight="50vh" /></Tabs.Panel>
        </Tabs>
      ) : <CodeBlock code={code} language={language} lineNumbers maxHeight="60vh" />}
    </Dialog>
  );
}
/** A dialog that plays a video with captions; playback stops when it closes. */
export function VideoDialog({ open, onOpenChange, title, src, poster, captions }: { open: boolean; onOpenChange: (o: boolean) => void; title: string; src: string; poster?: string; captions?: { src: string; srclang: string; label: string }[] }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open) box.current?.querySelectorAll('video').forEach((v) => v.pause()); }, [open]);
  return <Dialog open={open} onOpenChange={onOpenChange} title={title} size="xl"><div ref={box}><VideoPlayer src={src} poster={poster} captions={captions} title={title} /></div></Dialog>;
}
/** A dialog with an audio player (podcast clip, voicemail, pronunciation); playback stops when it closes. */
export function AudioDialog({ open, onOpenChange, title, src, subtitle, artwork, transcript }: { open: boolean; onOpenChange: (o: boolean) => void; title: string; src: string; subtitle?: ReactNode; artwork?: ReactNode; transcript?: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open) box.current?.querySelectorAll('audio').forEach((a) => a.pause()); }, [open]);
  return <Dialog open={open} onOpenChange={onOpenChange} title={title} size="md"><div ref={box}><AudioPlayer src={src} title={title} subtitle={subtitle} artwork={artwork} transcript={transcript} /></div></Dialog>;
}

// ── Resizable panels (N panes) ──────────────────────────────────────────────
export interface PanelSpec { id: string; label: string; content: ReactNode; min?: number; defaultSize?: number; collapsible?: boolean }
/**
 * Any number of panes with APG window-splitter separators between them. Arrow keys resize, Home/End go to the
 * limits, Enter collapses a collapsible neighbour. Sizes are percentages and always add up to 100.
 */
export function ResizablePanels({ panels, orientation = 'horizontal', sizes: sizesProp, onSizesChange, height = '320px', label = 'Resizable panels' }: { panels: PanelSpec[]; orientation?: 'horizontal' | 'vertical'; sizes?: number[]; onSizesChange?: (s: number[]) => void; height?: string; label?: string }) {
  const init = () => { const given = panels.map((p) => p.defaultSize ?? 0); const rest = 100 - given.reduce((a, b) => a + b, 0); const n = given.filter((g) => !g).length; return given.map((g) => g || rest / Math.max(1, n)); };
  const [sizes, setSizes] = useControllable(sizesProp, init(), onSizesChange);
  const root = useRef<HTMLDivElement>(null);
  const memo = useRef<Record<number, number>>({});
  const horiz = orientation === 'horizontal';
  const resize = (k: number, delta: number) => {
    const a = panels[k], b = panels[k + 1], s = [...sizes];
    const minA = a.min ?? 10, minB = b.min ?? 10;
    const d = Math.max(minA - s[k], Math.min(s[k + 1] - minB, delta));
    s[k] += d; s[k + 1] -= d; setSizes(s.map((x) => Math.round(x * 10) / 10));
  };
  const drag = (k: number, e: React.PointerEvent) => {
    const el = root.current!; const r = el.getBoundingClientRect(); const flip = horiz && isRtl(el) ? -1 : 1; const total = horiz ? r.width : r.height; const start = horiz ? e.clientX : e.clientY; const s0 = [...sizes];
    const move = (ev: PointerEvent) => { const d = (((horiz ? ev.clientX : ev.clientY) - start) / total) * 100 * flip; const a = panels[k], b = panels[k + 1]; const dd = Math.max((a.min ?? 10) - s0[k], Math.min(s0[k + 1] - (b.min ?? 10), d)); const s = [...s0]; s[k] += dd; s[k + 1] -= dd; setSizes(s); };
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  };
  return (
    <div ref={root} className="aui-rpanels" data-orientation={orientation} style={{ height: horiz ? height : undefined, minHeight: horiz ? undefined : height }} role="group" aria-label={label}>
      {panels.map((p, i) => (
        <div key={p.id} className="aui-rpanels__item" style={{ flexBasis: `${sizes[i]}%` }}>
          <section id={`rp-${p.id}`} className="aui-rpanels__pane" aria-label={p.label}>{sizes[i] > 0.5 && p.content}</section>
          {i < panels.length - 1 && (
            <div role="separator" tabIndex={0} aria-orientation={horiz ? 'vertical' : 'horizontal'} aria-label={`Resize ${p.label} and ${panels[i + 1].label}`} aria-controls={`rp-${p.id}`} aria-valuemin={p.min ?? 10} aria-valuemax={Math.round(sizes[i] + sizes[i + 1] - (panels[i + 1].min ?? 10))} aria-valuenow={Math.round(sizes[i])} className="aui-rpanels__handle"
              onPointerDown={(e) => drag(i, e)}
              onKeyDown={(e) => {
                const step = e.shiftKey ? 10 : 2;
                const m: Record<string, number> = horiz ? { ArrowLeft: -step, ArrowRight: step } : { ArrowUp: -step, ArrowDown: step };
                const mk = inlineKey(e); if (m[mk] !== undefined) { e.preventDefault(); resize(i, m[mk]); }
                else if (e.key === 'Home') { e.preventDefault(); resize(i, -1000); }
                else if (e.key === 'End') { e.preventDefault(); resize(i, 1000); }
                else if (e.key === 'Enter' && p.collapsible) { e.preventDefault(); const s = [...sizes]; if (s[i] > 0) { memo.current[i] = s[i]; s[i + 1] += s[i]; s[i] = 0; } else { const back = memo.current[i] ?? p.defaultSize ?? 25; s[i] = back; s[i + 1] -= back; } setSizes(s); }
              }} />
          )}
        </div>
      ))}
    </div>
  );
}

// ── Swipe actions ───────────────────────────────────────────────────────────
export interface SwipeAction { label: string; icon?: IconSource; tone?: 'danger' | 'brand' | 'neutral' | 'success'; onSelect: () => void }
/**
 * List row that reveals actions when swiped on touch screens. The same actions are always one tap away
 * through the visible “More actions” button, so swiping is never required.
 */
export function SwipeActions({ children, actions, label }: { children: ReactNode; actions: SwipeAction[]; label: string }) {
  const [x, setX] = useState(0);
  const [open, setOpen] = useState(false);
  const start = useRef<{ x: number; base: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  // x is measured towards the start of the line; right-to-left mirrors it on screen (actions sit at the end).
  const sg = useDir(box) === 'rtl' ? -1 : 1;
  const width = actions.length * 76;
  const announce = useAnnounce();
  const set = (o: boolean) => { setOpen(o); setX(o ? -width : 0); };
  return (
    <div ref={box} className="aui-swipe" data-open={open || undefined} role="group" aria-label={label}>
      <div className="aui-swipe__actions" style={{ width }} hidden={!open && x === 0}>
        {actions.map((a) => <button key={a.label} type="button" className="aui-swipe__action" data-tone={a.tone ?? 'neutral'} onClick={() => { a.onSelect(); set(false); announce(`${a.label}: ${label}`); }} tabIndex={open ? 0 : -1}>{renderIcon(a.icon, { size: 18 })}<span>{a.label}</span></button>)}
      </div>
      <div className="aui-swipe__row" style={{ transform: `translateX(${x * sg}px)` }}
        onPointerDown={(e) => { if (e.pointerType !== 'touch') return; start.current = { x: e.clientX, base: x }; }}
        onPointerMove={(e) => { const s = start.current; if (!s) return; setX(Math.max(-width - 24, Math.min(0, s.base + (e.clientX - s.x) * sg))); }}
        onPointerUp={() => { if (!start.current) return; start.current = null; set(x < -width / 2); }}
        onPointerCancel={() => { start.current = null; set(open); }}>
        <div className="aui-swipe__content">{children}</div>
        <IconButton label="More actions" aria-expanded={open} icon={<G.More />} size="sm" variant="ghost" tone="neutral" onClick={() => set(!open)} />
      </div>
    </div>
  );
}

// ── Pull to refresh ─────────────────────────────────────────────────────────
/**
 * Scroll container that refreshes when pulled down at the top on touch screens. A visible Refresh button
 * does the same, the region is aria-busy while loading, and the result is announced.
 */
export function PullToRefresh({ onRefresh, children, height = '360px', label = 'Feed', threshold = 72, updatedLabel = 'Updated' }: { onRefresh: () => Promise<void>; children: ReactNode; height?: string; label?: string; threshold?: number; updatedLabel?: string }) {
  const [pull, setPull] = useState(0);
  const [busy, setBusy] = useState(false);
  const [at, setAt] = useState<Date | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const start = useRef<number | null>(null);
  const announce = useAnnounce();
  const run = async () => { if (busy) return; setBusy(true); setPull(threshold * 0.6); try { await onRefresh(); setAt(new Date()); announce(updatedLabel); } catch { announce('Couldn’t refresh'); } finally { setBusy(false); setPull(0); } };
  return (
    <section className="aui-ptr" aria-label={label}>
      <div className="aui-ptr__bar">
        <span className="aui-muted aui-num">{busy ? 'Refreshing…' : at ? `${updatedLabel} ${at.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : 'Pull down or use Refresh'}</span>
        <Button size="sm" variant="ghost" tone="neutral" icon={<G.Refresh />} loading={busy} onClick={run}>Refresh</Button>
      </div>
      <div className="aui-ptr__indicator" aria-hidden="true" style={{ height: pull, opacity: Math.min(1, pull / threshold) }}>
        {busy ? <Spinner size={20} decorative /> : <G.ArrowDown size={18} style={{ transform: `rotate(${pull >= threshold ? 180 : 0}deg)` }} />}
      </div>
      <div ref={box} className={cx('aui-ptr__scroll')} style={{ maxHeight: height }} aria-busy={busy || undefined} tabIndex={0}
        onTouchStart={(e) => { if (box.current!.scrollTop <= 0) start.current = e.touches[0].clientY; }}
        onTouchMove={(e) => { if (start.current === null || busy) return; const d = e.touches[0].clientY - start.current; if (d > 0) setPull(Math.min(threshold * 1.4, d * 0.5)); }}
        onTouchEnd={() => { if (start.current === null) return; start.current = null; if (pull >= threshold) void run(); else setPull(0); }}>
        {children}
      </div>
    </section>
  );
}
