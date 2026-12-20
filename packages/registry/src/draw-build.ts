// pnpm draw:build → packages/registry/out/draw/ (S-35.3, ADR-06). The registry build runs it last (it empties out/
// first); `pnpm draw:build` re-runs it alone, e.g. after adding eval sketches.
// For every icon's outline SVG: crop the viewBox to the drawing's bounding box (8 % padding, aspect kept, the same
// normalisation the sketch gets), set one stroke width (5.33 px at 64), render 64×64 with resvg, threshold, encode.
// Then calibrate: library medians for each distance part, and dMax = the 99th-percentile distance on the eval sketches
// (qa/draw/sketches, S-06) or, without them, icon against icon.
//   features.bin     header + count × 1,488-byte records (draw.ts)
//   features.bin.gz  the same bytes gzipped: Workers static assets don't compress application/octet-stream, so the
//                    /draw worker fetches this and unzips it with DecompressionStream
//   names.json       record order + calibration (DrawNames)
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { Resvg } from '@resvg/resvg-js';
import {
  GRID, PAD, RECORD, STROKE_PX, WEIGHTS, combine, decodeLibrary, encodeIcon, encodeLibrary, parts, percentile, prepareQuery,
  shapeOfRecord, type DrawNames, type Strokes,
} from './draw.ts';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '../../..');
const OUT = path.resolve(here, '../out');
const SKETCHES = path.join(ROOT, 'qa/draw/sketches');

export interface Sketch { expected: string[]; label: string; author: string; strokes: Strokes }
export const readSketches = (dir = SKETCHES): (Sketch & { file: string })[] =>
  existsSync(dir)
    ? readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((file) => ({ file, ...(JSON.parse(readFileSync(path.join(dir, file), 'utf8')) as Sketch) }))
    : [];

/** The icon's outline SVG → 64×64 ink, cropped like a sketch. */
// Icons are paths only: skip resvg's system-font scan (≈165 ms per instance on Windows).
const RESVG = { font: { loadSystemFonts: false } } as const;

export function rasteriseIcon(svg: string): { ink: Uint8Array; aspect: number } {
  const sw = Number(/stroke-width="([\d.]+)"/.exec(svg)?.[1] ?? '2');
  const bbox = new Resvg(svg, RESVG).getBBox(); // includes the stroke: take half of it off each side for the centre lines
  if (!bbox) throw new Error('empty icon');
  const x0 = bbox.x + sw / 2, y0 = bbox.y + sw / 2;
  const w = Math.max(0, bbox.width - sw), h = Math.max(0, bbox.height - sw);
  const side = Math.max(w, h, 0.5) / (1 - 2 * PAD);
  const vx = x0 + w / 2 - side / 2, vy = y0 + h / 2 - side / 2;
  const unit = (STROKE_PX * side) / GRID; // keeps the stroke at 5.33 px after the zoom, like the sketch
  const cropped = svg
    .replace(/viewBox="[^"]*"/, `viewBox="${vx} ${vy} ${side} ${side}"`)
    .replace(/ width="24"/, ` width="${GRID}"`).replace(/ height="24"/, ` height="${GRID}"`)
    .replace(/stroke-width="[\d.]+"/g, `stroke-width="${unit}"`);
  const img = new Resvg(cropped, { ...RESVG, fitTo: { mode: 'original' } }).render();
  if (img.width !== GRID || img.height !== GRID) throw new Error(`rendered ${img.width}×${img.height}`);
  const px = img.pixels; // a getter that copies the whole buffer on every read: read it once
  const ink = new Uint8Array(GRID * GRID);
  for (let i = 0; i < ink.length; i++) ink[i] = px[i * 4 + 3]! >= 128 ? 1 : 0;
  const eps = Math.max(w, h) * 0.01 + 1e-6;
  return { ink, aspect: (w + eps) / (h + eps) };
}

export function buildDraw() {
  const meta = JSON.parse(readFileSync(path.join(OUT, 'meta.json'), 'utf8')) as { registryVersion: string };
  const icons = JSON.parse(readFileSync(path.join(OUT, 'icons/index.json'), 'utf8')) as { name: string }[];
  const t0 = performance.now();
  const records = icons.map(({ name }) => {
    const { ink, aspect } = rasteriseIcon(readFileSync(path.join(OUT, 'svg', `${name}-outline.svg`), 'utf8'));
    return encodeIcon(ink, aspect);
  });
  const bin = encodeLibrary(records, meta.registryVersion);
  const lib = decodeLibrary(bin);
  const t1 = performance.now();

  // Library medians of each part (every icon against every other icon).
  const all = { chamfer: [] as number[], hu: [] as number[], orient: [] as number[] };
  const shapes = icons.map((_, i) => shapeOfRecord(lib, i));
  for (let i = 0; i < lib.count; i++) for (let j = 0; j < lib.count; j++) {
    if (i === j) continue;
    const p = parts(shapes[i]!, lib, j);
    all.chamfer.push(p.chamfer); all.hu.push(p.hu); all.orient.push(p.orient);
  }
  const scales = { chamfer: percentile(all.chamfer, 50), hu: percentile(all.hu, 50), orient: percentile(all.orient, 50) };

  const sketches = readSketches();
  const ds: number[] = [];
  if (sketches.length) {
    for (const s of sketches) {
      const q = prepareQuery(s.strokes);
      if (q) for (let j = 0; j < lib.count; j++) ds.push(combine(parts(q, lib, j), scales));
    }
  } else {
    for (let k = 0; k < all.chamfer.length; k++) ds.push(combine({ chamfer: all.chamfer[k]!, hu: all.hu[k]!, orient: all.orient[k]! }, scales));
  }
  const names: DrawNames = {
    registryVersion: meta.registryVersion,
    names: icons.map((i) => i.name),
    weights: { ...WEIGHTS },
    scales,
    dMax: percentile(ds, 99),
    dMaxSource: sketches.length ? 'eval' : 'library',
  };

  mkdirSync(path.join(OUT, 'draw'), { recursive: true });
  writeFileSync(path.join(OUT, 'draw/features.bin'), bin);
  const gz = gzipSync(bin, { level: 9 });
  writeFileSync(path.join(OUT, 'draw/features.bin.gz'), gz);
  writeFileSync(path.join(OUT, 'draw/names.json'), JSON.stringify(names) + '\n');
  const kb = (n: number) => `${(n / 1024).toFixed(1)} KB`;
  console.log(
    `draw: ${lib.count} icons × ${RECORD} B → features.bin ${kb(bin.byteLength)}, gzip ${kb(gz.byteLength)} (target ≤ 250 KB); ` +
    `rendered in ${Math.round(t1 - t0)} ms; scales c=${scales.chamfer.toFixed(3)} h=${scales.hu.toFixed(3)} o=${scales.orient.toFixed(3)}; ` +
    `dMax ${names.dMax.toFixed(3)} from ${names.dMaxSource}${sketches.length ? ` (${sketches.length} sketches)` : ''}`,
  );
  if (gz.byteLength > 250 * 1024) console.warn('draw: gzip size is over the 250 KB target ⟦MEASURE: draw_features_size⟧');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) buildDraw();
