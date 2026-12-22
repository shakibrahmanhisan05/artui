// Site theme (design-reference §1, v2 "Press it", PRESS-IT.md §4.1), computed at build time with ArtUI's own engine.
// Light = ArtUI `cobalt-citrus` with the accent raised to the films' yellow; dark = the site's own set (cobalt-citrus has
// no dark partner and the derived one is almost black). Mona Sans / Martian Mono (§4.2). Emits plain CSS custom
// properties (no runtime JS). This file and design-reference.md are the only places for hex values on the site.
import { resolveTheme, withPalette, type ThemeConfig } from '@tarunno/artui';

export const SITE_PALETTE = { light: 'cobalt-citrus', dark: 'cobalt-citrus' } as const;
/** `<meta name="theme-color">` (S-36): the canvas of each mode. */
export const SITE_CANVAS = { light: '#F7FAFF', dark: '#0B1430' } as const;
/** The home page's palette keys (PRESS-IT.md §6.2): the site's own colours, for the key that brings them back
 *  (canvas, surface, primary, accent). */
export const SITE_SWATCH = { light: ['#F7FAFF', '#FFFFFF', '#1D4ED8', '#F2C811'], dark: ['#0B1430', '#131F45', '#8FB0FF', '#F2C811'] } as const;
/** `/bn*` (design-reference §1): unchanged in v2. */
export const BN_PALETTE = { light: 'dhaka-rickshaw-art', dark: 'monsoon-teal-marigold' } as const;
/** Bangla faces (ADR-17). Both carry their own Latin, so mixed text needs no second font. */
const BN_TYPE = {
  display: '"Noto Serif Bengali", ui-serif, Georgia, serif',
  body: '"Hind Siliguri", system-ui, sans-serif',
  ui: '"Hind Siliguri", system-ui, sans-serif',
  code: 'ui-monospace, "Cascadia Mono", Menlo, monospace',
};
const LATIN_TYPE = {
  display: '"Mona Sans Variable", system-ui, sans-serif',
  body: '"Mona Sans Variable", system-ui, sans-serif',
  ui: '"Mona Sans Variable", system-ui, sans-serif',
  code: '"Martian Mono Variable", ui-monospace, monospace',
};

export const SITE_THEME_BASE: Partial<ThemeConfig> = {
  name: 'artui-site',
  style: 'clean-minimal',
  typography: {
    ...LATIN_TYPE,
    displayWeight: 760, displayTracking: -0.02, displayLineHeight: 1.07,
    bodyWeight: 450, uiWeight: 560, strongWeight: 640, lineHeight: 1.5625, // 16/25
    labelCase: 'none', numeric: 'tabular',
  },
  density: 'comfortable',
  motion: { personality: 'precise', intensity: 'standard', preference: 'auto' },
  // ArtUI's `optional` policy: cues play only after the visitor turns sound on.
  sound: { policy: 'optional' },
};

/** The v2 colours (PRESS-IT.md §4.1). Light keeps cobalt-citrus except the accent: its `#EAB308` reads brown in large
 *  areas, so the site raises it to the films' citrus. Coral needs near-black ink (white fails contrast on it). */
const LIGHT = {
  palette: { accent: '#F2C811' },
  colors: { accentFg: '#14213D', accent2: '#E4572E', accent2Fg: '#111418' },
};
const DARK = {
  palette: { brand: '#8FB0FF', accent: '#F2C811', canvas: '#0B1430', surface: '#131F45', text: '#F4F7FF', muted: '#AEBCE0', border: '#2B3B70' },
  colors: { surfaceElevated: '#1B2A5A', borderStrong: '#7186C4', brandFg: '#0B1430', accentFg: '#0B1430', accent2: '#FF7A59', accent2Fg: '#111418' },
};
/** The site's own theme config: cobalt-citrus plus the v2 overrides, light and dark. */
export function siteConfig(base: Partial<ThemeConfig>, mode: 'light' | 'dark'): ThemeConfig {
  const c = withPalette(base, SITE_PALETTE.light, { mode });
  return {
    ...c,
    palette: { ...c.palette!, ...LIGHT.palette },
    colors: { ...c.colors, ...LIGHT.colors },
    darkPalette: { ...c.palette!, ...DARK.palette },
    darkColors: { ...DARK.colors },
  };
}

/** Section floors (PRESS-IT.md §4.1): the hero is cobalt for everyone; a tried palette swaps in its own primary
 *  (light) or its canvas mixed with 12 % primary (dark), in home.css. */
// `--site-shot-canvas`: the canvas the component pictures were taken on (scripts/shots-components.mjs, palette 'site'),
// so a tile's picture box matches its picture; the pictures don't follow Shuffle (PRESS-IT.md §6.4) and neither does it.
const FLOORS = {
  light: { '--site-floor-hero': '#1D4ED8', '--site-floor-navy': '#14213D', '--site-shot-canvas': SITE_CANVAS.light },
  dark: { '--site-floor-hero': '#1B3FA8', '--site-floor-navy': '#0B1430', '--site-shot-canvas': SITE_CANVAS.dark },
};
/** `/draw` (PRESS-IT.md §6.3): film 2's paper, ink and pencil. A tried palette replaces it (draw.css). */
const DRAW = {
  '--draw-paper': '#F6F8FB', '--draw-grid': '#DCE3EE', '--draw-ink': '#17171D', '--draw-pencil': '#FF4FA0', '--draw-cherry': '#E3221A',
  '--draw-bubblegum': '#FFA3D1', '--draw-acid': '#F4F13B', '--draw-sky': '#8BE0FF', '--draw-orange': '#FF5B2E',
};

const SYSTEM_TYPE = {
  display: 'system-ui, sans-serif', body: 'system-ui, sans-serif', ui: 'system-ui, sans-serif', code: 'ui-monospace, monospace',
};
const fonts = (f: Record<string, string>) => Object.entries(f).map(([k, v]) => `--aui-font-${k}:${v}`).join(';');

const decl = (v: Record<string, string>) => Object.entries(v).map(([k, val]) => `${k}:${val}`).join(';');

export function siteThemeCSS(lang: 'en' | 'bn' = 'en'): { css: string; attrs: Record<string, string> } {
  if (lang === 'bn') {
    const base = { ...SITE_THEME_BASE, typography: BN_TYPE }; // /bn keeps the v1 Bangla type (PRESS-IT.md §6.8)
    const light = resolveTheme(withPalette(base, BN_PALETTE.light, { mode: 'light' }));
    const dark = resolveTheme(withPalette(base, BN_PALETTE.dark, { mode: 'dark' }));
    return pack(light, dark, [`:root:root:root{${fonts(BN_TYPE)}}`]);
  }
  const light = resolveTheme(siteConfig(SITE_THEME_BASE, 'light'));
  const dark = resolveTheme(siteConfig(SITE_THEME_BASE, 'dark'));
  return pack(light, dark, []);
}

function pack(light: ReturnType<typeof resolveTheme>, dark: ReturnType<typeof resolveTheme>, extra: string[]) {
  const css = [
    `:root{${decl(light.shared)};${decl(light.light)};${decl(FLOORS.light)};${decl(DRAW)}}`,
    `:root[data-mode="dark"]{${decl(dark.dark)};${decl(FLOORS.dark)}}`,
    `@media (prefers-color-scheme: dark){:root[data-mode="system"]{${decl(dark.dark)};${decl(FLOORS.dark)}}}`,
    // A tried palette (paletteThemeCSS, `:root:root`) carries the Latin type tokens: Bangla pages keep their own faces.
    ...extra,
    // S-00 low-data: system fonts, so no web font downloads. Must outrank the unlayered token rules above, which is why
    // it lives here and not in site.css (`@layer site` loses to unlayered styles).
    `:root:root:root:root[data-lowdata="true"]{${fonts(SYSTEM_TYPE)}}`,
  ].join('\n');
  const { ['data-aui-mode']: _mode, ...attrs } = light.attrs;
  return { css, attrs };
}

/** One palette applied to the site (S-10 "Try on this site"): light and dark sets of that palette, same pack/type/motion.
 *  `:root:root` outranks the build-time `:root` rules, so removing the injected <style> restores the ArtUI theme. */
export function paletteThemeCSS(slug: string): string {
  const r = resolveTheme(withPalette(SITE_THEME_BASE, slug));
  return [
    `:root:root{${decl(r.shared)};${decl(r.light)}}`,
    `:root:root[data-mode="dark"]{${decl(r.dark)}}`,
    `@media (prefers-color-scheme: dark){:root:root[data-mode="system"]{${decl(r.dark)}}}`,
  ].join('\n');
}
