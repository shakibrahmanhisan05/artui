// Site theme (design-reference §1), computed at build time with ArtUI's own theme engine.
// Light = cloud-dancer-persimmon, dark = plum-noir-wasabi; clean-minimal pack with a display-serif override;
// motion personality `precise`, intensity `standard`. Emits plain CSS custom properties (no runtime JS).
import { resolveTheme, withPalette, type ThemeConfig } from '@tarunno/artui';

export const SITE_PALETTE = { light: 'cloud-dancer-persimmon', dark: 'plum-noir-wasabi' } as const;
/** `/bn*` and the home page's Bangladesh band (design-reference §1). */
export const BN_PALETTE = { light: 'dhaka-rickshaw-art', dark: 'monsoon-teal-marigold' } as const;
/** Bangla faces (ADR-17). Both carry their own Latin, so mixed text needs no second font. */
const BN_TYPE = {
  display: '"Noto Serif Bengali", ui-serif, Georgia, serif',
  body: '"Hind Siliguri", system-ui, sans-serif',
  ui: '"Hind Siliguri", system-ui, sans-serif',
  code: 'ui-monospace, "Cascadia Mono", Menlo, monospace',
};

export const SITE_THEME_BASE: Partial<ThemeConfig> = {
  name: 'artui-site',
  style: 'clean-minimal',
  typography: {
    display: '"Fraunces Variable", ui-serif, Georgia, serif',
    body: '"Instrument Sans Variable", system-ui, sans-serif',
    ui: '"Instrument Sans Variable", system-ui, sans-serif',
    code: '"IBM Plex Mono", ui-monospace, monospace',
  },
  density: 'comfortable',
  motion: { personality: 'precise', intensity: 'standard', preference: 'auto' },
  // design-reference says policy `on-interaction`; ArtUI 0.1.0 names it `optional` (plays only after opt-in).
  sound: { policy: 'optional' },
};

const SYSTEM_TYPE = {
  display: 'ui-serif, Georgia, serif', body: 'system-ui, sans-serif', ui: 'system-ui, sans-serif', code: 'ui-monospace, monospace',
};
const fonts = (f: Record<string, string>) => Object.entries(f).map(([k, v]) => `--aui-font-${k}:${v}`).join(';');

const decl = (v: Record<string, string>) => Object.entries(v).map(([k, val]) => `${k}:${val}`).join(';');

export function siteThemeCSS(lang: 'en' | 'bn' = 'en'): { css: string; attrs: Record<string, string> } {
  const base = lang === 'bn' ? { ...SITE_THEME_BASE, typography: BN_TYPE } : SITE_THEME_BASE;
  const pal = lang === 'bn' ? BN_PALETTE : SITE_PALETTE;
  const light = resolveTheme(withPalette(base, pal.light, { mode: 'light' }));
  const dark = resolveTheme(withPalette(base, pal.dark, { mode: 'dark' }));
  const css = [
    `:root{${decl(light.shared)};${decl(light.light)}}`,
    `:root[data-mode="dark"]{${decl(dark.dark)}}`,
    `@media (prefers-color-scheme: dark){:root[data-mode="system"]{${decl(dark.dark)}}}`,
    // A tried palette (paletteThemeCSS, `:root:root`) carries the Latin type tokens: Bangla pages keep their own faces.
    ...(lang === 'bn' ? [`:root:root:root{${fonts(BN_TYPE)}}`] : []),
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

/** The home page's Bangladesh band: the /bn palettes on one block, whatever palette the page around it uses. */
export function bandCSS(selector: string): string {
  const light = resolveTheme(withPalette(SITE_THEME_BASE, BN_PALETTE.light, { mode: 'light' })).light;
  const dark = resolveTheme(withPalette(SITE_THEME_BASE, BN_PALETTE.dark, { mode: 'dark' })).dark;
  return [
    `${selector}{${decl(light)}}`,
    `:root[data-mode="dark"] ${selector}{${decl(dark)}}`,
    `@media (prefers-color-scheme: dark){:root[data-mode="system"] ${selector}{${decl(dark)}}}`,
  ].join('\n');
}
