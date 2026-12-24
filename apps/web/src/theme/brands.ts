// The brands' own colours, shapes and faces (BRAND.md §2, from the brand kits), computed at build time with ArtUI's own
// engine like site-theme.ts. "One line" is the site theme itself, so it has no entry here. A brand is one <style> of
// custom properties on `:root:root`, the same place a tried palette takes: taking it off brings the site theme back.
// Only what differs from the site theme is written, so a brand stays small. Build time only: never import this in lib/.
import { contrast, resolveTheme, type ThemeConfig } from '@tarunno/artui';
import { BRAND_LABEL, type BrandId } from '../config/brand.ts';
import { SITE_THEME_BASE, siteConfig } from './site-theme.ts';
import { ART } from './brand-art.ts';

export type StyledBrand = Exclude<BrandId, 'line'>;
/** The colour roles every kit names, in this order: tokens.css in the kits uses the same names. */
export interface BrandColors {
  canvas: string; surface: string; surfaceElevated: string; text: string; muted: string; border: string; borderStrong: string;
  brand: string; brandFg: string; accent: string; accentFg: string; accent2: string; accent2Fg: string;
  /** The home page's hero floor and its ink, the last section's floor, ink and link colour. */
  hero: string; heroInk: string; end: string; endInk: string; endLink: string;
}
interface Brand {
  light: BrandColors; dark: BrandColors;
  /** ArtUI's own scales: corners and movement of every component. */
  radius: 'sharp' | 'round' | 'pill'; personality: 'mechanical' | 'playful' | 'organic';
  /** Series colours for charts, light and dark. */
  data: string[];
  /** The key's shape (styles/keys.css): corner as a part of its size, gloss, sheen, how it comes back up. */
  key: Record<string, string>;
  /** The hero board's primary keys, light and dark: a livelier step of the brand colour than a mix with white gives. */
  board: [string, string];
}

export const BRANDS: Record<StyledBrand, Brand> = {
  folded: {
    light: { canvas: '#F6FBF4', surface: '#FFFFFF', surfaceElevated: '#FFFFFF', text: '#0B2E33', muted: '#3F6166', border: '#CFE5DC', borderStrong: '#6D8C88', brand: '#0B5A5E', brandFg: '#FFFFFF', accent: '#FF5C34', accentFg: '#0A1F22', accent2: '#E9F056', accent2Fg: '#0B2E33', hero: '#E9F056', heroInk: '#0B2E33', end: '#0B4A50', endInk: '#FFFFFF', endLink: '#E9F056' },
    dark: { canvas: '#06231F', surface: '#0C332F', surfaceElevated: '#134540', text: '#F1FBF4', muted: '#A9CFC5', border: '#1F5A53', borderStrong: '#5FA197', brand: '#E9F056', brandFg: '#06231F', accent: '#FF6B45', accentFg: '#06231F', accent2: '#3FD0BE', accent2Fg: '#06231F', hero: '#0B6A66', heroInk: '#F1FBF4', end: '#041815', endInk: '#F1FBF4', endLink: '#E9F056' },
    radius: 'sharp', personality: 'mechanical',
    data: ['#0B5A5E', '#FF5C34', '#17A398', '#B7C400', '#3B7FC4', '#0B2E33', '#E58FB0', '#6D8C88'],
    key: { '--key-r': '0.05', '--key-a': '50%', '--key-b': '50%', '--key-sheen': '82%', '--key-gloss': '0', '--key-release': 'cubic-bezier(0.2, 0, 0, 1)' },
    board: ['#0F8A83', '#E9F056'],
  },
  balloon: {
    light: { canvas: '#FFF6FA', surface: '#FFFFFF', surfaceElevated: '#FFFFFF', text: '#17171D', muted: '#5B5563', border: '#F6D3E3', borderStrong: '#9C7F8E', brand: '#CF1B14', brandFg: '#FFFFFF', accent: '#7DD6FF', accentFg: '#0F1B2B', accent2: '#FFA3D1', accent2Fg: '#17171D', hero: '#FFA3D1', heroInk: '#17171D', end: '#C4150F', endInk: '#FFFFFF', endLink: '#FFE1EF' },
    dark: { canvas: '#16121C', surface: '#241D2E', surfaceElevated: '#32293F', text: '#FFF4F9', muted: '#CDBBD0', border: '#46394F', borderStrong: '#93809C', brand: '#FF9CCB', brandFg: '#16121C', accent: '#7DD6FF', accentFg: '#0F1B2B', accent2: '#FF6158', accent2Fg: '#17171D', hero: '#A50F2A', heroInk: '#FFF4F9', end: '#0E0B12', endInk: '#FFF4F9', endLink: '#FF9CCB' },
    radius: 'round', personality: 'playful',
    data: ['#CF1B14', '#3FA9E0', '#FF7DB9', '#7A4FD1', '#17171D', '#F29A1F', '#1FA38A', '#9C7F8E'],
    key: { '--key-r': '0.38', '--key-gloss': '0.95', '--key-gloss-l': '20%', '--key-gloss-r': '54%', '--key-gloss-h': '0.07', '--key-sx': '1.03', '--key-sy': '0.95', '--key-release': 'cubic-bezier(0.3, 2.4, 0.5, 1)' },
    board: ['#E3221A', '#FF9CCB'],
  },
  ride: {
    light: { canvas: '#F8F6FF', surface: '#FFFFFF', surfaceElevated: '#FFFFFF', text: '#1B1230', muted: '#5A5174', border: '#DFD7F6', borderStrong: '#877CA6', brand: '#2B1B57', brandFg: '#FFFFFF', accent: '#FF5C34', accentFg: '#1B1230', accent2: '#5EEAD4', accent2Fg: '#1B1230', hero: '#C4B5FD', heroInk: '#1B1230', end: '#1B1230', endInk: '#FFFFFF', endLink: '#C4B5FD' },
    dark: { canvas: '#120C22', surface: '#1F1638', surfaceElevated: '#2D214E', text: '#F7F3FF', muted: '#BFB2DE', border: '#3C2E63', borderStrong: '#8576AF', brand: '#C4B5FD', brandFg: '#120C22', accent: '#FF6B45', accentFg: '#120C22', accent2: '#5EEAD4', accent2Fg: '#120C22', hero: '#4A35A0', heroInk: '#F7F3FF', end: '#0A0616', endInk: '#F7F3FF', endLink: '#FF8A6A' },
    radius: 'pill', personality: 'organic',
    data: ['#5B3FD0', '#FF5C34', '#17B3A0', '#D64C8F', '#2B1B57', '#3F8CE8', '#E0B400', '#877CA6'],
    key: { '--key-r': '0.5', '--key-gloss-l': '34%', '--key-gloss-r': '34%', '--key-sy': '0.97', '--key-release': 'cubic-bezier(0.3, 1.9, 0.5, 1)' },
    board: ['#5B3FD0', '#C4B5FD'],
  },
};

const decl = (v: Record<string, string>) => Object.entries(v).map(([k, val]) => `${k}:${val}`).join(';');
const only = (v: Record<string, string>, base: Record<string, string>) => Object.fromEntries(Object.entries(v).filter(([k, val]) => base[k] !== val));

/** The brand as an ArtUI theme: the site's config with the kit's colours, corners and movement. */
export function brandConfig(id: StyledBrand, mode: 'light' | 'dark'): ThemeConfig {
  const b = BRANDS[id], site = siteConfig(SITE_THEME_BASE, mode);
  const palette = (c: BrandColors) => ({ brand: c.brand, accent: c.accent, canvas: c.canvas, surface: c.surface, text: c.text, muted: c.muted, border: c.border, data: b.data });
  const roles = (c: BrandColors) => ({ surfaceElevated: c.surfaceElevated, borderStrong: c.borderStrong, brandFg: c.brandFg, accentFg: c.accentFg, accent2: c.accent2, accent2Fg: c.accent2Fg });
  return {
    ...site,
    name: `artui-site-${id}`,
    shape: { ...site.shape, radius: b.radius },
    motion: { ...site.motion, personality: b.personality },
    palette: palette(b.light), colors: roles(b.light), darkPalette: palette(b.dark), darkColors: roles(b.dark),
  };
}

/** Every pair of ink and ground the site uses, with the least contrast it may have. A brand nobody can read fails the build. */
const PAIRS: [keyof BrandColors, keyof BrandColors, number][] = [
  ['text', 'canvas', 7], ['text', 'surface', 7], ['text', 'surfaceElevated', 7], ['muted', 'canvas', 4.5], ['muted', 'surface', 4.5],
  ['brand', 'canvas', 4.5], ['brand', 'surface', 4.5], ['brandFg', 'brand', 4.5], ['accentFg', 'accent', 4.5], ['accent2Fg', 'accent2', 4.5],
  ['heroInk', 'hero', 4.5], ['endInk', 'end', 4.5], ['endLink', 'end', 4.5], ['borderStrong', 'surface', 3], ['borderStrong', 'canvas', 3],
];
function readable(id: StyledBrand): void {
  for (const mode of ['light', 'dark'] as const) for (const [ink, ground, least] of PAIRS) {
    const c = BRANDS[id][mode], ratio = contrast(c[ink], c[ground]);
    if (ratio < least) throw new Error(`brands: ${id} ${mode}: ${ink} on ${ground} is ${ratio.toFixed(2)} to 1, it needs ${least}`);
  }
}

const floors = (c: BrandColors) => ({
  '--site-floor-hero': c.hero, '--site-floor-ink': c.heroInk, '--site-floor-navy': c.end,
  '--site-floor-end': c.end, '--site-floor-end-ink': c.endInk, '--site-floor-end-link': c.endLink,
  '--site-sw1': c.canvas, '--site-sw2': c.surface, '--site-sw3': c.brand, '--site-sw4': c.accent,
});

export function brandThemeCSS(id: StyledBrand): string {
  readable(id);
  const b = BRANDS[id], art = ART[id];
  const light = resolveTheme(brandConfig(id, 'light')), dark = resolveTheme(brandConfig(id, 'dark'));
  const own = { light: resolveTheme(siteConfig(SITE_THEME_BASE, 'light')), dark: resolveTheme(siteConfig(SITE_THEME_BASE, 'dark')) };
  const logo = (a: { uri: string; ink: Record<string, string> }) => ({ '--brand-logo': `url("${a.uri}")`, ...a.ink });
  const day: Record<string, string> = {
    ...only(light.shared, own.light.shared), ...only(light.light, own.light.light), ...floors(b.light), ...b.key, ...logo(art.light),
    '--site-key-primary': b.board[0], '--brand-inline': 'none', '--brand-poster': `"${art.face}"`, '--brand-bar': `${b.light.canvas} ${b.dark.canvas}`,
    // The home dashboard's "previous period" line is drawn in accent2, a pale fill in these kits' light sets (1.2 to 1.8
    // to 1 on white): in light it takes the muted ink instead (over 4.5 to 1), in dark accent2 again (over 5 to 1).
    '--brand-prev': b.light.muted,
  };
  // Dark: what differs from the site's dark, and whatever the light rule above has already changed.
  const base = Object.fromEntries(Object.entries(own.dark.dark).filter(([k]) => !(k in day)));
  const night = decl({ ...only(dark.dark, base), ...floors(b.dark), ...logo(art.dark), '--site-key-primary': b.board[1], '--brand-prev': b.dark.accent2, ...(b.key['--key-a'] ? { '--key-sheen': '90%' } : {}) });
  return [
    `/* ${BRAND_LABEL[id]} */`,
    `@font-face{font-family:"${art.face}";src:url(/brand/${id}/poster.woff2) format("woff2");font-weight:800;font-display:optional}`,
    `:root:root{${decl(day)}}`,
    `:root:root[data-mode="dark"]{${night}}`,
    `@media (prefers-color-scheme: dark){:root:root[data-mode="system"]{${night}}}`,
    // The footer's watermark is Hisan's own lettering in every brand (Hisan, 24 Dec 2026: "don't change the footer
    // watermark"), so no rule here touches .sf__mark; it keeps taking the theme's text and accent2 colours, as it does
    // under a tried palette. Forced colours: the header logo's own drawing, in the system's ink.
    '@media (forced-colors:active){.sh-logo__art{background:none;opacity:1}.sh-logo__art svg{display:block}}',
    // Only the home dashboard: the component pictures keep ArtUI's own drawing.
    '.hd-main .aui-trend__prev{stroke:var(--brand-prev)}',
  ].join('\n');
}
