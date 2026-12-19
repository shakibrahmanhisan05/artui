/** The palette studio: all 68 curated palettes, each rendered live in the current style pack. */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import * as A from '../src';
import { Check } from '@tarunno/articon/react';

const ROLE_ROWS: [keyof A.PaletteColors, string][] = [
  ['bg', 'Background'], ['surface', 'Surface'], ['surface_raised', 'Raised'], ['text', 'Text'], ['muted', 'Muted'], ['border', 'Border'],
  ['border_strong', 'Border strong'], ['primary', 'Primary'], ['on_primary', 'On primary'], ['accent', 'Accent'], ['accent2', 'Accent 2'], ['selection', 'Selection'],
  ['success', 'Success'], ['warning', 'Warning'], ['danger', 'Danger'], ['info', 'Info'],
];
const inkOn = (hex: string) => (A.contrast('#000000', hex) >= A.contrast('#FFFFFF', hex) ? '#000000' : '#FFFFFF');

/** Mounts children only once the placeholder scrolls near the viewport (68 live themes stay fast). */
function WhenVisible({ height, children }: { height: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el || on) return;
    if (typeof IntersectionObserver === 'undefined') { setOn(true); return; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setOn(true); io.disconnect(); } }, { rootMargin: '600px 0px' });
    io.observe(el); return () => io.disconnect();
  }, [on]);
  return <div ref={ref} style={{ minHeight: on ? undefined : height }}>{on ? children : null}</div>;
}

/** A small, realistic screen: the palette doing real jobs (action, state, data, text) rather than decoration. */
export function PaletteMiniUI({ p }: { p: A.CuratedPalette }) {
  const bars = [62, 48, 80, 35, 70, 54];
  return (
    <div className="g-mini">
      <div className="g-mini__bar"><b className="g-mini__brand">{p.name.split(' ')[0]}</b><span className="g-mini__nav"><a href="#/palettes" aria-current="page">Today</a><a href="#/palettes">Orders</a><a href="#/palettes">Reports</a></span><A.Button size="xs">New order</A.Button></div>
      <div className="g-mini__body">
        <div className="g-mini__main">
          <p className="g-mini__kicker">{p.bestFor.split(',')[0]}</p>
          <h4 className="g-mini__title">Eleven orders need a reply before noon</h4>
          <p className="g-mini__text">Three are waiting on stock. <a href="#/palettes">See the list</a>.</p>
          <div className="g-mini__row"><A.Button size="sm">Reply to all</A.Button><A.Button size="sm" variant="outline" tone="neutral">Snooze</A.Button><A.Switch size="sm" label="Auto-reply" defaultChecked /></div>
          <div className="g-mini__row"><A.StatusBadge status="success">Paid</A.StatusBadge><A.StatusBadge status="pending">Waiting</A.StatusBadge><A.StatusBadge status="error">Failed</A.StatusBadge><A.Badge size="sm" tone="accent">New</A.Badge></div>
        </div>
        <div className="g-mini__chart" role="img" aria-label="Orders per day, six bars in the palette's data colours">{bars.map((h, i) => <span key={i} style={{ height: `${h}%`, background: `var(--aui-c-data-${i + 1})` }} />)}</div>
      </div>
    </div>
  );
}

function PaletteSpread({ p, style, active, onUse }: { p: A.CuratedPalette; style?: A.StylePack; active: boolean; onUse: () => void }) {
  const partner = A.partnerOf(p);
  const theme = useMemo(() => A.withPalette({ style }, p.slug), [style, p.slug]);
  return (
    <article className="g-pal" id={`pal-${p.slug}`} aria-labelledby={`pal-${p.slug}-name`} data-active={active || undefined}>
      <header className="g-pal__head">
        <span className="g-pal__rank aui-num" aria-hidden="true">{String(p.rank).padStart(2, '0')}</span>
        <div className="g-pal__id">
          <h3 id={`pal-${p.slug}-name`} className="g-pal__name">{p.name}</h3>
          <p className="g-pal__vibe">{p.vibe}.</p>
          <p className="g-pal__meta"><span>{p.mode === 'dark' ? 'Dark' : 'Light'}</span><span>{p.category}</span><span>{partner.palette ? `${p.mode === 'dark' ? 'Light' : 'Dark'} pair: ${partner.palette.name}` : `${p.mode === 'dark' ? 'Light' : 'Dark'} mode derived`}</span></p>
          <p className="g-pal__for"><span className="aui-vh">Best for: </span>{p.bestFor}</p>
        </div>
        <A.Button size="sm" variant={active ? 'outline' : 'solid'} tone={active ? 'neutral' : 'brand'} icon={active ? Check : undefined} onClick={onUse} aria-pressed={active}>{active ? 'In use' : 'Use palette'}<span className="aui-vh"> {p.name}</span></A.Button>
      </header>
      <div className="g-pal__body">
        <WhenVisible height={230}>
          <A.ThemeRoot theme={theme} className="g-pal__live"><PaletteMiniUI p={p} /></A.ThemeRoot>
        </WhenVisible>
        <div className="g-pal__roles">
          <ul className="g-pal__chips" aria-label={`${p.name} colour roles`}>
            {ROLE_ROWS.map(([k, label]) => { const hex = p.colors[k]; return <li key={k} style={{ background: hex, color: inkOn(hex) }}><span>{label}</span><span className="aui-num">{hex}</span></li>; })}
          </ul>
          <dl className="g-pal__contrast"><div><dt>Text</dt><dd className="aui-num">{p.contrast.text}:1</dd></div><div><dt>Muted</dt><dd className="aui-num">{p.contrast.muted}:1</dd></div><div><dt>Primary</dt><dd className="aui-num">{p.contrast.primary}:1</dd></div><div><dt>On primary</dt><dd className="aui-num">{p.contrast.onPrimary}:1</dd></div></dl>
        </div>
      </div>
    </article>
  );
}

export function PalettesPage({ theme, setTheme }: { theme: A.ThemeConfig; setTheme: (t: A.ThemeConfig) => void }) {
  const [mode, setMode] = useState('all');
  const [cats, setCats] = useState<string[]>([]);
  const [q, setQ] = useState('');
  const list = A.PALETTES.filter((p) => (mode === 'all' || p.mode === mode) && (!cats.length || cats.includes(p.category)) && (!q || `${p.name} ${p.vibe} ${p.bestFor}`.toLowerCase().includes(q.toLowerCase())));
  const groups = A.PALETTE_CATEGORIES.map((c) => [c, list.filter((p) => p.category === c)] as const).filter(([, l]) => l.length);
  return (
    <div className="g-page g-pals">
      <header className="g-page__head">
        <h1 className="g-page__title">Palettes</h1>
        <p className="g-pals__lead">Sixty-eight palettes, each a complete set of roles — background, surfaces, text, lines, one primary voice, an accent and the four states. Every one is shown live below in the current style pack, at its native mode; the theme engine keeps the hexes exact and checks every pair for contrast.</p>
      </header>
      <div className="g-pals__filters">
        <A.SearchField label="Find a palette" hideLabel size="sm" placeholder="Name, mood or use — “fintech”, “teal”…" value={q} onChange={(e) => setQ(e.target.value)} />
        <A.SegmentedControl label="Mode" size="sm" value={mode} onValueChange={setMode} options={[{ value: 'all', label: `All ${A.PALETTES.length}` }, { value: 'light', label: `Light ${A.PALETTES.filter((p) => p.mode === 'light').length}` }, { value: 'dark', label: `Dark ${A.PALETTES.filter((p) => p.mode === 'dark').length}` }]} />
        <A.FilterChips label="Category" value={cats} onValueChange={setCats} options={A.PALETTE_CATEGORIES.map((c) => ({ value: c, label: c, meta: A.PALETTES.filter((p) => p.category === c).length }))} />
      </div>
      <p className="aui-muted" role="status">{list.length === A.PALETTES.length ? `Showing all ${list.length} palettes.` : `Showing ${list.length} of ${A.PALETTES.length} palettes.`}</p>
      {groups.map(([cat, l]) => (
        <section key={cat} className="g-pals__group" aria-labelledby={`palcat-${cat}`}>
          <h2 id={`palcat-${cat}`} className="g-pals__cat">{cat}<span className="aui-num">{l.length}</span></h2>
          {l.map((p) => <PaletteSpread key={p.slug} p={p} style={theme.style} active={theme.paletteId === p.slug} onUse={() => setTheme(A.withPalette(theme, p.slug))} />)}
        </section>
      ))}
      {!list.length && <A.EmptyState title="No palette matches" description="Try another word, or clear the filters." actions={<A.Button variant="outline" tone="neutral" onClick={() => { setQ(''); setCats([]); setMode('all'); }}>Clear filters</A.Button>} />}
    </div>
  );
}

/** Compact palette chooser for the top bar: grouped by category, with each palette's colours. */
export function PaletteSelect({ theme, setTheme, className }: { theme: A.ThemeConfig; setTheme: (t: A.ThemeConfig) => void; className?: string }) {
  const options = useMemo<A.SelectOption[]>(() => [
    ...A.PALETTES.map((p) => ({ value: p.slug, label: p.name, group: p.category, icon: <A.PaletteSwatches palette={p} size="sm" />, meta: p.mode === 'dark' ? 'Dark' : 'Light', textValue: p.name })),
    ...(!theme.paletteId ? [{ value: 'custom', label: 'Custom colours', group: 'Custom', textValue: 'Custom' }] : []),
  ], [theme.paletteId]);
  return <div className={className}><A.Select label="Palette" hideLabel size="sm" options={options} value={theme.paletteId ?? 'custom'} onValueChange={(v) => { if (v && v !== 'custom') setTheme(A.withPalette(theme, v)); }} /></div>;
}
