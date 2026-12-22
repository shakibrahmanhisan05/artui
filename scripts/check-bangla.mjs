#!/usr/bin/env node
// The Bangla rule (PRESS-IT.md §7): no Bangla letters or digits on any page outside /bn. Reads every built HTML file
// outside /bn (text, attributes, JSON-LD, inline scripts: the whole file) and fails on any character in U+0980–U+09FF
// except U+09F3, the taka sign, which may stand beside a real taka price (/support, the budget on /hire).
// Run after the site build: node scripts/check-bangla.mjs [distDir]
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const DIST = path.resolve(process.argv[2] ?? 'apps/web/dist');
const BANGLA = /[\u0980-\u09F2\u09F4-\u09FF]+/g;

function pages(dir) {
  const out = [];
  for (const f of readdirSync(dir)) {
    const p = path.join(dir, f);
    const rel = path.relative(DIST, p).replaceAll('\\', '/');
    if (rel === 'bn' || rel === 'bn.html' || rel.startsWith('bn/')) continue; // the Bangla site
    if (statSync(p).isDirectory()) { if (f !== '_astro' && f !== 'og') out.push(...pages(p)); } else if (f.endsWith('.html')) out.push(p);
  }
  return out;
}

const files = pages(DIST);
if (!files.length) { console.error(`check-bangla: no HTML under ${DIST} (build the site first)`); process.exit(1); }
const bad = [];
for (const file of files) {
  const html = readFileSync(file, 'utf8');
  const hits = [...html.matchAll(BANGLA)];
  if (!hits.length) continue;
  const at = hits[0].index;
  const near = html.slice(Math.max(0, at - 60), at + 60).replace(/\s+/g, ' ');
  bad.push(`/${path.relative(DIST, file).replaceAll('\\', '/')}  ${hits.length}×  …${near}…`);
}
if (bad.length) {
  console.error(`::error::Bangla outside /bn on ${bad.length} of ${files.length} pages (PRESS-IT.md §7):\n  ${bad.slice(0, 40).join('\n  ')}${bad.length > 40 ? `\n  … and ${bad.length - 40} more` : ''}`);
  process.exit(1);
}
console.log(`check-bangla: OK (${files.length} pages outside /bn, no Bangla letters or digits; ৳ only)`);
