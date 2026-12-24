// Live-demo frame (S-08), rendered only inside /frame/component (noindex, not a content page).
// The ArtUI gallery's demos cover every component but import the whole library, so they live in this one shared,
// cached page instead of 669 content pages (S-38 JS budget); each detail page embeds it in a lazy <iframe>.
// The gallery demos and ThemeRoot come from the same ArtUI source modules, so they share one theme context.
// Protocol (same origin only): parent → frame {type:'artui-demo', palette, mode, pack} or {type:'artui-theme', config}
// (Theme Lab: a full ThemeConfig); frame → parent {type:'artui-demo-ready'|'artui-demo-size'|'artui-demo-error', h?}.
// `?sheet=1` renders the Theme Lab component sheet (S-16: a fixed page of 24 components) instead of one demo.
// `?set=<shelf>` (PRESS-IT.md §6.4, the /components live moment): several demos in this one frame, each laid exactly over
// its tile's picture. The parent sends {type:'artui-set', boxes} (demo name, the picture's crop x/y/w/h in a stage sw px
// wide, where it sits in the frame, its scale) and gets {type:'artui-set-ready'} once they are painted.
import { Component, startTransition, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { DEMOS } from '../../../../packages/artui/gallery/demos.tsx';
import { ThemeRoot, withPalette, type ThemeConfig } from '../../../../packages/artui/src/index.ts';
import { DEMO_PACK } from '../config/demo.ts';
import { BRANDS, brandConfig, type StyledBrand } from '../theme/brands.ts';
import { SITE_THEME_BASE, siteConfig } from '../theme/site-theme.ts';
import { readPrefs } from '../lib/prefs.ts';

type Pack = NonNullable<ThemeConfig['style']>;
interface State { name: string; palette: string; mode: 'light' | 'dark'; pack: Pack; config?: ThemeConfig; boxes?: SetBox[] }
interface SetBox { name: string; x: number; y: number; w: number; h: number; sw: number; left: number; top: number; scale: number }
const SHEET = ['Button', 'IconButton', 'TextField', 'Select', 'Combobox', 'Checkbox', 'Switch', 'RadioGroup', 'Slider', 'SegmentedControl',
  'Tabs', 'Badge', 'Tag', 'Alert', 'ProgressBar', 'Avatar', 'Card', 'StatCard', 'Breadcrumbs', 'Pagination', 'Accordion', 'DataTable', 'PricingCard', 'Toast'];
// The site's brand (lib/brand.ts keeps it in localStorage). The frame reads it itself and follows it through the `storage`
// event, which the browser sends to every other document of this origin: the embedding page needs no extra message.
const brandOn = (): StyledBrand | null => { try { const id = (JSON.parse(localStorage.getItem('artui:brand') ?? '{}') as { id?: string }).id; return id && id in BRANDS ? (id as StyledBrand) : null; } catch { return null; } };
const post = (msg: Record<string, unknown>) => parent !== window && parent.postMessage(msg, location.origin);

class Boundary extends Component<{ children: ReactNode; fallback: string }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { post({ type: 'artui-demo-error' }); }
  render() { return this.state.failed ? <p className="demo-frame__error">{this.props.fallback}</p> : this.props.children; }
}

export default function DemoFrame({ errorText }: { errorText: string }) {
  const [st, setSt] = useState<State | null>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    // Every update here renders a whole demo (or the Theme Lab sheet) on the main thread the embedding page shares. In
    // a transition React renders it in short slices and lets the browser in between, so the page stays responsive while
    // the demo appears or a Theme Lab slider moves (S-38 TBT: unsliced, the first demo was one 110 ms task at a 6× CPU
    // slowdown).
    startTransition(() => setSt({ name: q.get('name') ?? '', palette: q.get('palette') ?? 'site', mode: q.get('mode') === 'dark' ? 'dark' : 'light', pack: (q.get('pack') ?? DEMO_PACK) as Pack }));
    const on = (e: MessageEvent) => {
      if (e.origin !== location.origin) return;
      if (e.data?.type === 'artui-set') { const boxes = e.data.boxes as SetBox[]; startTransition(() => setSt((s) => (s ? { ...s, boxes } : s))); return; }
      if (e.data?.type === 'artui-theme') { const config = e.data.config as ThemeConfig; startTransition(() => setSt((s) => (s ? { ...s, config } : s))); return; }
      if (e.data?.type !== 'artui-demo') return;
      const { palette, mode, pack } = e.data as Partial<State>;
      startTransition(() => setSt((s) => (s ? { ...s, ...(palette ? { palette } : {}), ...(mode ? { mode } : {}), ...(pack ? { pack } : {}) } : s)));
    };
    addEventListener('message', on);
    return () => removeEventListener('message', on);
  }, []);
  const [brand, setBrand] = useState<StyledBrand | null>(brandOn);
  useEffect(() => {
    const on = (e: StorageEvent) => { if (e.key === 'artui:brand') startTransition(() => setBrand(brandOn())); };
    addEventListener('storage', on);
    return () => removeEventListener('storage', on);
  }, []);
  // A brand is also a key shape (corners, sheen, gloss, bounce): the pack reads those from :root, as the site's keys do.
  const branded = brand && st && !st.config && st.palette === 'site' ? brand : null;
  useLayoutEffect(() => {
    if (!branded) return;
    const keys = Object.entries(BRANDS[branded].key);
    for (const [k, v] of keys) document.documentElement.style.setProperty(k, v);
    return () => { for (const [k] of keys) document.documentElement.style.removeProperty(k); };
  }, [branded]);
  // Ready and the first size wait for the demo's fonts: a first layout in a fallback font has another height, and the
  // parent would resize the frame twice (the page below it jumps). Layout is forced first so the fonts start loading.
  useLayoutEffect(() => {
    const el = box.current;
    if (!st || !el) return;
    let live = true;
    let ro: ResizeObserver | undefined;
    const size = () => post({ type: 'artui-demo-size', h: Math.ceil(el.getBoundingClientRect().height) });
    el.getBoundingClientRect();
    requestAnimationFrame(() => document.fonts.ready.then(() => {
      if (!live) return;
      size();
      post({ type: 'artui-demo-ready' });
      ro = new ResizeObserver(size);
      ro.observe(el);
    }));
    return () => { live = false; ro?.disconnect(); };
  }, [st?.name]);
  // Set mode: tell the parent once the boxes it sent are painted in their fonts, so it can show the frame over them.
  const names = st?.boxes?.map((b) => b.name).join() ?? '';
  useEffect(() => {
    if (!names) return;
    let live = true;
    void document.fonts.ready.then(() => requestAnimationFrame(() => requestAnimationFrame(() => { if (live) post({ type: 'artui-set-ready' }); })));
    return () => { live = false; };
  }, [names]);
  if (!st) return null;
  const set = new URLSearchParams(location.search).get('set');
  const sheet = st.name === '' && new URLSearchParams(location.search).get('sheet') === '1';
  const embedded = parent !== window;
  const demo = DEMOS[st.name];
  const prefs = readPrefs();
  // S-08 states: reduced-motion → motion.preference 'reduced'; sound-on → policy 'optional', otherwise 'silent'.
  // palette 'site': the site's own colours (cobalt-citrus with the v2 light and dark sets, site-theme.ts), which no
  // registry palette gives in dark mode; any other slug is that palette as it ships.
  const base = { ...SITE_THEME_BASE, style: st.pack, ...(st.pack === DEMO_PACK ? { typography: { ...SITE_THEME_BASE.typography, numeric: 'proportional' as const } } : {}) };
  const theme: ThemeConfig = st.config ?? {
    ...(branded ? { ...brandConfig(branded, st.mode), style: st.pack, typography: base.typography } : st.palette === 'site' ? siteConfig(base, st.mode) : withPalette(base, st.palette, { mode: st.mode })),
    mode: st.mode,
    motion: { ...SITE_THEME_BASE.motion!, preference: prefs.motion === 'reduce' ? 'reduced' : 'auto' },
    sound: { policy: prefs.sound ? 'optional' : 'silent' },
  } as ThemeConfig;
  return (
    <div ref={box} className="demo-frame">
      <ThemeRoot theme={theme} mode={st.config?.mode ?? st.mode} className={`demo-frame__root${sheet ? ' demo-frame__root--sheet' : ''}${set ? ' demo-frame__root--set' : ''}`}>
        {set ? (
          (st.boxes ?? []).filter((b) => DEMOS[b.name]).map((b) => (
            <div key={b.name} className="demo-set__clip" style={{ left: b.left, top: b.top, width: b.w * b.scale, height: b.h * b.scale }}>
              <div className="demo-set__one" style={{ width: b.sw, transform: `scale(${b.scale}) translate(${-b.x}px, ${-b.y}px)` }}>
                <Boundary fallback={errorText}>
                  <div className={`demo-frame__stage${DEMOS[b.name]!.wide ? ' demo-frame__stage--wide' : ''}`}>{DEMOS[b.name]!.render()}</div>
                </Boundary>
              </div>
            </div>
          ))
        ) : sheet && embedded && !st.config ? null : sheet ? (
          // In Theme Lab the sheet waits for the lab's theme and is drawn once in it: drawn first in the site's theme, it
          // reflowed when the lab's arrived (CLS 0.1 on phones) and cost a second full render.
          <div className="demo-sheet">
            {SHEET.filter((n) => DEMOS[n]).map((n) => (
              <section key={n} className={`demo-sheet__cell${DEMOS[n]!.wide ? ' demo-sheet__cell--wide' : ''}`} aria-label={n}>
                <p className="demo-sheet__name">{n}</p>
                <Boundary fallback={errorText}>{DEMOS[n]!.render()}</Boundary>
              </section>
            ))}
          </div>
        ) : (
          <Boundary key={st.name} fallback={errorText}>
            {demo ? <div className={`demo-frame__stage${demo.wide ? ' demo-frame__stage--wide' : ''}`} data-press={demo.press} data-stage={demo.stage}>{demo.render()}</div> : <p className="demo-frame__error">{errorText}</p>}
          </Boundary>
        )}
      </ThemeRoot>
    </div>
  );
}
