// Interim eval set for `pnpm draw:eval` (S-06, ADR-06) until Hisan's 50 sketches exist ⟦ASK: draw_testset⟧.
// These are NOT hand-drawn: each is a simple shape a person might sketch, generated with a seeded wobble (rotation,
// uneven scale, point noise, overshoot) on the 480 × 480 canvas, and labelled author "agent-synthetic".
// Run: pnpm --filter registry exec tsx ../../qa/draw/make-sketches.ts   (rewrites qa/draw/sketches/*.json)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

type P = [number, number];
const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(here, 'sketches');
const names = (JSON.parse(readFileSync(path.join(here, '../../packages/registry/out/icons/index.json'), 'utf8')) as { name: string }[]).map((i) => i.name);

function rng(seed: number) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const arc = (cx: number, cy: number, r: number, from: number, sweep: number, n = 40): P[] =>
  Array.from({ length: n + 1 }, (_, i) => { const a = from + (sweep * i) / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as P; });
const line = (...pts: P[]): P[] => {
  const out: P[] = [];
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1]!, pts[i]!];
    const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.02));
    for (let k = i === 1 ? 0 : 1; k <= n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  return out;
};
const heart = (): P[] => Array.from({ length: 61 }, (_, i) => {
  const t = (i / 60) * Math.PI * 2;
  const x = 16 * Math.sin(t) ** 3, y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return [0.5 + x / 36, 0.48 - y / 36] as P;
});
const star = (): P[] => {
  const v: P[] = [];
  for (let i = 0; i <= 10; i++) { const r = i % 2 ? 0.19 : 0.45, a = -Math.PI / 2 + (i * Math.PI) / 5; v.push([0.5 + r * Math.cos(a), 0.52 + r * Math.sin(a)]); }
  return line(...v);
};
const family = (re: RegExp) => names.filter((n) => re.test(n));

// Shapes in a unit square; `expected` = icons that count as a hit (must exist in the registry).
const SHAPES: { id: string; label: string; expected: string[]; strokes: () => P[][] }[] = [
  { id: 'circle-vertical-line', label: 'a circle with a vertical line through it (AC-S06-1)', expected: family(/clock|circle|target/), strokes: () => [arc(0.5, 0.5, 0.4, -1.2, Math.PI * 2 + 0.2), line([0.5, 0.05], [0.5, 0.95])] },
  { id: 'clock', label: 'a circle with two hands', expected: ['clock', 'clock-3', 'alarm-clock'], strokes: () => [arc(0.5, 0.5, 0.42, -2, Math.PI * 2 + 0.15), line([0.5, 0.24], [0.5, 0.5], [0.68, 0.6])] },
  { id: 'house', label: 'a house: roof and walls', expected: ['house', 'houses'], strokes: () => [line([0.1, 0.48], [0.5, 0.12], [0.9, 0.48]), line([0.2, 0.4], [0.2, 0.9], [0.8, 0.9], [0.8, 0.4])] },
  { id: 'heart', label: 'a heart', expected: family(/^heart/), strokes: () => [heart()] },
  { id: 'star', label: 'a five-pointed star', expected: family(/^star/), strokes: () => [star()] },
  { id: 'search', label: 'a magnifier: circle and handle', expected: ['search'], strokes: () => [arc(0.42, 0.42, 0.3, 0, Math.PI * 2 + 0.2), line([0.64, 0.64], [0.92, 0.92])] },
  { id: 'mail', label: 'an envelope', expected: family(/^mail/), strokes: () => [line([0.08, 0.22], [0.92, 0.22], [0.92, 0.8], [0.08, 0.8], [0.08, 0.22]), line([0.1, 0.25], [0.5, 0.55], [0.9, 0.25])] },
  { id: 'check', label: 'a tick', expected: family(/^check/), strokes: () => [line([0.15, 0.52], [0.4, 0.76], [0.88, 0.24])] },
  { id: 'plus', label: 'a plus', expected: family(/^plus/), strokes: () => [line([0.5, 0.12], [0.5, 0.88]), line([0.12, 0.5], [0.88, 0.5])] },
  { id: 'x', label: 'a cross', expected: ['x'], strokes: () => [line([0.18, 0.18], [0.82, 0.82]), line([0.82, 0.18], [0.18, 0.82])] },
  { id: 'arrow-right', label: 'an arrow pointing right', expected: ['arrow-right', 'move-right'].filter((n) => names.includes(n)), strokes: () => [line([0.1, 0.5], [0.88, 0.5]), line([0.6, 0.24], [0.88, 0.5], [0.6, 0.76])] },
  { id: 'menu', label: 'three horizontal lines', expected: family(/^menu|^align-justify|^text$|^list$/), strokes: () => [line([0.12, 0.25], [0.88, 0.25]), line([0.12, 0.5], [0.88, 0.5]), line([0.12, 0.75], [0.88, 0.75])] },
];

mkdirSync(OUT, { recursive: true });
SHAPES.forEach((shape, idx) => {
  const r = rng(1000 + idx);
  const rot = (r() - 0.5) * 0.14, sx = 0.92 + r() * 0.16, sy = 0.92 + r() * 0.16, size = 250 + r() * 80;
  const ox = 240 + (r() - 0.5) * 60, oy = 240 + (r() - 0.5) * 60;
  const strokes = shape.strokes().map((s) => s.map(([x, y]) => {
    const u = (x - 0.5) * sx, v = (y - 0.5) * sy;
    const px = ox + size * (u * Math.cos(rot) - v * Math.sin(rot)) + (r() - 0.5) * 4;
    const py = oy + size * (u * Math.sin(rot) + v * Math.cos(rot)) + (r() - 0.5) * 4;
    return [Math.round(px * 10) / 10, Math.round(py * 10) / 10] as P;
  }));
  if (!shape.expected.length) throw new Error(`${shape.id}: no expected icon exists`);
  writeFileSync(path.join(OUT, `${String(idx + 1).padStart(2, '0')}-${shape.id}.json`), JSON.stringify({ expected: shape.expected, label: shape.label, author: 'agent-synthetic', strokes }) + '\n');
});
console.log(`wrote ${SHAPES.length} sketches to ${path.relative(process.cwd(), OUT)}`);
