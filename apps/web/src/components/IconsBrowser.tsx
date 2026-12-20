// S-03 /icons and S-04 /icons/category/[slug]: search (the shared scorer, ADR-05), category rail, variant/size/stroke/
// colour/animate controls, and the grid. Server-rendered first (first 96 tiles on /icons, every tile on a category
// page), hydrated client:idle. The rest of the grid is windowed in steps of 96 as you scroll, and every tile has
// `content-visibility: auto` (S-03 Grid). Tiles are sprite <use> links until hovered or focused, when the animated
// Articon icon loads for that one tile.
import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { BottomSheet, Button, EmptyState, SearchField, SegmentedControl, Select, Slider, ToastProvider, useToast } from '@tarunno/artui';
import { opticalStroke } from '@tarunno/articon';
import { copyText } from '../lib/clipboard.ts';
import { track } from '../lib/counter.ts';
import { followDisplay } from '../lib/display.ts';
import { reactImport, VARIANTS, type IconVariant } from '../lib/icon-code.ts';

/** [name, React component, Articon category numbers (1-based)] */
export type IconRow = [string, string, number[]];
export interface CategoryLink { slug: string; n: number; title: string; count: number }
export interface BrowserStrings {
  search: string; filters: string; categories: string; all: string; results: string; empty: string; emptyDraw: string; emptyRequest: string;
  variant: string; variants: Record<IconVariant, string>; size: string; stroke: string; strokeNa: string;
  colour: string; colourTheme: string; colourCustom: string; colourPick: string;
  animate: string; animateHover: string; animateClick: string; animateOff: string;
  tileCopy: string; copied: string; copyFail: string; emptyCategory: string;
}
/** `total` = every icon in the catalogue (the rail's "All icons" count; category pages pass only their own rows). */
interface Props { icons: IconRow[]; total: number; categories: CategoryLink[]; preset?: string; ssrCount: number; s: BrowserStrings }

type Animate = 'hover' | 'click' | 'off';
interface Controls { variant: IconVariant; size: number; stroke: number; colour: 'theme' | 'custom'; hex: string; animate: Animate }
const DEFAULTS: Controls = { variant: 'outline', size: 32, stroke: 2, colour: 'theme', hex: '', animate: 'hover' };
const SESSION = 'artui:icons';
const STEP = 96;
const STROKE_VARIANTS: IconVariant[] = ['outline', 'duotone'];
export const spriteHref = (variant: IconVariant, name: string) => `/sprites/${variant}.svg#${name}`;

type Search = (q: string, o: { limit: number; category?: string }) => { name: string }[];
let searchP: Promise<Search> | undefined;
const loadSearch = () => (searchP ??= import('@tarunno/articon/search').then((m) => m.searchIcons as Search));
type Live = typeof import('./icons/live.ts');
let liveP: Promise<Live> | undefined;
const loadLive = () => (liveP ??= import('./icons/live.ts'));

const rgbToHex = (rgb: string) => {
  const m = rgb.match(/\d+/g);
  return m && m.length >= 3 ? '#' + m.slice(0, 3).map((x) => Number(x).toString(16).padStart(2, '0')).join('') : '';
};

interface TileProps { row: IconRow; variant: IconVariant; size: number; sw: number; animate: Animate; copyLabel: string; onCopy: (row: IconRow) => void }
function Tile({ row: [name, component], variant, size, sw, animate, copyLabel, onCopy, row }: TileProps) {
  const [live, setLive] = useState<{ m: Live; def: import('./icons/live.ts').IconDef } | null>(null);
  const woke = useRef(false);
  const link = useRef<HTMLAnchorElement>(null);
  const handle = useRef<import('./icons/live.ts').IconHandle>(null);
  const wake = () => {
    if (animate === 'off' || woke.current) return;
    woke.current = true;
    loadLive().then((m) => m.loadIcon(name).then((def) => def && setLive({ m, def }))).catch(() => { woke.current = false; });
  };
  // The pointer or focus that woke the tile arrived before the icon did: play it once if it is still there.
  useEffect(() => {
    const a = link.current;
    if (live && animate === 'hover' && a && (a.matches(':hover') || a.matches(':focus-visible'))) handle.current?.play();
  }, [live, animate]);
  const Icon = live?.m.Icon;
  return (
    <li className="icon-cell">
      <a ref={link} className="icon-tile" href={`/icons/${name}`} onPointerEnter={wake} onFocus={wake}>
        {Icon && live && animate !== 'off' ? (
          <Icon ref={handle} icon={live.def} variant={variant} size={size} strokeWidth={sw} animate={animate} sound={animate === 'hover' ? 'always' : true} className="icon-tile__glyph" />
        ) : (
          <svg className="icon-tile__glyph" width={size} height={size} aria-hidden="true" focusable="false"><use href={spriteHref(variant, name)} /></svg>
        )}
        <span className="icon-tile__name">{name}</span>
      </a>
      <button type="button" className="icon-tile__copy" aria-label={`${copyLabel}: ${component}`} title={copyLabel} onClick={() => onCopy(row)}>
        <svg width="16" height="16" aria-hidden="true" focusable="false"><use href={spriteHref('outline', 'copy')} /></svg>
      </button>
    </li>
  );
}

function Browser({ icons, total, categories, preset, ssrCount, s }: Props) {
  const toast = useToast();
  const [c, setC] = useState<Controls>(DEFAULTS);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState(preset ?? '');
  const [search, setSearch] = useState<Search | null>(null);
  const [mounted, setMounted] = useState(false);
  const [limit, setLimit] = useState(ssrCount);
  const [sheet, setSheet] = useState(false);
  const grid = useRef<HTMLUListElement>(null);
  const more = useRef<HTMLDivElement>(null);

  // Restore: URL (q, variant, category) wins over this tab's saved controls (S-03 URL state + sessionStorage).
  useEffect(() => {
    followDisplay();
    let saved: Partial<Controls> = {};
    try { saved = JSON.parse(sessionStorage.getItem(SESSION) ?? '{}') as Partial<Controls>; } catch { /* storage blocked */ }
    const p = new URLSearchParams(location.search);
    const next: Controls = { ...DEFAULTS, ...saved };
    const v = p.get('variant') as IconVariant | null;
    if (v && VARIANTS.includes(v)) next.variant = v;
    if (!VARIANTS.includes(next.variant)) next.variant = 'outline';
    setC(next);
    const query = p.get('q') ?? '';
    setQ(query);
    const cat = p.get('category');
    if (!preset && cat && categories.some((x) => x.slug === cat)) setCategory(cat);
    if (query.trim()) void loadSearch().then((f) => setSearch(() => f));
    setMounted(true);
  }, [preset, categories]);

  useEffect(() => {
    if (!mounted) return;
    try { sessionStorage.setItem(SESSION, JSON.stringify(c)); } catch { /* storage blocked */ }
    const u = new URL(location.href);
    const set = (k: string, val: string | null) => (val ? u.searchParams.set(k, val) : u.searchParams.delete(k));
    set('q', q.trim() || null);
    set('variant', c.variant === 'outline' ? null : c.variant);
    if (!preset) set('category', category || null);
    if (u.href !== location.href) history.replaceState(history.state, '', u);
  }, [c, q, category, mounted, preset]);

  const catN = categories.find((x) => x.slug === category)?.n;
  const results = useMemo(() => {
    const pool = catN ? icons.filter((r) => r[2].includes(catN)) : icons;
    const query = q.trim();
    if (!query) return pool;
    if (search) {
      const byName = new Map(pool.map((r) => [r[0], r] as const));
      return search(query, { limit: 5000, category: catN ? category : undefined }).map((h) => byName.get(h.name)).filter((r): r is IconRow => !!r);
    }
    const w = query.toLowerCase(); // until the scorer arrives (a few ms after the first keystroke)
    return pool.filter((r) => r[0].includes(w));
  }, [icons, catN, category, q, search]);

  // Window: start at the server-rendered count (or one step), grow by 96 when the sentinel nears the viewport.
  useEffect(() => { if (mounted) setLimit(Math.max(STEP, preset ? ssrCount : STEP)); }, [results, mounted, preset, ssrCount]);
  useEffect(() => {
    const el = more.current;
    if (!mounted || !el || limit >= results.length) return;
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) setLimit((l) => l + STEP); }, { rootMargin: '600px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [mounted, limit, results.length]);

  const patch = (p: Partial<Controls>) => setC((prev) => ({ ...prev, ...p }));
  const onCopy = async ([name, component]: IconRow) => {
    if (await copyText(reactImport(component))) {
      toast.toast({ title: s.copied, description: reactImport(component), tone: 'success', duration: 2500 });
      track(`icon:${name}:copy`);
    } else toast.toast({ title: s.copyFail, tone: 'danger' });
  };
  const pickCategory = (e: MouseEvent<HTMLAnchorElement>, slug: string) => {
    if (preset || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; // category pages navigate
    e.preventDefault();
    setCategory(slug);
    setSheet(false);
  };

  const strokeOk = STROKE_VARIANTS.includes(c.variant);
  const sw = strokeOk ? c.stroke : opticalStroke(c.size);
  const shown = results.slice(0, limit);
  const query = q.trim();

  const controls = (
    <>
      <SegmentedControl label={s.variant} showLabel size="sm" value={c.variant} onValueChange={(v) => patch({ variant: v as IconVariant })}
        options={VARIANTS.map((v) => ({ value: v, label: s.variants[v] }))} />
      <Slider label={s.size} min={16} max={64} step={4} value={c.size} onValueChange={(v) => patch({ size: v })} showValue format={(v) => `${v}px`} />
      <div className="icons-control">
        <Slider label={s.stroke} min={1} max={3} step={0.25} value={c.stroke} onValueChange={(v) => patch({ stroke: v })} showValue disabled={!strokeOk} />
        {!strokeOk && <p className="icons-control__hint">{s.strokeNa}</p>}
      </div>
      <div className="icons-control">
        <SegmentedControl label={s.colour} showLabel size="sm" value={c.colour}
          onValueChange={(v) => patch({ colour: v as Controls['colour'], hex: c.hex || (grid.current ? rgbToHex(getComputedStyle(grid.current).color) : '') })}
          options={[{ value: 'theme', label: s.colourTheme }, { value: 'custom', label: s.colourCustom }]} />
        {c.colour === 'custom' && (
          <label className="icons-colour">
            <span>{s.colourPick}</span>
            <input type="color" value={c.hex || '#000000'} onChange={(e) => patch({ hex: e.currentTarget.value })} />
            <code>{c.hex}</code>
          </label>
        )}
      </div>
      <Select label={s.animate} value={c.animate} onValueChange={(v) => patch({ animate: v as Animate })}
        options={[{ value: 'hover', label: s.animateHover }, { value: 'click', label: s.animateClick }, { value: 'off', label: s.animateOff }]} />
    </>
  );
  const rail = (
    <nav className="icons-rail" aria-label={s.categories}>
      <ul role="list">
        <li><a href="/icons" aria-current={!category ? (preset ? undefined : 'true') : undefined} onClick={(e) => pickCategory(e, '')}>{s.all} <span className="tabular">{total}</span></a></li>
        {categories.map((x) => (
          <li key={x.slug}>
            <a href={`/icons/category/${x.slug}`} aria-current={category === x.slug ? (preset ? 'page' : 'true') : undefined} onClick={(e) => pickCategory(e, x.slug)}>
              {x.title} <span className="tabular">{x.count}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );

  return (
    <div className="icons-browser" data-ready={mounted ? '' : undefined}>
      {rail}
      <div className="icons-main">
        <div className="icons-bar">
          <form role="search" className="icons-bar__search" onSubmit={(e) => e.preventDefault()}>
            <SearchField label={s.search} hideLabel placeholder={s.search} value={q} clearable onClear={() => setQ('')}
              onFocus={() => void loadSearch().then((f) => setSearch(() => f))}
              onChange={(e) => { setQ(e.currentTarget.value); if (!search) void loadSearch().then((f) => setSearch(() => f)); }} />
          </form>
          <div className="icons-bar__controls">{controls}</div>
          <div className="icons-bar__sheet">
            <Button variant="outline" tone="neutral" onClick={() => setSheet(true)}>{s.filters}</Button>
            <BottomSheet open={sheet} onOpenChange={setSheet} title={s.filters}>
              <div className="icons-sheet">{controls}{rail}</div>
            </BottomSheet>
          </div>
        </div>
        <p className="icons-status" aria-live="polite">{query ? s.results.replace('{n}', String(results.length)).replace('{q}', query) : ''}</p>
        {results.length === 0 && !query ? (
          <EmptyState title={s.emptyCategory} headingLevel={2}
            actions={<Button href={`/requests?type=icon&q=${encodeURIComponent(categories.find((x) => x.slug === category)?.title ?? '')}`}>{s.emptyRequest}</Button>} />
        ) : results.length === 0 ? (
          <EmptyState title={s.empty.replace('{q}', query)} headingLevel={2}
            actions={<>
              <Button href="/draw" variant="outline">{s.emptyDraw}</Button>
              <Button href={`/requests?type=icon&q=${encodeURIComponent(query)}`}>{s.emptyRequest}</Button>
            </>} />
        ) : (
          <ul ref={grid} className="icon-grid" role="list" data-testid="icon-grid"
            style={{ ['--ac-sw' as string]: String(sw), ['--tile-icon' as string]: `${c.size}px`, color: c.colour === 'custom' && c.hex ? c.hex : undefined }}>
            {shown.map((row) => (
              <Tile key={row[0]} row={row} variant={c.variant} size={c.size} sw={sw} animate={c.animate} copyLabel={s.tileCopy} onCopy={onCopy} />
            ))}
            {!mounted && results.length > shown.length && Array.from({ length: 8 }, (_, i) => <li key={`sk${i}`} className="icon-cell icon-cell--skeleton" aria-hidden="true" />)}
          </ul>
        )}
        <div ref={more} className="icons-more" aria-hidden="true" />
      </div>
    </div>
  );
}

export default function IconsBrowser(p: Props) {
  return <ToastProvider position="bottom-center"><Browser {...p} /></ToastProvider>;
}
