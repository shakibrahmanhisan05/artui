/**
 * Writes qa/out/search-review.csv (gitignored): the top 5 for every fixture query plus where the expected icon
 * landed, for Hisan's optional skim (Phase 2, human checkpoint). Run after a build.
 */
import fs from 'node:fs';
import path from 'node:path';
import { searchIcons } from '../src/search/index';
import { SEARCH_FIXTURES } from '../tests/search-fixtures';

const ROOT = path.resolve(import.meta.dirname, '..');
const q = (s: string) => `"${String(s).replace(/"/g, '""')}"`;
const lines = ['query,language,expected,expected_rank,in_top_5,top_1,top_2,top_3,top_4,top_5'];
let miss = 0;
for (const f of SEARCH_FIXTURES) {
  const all = searchIcons(f.query, { limit: 50 });
  const rank = all.findIndex((r) => r.name === f.expect) + 1;
  const top = all.slice(0, 5).map((r) => `${r.name} (${r.score.toFixed(1)} ${r.match})`);
  while (top.length < 5) top.push('');
  if (!rank || rank > 5) miss++;
  lines.push([q(f.query), f.lang, f.expect, rank || 'not in top 50', rank >= 1 && rank <= 5 ? 'yes' : 'NO', ...top.map(q)].join(','));
}
fs.mkdirSync(path.join(ROOT, 'qa', 'out'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'qa', 'out', 'search-review.csv'), '\uFEFF' + lines.join('\n') + '\n');
console.log(`wrote qa/out/search-review.csv · ${SEARCH_FIXTURES.length} queries · ${SEARCH_FIXTURES.length - miss} expected icons in top 5`);
if (miss) process.exitCode = 1;
