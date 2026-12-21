// Standalone template preview for QA screenshots and axe: one template, full window, no gallery shell.
//   node scripts/preview.mjs qa/template-preview.tsx <outDir>   then open <outDir>/index.html?t=<slug>
// Query (mirrors the site's S-15 preview): t=<slug> palette=<slug> mode=light|dark pack=<style pack>
//   motion=<personality>|reduced|none  sound=on|off (default off: the 'silent' policy)
import { createRoot } from 'react-dom/client';
import * as A from '../src';
import { TEMPLATE_SLUGS, loadTemplate, type TemplateSlug } from '../src/templates';

const q = new URLSearchParams(location.search);
const slug = (q.get('t') ?? 'saas-landing') as TemplateSlug;
if (!TEMPLATE_SLUGS.includes(slug)) throw new Error(`Unknown template "${slug}"`);

const { meta, default: Page } = await loadTemplate(slug);
const palette = q.get('palette') && A.getPalette(q.get('palette')!) ? q.get('palette')! : meta.recommendedPalettes[0]!;
const mode = q.get('mode') === 'dark' ? 'dark' : q.get('mode') === 'light' ? 'light' : undefined;
const pack = (A.STYLE_PACK_NAMES as string[]).includes(q.get('pack') ?? '') ? (q.get('pack') as A.StylePack) : meta.stylePack;
const motion = q.get('motion');
const base: Partial<A.ThemeConfig> = {
  style: pack, ...meta.theme,
  motion: motion === 'reduced' || motion === 'none' ? { preference: motion } : motion ? { personality: motion as A.MotionPersonality } : { personality: 'calm' },
  sound: { policy: q.get('sound') === 'on' ? 'optional' : 'silent' },
};
const theme = A.withPalette(base, palette, mode ? { mode } : undefined);

// Like the exported starters: tokens on :root and the canvas colour on <body>, so nothing outside the root is white.
const rootCss = document.createElement('style');
rootCss.textContent = A.themeToCSS(A.resolveTheme(theme)) + 'body{margin:0;background:var(--aui-c-canvas);color:var(--aui-c-text)}';
document.head.append(rootCss);
document.documentElement.lang = meta.lang;
document.title = `${meta.name} · ArtUI template preview`;
const fill = meta.layout === 'page' ? { minHeight: '100dvh' } : { height: '100dvh' };
createRoot(document.getElementById('root')!).render(
  <A.ThemeRoot theme={theme} lang={meta.lang} style={fill} data-template={slug} data-palette={palette} data-mode={theme.mode}>
    <Page />
  </A.ThemeRoot>,
);
