#!/usr/bin/env node
// AC-S40-3 secret-pattern scan over tracked files (spec .md files excluded: they quote the pattern).
// The pattern is assembled from pieces so this file never matches itself.
// TEMPORARY allow-list: fake demo keys in two ArtUI gallery files (ARTUI Phase 3 replaces them with
// values that don't use a real key prefix, then this list is emptied). Only these exact fakes are allowed;
// any other match on the same line still fails.
import { execFileSync } from 'node:child_process';

const P = ['s' + 'k_', 'g' + 'hp_', 'x' + 'ox', 'A' + 'KIA'];
const re = new RegExp(`(${P.join('|')})`);
const ALLOW = {
  'packages/artui/gallery/demos.tsx': [`'${P[0]}live_' + Math.random()`, `"${P[0]}live_51Hc9x2Lr8Qm4Vt7Kp0Zs"`, `"${P[0]}live_…"`],
  'packages/artui/gallery/demos-presets.tsx': [`'${P[0]}live_7Hc2…'`, `'${P[0]}test_Q9x1…'`],
};

let out = '';
try {
  out = execFileSync('git', ['grep', '-I', '-n', '-E', `(${P.join('|')})`, '--', '.', ':(exclude)*.md'], { encoding: 'utf8', maxBuffer: 64 << 20 });
} catch (e) {
  if (e.status === 1) { console.log('secret-scan: OK (no matches)'); process.exit(0); }
  throw e;
}
const bad = [];
for (const line of out.split('\n').filter(Boolean)) {
  const m = /^([^:]+):(\d+):(.*)$/.exec(line);
  if (!m) continue;
  const [, file, ln, text] = m;
  let rest = text;
  for (const fake of ALLOW[file] ?? []) rest = rest.split(fake).join('');
  if (re.test(rest)) bad.push(`${file}:${ln}`);
}
if (bad.length) {
  console.error(`::error::Possible secret in a tracked file:\n${bad.join('\n')}`);
  process.exit(1);
}
console.log('secret-scan: OK (only allow-listed demo placeholders matched)');
