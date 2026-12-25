/**
 * Squarified treemap (Bruls, Huizing and van Wijk): every tile's area is exactly its share of the total,
 * and tiles stay as square as the box allows. Pure, so it is tested without a browser.
 * Rectangles come back as fractions (0 to 1) of the box, in the order of `values`.
 */
export type TreemapRect = { x: number; y: number; w: number; h: number };

export function treemapLayout(values: readonly number[], aspect = 1.6): TreemapRect[] {
  const out: TreemapRect[] = values.map(() => ({ x: 0, y: 0, w: 0, h: 0 }));
  const clean = values.map((v) => (Number.isFinite(v) && v > 0 ? v : 0));
  const total = clean.reduce((a, v) => a + v, 0);
  if (!total) return out;
  const W = aspect > 0 ? aspect : 1, H = 1, k = (W * H) / total;
  const items = clean.map((v, i) => ({ i, a: v * k })).filter((t) => t.a > 0).sort((p, q) => q.a - p.a);
  let x = 0, y = 0, w = W, h = H;
  const worst = (row: { a: number }[], side: number) => {
    let s = 0, max = 0, min = Infinity;
    for (const r of row) { s += r.a; max = Math.max(max, r.a); min = Math.min(min, r.a); }
    return Math.max((side * side * max) / (s * s), (s * s) / (side * side * min));
  };
  const place = (row: { i: number; a: number }[], last: boolean) => {
    const s = row.reduce((a, r) => a + r.a, 0);
    if (w >= h) { // a column on the left
      const cw = last ? w : s / h; let yy = y;
      row.forEach((r, n) => { const rh = n === row.length - 1 ? y + h - yy : r.a / cw; out[r.i] = { x, y: yy, w: cw, h: rh }; yy += rh; });
      x += cw; w -= cw;
    } else { // a row on top
      const rh = last ? h : s / w; let xx = x;
      row.forEach((r, n) => { const rw = n === row.length - 1 ? x + w - xx : r.a / rh; out[r.i] = { x: xx, y, w: rw, h: rh }; xx += rw; });
      y += rh; h -= rh;
    }
  };
  let row: { i: number; a: number }[] = [];
  for (const it of items) {
    const side = Math.min(w, h);
    if (!row.length || worst([...row, it], side) <= worst(row, side)) row.push(it);
    else { place(row, false); row = [it]; }
  }
  if (row.length) place(row, true);
  return out.map((r) => ({ x: r.x / W, y: r.y / H, w: r.w / W, h: r.h / H }));
}
