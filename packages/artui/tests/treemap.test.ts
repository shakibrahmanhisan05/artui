// The treemap's tiles are drawn in proportion to their values (pack FINDINGS: the 12 KB tile was bigger than the 42 KB one).
import { describe, expect, it } from 'vitest';
import { treemapLayout } from '../src/core/utils/treemap';

const area = (r: { w: number; h: number }) => r.w * r.h;
const overlap = (a: { x: number; y: number; w: number; h: number }, b: typeof a) =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

describe('treemapLayout', () => {
  const cases: [string, number[], number][] = [
    ['the demo', [42, 36, 28, 18, 12, 8], 1.6],
    ['one item', [5], 1.6],
    ['equal items', [1, 1, 1, 1, 1, 1, 1], 1],
    ['a tall box', [90, 5, 3, 1, 1], 0.5],
    ['unsorted with a zero', [3, 0, 40, 12, 7], 2.2],
  ];
  for (const [name, values, aspect] of cases) {
    it(`${name}: every area is its share, tiles fill the box and never overlap`, () => {
      const rects = treemapLayout(values, aspect);
      const total = values.reduce((a, v) => a + v, 0);
      expect(rects).toHaveLength(values.length);
      rects.forEach((r, i) => {
        expect(area(r)).toBeCloseTo(values[i] / total, 9);
        expect(r.x).toBeGreaterThanOrEqual(-1e-9); expect(r.y).toBeGreaterThanOrEqual(-1e-9);
        expect(r.x + r.w).toBeLessThanOrEqual(1 + 1e-9); expect(r.y + r.h).toBeLessThanOrEqual(1 + 1e-9);
      });
      expect(rects.reduce((a, r) => a + area(r), 0)).toBeCloseTo(1, 9);
      for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) expect(overlap(rects[i], rects[j])).toBeLessThan(1e-9);
    });
  }
  it('a bigger value never gets a smaller tile', () => {
    const v = [12, 42, 36, 8, 28, 18];
    const r = treemapLayout(v);
    for (let i = 0; i < v.length; i++) for (let j = 0; j < v.length; j++) if (v[i] > v[j]) expect(area(r[i])).toBeGreaterThan(area(r[j]));
  });
  it('nothing to draw gives empty tiles', () => {
    expect(treemapLayout([0, 0]).every((r) => r.w === 0 && r.h === 0)).toBe(true);
    expect(treemapLayout([])).toEqual([]);
  });
});
