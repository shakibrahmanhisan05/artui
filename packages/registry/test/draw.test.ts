// S-35.3 draw matcher: the pure parts (no built files needed).
import { describe, expect, it } from 'vitest';
import {
  GRID, HEADER, ICON_POINTS, RECORD, decodeLibrary, distanceTransform, encodeIcon, encodeLibrary, fnv1a, match, normaliseStrokes,
  prepareQuery, rasteriseStrokes, shapeOfRecord, similarity, type Strokes,
} from '../src/draw.ts';

const circle = (cx: number, cy: number, r: number, n = 48): [number, number][] =>
  Array.from({ length: n + 1 }, (_, i) => [cx + r * Math.cos((i / n) * 2 * Math.PI), cy + r * Math.sin((i / n) * 2 * Math.PI)]);
const inkOf = (s: Strokes) => rasteriseStrokes(normaliseStrokes(s)!.strokes);

describe('draw matcher', () => {
  it('normalises to the bounding box with 8 % padding, keeping the aspect', () => {
    const n = normaliseStrokes([[[100, 100], [300, 200]]])!;
    const xs = n.strokes[0]!.map((p) => p[0]), ys = n.strokes[0]!.map((p) => p[1]);
    expect(Math.min(...xs)).toBeCloseTo(GRID * 0.08);
    expect(Math.max(...xs)).toBeCloseTo(GRID * 0.92);
    expect(Math.max(...ys) - Math.min(...ys)).toBeCloseTo((GRID * 0.84) / 2);
    expect(n.aspect).toBeGreaterThan(1.9);
    expect(normaliseStrokes([])).toBeNull();
    expect(prepareQuery([[]])).toBeNull();
  });

  it('distance transform is exact Euclidean distance to the nearest ink pixel', () => {
    const ink = new Uint8Array(GRID * GRID);
    ink[10 * GRID + 10] = 1;
    const dt = distanceTransform(ink);
    expect(dt[10 * GRID + 10]).toBe(0);
    expect(dt[13 * GRID + 14]).toBeCloseTo(5);
    expect(dt[10 * GRID + 30]).toBeCloseTo(20);
  });

  it('encodes and decodes a library: header, record size, points as pairs', () => {
    const recs = [inkOf([circle(0, 0, 10)]), inkOf([[[0, 0], [10, 10]], [[10, 0], [0, 10]]])].map((ink) => encodeIcon(ink, 1));
    const bin = encodeLibrary(recs, '0.1.0+abc');
    expect(bin.byteLength).toBe(HEADER + 2 * RECORD);
    expect(String.fromCharCode(...bin.slice(0, 4))).toBe('ADRW');
    const lib = decodeLibrary(bin);
    expect(lib.count).toBe(2);
    expect(lib.versionHash).toBe(fnv1a('0.1.0+abc'));
    expect(lib.pts.length).toBe(2 * ICON_POINTS * 2);
    // Every decoded point sits on an edge of its own raster (the delta coding round-trips).
    const ink = inkOf([circle(0, 0, 10)]);
    const s = shapeOfRecord(lib, 0);
    for (let k = 0; k < ICON_POINTS; k++) expect(ink[s.pts[2 * k + 1]! * GRID + s.pts[2 * k]!]).toBe(1);
    expect(() => decodeLibrary(bin.slice(0, bin.length - 1))).toThrow();
  });

  it('a sketch matches the icon it looks like first, whatever its size and position', () => {
    const shapes: Strokes[] = [
      [circle(0, 0, 10)],
      [[[0, 0], [10, 10]], [[10, 0], [0, 10]]],
      [[[0, 5], [10, 5]], [[5, 0], [5, 10]]],
      [[[0, 0], [10, 0], [10, 10], [0, 10], [0, 0]]],
    ];
    const lib = decodeLibrary(encodeLibrary(shapes.map((s) => { const n = normaliseStrokes(s)!; return encodeIcon(rasteriseStrokes(n.strokes), n.aspect); }), 'v'));
    const cal = { scales: { chamfer: 1, hu: 1, orient: 1 }, weights: { chamfer: 0.6, hu: 0.25, orient: 0.15 }, dMax: 10 };
    const sketches: Strokes[] = [
      [circle(240, 200, 120)],
      [[[50, 60], [300, 310]], [[300, 50], [60, 300]]],
      [[[100, 250], [400, 252]], [[250, 100], [248, 400]]],
      [[[20, 20], [200, 22], [198, 200], [22, 198], [20, 20]]],
    ];
    sketches.forEach((s, i) => expect(match(prepareQuery(s)!, lib, cal, 4)[0]!.index).toBe(i));
  });

  it('similarity is round(100 × (1 − d / dMax)), clamped to 0–100', () => {
    expect(similarity(0, 2)).toBe(100);
    expect(similarity(0.5, 2)).toBe(75);
    expect(similarity(3, 2)).toBe(0);
  });
});
