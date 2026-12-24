// The v2 home's data (PRESS-IT.md §6.2), for `/` and `/bn` alike (§6.8: same keys, layout and dashboard; only the words
// change). Everything here runs at build time.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { getImage } from 'astro:assets';
import surfacesCss from '@tarunno/artui/styles/surfaces.css?raw';
import chartsCss from '@tarunno/artui/styles/charts.css?raw';
import dataCss from '@tarunno/artui/styles/data.css?raw';
import moreCss from '@tarunno/artui/styles/more.css?raw';
import { AGENT_CLIENTS, INSTALL } from 'registry/install';
import HomeDashboard from '../components/home/HomeDashboard.tsx';
import { classesIn, subsetCss } from './css-subset.ts';
import { PALETTE_KEYS, TEMPLATE_PICKS, board, iconPaths, sample } from './home-data.ts';
import { templateShot } from './template-shots.ts';
import { t, type Key as CopyKey, type Lang } from '../i18n/index.ts';
import { icons, palette, templates } from './registry.ts';
import { SITE_SWATCH } from '../theme/site-theme.ts';

// The dashboard: real ArtUI components rendered here and never hydrated. Its one <main> becomes a <div> (the page
// has its own), and only the CSS rules its markup can match are inlined (lib/css-subset.ts).
let made: { dash: string; css: string } | undefined;
export function homeDashboard() {
  if (made) return made;
  const dash = renderToStaticMarkup(createElement(HomeDashboard))
    .replace(/<main([^>]*)>/, (_m, a: string) => `<div${a.replace(/ id="main"| tabindex="-1"/g, '')}>`)
    .replace('</main>', '</div>');
  const used = classesIn(dash);
  used.add('aui-root');
  // This <style> comes before the site's stylesheet in <head>, and the first mention of a layer fixes its rank: name the
  // site's order first (styles/site.css), or artui.components would rank under artui.base and lose to its link colour.
  const css = ['@layer artui.base, artui.components, artui.recipes, site;', ...[surfacesCss, chartsCss, dataCss, moreCss].map((c) => subsetCss(c, used))].join('\n');
  made = { dash, css };
  return made;
}

type Swatch = { slug: string; name: string; mode: 'light' | 'dark' | 'both'; colors: readonly string[] };

export async function homeData(lang: Lang) {
  const tl = (k: CopyKey, v: Record<string, string | number> = {}) => t(k, v, lang);
  const label = new Map(icons().map((i) => [i.name, i.displayName]));
  const swatch = (slug: string): Swatch => {
    const p = palette(slug);
    return { slug, name: p.name, mode: p.mode === 'dark' ? 'dark' : 'light', colors: [p.colors.bg, p.colors.surface_raised, p.colors.primary, p.colors.accent] };
  };
  const pals: Swatch[] = [
    { slug: '', name: tl('home.looks.site'), mode: 'light', colors: SITE_SWATCH.light.map((c, i) => `var(--site-sw${i + 1}, ${c})`) },
    { slug: '', name: tl('home.looks.site'), mode: 'dark', colors: SITE_SWATCH.dark.map((c, i) => `var(--site-sw${i + 1}, ${c})`) },
    ...PALETTE_KEYS.light.slice(1).map(swatch),
    ...PALETTE_KEYS.dark.slice(1).map(swatch),
  ];
  // The sample sketch, the clean icon it snaps into, and the matches the real matcher gives it.
  const sketch = sample();
  const best = sketch.matches[0]!;
  // Templates: phone pictures on phones, the wide ones beside each other on wide screens.
  const tpls = await Promise.all(TEMPLATE_PICKS.map(async (slug, i) => {
    const tp = templates().find((x) => x.slug === slug)!;
    const phone = await getImage({ src: templateShot(slug, 'phone')!, width: 390, densities: [1, 2], format: 'webp' });
    const wide = await getImage({ src: templateShot(slug, 'desktop')!, width: i ? 520 : 800, densities: [1, 2], format: 'webp' });
    return { slug, name: tp.name, phone, wide };
  }));
  // The agent command, on three lines for Claude Code; the other clients as they are.
  const CODE: Record<string, string> = { 'claude-code': INSTALL.claudeCode, codex: INSTALL.codex, cursor: INSTALL.cursorJson, generic: INSTALL.otherRemoteJson, local: INSTALL.local };
  const ORDER = ['claude-code', 'codex', 'cursor', 'generic', 'local'];
  const clients = AGENT_CLIENTS.filter((c) => c.shown && CODE[c.id])
    .sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id))
    .map((c) => ({ id: c.id, code: CODE[c.id]!, name: c.id === 'generic' ? tl('home.agent.generic') : tl(`agents.tab.${c.tab}` as CopyKey) }));
  return {
    label, keys: board(), pals, palNames: Object.fromEntries(pals.filter((p) => p.slug).map((p) => [p.slug, p.name])),
    sketch, best, bestPaths: iconPaths(best.name), tpls, clients, claudeLines: INSTALL.claudeCode.split(/ (?=--transport|https:)/),
    send: { title: 'ArtUI', copied: tl('home.send.copied'), failed: tl('home.send.fail') },
  };
}
