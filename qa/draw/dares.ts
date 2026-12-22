// pnpm draw:dares (PRESS-IT.md §6.3): every /draw dare must be findable. Each dare's rough sketch (dare-sketches.ts) is
// drawn four ways (as written, then three seeded wobbles: turned a little, stretched unevenly, shaky, placed anywhere on
// the 480 × 480 pad) and the dare's icon must be in the matcher's top 12 every time.
// `--all` ranks every sketch in dare-sketches.ts instead (to choose the list); it never fails.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodeLibrary, match, prepareQuery, type DrawNames, type Strokes } from '../../packages/registry/src/draw.ts';
import { DARES } from '../../packages/registry/src/draw-dares.ts';
import { DARE_SKETCHES, type Sketch } from './dare-sketches.ts';

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(here, '../../packages/registry/out/draw');
const lib = decodeLibrary(new Uint8Array(readFileSync(path.join(OUT, 'features.bin'))));
const cal = JSON.parse(readFileSync(path.join(OUT, 'names.json'), 'utf8')) as DrawNames;
const TOP = 12;

function rng(seed: number) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** Points every 0.015 along each stroke, like a finger on the pad. */
const dense = (s: Sketch): Sketch => s.map((st) => {
  const out: [number, number][] = [st[0]!];
  for (let i = 1; i < st.length; i++) {
    const [a, b] = [st[i - 1]!, st[i]!];
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.015));
    for (let k = 1; k <= n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  return out;
});
/** Variant 0 is the sketch as written, centred; 1–3 are wobbled. */
export function variant(sketch: Sketch, v: number): Strokes {
  const r = rng(7919 * (v + 1));
  const w = v === 0 ? 0 : 1;
  const rot = w * (r() - 0.5) * 0.14, sx = 1 + w * (r() - 0.5) * 0.18, sy = 1 + w * (r() - 0.5) * 0.18;
  const size = v === 0 ? 360 : 240 + r() * 160, ox = 240 + w * (r() - 0.5) * 80, oy = 240 + w * (r() - 0.5) * 80;
  return dense(sketch).map((st) => {
    const f1 = 2 + r() * 3, f2 = 5 + r() * 4, p1 = r() * 6.3, p2 = r() * 6.3; // a slow shake along each stroke
    return st.map(([x, y], i) => {
      const t = i / Math.max(1, st.length - 1);
      const shake = w * 0.012 * (Math.sin(f1 * t * 6.3 + p1) + 0.5 * Math.sin(f2 * t * 6.3 + p2));
      const u = (x - 0.5) * sx + shake, q = (y - 0.5) * sy - shake;
      return [ox + size * (u * Math.cos(rot) - q * Math.sin(rot)) + w * (r() - 0.5) * 2, oy + size * (u * Math.sin(rot) + q * Math.cos(rot)) + w * (r() - 0.5) * 2];
    });
  });
}
const rankOf = (name: string, strokes: Strokes) => {
  const q = prepareQuery(strokes);
  const top = q ? match(q, lib, cal, 40) : [];
  const names = top.map((m) => cal.names[m.index]!);
  const i = names.indexOf(name);
  return { rank: i < 0 ? Infinity : i + 1, top: names.slice(0, 3), pct: i < 0 ? 0 : top[i]!.pct };
};

const all = process.argv.includes('--all');
const list = all ? Object.keys(DARE_SKETCHES) : DARES.map((d) => d.name);
let bad = 0;
const rows: [string, number][] = [];
for (const name of list) {
  if (!cal.names.includes(name)) { console.log(`  ✗ ${name}: not an icon`); bad++; continue; }
  const sketch = DARE_SKETCHES[name];
  if (!sketch) { console.log(`  ✗ ${name}: no sketch in qa/draw/dare-sketches.ts`); bad++; continue; }
  const res = [0, 1, 2, 3].map((v) => rankOf(name, variant(sketch, v)));
  const worst = Math.max(...res.map((x) => x.rank));
  rows.push([name, worst]);
  const ok = worst <= TOP;
  if (!ok) bad++;
  console.log(`  ${ok ? '✓' : '✗'} ${name.padEnd(16)} ranks ${res.map((x) => (Number.isFinite(x.rank) ? `#${x.rank}` : '—')).join(' ').padEnd(16)} ${res[0]!.pct}%  (top: ${res[0]!.top.join(', ')})`);
}
if (all) {
  const pass = rows.filter(([, w]) => w <= TOP).map(([n]) => n);
  console.log(`\n${pass.length} of ${rows.length} sketches pass: ${pass.join(' ')}`);
} else {
  console.log(`\ndraw:dares: ${list.length - bad} of ${list.length} dares land in the top ${TOP} on all four sketches`);
  if (bad) process.exitCode = 1;
}
