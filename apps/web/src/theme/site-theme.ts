// Site theme (design-reference §1), computed at build time with ArtUI's own theme engine.
// Light = cloud-dancer-persimmon, dark = plum-noir-wasabi; clean-minimal pack with a display-serif override;
// motion personality `precise`, intensity `standard`. Emits plain CSS custom properties (no runtime JS).
import { resolveTheme, withPalette, type ThemeConfig } from '@tarunno/artui';

export const SITE_PALETTE = { light: 'cloud-dancer-persimmon', dark: 'plum-noir-wasabi' } as const;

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

const decl = (v: Record<string, string>) => Object.entries(v).map(([k, val]) => `${k}:${val}`).join(';');

export function siteThemeCSS(): { css: string; attrs: Record<string, string> } {
  const light = resolveTheme(withPalette(SITE_THEME_BASE, SITE_PALETTE.light, { mode: 'light' }));
  const dark = resolveTheme(withPalette(SITE_THEME_BASE, SITE_PALETTE.dark, { mode: 'dark' }));
  const css = [
    `:root{${decl(light.shared)};${decl(light.light)}}`,
    `:root[data-mode="dark"]{${decl(dark.dark)}}`,
    `@media (prefers-color-scheme: dark){:root[data-mode="system"]{${decl(dark.dark)}}}`,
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
