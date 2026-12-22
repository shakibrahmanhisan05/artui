// S-10 "Try on this site" and Theme Lab "This site": apply one palette to the whole site without leaving the page.
// The palette's CSS (built per palette at /theme/palette/{slug}.css) is kept in localStorage and re-applied by the
// pre-paint script in Base.astro on every page; prefs.theme.palette records the choice (AC-S10-2).
import { readPrefs, writePrefs } from './prefs.ts';

// v2 (PRESS-IT.md §4.1): the stored CSS carries the fonts, so a v1 entry would keep the v1 serif forever. Shell.astro
// reads this key and deletes the old one before first paint.
const CSS_KEY = 'artui:theme-css:v2';
const STYLE_ID = 'aui-site-palette';

function inject(css: string | null) {
  let el = document.getElementById(STYLE_ID) as HTMLStyleElement | null;
  if (css === null) { el?.remove(); return; }
  if (!el) { el = Object.assign(document.createElement('style'), { id: STYLE_ID }); document.head.appendChild(el); }
  el.textContent = css;
}

export async function applySitePalette(slug: string): Promise<boolean> {
  try {
    const res = await fetch(`/theme/palette/${encodeURIComponent(slug)}.css`);
    if (!res.ok) return false;
    const css = await res.text();
    localStorage.setItem(CSS_KEY, css);
    writePrefs({ theme: { ...readPrefs().theme, palette: slug } });
    inject(css);
    document.documentElement.dataset.palette = slug;
    return true;
  } catch { return false; }
}

export function resetSitePalette(): void {
  try { localStorage.removeItem(CSS_KEY); } catch { /* storage blocked: nothing stored */ }
  const theme = { ...readPrefs().theme };
  delete theme.palette;
  writePrefs({ theme });
  inject(null);
  delete document.documentElement.dataset.palette;
}

export const sitePalette = (): string | undefined => readPrefs().theme?.palette;

/** Theme Lab "This site" (S-16, AC-S16-3): a whole theme's token CSS, kept like a tried palette and cleared by the same reset. */
export function applySiteTheme(css: string, palette: string): void {
  try { localStorage.setItem(CSS_KEY, css); } catch { /* storage blocked: applies to this page only */ }
  writePrefs({ theme: { ...readPrefs().theme, palette } });
  inject(css);
  document.documentElement.dataset.palette = palette;
}
