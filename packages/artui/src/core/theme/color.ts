/**
 * Colour science for theme derivation. Pure functions, no DOM.
 * sRGB ⇄ OKLab/OKLCH (Björn Ottosson), gamut mapping by chroma reduction, WCAG 2.x contrast.
 */
export interface RGB { r: number; g: number; b: number } // 0..1 gamma-encoded sRGB
export interface OKLCH { l: number; c: number; h: number } // l 0..1, c ≥ 0, h degrees

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function parseColor(input: string): RGB {
  const s = input.trim().toLowerCase();
  let m = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/);
  if (m) {
    const h = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1];
    return { r: parseInt(h.slice(0, 2), 16) / 255, g: parseInt(h.slice(2, 4), 16) / 255, b: parseInt(h.slice(4, 6), 16) / 255 };
  }
  m = s.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/);
  if (m) return { r: +m[1] / 255, g: +m[2] / 255, b: +m[3] / 255 };
  m = s.match(/^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)/);
  if (m) return fromOklch({ l: m[2] ? +m[1] / 100 : +m[1], c: +m[3], h: +m[4] });
  throw new Error(`Unsupported colour "${input}" (use #rgb, #rrggbb, rgb() or oklch())`);
}
export function isColor(input: unknown): input is string {
  if (typeof input !== 'string') return false;
  try { parseColor(input); return true; } catch { return false; }
}
export const toHex = ({ r, g, b }: RGB) => '#' + [r, g, b].map((v) => Math.round(clamp01(v) * 255).toString(16).padStart(2, '0')).join('');

const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gam = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

export function toOklab({ r, g, b }: RGB) {
  const R = lin(r), G = lin(g), B = lin(b);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return { L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s };
}
function labToLinear(L: number, a: number, b: number) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return { R: 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, G: -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, B: -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s };
}
export function toOklch(c: RGB): OKLCH {
  const { L, a, b } = toOklab(c);
  const C = Math.hypot(a, b);
  let h = (Math.atan2(b, a) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { l: L, c: C < 1e-4 ? 0 : C, h: C < 1e-4 ? 0 : h };
}
const inGamut = ({ R, G, B }: { R: number; G: number; B: number }) => [R, G, B].every((v) => v >= -1e-4 && v <= 1 + 1e-4);
/** OKLCH → sRGB, reducing chroma (keeping L and h) until the colour fits the sRGB gamut. */
export function fromOklch({ l, c, h }: OKLCH): RGB {
  l = clamp01(l);
  const at = (cc: number) => { const r = (h * Math.PI) / 180; return labToLinear(l, cc * Math.cos(r), cc * Math.sin(r)); };
  let v = at(c);
  if (!inGamut(v)) {
    let lo = 0, hi = c;
    for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (inGamut(at(mid))) lo = mid; else hi = mid; }
    v = at(lo);
  }
  return { r: clamp01(gam(v.R)), g: clamp01(gam(v.G)), b: clamp01(gam(v.B)) };
}
export const oklch = (hex: string) => toOklch(parseColor(hex));
export const hexOf = (c: OKLCH) => toHex(fromOklch(c));

/** WCAG 2.x relative luminance and contrast ratio. */
export function luminance(c: RGB | string) {
  const { r, g, b } = typeof c === 'string' ? parseColor(c) : c;
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
export function contrast(a: RGB | string, b: RGB | string) {
  const la = luminance(a), lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Perceptual mix in OKLab (t = 0 → a, 1 → b). */
export function mix(a: string, b: string, t: number): string {
  const A = toOklab(parseColor(a)), B = toOklab(parseColor(b));
  const L = A.L + (B.L - A.L) * t, aa = A.a + (B.a - A.a) * t, bb = A.b + (B.b - A.b) * t;
  const C = Math.hypot(aa, bb);
  let h = (Math.atan2(bb, aa) * 180) / Math.PI;
  if (h < 0) h += 360;
  return hexOf({ l: L, c: C, h });
}
export const withL = (hex: string, l: number) => { const c = oklch(hex); return hexOf({ ...c, l }); };
export const shiftL = (hex: string, d: number) => { const c = oklch(hex); return hexOf({ ...c, l: clamp01(c.l + d) }); };
export const withC = (hex: string, f: number) => { const c = oklch(hex); return hexOf({ ...c, c: c.c * f }); };
export const isLight = (hex: string) => oklch(hex).l > 0.62;

/**
 * Move `fg` along OKLCH lightness (keeping hue, trimming chroma for gamut) until it reaches `target`
 * contrast against `bg`. Tries the direction away from bg first; returns the closest-to-original passing colour,
 * or the best achievable colour if the target is impossible.
 */
export function ensureContrast(fg: string, bg: string, target: number): string {
  if (contrast(fg, bg) >= target) return fg;
  const c = oklch(fg);
  const bgL = oklch(bg).l;
  const dirs = bgL > 0.55 ? [-1, 1] : [1, -1];
  let best = fg, bestRatio = contrast(fg, bg);
  for (const dir of dirs) {
    for (let i = 1; i <= 100; i++) {
      const l = clamp01(c.l + dir * i * 0.01);
      const cand = hexOf({ l, c: c.c * (1 - i * 0.004), h: c.h });
      const r = contrast(cand, bg);
      if (r >= target) return cand;
      if (r > bestRatio) { best = cand; bestRatio = r; }
      if (l === 0 || l === 1) break;
    }
  }
  return best;
}
/** Readable foreground for a filled background: tinted near-white or near-black, whichever reads better. */
export function onColor(bg: string, min = 4.5): string {
  const h = oklch(bg).h;
  const light = hexOf({ l: 0.985, c: 0.01, h });
  const dark = hexOf({ l: 0.18, c: 0.02, h });
  const cl = contrast(light, bg), cd = contrast(dark, bg);
  if (cl >= min && cl >= cd * 0.85) return light; // prefer light text on mid tones when it passes
  return cd >= cl ? dark : light;
}
