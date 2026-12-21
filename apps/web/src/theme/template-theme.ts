// The theme a template preview runs with: the template's style pack and own settings, one curated palette.
// Shared by the build (first paint) and the preview island, so both write the same colours.
import { resolveTheme, themeToCSS, withPalette, type ThemeConfig } from '@tarunno/artui';
import type { TemplateMeta } from '@tarunno/artui/templates';

export interface PreviewOptions { mode?: 'light' | 'dark'; pack?: ThemeConfig['style']; reduce?: boolean; sound?: boolean }
export const templateTheme = (meta: TemplateMeta, palette: string, o: PreviewOptions = {}): ThemeConfig =>
  withPalette({
    style: o.pack ?? meta.stylePack, ...meta.theme,
    motion: { personality: 'calm', ...(o.reduce ? { preference: 'reduced' } : {}) },
    sound: { policy: o.sound ? 'optional' : 'silent' },
  }, palette, o.mode ? { mode: o.mode } : {});
export const rootCSS = (theme: ThemeConfig) => themeToCSS(resolveTheme(theme));
