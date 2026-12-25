import { deriveRoles, rgbaOf, type ContrastCheck } from './derive';
import { getPalette, withPalette } from './palettes';
import { contrast, onColor } from './color';
import { STYLE_PACKS } from './packs';
import { resolveMotion } from '../motion/tokens';
import type { ColorRoles, Density, PaletteInput, RadiusScale, Recipes, StylePack, ThemeConfig, Typography, TypographyScript } from './types';

export type Vars = Record<string, string>;
export interface ResolvedTheme {
  config: ThemeConfig & { style: StylePack };
  shared: Vars;
  light: Vars;
  dark: Vars;
  attrs: Record<string, string>;
  /** Token overrides for Bengali text (`lang="bn"`) when `typography.script` is `auto`; empty otherwise (`bengali` applies them everywhere). */
  bengali: Vars;
  roles: { light: ColorRoles; dark: ColorRoles };
  notes: string[];
  contrast: ContrastCheck[];
}

const RADII: Record<RadiusScale, number[]> = {
  // xs sm md lg xl 2xl pill
  none: [0, 0, 0, 0, 0, 0, 0],
  sharp: [1, 2, 3, 4, 6, 8, 4],
  soft: [3, 5, 8, 12, 16, 22, 999],
  round: [6, 10, 14, 20, 26, 32, 999],
  pill: [8, 12, 18, 24, 30, 36, 999],
};
const DENSITY: Record<Density, { space: number; control: number; row: number }> = {
  compact: { space: 0.8, control: 0.86, row: 0.84 },
  comfortable: { space: 1, control: 1, row: 1 },
  spacious: { space: 1.2, control: 1.1, row: 1.16 },
};
const BW = { none: 0, hairline: 1, fine: 1, bold: 2 } as const;

const px = (n: number) => `${+n.toFixed(2)}px`;
const kebab = (s: string) => s.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());

/** Merge a style pack's profile with the user's config. Palette is never taken from the pack unless absent. */
export function mergeConfig(input: ThemeConfig): ThemeConfig & { style: StylePack; palette: PaletteInput } {
  const style = input.style ?? 'clean-minimal';
  const pack = STYLE_PACKS[style];
  // A theme may name a curated palette instead of spelling it out; with neither, the pack's suggested palette applies.
  const config = input.palette?.brand ? input : withPalette(input, input.paletteId && getPalette(input.paletteId) ? input.paletteId : pack.palette, { keepMode: true });
  return {
    ...config,
    style,
    mode: config.mode ?? 'light',
    palette: config.palette!,
    shape: { ...pack.shape, ...config.shape },
    depth: { ...pack.depth, ...config.depth },
    typography: { ...pack.typography, ...config.typography },
    density: config.density ?? pack.density,
    motion: { personality: pack.motion.personality, intensity: pack.motion.intensity, durationScale: 1, preference: 'auto', ...config.motion },
    sound: { policy: 'optional', volume: 0.5, ...config.sound },
    motif: config.motif ?? pack.motif,
    components: { ...pack.components, ...config.components },
  };
}

function colorVars(r: ColorRoles, depth: Required<NonNullable<ThemeConfig['depth']>>, mode: 'light' | 'dark'): Vars {
  const v: Vars = {};
  for (const [k, val] of Object.entries(r)) if (k !== 'data' && k !== 'dataFill') v[`--aui-c-${kebab(k)}`] = val as string;
  r.data.forEach((c, i) => (v[`--aui-c-data-${i + 1}`] = c));
  (r.dataFill ?? r.data).forEach((c, i) => (v[`--aui-c-data-${i + 1}-fill`] = c));
  // 0 in light, 1 in dark: lets components pick between two precomputed inks with color-mix().
  v['--aui-dark'] = mode === 'dark' ? '1' : '0';
  v['--aui-c-brand-ink'] = r.brandSubtleFg;
  // Surfaces by material. Glass gets a translucent fill + blur, with an opaque fallback used when blur is unsupported.
  const glass = depth.material === 'glass';
  v['--aui-surface-fill'] = glass ? rgbaOf(r.surface, mode === 'light' ? 0.68 : 0.62) : r.surface;
  v['--aui-surface-fill-solid'] = r.surface;
  v['--aui-surface-blur'] = glass ? '16px' : '0px';
  v['--aui-header-fill'] = glass || depth.material === 'elevated' ? rgbaOf(r.surface, mode === 'light' ? 0.78 : 0.72) : r.surface;
  // Shadows derive from the text colour so they suit any canvas.
  const sc = mode === 'light' ? r.text : '#000000';
  const a = (x: number) => rgbaOf(sc, mode === 'light' ? x : Math.min(0.9, x * 2.2));
  const e = depth.elevation;
  if (e === 'hard') {
    const hc = r.text;
    Object.assign(v, { '--aui-sh-xs': `1px 1px 0 ${hc}`, '--aui-sh-sm': `2px 2px 0 ${hc}`, '--aui-sh-md': `4px 4px 0 ${hc}`, '--aui-sh-lg': `6px 6px 0 ${hc}`, '--aui-sh-xl': `8px 8px 0 ${hc}`, '--aui-sh-2xl': `12px 12px 0 ${hc}` });
  } else {
    const k = { none: 0, subtle: 0.6, standard: 1, dramatic: 1.6 }[e];
    const sh = (y: number, b: number, al: number) => (k === 0 ? '0 0 0 transparent' : `0 ${px(y)} ${px(b)} ${a(al * k)}`);
    Object.assign(v, {
      '--aui-sh-xs': sh(1, 2, 0.06),
      '--aui-sh-sm': `${sh(1, 3, 0.08)}, ${sh(1, 2, 0.04)}`,
      '--aui-sh-md': `${sh(4, 10, 0.08)}, ${sh(1, 3, 0.06)}`,
      '--aui-sh-lg': `${sh(10, 24, 0.1)}, ${sh(3, 6, 0.06)}`,
      '--aui-sh-xl': `${sh(18, 40, 0.14)}, ${sh(6, 12, 0.07)}`,
      '--aui-sh-2xl': `${sh(28, 64, 0.2)}, ${sh(10, 20, 0.08)}`,
    });
  }
  v['--aui-sh-inset'] = `inset 0 1px 2px ${a(0.08)}`;
  v['--aui-sh-focus'] = `0 0 0 3px ${rgbaOf(r.focusRing, 0.35)}`;
  v['--aui-brand-outline'] = contrast(r.brand, r.surface) < 1.35 ? r.borderStrong : 'transparent';
  // Mode-independent inks for content placed over imagery or media (heroes, players, lightboxes).
  const lightInk = mode === 'light' ? r.textInverse : r.text, darkInk = mode === 'light' ? r.text : r.textInverse;
  v['--aui-c-on-dark'] = lightInk;
  v['--aui-c-on-light'] = darkInk;
  v['--aui-c-shade'] = rgbaOf(darkInk, 0.62);
  v['--aui-c-shade-soft'] = rgbaOf(darkInk, 0.32);
  return v;
}

/** Bengali font stacks (ENHANCE-ARTUI §3). Fonts are not bundled; install them from @fontsource (docs/BANGLA.md). */
export const BENGALI_FONTS = {
  /** UI and body text. */
  text: '"Hind Siliguri", "Noto Sans Bengali", "Anek Bangla", "Nirmala UI", "Bangla Sangam MN", "Kohinoor Bangla"',
  /** Headings. */
  display: '"Noto Serif Bengali", "Noto Sans Bengali", "Hind Siliguri", "Nirmala UI", "Bangla Sangam MN", "Kohinoor Bangla"',
} as const;
/** Line-height added to Latin values for Bengali text (S-00: +0.12; headings +0.15 because conjuncts stack taller). */
export const BENGALI_LINE_HEIGHT = { body: 0.12, display: 0.15, ui: 0.15 } as const;

const GENERIC = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif', 'ui-sans-serif', 'ui-monospace', 'ui-rounded', 'emoji', 'math', 'fangsong']);
/** Put Bengali families before the first generic family of a stack, so the browser falls back to them per glyph before the system default. */
function withBengaliFallback(stack: string, bn: string): string {
  const parts = stack.split(',').map((s) => s.trim()).filter(Boolean);
  const i = parts.findIndex((s) => GENERIC.has(s.toLowerCase()));
  parts.splice(i < 0 ? parts.length : i, 0, bn);
  return parts.join(', ');
}
const lh = (n: number) => String(+n.toFixed(3));

function typeVars(t: Typography, density: Density, text = 14): { vars: Vars; bengali: Vars } {
  const s = (n: number) => t.base * t.scale ** n;
  const fluid = (n: number) => { const max = s(n), min = Math.max(s(2), max * 0.72); return `clamp(${px(min)}, ${(max / 9.6).toFixed(3)}cqi + ${px(min * 0.45)}, ${px(max)})`; };
  const ui = density === 'compact' ? text - 1 : density === 'spacious' ? text + 1 : text;
  const script: TypographyScript = t.script ?? 'latin';
  const bnMetrics: Vars = {
    '--aui-lh-body': lh(t.lineHeight + BENGALI_LINE_HEIGHT.body), '--aui-lh-display': lh(t.displayLineHeight + BENGALI_LINE_HEIGHT.display), '--aui-lh-ui': lh(1.3 + BENGALI_LINE_HEIGHT.ui),
    '--aui-tracking-display': '0em', '--aui-tracking-ui': '0em',
  };
  const fonts: Vars = script === 'bengali'
    ? { '--aui-font-display': `${BENGALI_FONTS.display}, ${t.display}`, '--aui-font-body': `${BENGALI_FONTS.text}, ${t.body}`, '--aui-font-ui': `${BENGALI_FONTS.text}, ${t.ui}`, '--aui-font-code': t.code }
    : script === 'auto'
      ? { '--aui-font-display': withBengaliFallback(t.display, BENGALI_FONTS.display), '--aui-font-body': withBengaliFallback(t.body, BENGALI_FONTS.text), '--aui-font-ui': withBengaliFallback(t.ui, BENGALI_FONTS.text), '--aui-font-code': t.code }
      : { '--aui-font-display': t.display, '--aui-font-body': t.body, '--aui-font-ui': t.ui, '--aui-font-code': t.code };
  const vars: Vars = {
    ...fonts,
    '--aui-fs-xs': px(Math.max(11, s(-2))), '--aui-fs-sm': px(Math.max(12.5, s(-1))), '--aui-fs-md': px(t.base), '--aui-fs-lg': px(s(1)), '--aui-fs-xl': px(s(2)),
    '--aui-fs-2xl': fluid(3), '--aui-fs-3xl': fluid(4), '--aui-fs-4xl': fluid(5), '--aui-fs-5xl': fluid(6),
    '--aui-fs-ui': px(ui), '--aui-fs-ui-sm': px(ui - 1.5),
    '--aui-fw-display': String(t.displayWeight), '--aui-fw-body': String(t.bodyWeight), '--aui-fw-ui': String(t.uiWeight), '--aui-fw-strong': String(t.strongWeight),
    '--aui-tracking-display': `${t.displayTracking}em`, '--aui-tracking-ui': `${t.uiTracking}em`,
    '--aui-lh-body': String(t.lineHeight), '--aui-lh-display': String(t.displayLineHeight), '--aui-lh-ui': '1.3',
    '--aui-label-transform': t.labelCase === 'uppercase' ? 'uppercase' : 'none',
    '--aui-label-variant': t.labelCase === 'small-caps' ? 'all-small-caps' : 'normal',
    '--aui-numeric': t.numeric === 'tabular' ? 'tabular-nums' : 'normal',
    '--aui-measure': '68ch',
    ...(script === 'bengali' ? bnMetrics : {}),
  };
  return { vars, bengali: script === 'auto' ? bnMetrics : {} };
}

export function resolveTheme(input: ThemeConfig): ResolvedTheme {
  const config = mergeConfig(input);
  const shape = config.shape as Required<NonNullable<ThemeConfig['shape']>>;
  const depth = config.depth as Required<NonNullable<ThemeConfig['depth']>>;
  const t = config.typography as Typography;
  const pack = STYLE_PACKS[config.style];
  const type = typeVars(t, config.density as Density, pack.metrics?.text);
  const density = config.density as Density;
  const m = config.motion!;
  const d = DENSITY[density];

  const light = deriveRoles(config.palette, 'light');
  const dark = deriveRoles({ ...config.palette, ...config.darkPalette } as any, 'dark');
  const lightRoles = { ...light.roles, ...config.colors } as ColorRoles;
  const darkRoles = { ...dark.roles, ...config.darkColors } as ColorRoles;
  // A given accent2 brings its own ink unless one is given too (palettes set accent2 exactly, PALETTES paletteRoles).
  if (config.colors?.accent2 && !config.colors.accent2Fg) lightRoles.accent2Fg = onColor(lightRoles.accent2);
  if (config.darkColors?.accent2 && !config.darkColors.accent2Fg) darkRoles.accent2Fg = onColor(darkRoles.accent2);

  // shape
  const R = typeof shape.radius === 'number' ? [0.35, 0.6, 1, 1.5, 2, 2.75, 999].map((f, i) => (i === 6 ? 999 : shape.radius as number * f)) : RADII[shape.radius];
  const shared: Vars = {
    '--aui-r-xs': px(R[0]), '--aui-r-sm': px(R[1]), '--aui-r-md': px(R[2]), '--aui-r-lg': px(R[3]), '--aui-r-xl': px(R[4]), '--aui-r-2xl': px(R[5]), '--aui-r-pill': px(R[6]), '--aui-r-round': '999px',
    '--aui-r-control': px(R[2]), '--aui-r-surface': px(R[3]), '--aui-r-overlay': px(R[4]), '--aui-r-chip': px(R[6] >= 999 ? 999 : R[1]),
    '--aui-bw': px(BW[shape.border]), '--aui-bw-control': px(Math.max(1, BW[shape.border])), '--aui-bw-strong': px(Math.max(1, BW[shape.border]) + (shape.border === 'bold' ? 1 : 0.5)),
    '--aui-border-style': shape.borderStyle,
    ...type.vars,
  };
  // spacing + density
  const ctl = pack.metrics?.control ?? [30, 38, 46];
  [2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80].forEach((v, i) => (shared[`--aui-s-${i + 1}`] = px(v * d.space)));
  Object.assign(shared, {
    '--aui-ctl-h-sm': px(Math.max(26, ctl[0] * d.control)), '--aui-ctl-h-md': px(Math.max(32, ctl[1] * d.control)), '--aui-ctl-h-lg': px(ctl[2] * d.control),
    '--aui-ctl-px': px(14 * d.space), '--aui-row-h': px((pack.metrics?.row ?? 44) * d.row), '--aui-gap': px(12 * d.space), '--aui-pad-surface': px(20 * d.space),
    '--aui-content-max': '1240px', '--aui-touch': '44px',
  });
  // motion
  const mo = resolveMotion(m.personality!, m.intensity, m.durationScale);
  for (const [k, v] of Object.entries(mo.durations)) shared[`--aui-d-${k}`] = `${v}ms`;
  Object.assign(shared, {
    '--aui-ease': mo.ease, '--aui-ease-enter': mo.enter, '--aui-ease-exit': mo.exit, '--aui-ease-spring': mo.spring,
    '--aui-dist': px(mo.distance), '--aui-stagger': `${mo.stagger}ms`, '--aui-scale-from': String(+mo.scaleFrom.toFixed(3)),
  });
  // the pack's own tokens, then per-component overrides
  Object.assign(shared, pack.tokens);
  for (const vars of Object.values(config.overrides ?? {})) Object.assign(shared, vars);

  const attrs: Record<string, string> = {
    'data-aui-style': config.style,
    'data-aui-material': depth.material,
    'data-aui-elevation': depth.elevation,
    'data-aui-motif': config.motif!,
    'data-aui-density': density,
    'data-aui-motion': m.preference ?? 'auto',
    'data-aui-mode': config.mode!,
    'data-aui-script': t.script ?? 'latin',
  };
  if (pack.icons) attrs['data-aui-icons'] = pack.icons;
  for (const [k, v] of Object.entries(config.components as Recipes)) attrs[`data-aui-${k}`] = v;

  return {
    config,
    shared,
    light: { ...colorVars(lightRoles, depth, 'light'), 'color-scheme': 'light' },
    dark: { ...colorVars(darkRoles, depth, 'dark'), 'color-scheme': 'dark' },
    attrs,
    bengali: type.bengali,
    roles: { light: lightRoles, dark: darkRoles },
    notes: [...light.notes.map((n) => `Light: ${n}`), ...dark.notes.map((n) => `Dark: ${n}`)],
    contrast: [...light.checks, ...dark.checks],
  };
}

/** Serialise a resolved theme as a CSS token file (for non-React use or design hand-off). */
export function themeToCSS(theme: ResolvedTheme, selector = ':root'): string {
  const block = (sel: string, v: Vars) => `${sel} {\n${Object.entries(v).map(([k, val]) => `  ${k}: ${val};`).join('\n')}\n}`;
  const mode = theme.config.mode;
  const base = block(selector, { ...theme.shared, ...(mode === 'dark' ? theme.dark : theme.light) });
  // Bengali text inside a Latin-first theme: line heights and zero letter-spacing for lang="bn" content.
  const bn = Object.keys(theme.bengali).length ? `\n${block(`${selector}:lang(bn), ${selector} :lang(bn)`, theme.bengali)}` : '';
  if (mode !== 'system') return base + bn + '\n';
  return `${base}${bn}\n@media (prefers-color-scheme: dark) {\n${block(selector, theme.dark).replace(/^/gm, '  ')}\n}\n`;
}
