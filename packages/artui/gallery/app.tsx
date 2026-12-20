import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import * as A from '../src';
import { configure as aConfigure, subscribe as aSubscribe, getConfig as aGetConfig, setMotionPreference as aSetMotion, Check as ACheck } from '@tarunno/articon/react';
import { Home, Sparkles, Settings, Folder, Search, ChartBar, Book, Volume2, VolumeX, Sun, Moon, Monitor } from '@tarunno/articon/react';
import { PalettesPage, PaletteSelect } from './palettes-page';
import { DEMOS } from './demos';
import { MANIFEST, type ManifestItem } from './manifest';
import { SaasDashboard } from '../examples/saas-dashboard';
import { Storefront } from '../examples/storefront';
import { Editorial } from '../examples/editorial';
import { University } from '../examples/university';
import { Healthcare } from '../examples/healthcare';
import { Portfolio } from '../examples/portfolio';
import { AIWorkspace } from '../examples/ai-workspace';
import { MobileApp } from '../examples/mobile-app';

type Item = ManifestItem;
const ITEMS = MANIFEST.items;
const store = { get: <T,>(k: string, d: T): T => { try { const v = localStorage.getItem('artui-gallery:' + k); return v ? JSON.parse(v) : d; } catch { return d; } }, set: (k: string, v: unknown) => { try { localStorage.setItem('artui-gallery:' + k, JSON.stringify(v)); } catch { /* storage unavailable */ } } };
const DEFAULT_THEME: A.ThemeConfig = A.withPalette({ style: 'clean-minimal', sound: { policy: 'optional', volume: 0.5 }, typography: { script: 'auto' } }, 'cloud-dancer-persimmon');

export const SHOWCASES: { id: string; title: string; recipe: string; render: () => ReactNode; description: string; height?: number; width?: number }[] = [
  { id: 'saas', title: 'SaaS dashboard', recipe: 'saas-dashboard', render: () => <SaasDashboard />, description: 'App shell, KPIs, charts, selectable table with bulk actions, notifications and a command palette.', height: 980 },
  { id: 'store', title: 'E-commerce storefront', recipe: 'ecommerce-storefront', render: () => <Storefront />, description: 'Promo bar, store header, product page with variants, faceted results, cart drawer and checkout bar.' },
  { id: 'editorial', title: 'Editorial magazine', recipe: 'editorial-publication', render: () => <Editorial />, description: 'Centred masthead, lead story grid, long-form article with outline, pull quote, footnotes and newsletter.' },
  { id: 'university', title: 'University portal', recipe: 'university-portal', render: () => <University />, description: 'Utility bar, mega navigation, course finder with tabs and empty state, events agenda and admissions FAQ.' },
  { id: 'health', title: 'Healthcare booking', recipe: 'healthcare-booking', render: () => <Healthcare />, description: 'Calm, silent, high-legibility booking flow: clinician, calendar and slots, details, review and confirmation.' },
  { id: 'portfolio', title: 'Creative portfolio', recipe: 'creative-portfolio', render: () => <Portfolio />, description: 'Floating nav, typographic hero, project carousel, masonry work, process steps, testimonials and contact form.' },
  { id: 'ai', title: 'AI workspace & dev console', recipe: 'ai-workspace', render: () => <AIWorkspace />, description: 'Chat shell with streaming, tool calls, citations and approvals; console with deployments, logs, flags and traces.', height: 900 },
  { id: 'mobile', title: 'Mobile app layout', recipe: 'events-booking', render: () => <MobileApp />, description: 'Large-title header, search focus mode, segmented filter, list, FAB and bottom navigation.', height: 820, width: 430 },
];

// ── hash router ────────────────────────────────────────────────────────────
function useRoute() {
  const [r, setR] = useState(() => (typeof location !== 'undefined' ? location.hash.slice(1) : '') || '/');
  useEffect(() => { const f = () => { setR(location.hash.slice(1) || '/'); window.scrollTo(0, 0); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  return r;
}
const go = (to: string) => { location.hash = to; };

// ── frames ─────────────────────────────────────────────────────────────────
const VIEWPORTS = [{ value: 'full', label: 'Fit' }, { value: '1280', label: '1280' }, { value: '768', label: '768' }, { value: '390', label: '390' }, { value: '320', label: '320' }];
/** A themed, containment-isolated preview: its own ThemeRoot so container queries respond to the frame width. */
function Frame({ theme, width, height, children, inspect, label }: { theme: A.ThemeConfig; width: string; height?: number; children: ReactNode; inspect?: boolean; label: string }) {
  return (
    <div className="g-frame-outer" data-width={width}>
      <div className="g-frame" role="region" aria-label={label} style={{ width: width === 'full' ? '100%' : `min(${width}px, 100%)`, height }} data-inspect={inspect || undefined}>
        <div className="g-frame__scroll"><A.ThemeRoot theme={theme} className="g-frame__root">{children}</A.ThemeRoot></div>
      </div>
    </div>
  );
}
/** Lists the BEM parts present in a preview and highlights them on hover/focus. */
function AnatomyInspector({ target }: { target: React.RefObject<HTMLElement | null> }) {
  const [parts, setParts] = useState<[string, number][]>([]);
  useLayoutEffect(() => {
    const el = target.current; if (!el) return;
    const m = new Map<string, number>();
    el.querySelectorAll<HTMLElement>('[class*="aui-"]').forEach((n) => n.classList.forEach((c) => { if (/^aui-[a-z0-9-]+(__[a-z0-9-]+)?$/.test(c) && !/^aui-(root|vh|num|muted|label|ui|stack|inline|grid|cluster)$/.test(c)) m.set(c, (m.get(c) ?? 0) + 1); }));
    setParts([...m.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(0, 40));
  }, [target]);
  const hl = (c: string | null) => target.current?.querySelectorAll('.g-hl').forEach((n) => n.classList.remove('g-hl')) ?? (c && 0) ?? (c ? target.current?.querySelectorAll('.' + c).forEach((n) => n.classList.add('g-hl')) : null);
  const on = (c: string) => { target.current?.querySelectorAll('.g-hl').forEach((n) => n.classList.remove('g-hl')); target.current?.querySelectorAll('.' + c).forEach((n) => n.classList.add('g-hl')); };
  return (
    <div className="g-anatomy">
      <p className="aui-label">Parts in this preview ({parts.length})</p>
      <ul>{parts.map(([c, n]) => <li key={c}><button type="button" onPointerEnter={() => on(c)} onFocus={() => on(c)} onPointerLeave={() => hl(null)} onBlur={() => hl(null)}><code>{c.replace(/^aui-/, '')}</code><span className="aui-muted aui-num">×{n}</span></button></li>)}</ul>
    </div>
  );
}

// ── playgrounds ────────────────────────────────────────────────────────────
type Ctl = { prop: string; options?: string[]; type: 'select' | 'bool' | 'text' };
const PLAYGROUNDS: Record<string, { controls: Ctl[]; init: Record<string, any>; render: (p: any) => ReactNode }> = {
  Button: { init: { variant: 'solid', tone: 'brand', size: 'md', status: 'idle', disabled: false, label: 'Save changes', icon: true }, controls: [{ prop: 'variant', type: 'select', options: ['solid', 'soft', 'outline', 'ghost', 'text', 'link'] }, { prop: 'tone', type: 'select', options: ['brand', 'neutral', 'accent', 'success', 'warning', 'danger', 'info'] }, { prop: 'size', type: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] }, { prop: 'status', type: 'select', options: ['idle', 'loading', 'success', 'error'] }, { prop: 'disabled', type: 'bool' }, { prop: 'icon', type: 'bool' }, { prop: 'label', type: 'text' }], render: ({ label, icon, ...p }) => <A.Button {...p} icon={icon ? ACheck : undefined}>{label}</A.Button> },
  TextField: { init: { label: 'Email', hint: 'We never share it', error: '', size: 'md', disabled: false, required: true, clearable: true }, controls: [{ prop: 'label', type: 'text' }, { prop: 'hint', type: 'text' }, { prop: 'error', type: 'text' }, { prop: 'size', type: 'select', options: ['sm', 'md', 'lg'] }, { prop: 'disabled', type: 'bool' }, { prop: 'required', type: 'bool' }, { prop: 'clearable', type: 'bool' }], render: (p) => <div style={{ maxWidth: 360 }}><A.TextField {...p} error={p.error || undefined} defaultValue="name@example.com" /></div> },
  Alert: { init: { tone: 'warning', variant: 'inline', title: 'Your trial ends in 3 days', body: 'Add a payment method to keep your projects.', dismissible: true }, controls: [{ prop: 'tone', type: 'select', options: ['info', 'success', 'warning', 'danger', 'neutral'] }, { prop: 'variant', type: 'select', options: ['inline', 'banner', 'page', 'subtle'] }, { prop: 'title', type: 'text' }, { prop: 'body', type: 'text' }, { prop: 'dismissible', type: 'bool' }], render: ({ body, dismissible, ...p }) => <A.Alert {...p} onDismiss={dismissible ? () => {} : undefined}>{body}</A.Alert> },
  Badge: { init: { tone: 'success', variant: 'recipe', size: 'md', dot: true, text: 'Active' }, controls: [{ prop: 'tone', type: 'select', options: ['neutral', 'brand', 'accent', 'success', 'warning', 'danger', 'info'] }, { prop: 'variant', type: 'select', options: ['recipe', 'soft', 'solid', 'outline'] }, { prop: 'size', type: 'select', options: ['sm', 'md'] }, { prop: 'dot', type: 'bool' }, { prop: 'text', type: 'text' }], render: ({ text, ...p }) => <A.Badge {...p}>{text}</A.Badge> },
  Switch: { init: { label: 'Two-factor authentication', description: 'Use an app code at sign-in', size: 'md', labelPosition: 'start', disabled: false }, controls: [{ prop: 'label', type: 'text' }, { prop: 'description', type: 'text' }, { prop: 'size', type: 'select', options: ['sm', 'md', 'lg'] }, { prop: 'labelPosition', type: 'select', options: ['start', 'end'] }, { prop: 'disabled', type: 'bool' }], render: (p) => <div style={{ maxWidth: 420 }}><A.Switch {...p} /></div> },
  ProgressBar: { init: { label: 'Uploading', value: '62', tone: 'brand', size: 'md', indeterminate: false }, controls: [{ prop: 'label', type: 'text' }, { prop: 'value', type: 'text' }, { prop: 'tone', type: 'select', options: ['brand', 'success', 'warning', 'danger'] }, { prop: 'size', type: 'select', options: ['sm', 'md', 'lg'] }, { prop: 'indeterminate', type: 'bool' }], render: ({ value, indeterminate, ...p }) => <div style={{ maxWidth: 420 }}><A.ProgressBar {...p} value={indeterminate ? null : Number(value) || 0} /></div> },
  Tabs: { init: { variant: 'underline', activation: 'auto', orientation: 'horizontal' }, controls: [{ prop: 'variant', type: 'select', options: ['recipe', 'underline', 'pill', 'block', 'bracket'] }, { prop: 'activation', type: 'select', options: ['auto', 'manual'] }, { prop: 'orientation', type: 'select', options: ['horizontal', 'vertical'] }], render: (p) => <A.Tabs key={JSON.stringify(p)} defaultValue="a" {...p}><A.Tabs.List label="Example"><A.Tabs.Trigger value="a">One</A.Tabs.Trigger><A.Tabs.Trigger value="b">Two</A.Tabs.Trigger><A.Tabs.Trigger value="c">Three</A.Tabs.Trigger></A.Tabs.List>{['a', 'b', 'c'].map((v) => <A.Tabs.Panel key={v} value={v}><p className="aui-muted">Panel {v.toUpperCase()}</p></A.Tabs.Panel>)}</A.Tabs> },
};
function Playground({ name }: { name: string }) {
  const pg = PLAYGROUNDS[name];
  const [p, setP] = useState(pg.init);
  return (
    <div className="g-play">
      <div className="g-play__controls">{pg.controls.map((c) => c.type === 'select' ? <A.NativeSelect key={c.prop} label={c.prop} size="sm" value={p[c.prop]} onChange={(e) => setP({ ...p, [c.prop]: e.target.value })} options={c.options!.map((o) => ({ value: o, label: o }))} /> : c.type === 'bool' ? <A.Switch key={c.prop} label={c.prop} size="sm" checked={!!p[c.prop]} onCheckedChange={(v) => setP({ ...p, [c.prop]: v })} /> : <A.TextField key={c.prop} label={c.prop} size="sm" value={p[c.prop]} onChange={(e) => setP({ ...p, [c.prop]: e.target.value })} />)}</div>
      <div className="g-play__stage">{pg.render(p)}</div>
      <A.CodeBlock language="tsx" code={`<${name} ${Object.entries(p).filter(([, v]) => v !== '' && v !== false).map(([k, v]) => (v === true ? k : `${k}=${JSON.stringify(v)}`)).join(' ')} />`} />
    </div>
  );
}

// ── pages ──────────────────────────────────────────────────────────────────
const statusTone = (s: string) => (s === 'documented' ? 'success' : s === 'tested' ? 'info' : s === 'implemented' ? 'brand' : 'neutral') as A.Tone;
function ComponentPage({ name, theme }: { name: string; theme: A.ThemeConfig }) {
  const item = ITEMS.find((i) => i.name === name);
  const base = item?.of && DEMOS[item.of] ? item.of : name;
  const demo = DEMOS[name] ?? DEMOS[base];
  const [vp, setVp] = useState('full');
  const [inspect, setInspect] = useState(false);
  const [tab, setTab] = useState('usage');
  const frame = useRef<HTMLDivElement>(null);
  const aliases = ITEMS.filter((i) => i.of === name || (item?.of && i.of === item.of && i.name !== name));
  if (!item) return <A.EmptyState title={`No component named “${name}”`} actions={<A.Button href="#/coverage">Browse coverage</A.Button>} />;
  const fam = item as any;
  return (
    <article className="g-page">
      <header className="g-page__head">
        <A.Breadcrumbs items={[{ label: 'Components', href: '#/' }, { label: item.category, href: `#/cat/${encodeURIComponent(item.category)}` }, { label: item.name }]} />
        <h1 className="g-page__title">{item.name}</h1>
        <A.Inline gap={2} wrap><A.Badge tone={statusTone(item.status)} dot>{item.status}</A.Badge><A.Badge tone="neutral">{item.kind}{item.of ? ` of ${item.of}` : ''}</A.Badge>{item.subcategory && <A.Badge tone="neutral" variant="outline">{item.subcategory}</A.Badge>}</A.Inline>
        {item.note && <p className="aui-muted">{item.note}</p>}
      </header>
      {item.kind === 'planned' ? <A.Alert tone="info" title="Planned — not built yet">{item.note}</A.Alert> : <>
        {demo ? <>
          <div className="g-toolbar">
            <A.SegmentedControl label="Viewport width" size="sm" options={VIEWPORTS} value={vp} onValueChange={setVp} />
            <A.ToggleButton size="sm" pressed={inspect} onPressedChange={setInspect}>Inspect anatomy</A.ToggleButton>
          </div>
          <div ref={frame} className="g-demo"><Frame key={vp + name} theme={theme} width={vp} label={`${name} preview`} inspect={inspect}>{demo.render()}</Frame></div>
          {inspect && <AnatomyInspector key={name + vp} target={frame} />}
        </> : <A.Alert tone="neutral">{item.kind === 'feature' ? `Implemented as part of ${item.of}.` : 'No standalone demo; see the base component.'} {item.of && <a href={`#/c/${item.of}`}>Open {item.of}</a>}</A.Alert>}
        {PLAYGROUNDS[base] && <section className="g-section"><h2>State playground</h2><Playground name={base} /></section>}
        <A.Tabs value={tab} onValueChange={setTab} className="g-section">
          <A.Tabs.List label="Details"><A.Tabs.Trigger value="usage">Usage</A.Tabs.Trigger><A.Tabs.Trigger value="a11y">Accessibility</A.Tabs.Trigger><A.Tabs.Trigger value="motion">Motion & sound</A.Tabs.Trigger><A.Tabs.Trigger value="tokens">Tokens & theme</A.Tabs.Trigger></A.Tabs.List>
          <A.Tabs.Panel value="usage"><A.Stack gap={4}><A.CodeBlock language="tsx" code={`import { ${item.name} } from '@tarunno/artui';\n\n${DEMOS[name]?.code ?? (item.kind === 'alias' && DEMOS[base]?.code ? DEMOS[base].code!.split(base).join(item.name) : `<${item.name} />`)}`} />{aliases.length > 0 && <p className="aui-muted">Related catalogue names: {aliases.map((a, i) => <span key={a.name}>{i ? ', ' : ''}<a href={`#/c/${a.name}`}>{a.name}</a></span>)}</p>}<p className="aui-muted">Source: <code>src/components/{item.file ?? '—'}</code></p></A.Stack></A.Tabs.Panel>
          <A.Tabs.Panel value="a11y"><A.KeyValueList items={[{ label: 'Pattern & semantics', value: fam.pattern }, { label: 'Keyboard', value: fam.keyboard }, { label: 'States', value: <A.Cluster gap={2}>{(fam.states ?? []).map((s: string) => <A.Tag key={s}>{s}</A.Tag>)}</A.Cluster> }, { label: 'Anatomy', value: (fam.anatomy ?? []).join(' · ') }]} /></A.Tabs.Panel>
          <A.Tabs.Panel value="motion"><A.KeyValueList items={[{ label: 'Motion concept', value: fam.motion }, { label: 'Reduced motion', value: fam.reduced }, { label: 'Sound', value: fam.sound }]} /></A.Tabs.Panel>
          <A.Tabs.Panel value="tokens"><TokensPanel theme={theme} /></A.Tabs.Panel>
        </A.Tabs>
      </>}
    </article>
  );
}
function TokensPanel({ theme }: { theme: A.ThemeConfig }) {
  const r = useMemo(() => A.resolveTheme(theme), [theme]);
  const css = useMemo(() => A.themeToCSS(r, ':root'), [r]);
  return <A.Stack gap={4}><A.CodeTabs snippets={[{ language: 'json', label: 'Theme JSON', code: A.exportTheme(theme) }, { language: 'css', label: 'CSS variables', code: css }]} /></A.Stack>;
}

function NotFound() {
  return (
    <div className="g-page">
      <A.EmptyState title="That page isn't in the gallery" description="Pick a component from the sidebar, or search for one." actions={<A.Inline gap={2}><A.Button href="#/">Go to the overview</A.Button><A.Button href="#/coverage" variant="outline" tone="neutral">See every component</A.Button></A.Inline>} />
    </div>
  );
}

function CategoryPage({ cat }: { cat: string }) {
  const items = ITEMS.filter((i) => i.category === cat);
  const withDemo = items.filter((i) => DEMOS[i.name]);
  return (
    <div className="g-page">
      <header className="g-page__head"><h1 className="g-page__title">{cat}</h1><p className="aui-muted">{items.length} catalogue items · {items.filter((i) => i.kind !== 'planned').length} available · {withDemo.length} with live demos</p></header>
      <A.Grid min="220px" gap={4}>{items.map((i) => <A.Card key={i.name} interactive pad="sm" className="g-tile"><A.Inline gap={2} justify="space-between"><A.Card.Link href={`#/c/${i.name}`}><strong>{i.name}</strong></A.Card.Link><A.Badge size="sm" tone={statusTone(i.status)}>{i.status}</A.Badge></A.Inline><p className="aui-muted g-tile__meta">{i.kind}{i.of ? ` of ${i.of}` : ''}{i.note && i.kind !== 'component' ? ` — ${i.note}` : ''}</p></A.Card>)}</A.Grid>
    </div>
  );
}

function Coverage() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<string[]>([]);
  const [kind, setKind] = useState<string[]>([]);
  const rows = ITEMS.filter((i) => (!q || (i.name + i.category).toLowerCase().includes(q.toLowerCase())) && (!status.length || status.includes(i.status)) && (!kind.length || kind.includes(i.kind)));
  const s = MANIFEST.summary;
  return (
    <div className="g-page">
      <header className="g-page__head"><h1 className="g-page__title">Coverage</h1><p className="aui-muted">Every name in the catalogue, classified from the source by <code>scripts/build-registry.ts</code>. Nothing is marked released.</p></header>
      <A.KpiGrid min="160px">{Object.entries(s.byKind).map(([k, v]) => <A.StatCard key={k} label={k} value={String(v)} footnote={`${Math.round((Number(v) / s.total) * 100)}% of ${s.total}`} />)}</A.KpiGrid>
      <A.Stack gap={3} style={{ marginBlock: 'var(--aui-s-6)' }}>
        <A.SearchField label="Filter" hideLabel placeholder="Filter by name or category" value={q} onChange={(e) => setQ(e.target.value)} />
        <A.FilterChips label="Status" value={status} onValueChange={setStatus} options={Object.entries(s.byStatus).map(([k, v]) => ({ value: k, label: k, meta: v as number }))} />
        <A.FilterChips label="Kind" value={kind} onValueChange={setKind} options={Object.entries(s.byKind).map(([k, v]) => ({ value: k, label: k, meta: v as number }))} />
      </A.Stack>
      <A.DataTable caption={`${rows.length} items`} rows={rows as Item[]} getRowId={(r) => r.name} pageSize={25} density="compact" columns={[{ id: 'name', header: 'Name', isRowHeader: true, cell: (r) => <a href={`#/c/${r.name}`}>{r.name}</a>, sortValue: (r) => r.name }, { id: 'cat', header: 'Category', cell: (r) => r.category, sortValue: (r) => r.category }, { id: 'kind', header: 'Kind', cell: (r) => r.kind + (r.of ? ` of ${r.of}` : ''), sortValue: (r) => r.kind }, { id: 'status', header: 'Status', cell: (r) => <A.Badge size="sm" tone={statusTone(r.status)}>{r.status}</A.Badge>, sortValue: (r) => r.status }, { id: 'note', header: 'Note', cell: (r) => <span className="aui-muted">{r.note}</span>, hideable: true }]} />
    </div>
  );
}

function ThemeLab({ theme, setTheme }: { theme: A.ThemeConfig; setTheme: (t: A.ThemeConfig) => void }) {
  const r = useMemo(() => A.resolveTheme(theme), [theme]);
  const [json, setJson] = useState('');
  const [imp, setImp] = useState<{ ok: boolean; msg: string } | null>(null);
  const set = (patch: Partial<A.ThemeConfig>) => setTheme({ ...theme, ...patch });
  const pack = A.STYLE_PACKS[theme.style ?? 'clean-minimal'];
  const pal = theme.palette ?? pack.samplePalette;
  const cur = theme.paletteId ? A.getPalette(theme.paletteId) : undefined;
  const partner = cur ? A.partnerOf(cur) : undefined;
  const failed = r.contrast.filter((c: any) => !c.pass);
  return (
    <div className="g-page">
      <header className="g-page__head"><h1 className="g-page__title">Theme lab</h1><p className="aui-muted">Every control writes to one ThemeConfig. The gallery, demos and showcases use it (showcases can switch back to their recipe).</p></header>
      <div className="g-lab">
        <A.Stack gap={6} className="g-lab__controls">
          <A.FormSection title="Style pack" description="Shape, depth, type, motif and recipes."><A.NativeSelect label="Style pack" value={theme.style} onChange={(e) => set({ style: e.target.value as A.StylePack, palette: theme.palette })} options={A.STYLE_PACK_NAMES.map((n) => ({ value: n, label: A.STYLE_PACKS[n].label }))} /><A.Button size="sm" variant="outline" tone="neutral" onClick={() => setTheme(A.withPalette(theme, A.STYLE_PACKS[theme.style ?? 'clean-minimal'].palette))}>Use this pack's suggested palette ({A.getPalette(pack.palette)?.name})</A.Button><A.NativeSelect label="Website recipe" value="" placeholder="Load a recipe…" onChange={(e) => e.target.value && setTheme({ ...A.recipe(e.target.value as any).theme })} options={A.RECIPES.map((k) => ({ value: k.id, label: k.label }))} /></A.FormSection>
          <A.FormSection title="Palette" description="68 curated palettes. The native mode uses the palette exactly; the other mode uses its pair, or is derived.">
            <PaletteSelect theme={theme} setTheme={setTheme} />
            {cur ? <A.Inset><p className="g-palnote"><A.PaletteSwatches palette={cur} /> <b>{cur.name}</b> — {cur.vibe}.</p><p className="aui-muted g-palnote">Best for {cur.bestFor.toLowerCase()}. {partner?.palette ? `${cur.mode === 'dark' ? 'Light' : 'Dark'} mode uses ${partner.palette.name}.` : `${cur.mode === 'dark' ? 'Light' : 'Dark'} mode is derived from its primary and accent.`}</p></A.Inset> : <p className="aui-muted">Custom colours — pick a palette to return to the curated set.</p>}
            <A.Button size="sm" variant="ghost" tone="neutral" href="#/palettes">See all 68 side by side</A.Button>
            <A.Disclosure summary="Custom colours">
              <A.Stack gap={3}>{(['brand', 'accent', 'canvas', 'surface', 'text'] as const).map((k) => <ColorInput key={k} label={k} value={(pal as any)[k] ?? ''} onChange={(v) => { const { paletteId, colors, darkColors, darkPalette, ...rest } = theme; void paletteId; void colors; void darkColors; void darkPalette; set({ ...rest, palette: { ...pal, [k]: v || undefined } as any }); }} required={k === 'brand'} />)}<p className="aui-muted">Editing a colour leaves the curated palette; everything not given is derived and contrast-checked.</p></A.Stack>
            </A.Disclosure>
          </A.FormSection>
          <A.FormSection title="Mode & typography">
            <A.SegmentedControl showLabel label="Mode" value={theme.mode ?? 'light'} onValueChange={(m) => set({ mode: m as A.Mode })} options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'system', label: 'System' }]} />
            <A.Slider label="Base size" min={14} max={20} value={theme.typography?.base ?? pack.typography.base} onValueChange={(v) => set({ typography: { ...theme.typography, base: v } })} format={(v) => v + ' px'} />
            <A.Slider label="Type scale" min={1.125} max={1.5} step={0.005} value={theme.typography?.scale ?? pack.typography.scale} onValueChange={(v) => set({ typography: { ...theme.typography, scale: v } })} format={(v) => v.toFixed(3)} />
            <A.NativeSelect label="Script" hint="Bengali fonts and line heights for lang=bn text" value={theme.typography?.script ?? 'latin'} onChange={(e) => set({ typography: { ...theme.typography, script: e.target.value as A.TypographyScript } })} options={[{ value: 'latin', label: 'Latin' }, { value: 'auto', label: 'Auto (Latin + Bengali fallback)' }, { value: 'bengali', label: 'Bengali first' }]} />
            <A.NativeSelect label="Display font" value={theme.typography?.display ?? ''} placeholder="Pack default" onChange={(e) => set({ typography: { ...theme.typography, display: e.target.value || undefined } })} options={['Fraunces', 'Literata', 'Syne', 'Archivo', 'DM Serif Display', 'Nunito', 'Instrument Sans', 'Silkscreen', 'Atkinson Hyperlegible'].map((f) => ({ value: `"${f}", system-ui, sans-serif`, label: f }))} />
          </A.FormSection>
          <A.FormSection title="Shape, depth & density">
            <A.SegmentedControl showLabel label="Density" size="sm" value={theme.density ?? pack.density} onValueChange={(d) => set({ density: d as A.Density })} options={[{ value: 'compact', label: 'Compact' }, { value: 'comfortable', label: 'Comfortable' }, { value: 'spacious', label: 'Spacious' }]} />
            <A.NativeSelect label="Radius" value={theme.shape?.radius ?? pack.shape.radius} onChange={(e) => set({ shape: { ...theme.shape, radius: e.target.value as any } })} options={['none', 'sm', 'md', 'lg', 'xl', 'pill'].map((x) => ({ value: x, label: x }))} />
            <A.SegmentedControl showLabel label="Border weight" size="sm" value={theme.shape?.border ?? pack.shape.border ?? 'fine'} onValueChange={(v) => set({ shape: { ...theme.shape, border: v as any } })} options={['none', 'hairline', 'fine', 'bold'].map((x) => ({ value: x, label: x }))} />
            <A.NativeSelect label="Material" value={theme.depth?.material ?? pack.depth.material} onChange={(e) => set({ depth: { ...theme.depth, material: e.target.value as any } as any })} options={['flat', 'elevated', 'glass', 'paper', 'hard'].map((x) => ({ value: x, label: x }))} />
            <A.NativeSelect label="Elevation" value={theme.depth?.elevation ?? pack.depth.elevation} onChange={(e) => set({ depth: { ...theme.depth, elevation: e.target.value as any } as any })} options={['none', 'subtle', 'medium', 'strong', 'hard'].map((x) => ({ value: x, label: x }))} />
          </A.FormSection>
          <A.FormSection title="Motion & sound" description="Reduced motion from the OS always wins; these only reduce further.">
            <A.NativeSelect label="Motion personality" value={theme.motion?.personality ?? pack.motion.personality} onChange={(e) => set({ motion: { ...theme.motion, personality: e.target.value as any } })} options={Object.keys(A.PERSONALITIES).map((x) => ({ value: x, label: x }))} />
            <A.SegmentedControl showLabel label="Intensity" size="sm" value={theme.motion?.intensity ?? pack.motion.intensity} onValueChange={(v) => set({ motion: { ...theme.motion, intensity: v as any } })} options={[{ value: 'subtle', label: 'Subtle' }, { value: 'standard', label: 'Standard' }, { value: 'expressive', label: 'Expressive' }]} />
            <A.Slider label="Duration scale" min={0.5} max={2} step={0.05} value={theme.motion?.durationScale ?? 1} onValueChange={(v) => set({ motion: { ...theme.motion, durationScale: v } })} format={(v) => v.toFixed(2) + '×'} />
            <A.SegmentedControl showLabel label="Motion preference" size="sm" value={theme.motion?.preference ?? 'auto'} onValueChange={(v) => set({ motion: { ...theme.motion, preference: v as any } })} options={[{ value: 'auto', label: 'Follow system' }, { value: 'reduced', label: 'Reduced' }, { value: 'none', label: 'None' }]} />
            <A.SegmentedControl showLabel label="Sound policy" size="sm" value={theme.sound?.policy ?? 'optional'} onValueChange={(v) => set({ sound: { ...theme.sound, policy: v as any } })} options={[{ value: 'silent', label: 'Silent' }, { value: 'essential', label: 'Essential' }, { value: 'optional', label: 'Optional' }]} />
            <SoundControls />
          </A.FormSection>
        </A.Stack>
        <A.Stack gap={6} className="g-lab__preview">
          <Frame theme={theme} width="full" label="Theme preview"><LabPreview /></Frame>
          <A.Panel title={`Contrast checks — ${r.contrast.length - failed.length}/${r.contrast.length} pass`}>
            {r.notes.length > 0 && <A.Stack gap={2} style={{ marginBottom: 12 }}>{r.notes.map((n: string, i: number) => <A.Alert key={i} tone="info">{n}</A.Alert>)}</A.Stack>}
            <A.DataTable caption="Contrast" hideCaption columnMenu={false} density="compact" rows={r.contrast as any[]} getRowId={(c: any) => `${c.mode}:${c.pair}`} pageSize={8} columns={[{ id: 'l', header: 'Pair', isRowHeader: true, cell: (c: any) => `${c.pair} (${c.mode})` }, { id: 'r', header: 'Ratio', cell: (c: any) => c.ratio.toFixed(2), numeric: true, sortValue: (c: any) => c.ratio }, { id: 't', header: 'Target', cell: (c: any) => c.target, numeric: true }, { id: 'p', header: 'Result', cell: (c: any) => <A.Badge size="sm" tone={c.pass ? 'success' : 'danger'}>{c.pass ? 'Pass' : 'Fail'}</A.Badge> }]} />
          </A.Panel>
          <A.Panel title="Export / import">
            <A.Stack gap={4}>
              <A.CodeTabs snippets={[{ language: 'json', label: 'Theme JSON', code: A.exportTheme(theme) }, { language: 'css', label: 'CSS', code: A.themeToCSS(r, ':root') }]} />
              <A.Textarea label="Paste theme JSON" rows={4} value={json} onChange={(e) => setJson(e.target.value)} />
              <A.Inline gap={2}><A.Button size="sm" onClick={() => { const res = A.importTheme(json); if (res.ok && res.config) { setTheme(res.config); setImp({ ok: true, msg: res.warnings.length ? `Imported with ${res.warnings.length} warning(s): ${res.warnings.join('; ')}` : 'Imported' }); } else setImp({ ok: false, msg: res.errors.join('; ') }); }}>Import</A.Button><A.Button size="sm" variant="ghost" tone="neutral" onClick={() => setTheme(DEFAULT_THEME)}>Reset to default</A.Button></A.Inline>
              {imp && <A.Alert tone={imp.ok ? 'success' : 'danger'} live="polite">{imp.msg}</A.Alert>}
            </A.Stack>
          </A.Panel>
        </A.Stack>
      </div>
    </div>
  );
}
function ColorInput({ label, value, onChange, required }: { label: string; value: string; onChange: (v: string) => void; required?: boolean }) {
  const [t, setT] = useState(value);
  useEffect(() => setT(value), [value]);
  const ok = !t || A.isColor(t);
  return <div className="g-color"><input type="color" aria-label={`${label} colour picker`} value={A.isColor(value) ? A.toHex(A.parseColor(value)).slice(0, 7) : '#000000'} onChange={(e) => onChange(e.target.value)} /><A.TextField label={label} size="sm" value={t} required={required} placeholder={required ? undefined : 'derived'} error={ok ? undefined : 'Use #rrggbb, rgb() or oklch()'} onChange={(e) => { setT(e.target.value); if (A.isColor(e.target.value) || (!e.target.value && !required)) onChange(e.target.value); }} clearable={!required} onClear={() => onChange('')} /></div>;
}
function LabPreview() {
  return (
    <div style={{ padding: 24 }}><A.Stack gap={6}>
      <A.SiteHeader position="static" brand={<b>Preview</b>} items={[{ label: 'Home', href: '#', current: true }, { label: 'Pricing', href: '#' }, { label: 'Docs', href: '#' }]} actions={<A.Button size="sm">Sign up</A.Button>} />
      <A.Grid min="240px" gap={5}>
        <A.Card><A.Card.Header title="Monthly revenue" subtitle="December" /><p className="aui-stat__value aui-num">$48,210</p><A.DeltaText value={8.2} /></A.Card>
        <A.Card><A.Stack gap={3}><A.TextField label="Email" defaultValue="ada@" error="Enter a full email address" /><A.Switch label="Notifications" defaultChecked /><A.Inline gap={2}><A.Button>Save</A.Button><A.Button variant="outline" tone="neutral">Cancel</A.Button></A.Inline></A.Stack></A.Card>
        <A.Card><A.Stack gap={3}><A.SegmentedControl label="Range" options={[{ value: 'd', label: 'Day' }, { value: 'w', label: 'Week' }]} defaultValue="w" /><A.ProgressBar label="Storage" value={64} /><A.Inline gap={2} wrap><A.Badge tone="success" dot>Active</A.Badge><A.Badge tone="warning">Pending</A.Badge><A.Badge tone="danger" variant="solid">3</A.Badge></A.Inline><A.Alert tone="info">Derived from your palette.</A.Alert></A.Stack></A.Card>
      </A.Grid>
      <A.BarChart title="Data palette" labels={['A', 'B', 'C', 'D']} series={[1, 2, 3, 4, 5, 6].map((i) => ({ id: String(i), label: `Series ${i}`, values: [3 + i, 5 + (i % 3), 4 + ((i * 2) % 5), 6 - (i % 4)] }))} height={200} />
    </A.Stack></div>
  );
}
function SoundControls() {
  const [cfg, setCfg] = useState(A.getSoundConfig());
  useEffect(() => A.subscribeSound((c) => setCfg({ ...c })), []);
  return <A.Stack gap={3}><A.Switch label="Interface sound" description="Off by default. Plays only after you turn it on here." checked={cfg.enabled} onCheckedChange={(on) => { if (on) A.unlockSound(); A.setSoundEnabled(on); }} /><A.Slider label="Volume" disabled={!cfg.enabled} value={Math.round(cfg.volume * 100)} onValueChange={(v) => A.setSoundVolume(v / 100)} format={(v) => v + '%'} /><A.Inline gap={2} wrap>{(['tap', 'select', 'toggle-on', 'open', 'success', 'error', 'complete'] as A.Cue[]).map((c) => <A.Button key={c} size="xs" variant="outline" tone="neutral" sound={c} disabled={!cfg.enabled}>{c}</A.Button>)}</A.Inline></A.Stack>;
}

function Showcases({ theme, id }: { theme: A.ThemeConfig; id?: string }) {
  const cur = SHOWCASES.find((s) => s.id === id) ?? SHOWCASES[0];
  const [own, setOwn] = useState(true);
  const [vp, setVp] = useState(cur.width ? String(cur.width) : 'full');
  useEffect(() => setVp(cur.width ? String(cur.width) : 'full'), [cur.id]); // eslint-disable-line
  const t = own ? A.recipe(cur.recipe as any).theme : theme;
  return (
    <div className="g-page">
      <header className="g-page__head"><h1 className="g-page__title">Showcases</h1><p className="aui-muted">Full pages composed only from ArtUI and Articon. Source in <code>examples/</code>.</p></header>
      <A.Tabs value={cur.id} onValueChange={(v) => go('/showcase/' + v)} variant="pill"><A.Tabs.List label="Showcase">{SHOWCASES.map((s) => <A.Tabs.Trigger key={s.id} value={s.id}>{s.title}</A.Tabs.Trigger>)}</A.Tabs.List></A.Tabs>
      <p className="aui-muted" style={{ marginBlock: 12 }}>{cur.description}</p>
      <div className="g-toolbar"><A.SegmentedControl label="Viewport width" size="sm" options={VIEWPORTS} value={vp} onValueChange={setVp} /><A.Switch label={`Use the “${cur.recipe}” recipe`} size="sm" checked={own} onCheckedChange={setOwn} labelPosition="end" /></div>
      <Frame key={cur.id + vp + own} theme={t} width={vp} height={cur.height ?? 920} label={`${cur.title} showcase`}>{cur.render()}</Frame>
    </div>
  );
}

function Overview({ theme, setTheme }: { theme: A.ThemeConfig; setTheme: (t: A.ThemeConfig) => void }) {
  const s = MANIFEST.summary;
  return (
    <div className="g-page g-overview">
      <section className="g-intro">
        <p className="g-intro__kicker">ArtUI 0.1, built with Articon</p>
        <h1 className="g-intro__title">Components that take their whole character from your theme.</h1>
        <p className="g-intro__lead">Pick one of sixty-eight curated palettes and one of fifteen style packs; every component — from a checkbox to a checkout — follows. Contrast is checked for every pair, motion respects the reader, and sound stays off until someone turns it on.</p>
        <div className="g-intro__actions"><A.Button size="lg" href="#/lab">Open the theme lab</A.Button><a href="#/palettes">Browse the palettes</a><a href="#/showcase/saas">See the showcases</a></div>
      </section>
      <A.StatsStrip stats={[{ value: String(s.total), label: 'catalogue names, each with a live demo' }, { value: String(s.byKind.component), label: 'components with their own code' }, { value: String(A.PALETTES.length), label: 'curated palettes, light and dark' }, { value: String(A.STYLE_PACK_NAMES.length), label: 'style packs' }]} />
      <section className="g-palindex" aria-labelledby="pi-title">
        <div className="g-section-head"><h2 id="pi-title">Palettes</h2><p className="aui-muted">Choose one to restyle the whole gallery. <a href="#/palettes">Compare all 68 side by side</a>.</p></div>
        {A.PALETTE_CATEGORIES.map((cat) => (
          <div key={cat} className="g-palindex__group">
            <h3 className="g-palindex__cat">{cat}</h3>
            <ul className="g-palindex__list">{A.PALETTES.filter((p) => p.category === cat).map((p) => (
              <li key={p.slug}><button type="button" className="g-palindex__btn" aria-pressed={theme.paletteId === p.slug} onClick={() => setTheme(A.withPalette(theme, p.slug))}>
                <span className="g-palindex__strip" aria-hidden="true">{[p.colors.bg, p.colors.surface, p.colors.text, p.colors.primary, p.colors.accent, p.colors.accent2].map((c, k) => <span key={k} style={{ background: c }} />)}</span>
                <span className="g-palindex__name">{p.name}</span><span className="g-palindex__mode">{p.mode === 'dark' ? 'Dark' : 'Light'}</span>
              </button></li>
            ))}</ul>
          </div>
        ))}
      </section>
      <section aria-labelledby="sp-title"><div className="g-section-head"><h2 id="sp-title">Style packs</h2><p className="aui-muted">Shape, type, depth, motion and component recipes — independent of colour.</p></div><A.ThemePicker value={theme.style} onValueChange={(v) => setTheme({ ...theme, style: v })} /></section>
    </div>
  );
}

// ── app ────────────────────────────────────────────────────────────────────
export function App() {
  const [theme, setThemeRaw] = useState<A.ThemeConfig>(() => store.get('theme-v2', DEFAULT_THEME));
  const setTheme = (t: A.ThemeConfig) => { setThemeRaw(t); store.set('theme-v2', t); };
  const route = useRoute();
  const [cmd, setCmd] = useState(false);
  const [nav, setNav] = useState(false);
  const [snd, setSnd] = useState(A.getSoundConfig().enabled);
  useEffect(() => { const off = A.linkArticon({ configure: aConfigure as any, subscribe: aSubscribe as any, getConfig: aGetConfig as any }); const off2 = A.subscribeSound((c) => setSnd(c.enabled)); return () => { off(); off2(); }; }, []);
  useEffect(() => { aSetMotion(theme.motion?.preference === 'auto' || !theme.motion?.preference ? 'system' : 'reduce'); }, [theme.motion?.preference]);
  const cats = useMemo(() => { const m = new Map<string, number>(); ITEMS.forEach((i) => m.set(i.category, (m.get(i.category) ?? 0) + 1)); return [...m.entries()]; }, []);
  const [, page, arg] = route.split('/');
  const docNames = useMemo(() => Object.keys(DEMOS).sort(), []);
  const sections = [
    { items: [{ label: 'Overview', icon: Home, href: '#/', current: !page }, { label: 'Theme lab', icon: Sparkles, href: '#/lab', current: page === 'lab' }, { label: 'Palettes', icon: Sparkles, href: '#/palettes', badge: A.PALETTES.length, current: page === 'palettes' }, { label: 'Showcases', icon: Book, href: '#/showcase/saas', current: page === 'showcase' }, { label: 'Coverage', icon: ChartBar, href: '#/coverage', current: page === 'coverage' }] },
    { label: 'Categories', items: cats.map(([c, n]) => ({ label: c.replace(/,.*$/, '').replace(/ and .*$/, ''), href: `#/cat/${encodeURIComponent(c)}`, badge: n, current: page === 'cat' && decodeURIComponent(arg ?? '') === c, icon: Folder })) },
  ];
  const cmds: A.Command[] = [...ITEMS.filter((i) => i.kind !== 'planned').map((i) => ({ id: 'c-' + i.name, label: i.name, group: 'Components', keywords: [i.category, i.of ?? ''], description: i.of ? `${i.kind} of ${i.of}` : i.category.split(',')[0], onRun: () => go('/c/' + i.name) })), ...SHOWCASES.map((s) => ({ id: 's-' + s.id, label: s.title, group: 'Showcases', onRun: () => go('/showcase/' + s.id) })), { id: 'lab', label: 'Theme lab', group: 'Pages', onRun: () => go('/lab') }, { id: 'palettes', label: 'Palettes', group: 'Pages', onRun: () => go('/palettes') }, ...A.PALETTES.map((p) => ({ id: 'p-' + p.slug, label: p.name, group: 'Palettes', keywords: [p.category, p.mode, p.bestFor], description: `${p.mode} · ${p.category}`, onRun: () => setTheme(A.withPalette(theme, p.slug)) }))];
  const sidebar = <A.Sidebar label="Gallery" header={<a href="#/" className="g-brand"><span className="g-brand__mark" aria-hidden="true" />ArtUI</a>} sections={sections} onNavigate={() => setNav(false)} footer={<p className="aui-muted g-side-foot">{docNames.length} live demos</p>} />;
  return (
    <A.ThemeRoot theme={theme} className="g-root">
      <A.ToastProvider>
        <A.SkipLink href="#main" />
        <A.DashboardShell sidebar={sidebar}
          topbar={<A.DashboardTopbar onMenu={() => setNav(true)} title={<span className="g-topbar-title">Component gallery</span>}
            search={<A.Button variant="outline" tone="neutral" fullWidth icon={Search} iconEnd={<kbd className="aui-kbd">⌘K</kbd>} onClick={() => setCmd(true)} className="g-searchbtn">Find a component…</A.Button>}
            actions={<>
              <A.SegmentedControl label="Colour mode" size="sm" iconOnly value={theme.mode ?? 'light'} onValueChange={(m) => setTheme({ ...theme, mode: m as A.Mode })} options={[{ value: 'light', label: 'Light', icon: Sun }, { value: 'dark', label: 'Dark', icon: Moon }, { value: 'system', label: 'System', icon: Monitor }]} />
              <PaletteSelect theme={theme} setTheme={setTheme} className="g-palselect" />
              <A.NativeSelect label="Style pack" hideLabel size="sm" value={theme.style} onChange={(e) => setTheme({ ...theme, style: e.target.value as A.StylePack })} options={A.STYLE_PACK_NAMES.map((n) => ({ value: n, label: A.STYLE_PACKS[n].label }))} className="g-packselect" />
              <A.IconButton label="Interface sound" aria-pressed={snd} icon={snd ? Volume2 : VolumeX} sound="off" onClick={() => { if (!snd) A.unlockSound(); A.setSoundEnabled(!snd); }} />
              <A.IconButton label="Theme settings" icon={Settings} href="#/lab" />
            </>} />}>
          <div className="g-main">
            {!page && <Overview theme={theme} setTheme={setTheme} />}
            {page === 'lab' && <ThemeLab theme={theme} setTheme={setTheme} />}
            {page === 'coverage' && <Coverage />}
            {page === 'palettes' && <PalettesPage theme={theme} setTheme={setTheme} />}
            {page === 'cat' && <CategoryPage cat={decodeURIComponent(arg ?? '')} />}
            {page === 'c' && <ComponentPage key={arg} name={arg ?? ''} theme={theme} />}
            {(page === 'showcase' || page === 'showcases') && <Showcases theme={theme} id={arg} />}
            {page && !['lab', 'coverage', 'cat', 'c', 'showcase', 'showcases', 'palettes'].includes(page) && <NotFound />}
          </div>
        </A.DashboardShell>
        <A.Drawer open={nav} onOpenChange={setNav} side="left" size="sm" title="Navigation" className="g-navdrawer">{sidebar}</A.Drawer>
        <A.CommandPalette open={cmd} onOpenChange={setCmd} commands={cmds} placeholder="Search 850+ components, showcases…" title="Find in gallery" />
      </A.ToastProvider>
    </A.ThemeRoot>
  );
}
