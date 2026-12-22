import { contrast, ensureContrast, hexOf, isColor, mix, oklch, onColor, parseColor, shiftL } from './color';
import { SEMANTIC, type ColorRoles, type PaletteInput, type Semantic } from './types';

export interface ContrastCheck { mode: 'light' | 'dark'; pair: string; fg: string; bg: string; ratio: number; target: number; pass: boolean; suggestion?: string }
export interface Derivation { roles: ColorRoles; notes: string[]; checks: ContrastCheck[] }

/** Engine defaults for semantic hues — used only when a palette omits them; always overridable. */
const SEMANTIC_DEFAULT: Record<Semantic, { l: number; c: number; h: number }> = {
  success: { l: 0.52, c: 0.13, h: 152 },
  warning: { l: 0.62, c: 0.14, h: 70 },
  danger: { l: 0.54, c: 0.18, h: 25 },
  info: { l: 0.53, c: 0.12, h: 250 },
};
const rgbaOf = (hex: string, a: number) => { const { r, g, b } = parseColor(hex); return `rgb(${Math.round(r * 255)} ${Math.round(g * 255)} ${Math.round(b * 255)} / ${a})`; };
export { rgbaOf };

export const isNativeDark = (p: PaletteInput) => !!p.canvas && oklch(p.canvas).l < 0.42;

/** Push `bg` away from `fg` until fg/bg ≥ target (used to keep a filled colour readable under its own text). */
function fillFor(base: string, target = 4.5): { fill: string; fg: string } {
  let fill = base;
  for (let i = 0; i < 40; i++) {
    const fg = onColor(fill, target);
    if (contrast(fg, fill) >= target) return { fill, fg };
    const l = oklch(fill).l;
    fill = shiftL(fill, oklch(fg).l > 0.5 ? -0.015 : 0.015) || fill;
    if (l <= 0.02 || l >= 0.98) break;
  }
  return { fill, fg: onColor(fill) };
}

export function deriveRoles(input: PaletteInput, mode: 'light' | 'dark'): Derivation {
  const notes: string[] = [];
  const checks: ContrastCheck[] = [];
  const brandIn = input.brand;
  const B = oklch(brandIn);
  const h = B.h;
  const nc = Math.min(0.012, B.c * 0.12); // neutral chroma: a whisper of the brand hue
  const native = isNativeDark(input);
  const useGiven = (mode === 'dark') === native; // the given neutrals belong to this mode

  // ── neutrals ─────────────────────────────────────────────────────────────
  let canvas: string, surface: string, elevated: string, sunken: string, text: string;
  if (mode === 'light') {
    canvas = useGiven && input.canvas ? input.canvas : hexOf({ l: 0.982, c: nc * 0.5, h });
    surface = useGiven && input.surface ? input.surface : useGiven && input.canvas ? shiftL(canvas, 0.012) : hexOf({ l: 0.997, c: nc * 0.25, h });
    text = useGiven && input.text ? input.text : hexOf({ l: 0.2, c: nc * 1.5, h });
    elevated = surface;
    sunken = mix(canvas, text, 0.045);
  } else {
    canvas = useGiven && input.canvas ? input.canvas : hexOf({ l: 0.165, c: nc, h });
    surface = useGiven && input.surface ? input.surface : hexOf({ l: oklch(canvas).l + 0.045, c: nc, h });
    text = useGiven && input.text ? input.text : hexOf({ l: 0.94, c: nc * 0.6, h });
    elevated = hexOf({ l: oklch(surface).l + 0.04, c: nc, h });
    sunken = hexOf({ l: Math.max(0, oklch(canvas).l - 0.035), c: nc, h });
  }
  if (contrast(text, surface) < 7) {
    const fixed = ensureContrast(text, surface, 7);
    notes.push(`Body text was adjusted from ${text} to ${fixed} to reach 7:1 on the surface.`);
    text = fixed;
  }
  const onAll = (c: string, t: number) => [surface, canvas, sunken, elevated].reduce((x, bg) => ensureContrast(x, bg, t), c);
  const textMuted = onAll(input.muted && useGiven ? input.muted : mix(text, surface, 0.36), 4.5);
  const textSubtle = ensureContrast(mix(text, surface, 0.5), surface, 3);
  const textInverse = mode === 'light' ? surface : canvas;

  // ── brand ────────────────────────────────────────────────────────────────
  let brand = brandIn;
  if (mode === 'dark' && !native && contrast(brand, surface) < 3) {
    brand = ensureContrast(brand, surface, 3);
    notes.push(`Brand lifted to ${brand} for dark surfaces (3:1 for indicators).`);
  }
  if (mode === 'light' && native && contrast(brand, surface) < 3) brand = ensureContrast(brand, surface, 3);
  const bf = fillFor(brand);
  if (bf.fill !== brand) notes.push(`Brand fill nudged from ${brand} to ${bf.fill} so its label reaches 4.5:1.`);
  const brandFill = bf.fill;
  const brandFg = bf.fg;
  const darkFill = oklch(brandFill).l < 0.5;
  const hoverDir = mode === 'light' ? (darkFill ? 0.07 : -0.06) : darkFill ? 0.07 : -0.06;
  const brandHover = shiftL(brandFill, hoverDir);
  const brandPressed = shiftL(brandFill, hoverDir * 1.8);
  const brandSubtle = mix(surface, brandFill, mode === 'light' ? 0.12 : 0.22);
  const brandSubtleFg = onAll(ensureContrast(brandFill, brandSubtle, 4.5), 4.5);
  const brandMark = contrast(brandFill, surface) >= 3 && contrast(brandFill, canvas) >= 3 && contrast(brandFill, sunken) >= 3 ? brandFill : brandSubtleFg;
  if (contrast(brandFill, surface) < 1.35) notes.push('Brand is very close to the surface colour; filled controls receive an outline so they stay visible.');

  // ── accent ───────────────────────────────────────────────────────────────
  const accentIn = input.accent ?? hexOf({ l: Math.min(0.68, Math.max(0.45, B.l)), c: Math.max(0.1, B.c * 0.9), h: (h + 155) % 360 });
  const af = fillFor(mode === 'dark' ? ensureContrast(accentIn, surface, 3) : accentIn);
  const accentSubtle = mix(surface, af.fill, mode === 'light' ? 0.14 : 0.24);

  // ── lines ────────────────────────────────────────────────────────────────
  const border = useGiven && input.border ? input.border : mix(surface, text, mode === 'light' ? 0.13 : 0.16);
  const borderStrong = ensureContrast(ensureContrast(mix(surface, text, 0.34), surface, 3), canvas, 3);
  const divider = mix(surface, text, mode === 'light' ? 0.08 : 0.11);
  const focusRing = contrast(brandFill, canvas) >= 3 && contrast(brandFill, surface) >= 3 ? brandFill : ensureContrast(brandSubtleFg, canvas, 3);
  const hover = mix(surface, text, mode === 'light' ? 0.055 : 0.08);
  const pressed = mix(surface, text, mode === 'light' ? 0.1 : 0.14);
  const scrim = rgbaOf(mode === 'light' ? mix(text, canvas, 0.1) : '#000000', mode === 'light' ? 0.42 : 0.6);

  // ── semantic ─────────────────────────────────────────────────────────────
  const sem: Record<string, string> = {};
  for (const s of SEMANTIC) {
    const given = input[s];
    let base = given && isColor(given) ? given : hexOf({ ...SEMANTIC_DEFAULT[s], l: mode === 'light' ? SEMANTIC_DEFAULT[s].l : SEMANTIC_DEFAULT[s].l + 0.14 });
    base = ensureContrast(base, surface, 3);
    const f = fillFor(base);
    const subtle = mix(surface, f.fill, mode === 'light' ? 0.12 : 0.2);
    sem[s] = f.fill;
    sem[s + 'Fg'] = f.fg;
    sem[s + 'Subtle'] = subtle;
    sem[s + 'Strong'] = shiftL(f.fill, mode === 'light' ? -0.08 : 0.08);
    sem[s + 'Border'] = ensureContrast(mix(surface, f.fill, 0.55), surface, 3);
    sem[s + 'Text'] = onAll(ensureContrast(f.fill, subtle, 4.5), 4.5);
  }

  // ── data palette: hue steps + alternating lightness so series differ beyond hue alone ──
  const dataIn = input.data?.length ? input.data : Array.from({ length: 8 }, (_, i) => hexOf({ l: [0.55, 0.72, 0.42, 0.64, 0.5, 0.78, 0.38, 0.6][i], c: 0.13, h: (h + i * 137.508) % 360 }));
  const data = dataIn.map((c) => ensureContrast(c, surface, 3));

  const roles: ColorRoles = {
    canvas, surface, surfaceElevated: elevated, surfaceSunken: sunken,
    text, textMuted, textSubtle, textInverse,
    brand: brandFill, brandFg, brandHover, brandPressed, brandSubtle, brandSubtleFg, brandMark,
    accent: af.fill, accentFg: af.fg, accentSubtle,
    accent2: data[2] ?? af.fill, accent2Fg: onColor(data[2] ?? af.fill), selection: mix(surface, brandFill, mode === 'light' ? 0.24 : 0.38),
    border, borderStrong, divider, focusRing, hover, pressed, scrim,
    ...(sem as any),
    data,
    dataFill: dataIn.slice(),
  };

  const chk = (pair: string, fg: string, bg: string, target: number) => {
    const ratio = +contrast(fg, bg).toFixed(2);
    const pass = ratio >= target - 0.005;
    checks.push({ mode, pair, fg, bg, ratio, target, pass, ...(pass ? {} : { suggestion: ensureContrast(fg, bg, target) }) });
  };
  chk('text / surface', text, surface, 7);
  chk('text / canvas', text, canvas, 7);
  chk('muted text / surface', textMuted, surface, 4.5);
  chk('muted text / sunken', textMuted, sunken, 4.5);
  chk('brand link / sunken', brandSubtleFg, sunken, 4.5);
  chk('brand mark / surface', brandMark, surface, 3);
  chk('brand label / brand fill', brandFg, brandFill, 4.5);
  chk('brand link / surface', brandSubtleFg, surface, 4.5);
  chk('accent label / accent fill', af.fg, af.fill, 4.5);
  chk('input border / surface', borderStrong, surface, 3);
  chk('focus ring / canvas', focusRing, canvas, 3);
  for (const s of SEMANTIC) {
    chk(`${s} label / ${s} fill`, sem[s + 'Fg'], sem[s], 4.5);
    chk(`${s} text / ${s} subtle`, sem[s + 'Text'], sem[s + 'Subtle'], 4.5);
  }
  return { roles, notes, checks };
}
