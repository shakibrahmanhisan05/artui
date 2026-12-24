// S-15 (client:only: the query string decides what it shows). Reads ?palette=&mode=&pack=&motion=&sound=, and inside a
// frame follows the parent: {type:'artui-demo', palette, mode, pack} from S-14, {type:'artui-theme', config} from the
// Theme Lab. Reports 'artui-demo-ready' | 'artui-demo-error'. On its own it shows the floating bar.
// Its ArtUI is a copy of its own (templateCopy in astro.config.mjs), so content pages don't carry what the templates use.
import { DEMO_PACK } from '../config/demo.ts';
import { startTransition, useEffect, useLayoutEffect, useMemo, useState, type ComponentType } from 'react';
import { IconButton, NativeSelect, SegmentedControl, STYLE_PACK_NAMES, ThemeRoot, configureSound, glyphs, withPalette, type ThemeConfig } from '@tarunno/artui';
import { loadTemplate, type TemplateModule, type TemplateSlug } from '@tarunno/artui/templates';
import { DEFAULT_VOLUME } from '../lib/display.ts';
import { readPrefs } from '../lib/prefs.ts';
import { SITE_PALETTE } from '../theme/site-theme.ts';
import { rootCSS, templateTheme } from '../theme/template-theme.ts';

interface Props {
  slug: string; palettes: { slug: string; name: string; mode: 'light' | 'dark' }[];
  s: Record<'back' | 'hide' | 'palette' | 'mode' | 'light' | 'dark' | 'error', string>;
  /** /bn/templates/{slug}/preview: the two Bangladesh templates in Bangla (PRESS-IT.md §7). */
  locale?: 'en' | 'bn';
}
type Mode = 'light' | 'dark';
interface State { palette: string; mode: Mode; pack?: ThemeConfig['style'] }
const framed = () => window.top !== window;
/**
 * Starts the fonts the template's root CSS names and waits for them (1.2 s at most). The page is empty until the template
 * renders, so waiting here means its first paint already has the right fonts: no swap, no jump.
 */
function fontsFor(css: string, lang: string): Promise<unknown> {
  if (!document.fonts) return Promise.resolve();
  const v = (n: string) => css.match(new RegExp(`--aui-${n}:\\s*([^;}]+)`))?.[1]?.trim();
  const text = lang === 'bn' ? 'Aa অআক' : 'Aa';
  const loads = ([['font-body', 'fw-body'], ['font-body', 'fw-strong'], ['font-ui', 'fw-ui'], ['font-display', 'fw-display']] as const)
    .map(([f, w]) => [v(f), v(w) ?? '400'] as const)
    .filter(([f]) => f)
    .map(([f, w]) => document.fonts.load(`${w} 16px ${f}`, text).catch(() => []));
  return Promise.race([Promise.all(loads), new Promise((r) => setTimeout(r, 1200))]);
}
const post = (type: string) => { if (framed()) parent.postMessage({ type }, location.origin); };

export default function TemplatePreview({ slug, palettes, s, locale }: Props) {
  const nativeMode = (p: string) => palettes.find((x) => x.slug === p)!.mode;
  const [st, setSt] = useState<State>(() => {
    const q = new URLSearchParams(location.search);
    const palette = palettes.find((p) => p.slug === q.get('palette'))?.slug ?? palettes[0]!.slug;
    const mode = q.get('mode');
    const pack = q.get('pack') as State['pack'];
    return { palette, mode: mode === 'dark' || mode === 'light' ? mode : nativeMode(palette), ...(pack && (STYLE_PACK_NAMES as readonly string[]).includes(pack) ? { pack } : {}) };
  });
  const [config, setConfig] = useState<ThemeConfig>();
  const [mod, setMod] = useState<TemplateModule | 'failed'>();
  const [bar, setBar] = useState(() => !framed());
  const opts = useMemo(() => {
    const q = new URLSearchParams(location.search);
    const p = readPrefs();
    return { reduce: q.get('motion') === 'reduce' || p.motion === 'reduce', sound: q.get('sound') === '1' || p.sound === true, volume: (p.volume ?? DEFAULT_VOLUME) / 100 };
  }, []);

  useEffect(() => {
    configureSound({ enabled: opts.sound, volume: opts.volume });
    // In a frame this page shares the parent's main thread (same origin). Rendering in a transition lets React yield
    // every few milliseconds, so the parent keeps scrolling smoothly while the template starts or changes theme.
    const fonts = fontsFor(document.getElementById('tpl-root')?.textContent ?? '', document.documentElement.lang);
    Promise.all([loadTemplate(slug as TemplateSlug), fonts])
      .then(([m]) => startTransition(() => setMod(m)), () => { setMod('failed'); post('artui-demo-error'); });
    const on = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.source !== parent) return;
      if (e.data?.type === 'artui-theme') startTransition(() => setConfig(e.data.config as ThemeConfig));
      if (e.data?.type === 'artui-demo') {
        const { palette, mode, pack } = e.data as Partial<State>;
        startTransition(() => setSt((v) => ({ ...v, ...(palette ? { palette } : {}), ...(mode ? { mode } : {}), ...(pack ? { pack } : {}) })));
      }
    };
    addEventListener('message', on);
    return () => removeEventListener('message', on);
  }, []);

  const theme = useMemo(() => {
    if (!mod || mod === 'failed') return null;
    if (config) return { ...config, typography: { ...mod.meta.theme?.typography, ...config.typography } } as ThemeConfig;
    return templateTheme(mod.meta, st.palette, { ...opts, mode: st.mode, pack: st.pack });
  }, [mod, config, st, opts]);
  useLayoutEffect(() => { if (theme) document.getElementById('tpl-root')!.textContent = rootCSS(theme); }, [theme]);
  useEffect(() => { if (theme) post('artui-demo-ready'); }, [!!theme]);
  // On its own page the URL keeps the choice, so it can be shared.
  useEffect(() => {
    if (framed()) return;
    const u = new URL(location.href);
    u.searchParams.set('palette', st.palette);
    u.searchParams.set('mode', st.mode);
    history.replaceState(null, '', u);
  }, [st]);

  if (mod === 'failed') return <p className="tpl-failed" lang="en">{s.error}</p>;
  if (!mod || !theme) return null;
  const Page = mod.default as ComponentType<{ locale?: 'en' | 'bn' }>;
  const room = bar ? 'calc(100dvh - 56px)' : '100dvh';
  return (
    <>
      <ThemeRoot theme={theme} lang={locale ?? mod.meta.lang} data-template={slug} style={mod.meta.layout === 'page' ? { minHeight: room } : { height: room }}>{locale ? <Page locale={locale} /> : <Page />}</ThemeRoot>
      {bar && (
        <div className="tpl-bar" lang={locale ?? 'en'}>
          <ThemeRoot theme={withPalette({ style: DEMO_PACK }, SITE_PALETTE[st.mode], { mode: st.mode })} className="tpl-bar__root">
            <div className="tpl-bar__in">
              <a className="tpl-bar__back" href={locale === 'bn' ? '/bn' : `/templates/${slug}`}><glyphs.ArrowLeft size={16} /><span>{s.back}</span></a>
              <NativeSelect size="sm" aria-label={s.palette} value={st.palette} onChange={(e) => setSt({ ...st, palette: e.target.value, mode: nativeMode(e.target.value) })}
                options={palettes.map((p) => ({ value: p.slug, label: p.name }))} />
              <SegmentedControl size="sm" label={s.mode} value={st.mode} onValueChange={(m) => setSt({ ...st, mode: m as Mode })} options={[{ value: 'light', label: s.light }, { value: 'dark', label: s.dark }]} />
              <IconButton size="sm" label={s.hide} hint icon={<glyphs.Close size={16} />} onClick={() => setBar(false)} />
            </div>
          </ThemeRoot>
        </div>
      )}
    </>
  );
}
