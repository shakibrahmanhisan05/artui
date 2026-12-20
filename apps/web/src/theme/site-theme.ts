// Site theme (design-reference §1), computed at build time with ArtUI's own theme engine.
// Light = cloud-dancer-persimmon, dark = plum-noir-wasabi; clean-minimal pack with a display-serif override;
// motion personality `precise`, intensity `standard`. Emits plain CSS custom properties (no runtime JS).
import { resolveTheme, withPalette, type ThemeConfig } from '@tarunno/artui';

export const SITE_PALETTE = { light: 'cloud-dancer-persimmon', dark: 'plum-noir-wasabi' } as const;

const base: Partial<ThemeConfig> = {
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
  const light = resolveTheme(withPalette(base, SITE_PALETTE.light, { mode: 'light' }));
  const dark = resolveTheme(withPalette(base, SITE_PALETTE.dark, { mode: 'dark' }));
  const css = [
    `:root{${decl(light.shared)};${decl(light.light)}}`,
    `:root[data-mode="dark"]{${decl(dark.dark)}}`,
    `@media (prefers-color-scheme: dark){:root[data-mode="system"]{${decl(dark.dark)}}}`,
  ].join('\n');
  const { ['data-aui-mode']: _mode, ...attrs } = light.attrs;
  return { css, attrs };
}
