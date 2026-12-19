/**
 * Authoring kit (build time only). Icons are drawn on a 24-unit grid with a 1.75 stroke,
 * round caps/joins, optical margin 2–22, and an "articulated" construction: parts that move
 * are separate groups, often with a hairline articulation gap (≈1.25u) from the body.
 */
import type { CutDef, Ease, El, PartDef, Props, Seg, SoundEv, Track, Voice } from '../core/types';

// ── number + path helpers ─────────────────────────────────────────────────────────────
export const n = (x: number) => String(+x.toFixed(3));
type Pt = [number, number];

export const circle = (cx: number, cy: number, r: number) =>
  `M${n(cx - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0Z`;

/** Rounded rectangle, clockwise from top-left. */
export function rrect(x: number, y: number, w: number, h: number, r = 2): string {
  r = Math.min(r, w / 2, h / 2);
  if (r <= 0) return `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`;
  return `M${n(x + r)} ${n(y)}h${n(w - 2 * r)}a${n(r)} ${n(r)} 0 0 1 ${n(r)} ${n(r)}v${n(h - 2 * r)}a${n(r)} ${n(r)} 0 0 1 ${n(-r)} ${n(r)}h${n(-(w - 2 * r))}a${n(r)} ${n(r)} 0 0 1 ${n(-r)} ${n(-r)}v${n(-(h - 2 * r))}a${n(r)} ${n(r)} 0 0 1 ${n(r)} ${n(-r)}Z`;
}
export const seg = (x1: number, y1: number, x2: number, y2: number) => `M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}`;
export const poly = (pts: Pt[], close = false) =>
  pts.map((p, i) => `${i ? 'L' : 'M'}${n(p[0])} ${n(p[1])}`).join('') + (close ? 'Z' : '');
export const dot = (x: number, y: number) => `M${n(x)} ${n(y)}h.01`;

/** Point at clock angle `a` (deg, 0 = 12 o'clock, clockwise). */
export const polar = (cx: number, cy: number, r: number, a: number): Pt => {
  const t = ((a - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(t), cy + r * Math.sin(t)];
};
/** Arc path from clock angle a0 to a1 (clockwise). */
export function arc(cx: number, cy: number, r: number, a0: number, a1: number): string {
  const [x0, y0] = polar(cx, cy, r, a0);
  const [x1, y1] = polar(cx, cy, r, a1);
  const large = (((a1 - a0) % 360) + 360) % 360 > 180 ? 1 : 0;
  return `M${n(x0)} ${n(y0)}A${n(r)} ${n(r)} 0 ${large} 1 ${n(x1)} ${n(y1)}`;
}
/** Radial tick between radii r0 and r1 at clock angle a. */
export const ray = (cx: number, cy: number, r0: number, r1: number, a: number) => {
  const [x0, y0] = polar(cx, cy, r0, a);
  const [x1, y1] = polar(cx, cy, r1, a);
  return seg(x0, y0, x1, y1);
};
/** Gear outline with rounded-ish trapezoid teeth. */
export function gear(cx: number, cy: number, rIn: number, rOut: number, teeth: number, tw = 0.42): string {
  const step = 360 / teeth;
  const pts: Pt[] = [];
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const h = (step * tw) / 2, h2 = h * 0.72;
    pts.push(polar(cx, cy, rIn, a - step / 2 + 0.001));
    pts.push(polar(cx, cy, rIn, a - h));
    pts.push(polar(cx, cy, rOut, a - h2));
    pts.push(polar(cx, cy, rOut, a + h2));
    pts.push(polar(cx, cy, rIn, a + h));
  }
  return poly(pts, true);
}
/** Star polygon (points up). */
export function star(cx: number, cy: number, R: number, r: number, points = 5): string {
  const pts: Pt[] = [];
  for (let i = 0; i < points * 2; i++) pts.push(polar(cx, cy, i % 2 ? r : R, (i * 180) / points));
  return poly(pts, true);
}
/** Scalloped seal: N outward arcs between points on radius R. */
export function scallop(cx: number, cy: number, R: number, N: number, depth = 0.78): string {
  let d = '';
  for (let i = 0; i <= N; i++) {
    const [x, y] = polar(cx, cy, R, (i * 360) / N);
    if (i === 0) { d += `M${n(x)} ${n(y)}`; continue; }
    const [px, py] = polar(cx, cy, R, ((i - 1) * 360) / N);
    const chord = Math.hypot(x - px, y - py);
    d += `A${n(chord * depth)} ${n(chord * depth)} 0 0 1 ${n(x)} ${n(y)}`;
  }
  return d + 'Z';
}
/** Heart centred at (cx, cy) with half-width w. */
export function heart(cx: number, cy: number, w: number): string {
  const s = w / 9;
  const P = (x: number, y: number) => `${n(cx + x * s)} ${n(cy + y * s)}`;
  return `M${P(0, 8)}C${P(-3, 5.4)} ${P(-9, 1.6)} ${P(-9, -2.6)}C${P(-9, -5.8)} ${P(-6.6, -8)} ${P(-4.4, -8)}C${P(-2.6, -8)} ${P(-1, -7)} ${P(0, -5.2)}C${P(1, -7)} ${P(2.6, -8)} ${P(4.4, -8)}C${P(6.6, -8)} ${P(9, -5.8)} ${P(9, -2.6)}C${P(9, 1.6)} ${P(3, 5.4)} ${P(0, 8)}Z`;
}
/** Translate every absolute coordinate pair in a path built with our helpers (M/L/C/A abs only). */
export function shift(d: string, dx: number, dy: number): string {
  // Only safe for paths using absolute M/L/C/Q/S/T and relative h/v/a/l/c segments.
  return d.replace(/([MLCQST])([^MLCQSTZmlhvcqstaAzHV]*)/g, (_, cmd, args) => {
    const nums = args.trim().split(/[\s,]+|(?=-)/).filter(Boolean).map(Number);
    const out = nums.map((v: number, i: number) => n(v + (i % 2 ? dy : dx)));
    return cmd + out.join(' ');
  }).replace(/A([^A-Za-z]*)/g, (_, args) => {
    const v = args.trim().split(/[\s,]+|(?=-)/).filter(Boolean).map(Number);
    return 'A' + [v[0], v[1], v[2], v[3], v[4], n(v[5] + dx), n(v[6] + dy)].join(' ');
  });
}

// ── parts ────────────────────────────────────────────────────────────────────────────
type Paths = string | string[];
export interface PSpec {
  s?: Paths;
  l?: Paths;
  d?: Paths;
  f?: Paths;
  /** Small-size-hidden variants (dropped at ≤18px). */
  xs?: Paths;
  xl?: Paths;
  xd?: Paths;
}
const arr = (v?: Paths) => (v == null ? [] : Array.isArray(v) ? v : [v]);
export function els(spec: PSpec): El[] {
  const out: El[] = [];
  for (const r of ['s', 'd', 'l', 'f'] as const) for (const d of arr(spec[r])) out.push({ r, d });
  for (const [k, r] of [['xs', 's'], ['xd', 'd'], ['xl', 'l']] as const) for (const d of arr(spec[k])) out.push({ r, d, x: 1 });
  return out;
}
export function p(id: string, o: [number, number], spec: PSpec, kids?: PartDef[]): PartDef {
  const part: PartDef = { id, o, els: els(spec) };
  if (kids?.length) part.kids = kids;
  return part;
}

// ── motion ───────────────────────────────────────────────────────────────────────────
/** Eased segment to pose `to` (unspecified props = rest). */
export const e = (ms: number, to?: Props, ease: Ease = 'out'): Seg => ({ ms, to, e: ease });
/** Spring segment (mass 1) to pose `to` (default rest). Lower c → more overshoot. */
export const k = (stiff = 260, damp = 16, to?: Props): Seg => ({ k: stiff, c: damp, to });
export const t = (part: string, at: number, ...seq: Seg[]): Track => ({ p: part, at, seq });
/** Hold the current pose for ms. */
export const hold = (ms: number, to?: Props): Seg => ({ ms, to, e: 'lin' });

// ── sound ────────────────────────────────────────────────────────────────────────────
export const snd = (v: Voice, at: number | string, o: Omit<SoundEv, 'v' | 'at'> = {}): SoundEv => ({ v, at, ...o });

// ── registry ─────────────────────────────────────────────────────────────────────────
export interface AuthorSpec {
  parts: PartDef[];
  cut?: CutDef;
  concept: string;
  tracks: Track[];
  sound: SoundEv[];
  trigger?: 'hover' | 'click';
  still?: string;
  family?: string;
  tags?: string[];
}
export interface Authored extends AuthorSpec {
  name: string;
}
const REG = new Map<string, Authored>();
export function icon(name: string, spec: AuthorSpec): void {
  if (REG.has(name)) throw new Error(`duplicate icon ${name}`);
  REG.set(name, { name, ...spec });
}
export const registry = () => REG;

/** Deep clone of parts so composed icons never share mutable objects. */
export const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v));

// ── affine path transform (any SVG path → absolute, transformed) ─────────────────────
type M6 = [number, number, number, number, number, number]; // a b c d e f
export const mRotate = (deg: number, cx = 12, cy = 12): M6 => {
  const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  return [c, s, -s, c, cx - c * cx + s * cy, cy - s * cx - c * cy];
};
export const mMirrorX = (cx = 12): M6 => [-1, 0, 0, 1, 2 * cx, 0];
export const mMirrorY = (cy = 12): M6 => [1, 0, 0, -1, 0, 2 * cy];
export const mMove = (dx: number, dy: number): M6 => [1, 0, 0, 1, dx, dy];
export const mScale = (s: number, cx = 12, cy = 12): M6 => [s, 0, 0, s, cx - s * cx, cy - s * cy];
export const mul = (A: M6, B: M6): M6 => [
  A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1],
  A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3],
  A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5],
];
/** Apply affine matrix to a path (supports all commands; output absolute M/L/C/Q/A/Z). */
export function xf(d: string, m: M6): string {
  const tok = d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/g) ?? [];
  const P = (x: number, y: number) => `${n(m[0] * x + m[2] * y + m[4])} ${n(m[1] * x + m[3] * y + m[5])}`;
  const det = m[0] * m[3] - m[1] * m[2];
  const sc = Math.sqrt(Math.abs(det));
  const rot = (Math.atan2(m[1], m[0]) * 180) / Math.PI;
  let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, out = '';
  const num = () => parseFloat(tok[i++]);
  while (i < tok.length) {
    if (/[a-zA-Z]/.test(tok[i])) cmd = tok[i++];
    const rel = cmd === cmd.toLowerCase();
    const C = cmd.toUpperCase();
    if (C === 'Z') { out += 'Z'; x = sx; y = sy; continue; }
    if (C === 'M' || C === 'L' || C === 'T') {
      let nx = num(), ny = num(); if (rel) { nx += x; ny += y; }
      out += (C === 'M' ? 'M' : 'L') + P(nx, ny); x = nx; y = ny;
      if (C === 'M') { sx = x; sy = y; cmd = rel ? 'l' : 'L'; }
    } else if (C === 'H') { let nx = num(); if (rel) nx += x; out += 'L' + P(nx, y); x = nx; }
    else if (C === 'V') { let ny = num(); if (rel) ny += y; out += 'L' + P(x, ny); y = ny; }
    else if (C === 'C') {
      const v = [num(), num(), num(), num(), num(), num()];
      if (rel) for (let j = 0; j < 6; j += 2) { v[j] += x; v[j + 1] += y; }
      out += 'C' + P(v[0], v[1]) + ' ' + P(v[2], v[3]) + ' ' + P(v[4], v[5]); x = v[4]; y = v[5];
    } else if (C === 'S' || C === 'Q') {
      const v = [num(), num(), num(), num()];
      if (rel) for (let j = 0; j < 4; j += 2) { v[j] += x; v[j + 1] += y; }
      out += C + P(v[0], v[1]) + ' ' + P(v[2], v[3]); x = v[2]; y = v[3];
    } else if (C === 'A') {
      const rx = num(), ry = num(), ang = num(), la = num(), sw = num();
      let nx = num(), ny = num(); if (rel) { nx += x; ny += y; }
      out += `A${n(rx * sc)} ${n(ry * sc)} ${n(ang + rot)} ${la} ${det < 0 ? 1 - sw : sw} ${P(nx, ny)}`; x = nx; y = ny;
    } else throw new Error('xf: unsupported ' + cmd);
  }
  return out;
}
