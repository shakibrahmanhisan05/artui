'use client';
// Wraps the page in ArtUI's ThemeRoot. Change the look with `npx @tarunno/artui-cli theme --palette <slug>`
// (it rewrites artui.theme.json) or edit artui.theme.json by hand.
import { ThemeRoot, type ThemeConfig } from '@tarunno/artui';
import themeFile from '../artui.theme.json';
import Healthcare from './Page';

/** Settings this template needs on top of the theme file (e.g. Bengali typography). */
const TEMPLATE_THEME: Partial<ThemeConfig> = {"typography":{"display":"\"Instrument Sans Variable\", system-ui, sans-serif","body":"\"Instrument Sans Variable\", system-ui, sans-serif","ui":"\"Instrument Sans Variable\", system-ui, sans-serif","displayWeight":700,"displayTracking":-0.045,"bodyWeight":450}};

export default function App() {
  const base = themeFile as unknown as ThemeConfig;
  const t: ThemeConfig = { ...base, ...TEMPLATE_THEME, typography: { ...base.typography, ...TEMPLATE_THEME.typography } };
  return <ThemeRoot theme={t} lang="en" style={{ minHeight: '100dvh' }}><Healthcare /></ThemeRoot>;
}
