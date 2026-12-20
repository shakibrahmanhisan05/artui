// pnpm draw:eval (S-35.3, ADR-06): top-1 / top-5 / top-12 accuracy of the draw matcher on qa/draw/sketches/*.json,
// plus the matcher's own latency per sketch in Node (prepare + match; the browser adds the worker round trip).
// The S-06 number for /docs/icons#draw comes from Hisan's 50-sketch set ⟦ASK: draw_testset⟧ ⟦MEASURE: draw_top5⟧;
// until then this runs on the interim agent-made set (make-sketches.ts) and its result is not published.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodeLibrary, match, prepareQuery, type DrawNames } from '../../packages/registry/src/draw.ts';
import { readSketches } from '../../packages/registry/src/draw-build.ts';

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(here, '../../packages/registry/out/draw');
const lib = decodeLibrary(new Uint8Array(readFileSync(path.join(OUT, 'features.bin'))));
const cal = JSON.parse(readFileSync(path.join(OUT, 'names.json'), 'utf8')) as DrawNames;
const sketches = readSketches(path.join(here, 'sketches'));
if (!sketches.length) { console.error('draw:eval: no sketches in qa/draw/sketches'); process.exit(1); }

const hits = { 1: 0, 5: 0, 12: 0 };
const times: number[] = [];
let ac1 = false;
for (const s of sketches) {
  const t0 = performance.now();
  const q = prepareQuery(s.strokes);
  const top = q ? match(q, lib, cal) : [];
  times.push(performance.now() - t0);
  const names = top.map((m) => cal.names[m.index]!);
  const rank = names.findIndex((n) => s.expected.includes(n)) + 1;
  for (const k of [1, 5, 12] as const) if (rank && rank <= k) hits[k]++;
  if (s.file.includes('circle-vertical-line')) ac1 = rank > 0 && rank <= 12;
  console.log(`${rank ? `#${rank}`.padStart(4) : '  — '}  ${s.file.padEnd(28)} ${names.slice(0, 5).map((n, i) => `${n} ${top[i]!.pct}%`).join(', ')}`);
}
times.sort((a, b) => a - b);
const pct = (k: 1 | 5 | 12) => `${Math.round((100 * hits[k]) / sketches.length)}% (${hits[k]}/${sketches.length})`;
const p = (q: number) => times[Math.min(times.length - 1, Math.floor(q * times.length))]!.toFixed(1);
console.log(`\ntop-1 ${pct(1)} · top-5 ${pct(5)} · top-12 ${pct(12)} · ${lib.count} icons · authors: ${[...new Set(sketches.map((s) => s.author))].join(', ')}`);
console.log(`matcher time per sketch in Node: p50 ${p(0.5)} ms, p95 ${p(0.95)} ms · dMax ${cal.dMax.toFixed(3)} (${cal.dMaxSource})`);
console.log(`AC-S06-1 (circle + vertical line → clock/circle/target family in top 12): ${ac1 ? 'pass' : 'FAIL'}`);
if (!ac1) process.exitCode = 1;
