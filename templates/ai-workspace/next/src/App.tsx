'use client';
// Wraps the page in ArtUI's ThemeRoot. Change the look with `npx @tarunno/artui-cli theme --palette <slug>`
// (it rewrites artui.theme.json) or edit artui.theme.json by hand.
import { ThemeRoot, type ThemeConfig } from '@tarunno/artui';
import themeFile from '../artui.theme.json';
import AiWorkspace from './Page';

/** Settings this template needs on top of the theme file (e.g. Bengali typography). */
const TEMPLATE_THEME: Partial<ThemeConfig> = {"typography":{"display":"\"Instrument Sans Variable\", system-ui, sans-serif","body":"\"Instrument Sans Variable\", system-ui, sans-serif","ui":"\"Instrument Sans Variable\", system-ui, sans-serif","code":"\"Martian Mono Variable\", ui-monospace, monospace","displayWeight":800,"displayTracking":-0.04,"bodyWeight":450}};

export default function App() {
  const base = themeFile as unknown as ThemeConfig;
  const t: ThemeConfig = { ...base, ...TEMPLATE_THEME, typography: { ...base.typography, ...TEMPLATE_THEME.typography } };
  return <ThemeRoot theme={t} lang="en" style={{ height: '100dvh' }}><AiWorkspace /></ThemeRoot>;
}
