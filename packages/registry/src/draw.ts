// S-35.3 / ADR-06 draw to find: the classical matcher, shared by `draw:build` (Node), the /draw Web Worker and
// `draw:eval`. Pure functions on 64×64 binary rasters: no DOM, no Node APIs.
//
// Both sides go through the same steps: normalise to the drawing's bounding box (8 % padding, aspect kept) →
// rasterise at 64×64 with one stroke width → features. Icons are rasterised at build time from their outline SVG (resvg);
// sketches are rasterised here from their points. Distance between a sketch and an icon:
//   chamfer = mean of (sketch edge points → icon distance transform) and (icon edge points → sketch distance transform)
//   d = 0.6·chamfer/sC + 0.25·hu/sH + 0.15·orient/sO      (sX = the library's median for that part, so the weights mean
//                                                           what they say; S-35.3 weights, tuned later on Hisan's set)
//   similarity = round(100 × (1 − d / dMax))                (dMax: 99th-percentile d on the eval set, S-06)

export const GRID = 64;
export const DT_GRID = 32;
/** 2 px at 24 → 5.33 px at 64 (S-35.3). Sketches and icons use the same width. */
export const STROKE_PX = (2 * GRID) / 24;
export const PAD = 0.08;
export const DT_MAX = 31;
export const ICON_POINTS = 200;
export const QUERY_POINTS = 400;
export const HU = 7;
export const ORIENT_BINS = 8;
/** 7 Hu moments (log-scaled) + 8 orientation bins + bounding-box aspect = 16 float32 = 64 bytes. */
export const DESC_FLOATS = HU + ORIENT_BINS + 1;
const DT_BYTES = DT_GRID * DT_GRID;
const DESC_BYTES = DESC_FLOATS * 4;
const PTS_BYTES = ICON_POINTS * 2;
/** One icon: 1,024 bytes distance transform + 64 bytes descriptors + 400 bytes edge points = 1,488 bytes.
 *  The 200 points are stored planar and delta-coded (200 x steps, then 200 y steps, each mod 256): the same uint8 pairs,
 *  laid out so gzip gets the file under the 250 KB target (S-35.3). decodeLibrary turns them back into pairs. */
export const RECORD = DT_BYTES + DESC_BYTES + PTS_BYTES;
/** "ADRW", u16 version, u16 record size, u32 count, u32 FNV-1a of registryVersion. */
export const HEADER = 16;
export const MAGIC = 'ADRW';
export const VERSION = 1;
export const WEIGHTS = { chamfer: 0.6, hu: 0.25, orient: 0.15 } as const;
export const TOP = 12;
const HU_FLOOR = 1e-8;

export type Point = [number, number];
export type Strokes = Point[][];
export type Weights = { chamfer: number; hu: number; orient: number };

/** names.json: the record order plus what the matcher needs to turn distances into percentages. */
export interface DrawNames {
  registryVersion: string;
  names: string[];
  weights: Weights;
  /** Library medians of each distance part (icon against icon), so the weighted parts are on one scale. */
  scales: Weights;
  dMax: number;
  /** Where dMax came from: the eval sketches (S-06) or, without them, icon against icon. */
  dMaxSource: 'eval' | 'library';
}

export interface Shape {
  /** 64×64 distance (px) from each pixel to the nearest ink pixel. */
  dt: Float32Array;
  /** Edge points as x,y pairs on the 64 grid. */
  pts: Uint8Array;
  desc: Float32Array;
}

export interface Library {
  count: number;
  versionHash: number;
  bytes: Uint8Array;
  desc: Float32Array;
  /** Edge points as x,y pairs, ICON_POINTS per icon. */
  pts: Uint8Array;
}

export function fnv1a(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}

/** Translate and scale points into the 64 grid: bounding box centred, longer side = 84 % of the grid. */
export function normaliseStrokes(strokes: Strokes): { strokes: Strokes; aspect: number } | null {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const s of strokes) for (const [x, y] of s) {
    if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
  }
  if (!Number.isFinite(minX)) return null;
  const w = maxX - minX, h = maxY - minY;
  const side = Math.max(w, h);
  const scale = side > 1e-6 ? (GRID * (1 - 2 * PAD)) / side : 1;
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  const out = strokes.filter((s) => s.length).map((s) => s.map(([x, y]) => [GRID / 2 + (x - cx) * scale, GRID / 2 + (y - cy) * scale] as Point));
  const eps = side * 0.01 + 1e-6;
  return { strokes: out, aspect: (w + eps) / (h + eps) };
}

/** Rasterise grid-space strokes with round caps and joins: a pixel is ink when its centre is within half a stroke. */
export function rasteriseStrokes(strokes: Strokes, width = STROKE_PX): Uint8Array {
  const ink = new Uint8Array(GRID * GRID);
  const r = width / 2, r2 = r * r;
  const stamp = (ax: number, ay: number, bx: number, by: number) => {
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - r)), x1 = Math.min(GRID - 1, Math.ceil(Math.max(ax, bx) + r));
    const y0 = Math.max(0, Math.floor(Math.min(ay, by) - r)), y1 = Math.min(GRID - 1, Math.ceil(Math.max(ay, by) + r));
    const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5;
      let t = len2 > 0 ? ((px - ax) * dx + (py - ay) * dy) / len2 : 0;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = ax + t * dx - px, ey = ay + t * dy - py;
      if (ex * ex + ey * ey <= r2) ink[y * GRID + x] = 1;
    }
  };
  for (const s of strokes) {
    if (s.length === 1) stamp(s[0]![0], s[0]![1], s[0]![0], s[0]![1]);
    for (let i = 1; i < s.length; i++) stamp(s[i - 1]![0], s[i - 1]![1], s[i]![0], s[i]![1]);
  }
  return ink;
}

/** Exact Euclidean distance transform (Felzenszwalb & Huttenlocher), distance to the nearest ink pixel. */
export function distanceTransform(ink: Uint8Array, n = GRID): Float32Array {
  const INF = 1e12;
  const f = new Float64Array(n * n);
  for (let i = 0; i < f.length; i++) f[i] = ink[i] ? 0 : INF;
  const d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1), line = new Float64Array(n);
  const pass = (get: (i: number) => number, set: (i: number, x: number) => void) => {
    for (let q = 0; q < n; q++) line[q] = get(q);
    let k = 0; v[0] = 0; z[0] = -Infinity; z[1] = Infinity;
    for (let q = 1; q < n; q++) {
      let s = (line[q]! + q * q - (line[v[k]!]! + v[k]! * v[k]!)) / (2 * q - 2 * v[k]!);
      while (s <= z[k]!) { k--; s = (line[q]! + q * q - (line[v[k]!]! + v[k]! * v[k]!)) / (2 * q - 2 * v[k]!); }
      k++; v[k] = q; z[k] = s; z[k + 1] = Infinity;
    }
    k = 0;
    for (let q = 0; q < n; q++) { while (z[k + 1]! < q) k++; d[q] = (q - v[k]!) * (q - v[k]!) + line[v[k]!]!; }
    for (let q = 0; q < n; q++) set(q, d[q]!);
  };
  for (let x = 0; x < n; x++) pass((q) => f[q * n + x]!, (q, val) => { f[q * n + x] = val; });
  for (let y = 0; y < n; y++) pass((q) => f[y * n + q]!, (q, val) => { f[y * n + q] = val; });
  const out = new Float32Array(n * n);
  for (let i = 0; i < out.length; i++) out[i] = Math.min(Math.sqrt(f[i]!), GRID);
  return out;
}

/** Ink pixels with a non-ink 4-neighbour (or on the border), sampled evenly down to `max`. */
export function edgePoints(ink: Uint8Array, max: number, fill = false): Uint8Array {
  const all: number[] = [];
  for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) {
    const i = y * GRID + x;
    if (!ink[i]) continue;
    if (x === 0 || y === 0 || x === GRID - 1 || y === GRID - 1 || !ink[i - 1] || !ink[i + 1] || !ink[i - GRID] || !ink[i + GRID]) all.push(x, y);
  }
  const n = all.length / 2;
  const take = fill ? max : Math.min(max, n);
  const out = new Uint8Array(take * 2);
  if (!n) return out;
  for (let k = 0; k < take; k++) {
    // Even sampling when there are more points than room; cyclic repeats when an icon has fewer (icons only).
    const j = n > take ? Math.floor((k * n) / take) : k % n;
    out[2 * k] = all[2 * j]!; out[2 * k + 1] = all[2 * j + 1]!;
  }
  return out;
}

/** The 7 Hu moment invariants, as log10 of their magnitude (floored), so they are comparable across shapes. */
export function huMoments(ink: Uint8Array): Float64Array {
  let m00 = 0, m10 = 0, m01 = 0;
  for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) if (ink[y * GRID + x]) { m00++; m10 += x; m01 += y; }
  const out = new Float64Array(HU);
  if (!m00) return out.fill(Math.log10(HU_FLOOR));
  const cx = m10 / m00, cy = m01 / m00;
  let mu20 = 0, mu02 = 0, mu11 = 0, mu30 = 0, mu03 = 0, mu21 = 0, mu12 = 0;
  for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) {
    if (!ink[y * GRID + x]) continue;
    const dx = x - cx, dy = y - cy;
    mu20 += dx * dx; mu02 += dy * dy; mu11 += dx * dy;
    mu30 += dx * dx * dx; mu03 += dy * dy * dy; mu21 += dx * dx * dy; mu12 += dx * dy * dy;
  }
  const n2 = Math.pow(m00, 2), n3 = Math.pow(m00, 2.5);
  const e20 = mu20 / n2, e02 = mu02 / n2, e11 = mu11 / n2;
  const e30 = mu30 / n3, e03 = mu03 / n3, e21 = mu21 / n3, e12 = mu12 / n3;
  const a = e30 + e12, b = e21 + e03;
  const h = [
    e20 + e02,
    (e20 - e02) ** 2 + 4 * e11 ** 2,
    (e30 - 3 * e12) ** 2 + (3 * e21 - e03) ** 2,
    a ** 2 + b ** 2,
    (e30 - 3 * e12) * a * (a ** 2 - 3 * b ** 2) + (3 * e21 - e03) * b * (3 * a ** 2 - b ** 2),
    (e20 - e02) * (a ** 2 - b ** 2) + 4 * e11 * a * b,
    (3 * e21 - e03) * a * (a ** 2 - 3 * b ** 2) - (e30 - 3 * e12) * b * (3 * a ** 2 - b ** 2),
  ];
  for (let i = 0; i < HU; i++) out[i] = Math.log10(Math.max(Math.abs(h[i]!), HU_FLOOR));
  return out;
}

/** 8-bin histogram of edge-gradient orientation (Sobel, 0–180°), weighted by magnitude, summing to 1. */
export function orientationHistogram(ink: Uint8Array): Float64Array {
  const hist = new Float64Array(ORIENT_BINS);
  let total = 0;
  for (let y = 1; y < GRID - 1; y++) for (let x = 1; x < GRID - 1; x++) {
    const p = (dx: number, dy: number) => ink[(y + dy) * GRID + x + dx]!;
    const gx = p(1, -1) + 2 * p(1, 0) + p(1, 1) - p(-1, -1) - 2 * p(-1, 0) - p(-1, 1);
    const gy = p(-1, 1) + 2 * p(0, 1) + p(1, 1) - p(-1, -1) - 2 * p(0, -1) - p(1, -1);
    if (!gx && !gy) continue;
    const mag = Math.hypot(gx, gy);
    let t = Math.atan2(gy, gx);
    if (t < 0) t += Math.PI;
    const bin = Math.min(ORIENT_BINS - 1, Math.floor((t / Math.PI) * ORIENT_BINS) % ORIENT_BINS);
    hist[bin] += mag; total += mag;
  }
  if (total) for (let i = 0; i < ORIENT_BINS; i++) hist[i] /= total;
  return hist;
}

/** Everything the matcher needs from one raster (icon or sketch). */
export function shapeFromInk(ink: Uint8Array, aspect: number, points = QUERY_POINTS, fill = false): Shape {
  const desc = new Float32Array(DESC_FLOATS);
  desc.set(huMoments(ink), 0);
  desc.set(orientationHistogram(ink), HU);
  desc[HU + ORIENT_BINS] = aspect;
  return { dt: distanceTransform(ink), pts: edgePoints(ink, points, fill), desc };
}

/** A sketch (points in any coordinate space) → its shape, or null when there is nothing to match yet. */
export function prepareQuery(strokes: Strokes): Shape | null {
  const norm = normaliseStrokes(strokes);
  if (!norm) return null;
  const ink = rasteriseStrokes(norm.strokes);
  if (!ink.some((v) => v)) return null;
  return shapeFromInk(ink, norm.aspect);
}

/** Icon record bytes: 32×32 distance transform (min of each 2×2 block, px on the 64 grid, 0–31), descriptors, points. */
export function encodeIcon(ink: Uint8Array, aspect: number): Uint8Array {
  const shape = shapeFromInk(ink, aspect, ICON_POINTS, true);
  const rec = new Uint8Array(RECORD);
  for (let y = 0; y < DT_GRID; y++) for (let x = 0; x < DT_GRID; x++) {
    const i = 2 * y * GRID + 2 * x;
    const m = Math.min(shape.dt[i]!, shape.dt[i + 1]!, shape.dt[i + GRID]!, shape.dt[i + GRID + 1]!);
    rec[y * DT_GRID + x] = Math.min(DT_MAX, Math.round(m));
  }
  const view = new DataView(rec.buffer);
  for (let k = 0; k < DESC_FLOATS; k++) view.setFloat32(DT_BYTES + k * 4, shape.desc[k]!, true);
  let px = 0, py = 0;
  for (let k = 0; k < ICON_POINTS; k++) {
    const x = shape.pts[2 * k]!, y = shape.pts[2 * k + 1]!;
    rec[DT_BYTES + DESC_BYTES + k] = (x - px) & 255;
    rec[DT_BYTES + DESC_BYTES + ICON_POINTS + k] = (y - py) & 255;
    px = x; py = y;
  }
  return rec;
}

export function encodeLibrary(records: Uint8Array[], registryVersion: string): Uint8Array {
  const buf = new Uint8Array(HEADER + records.length * RECORD);
  const view = new DataView(buf.buffer);
  for (let i = 0; i < 4; i++) buf[i] = MAGIC.charCodeAt(i);
  view.setUint16(4, VERSION, true);
  view.setUint16(6, RECORD, true);
  view.setUint32(8, records.length, true);
  view.setUint32(12, fnv1a(registryVersion), true);
  records.forEach((r, i) => buf.set(r, HEADER + i * RECORD));
  return buf;
}

export function decodeLibrary(bytes: Uint8Array): Library {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const magic = String.fromCharCode(bytes[0]!, bytes[1]!, bytes[2]!, bytes[3]!);
  if (magic !== MAGIC) throw new Error(`draw features: bad magic "${magic}"`);
  if (view.getUint16(4, true) !== VERSION || view.getUint16(6, true) !== RECORD) throw new Error('draw features: unsupported version');
  const count = view.getUint32(8, true);
  if (bytes.byteLength !== HEADER + count * RECORD) throw new Error('draw features: truncated file');
  const desc = new Float32Array(count * DESC_FLOATS);
  const pts = new Uint8Array(count * PTS_BYTES);
  for (let i = 0; i < count; i++) {
    const base = HEADER + i * RECORD;
    for (let k = 0; k < DESC_FLOATS; k++) desc[i * DESC_FLOATS + k] = view.getFloat32(base + DT_BYTES + k * 4, true);
    let x = 0, y = 0;
    for (let k = 0; k < ICON_POINTS; k++) {
      x = (x + bytes[base + DT_BYTES + DESC_BYTES + k]!) & 255;
      y = (y + bytes[base + DT_BYTES + DESC_BYTES + ICON_POINTS + k]!) & 255;
      pts[i * PTS_BYTES + 2 * k] = x; pts[i * PTS_BYTES + 2 * k + 1] = y;
    }
  }
  return { count, versionHash: view.getUint32(12, true), bytes, desc, pts };
}

export interface Parts { chamfer: number; hu: number; orient: number }

/** The three distance parts between a prepared sketch and library icon `i`. */
export function parts(q: Shape, lib: Library, i: number): Parts {
  const base = HEADER + i * RECORD;
  const b = lib.bytes;
  let a = 0;
  const qn = q.pts.length / 2;
  for (let k = 0; k < qn; k++) a += b[base + (q.pts[2 * k + 1]! >> 1) * DT_GRID + (q.pts[2 * k]! >> 1)]!;
  a = qn ? a / qn : DT_MAX;
  let c = 0;
  const ip = lib.pts, p0 = i * PTS_BYTES;
  for (let k = 0; k < ICON_POINTS; k++) c += Math.min(DT_MAX, q.dt[ip[p0 + 2 * k + 1]! * GRID + ip[p0 + 2 * k]!]!);
  c /= ICON_POINTS;
  const d0 = i * DESC_FLOATS;
  let hu = 0;
  for (let k = 0; k < HU; k++) hu += Math.abs(q.desc[k]! - lib.desc[d0 + k]!);
  let orient = 0;
  for (let k = HU; k < HU + ORIENT_BINS; k++) orient += Math.abs(q.desc[k]! - lib.desc[d0 + k]!);
  return { chamfer: (a + c) / 2, hu: hu / HU, orient };
}

export const combine = (p: Parts, scales: Weights, w: Weights = WEIGHTS) =>
  w.chamfer * (p.chamfer / scales.chamfer) + w.hu * (p.hu / scales.hu) + w.orient * (p.orient / scales.orient);

export const similarity = (d: number, dMax: number) => Math.max(0, Math.min(100, Math.round(100 * (1 - d / dMax))));

export interface Match { index: number; d: number; pct: number }

/** Top `top` icons by combined distance, nearest first. */
export function match(q: Shape, lib: Library, cal: Pick<DrawNames, 'scales' | 'weights' | 'dMax'>, top = TOP): Match[] {
  const best: Match[] = [];
  for (let i = 0; i < lib.count; i++) {
    const d = combine(parts(q, lib, i), cal.scales, cal.weights);
    if (best.length < top || d < best[best.length - 1]!.d) {
      let j = best.length < top ? best.length : top - 1;
      while (j > 0 && best[j - 1]!.d > d) { if (j < top) best[j] = best[j - 1]!; j--; }
      best[j] = { index: i, d, pct: 0 };
    }
  }
  for (const m of best) m.pct = similarity(m.d, cal.dMax);
  return best;
}

/** A shape rebuilt from a library record, for icon-against-icon calibration at build time. */
export function shapeOfRecord(lib: Library, i: number): Shape {
  const base = HEADER + i * RECORD;
  const dt = new Float32Array(GRID * GRID);
  for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) dt[y * GRID + x] = lib.bytes[base + (y >> 1) * DT_GRID + (x >> 1)]!;
  return {
    dt,
    pts: lib.pts.slice(i * PTS_BYTES, (i + 1) * PTS_BYTES),
    desc: lib.desc.slice(i * DESC_FLOATS, (i + 1) * DESC_FLOATS),
  };
}

export const percentile = (values: number[], p: number) => {
  const s = [...values].sort((x, y) => x - y);
  return s.length ? s[Math.min(s.length - 1, Math.floor((p / 100) * s.length))]! : 0;
};
