#!/usr/bin/env node
// S-38 per-page budgets on the built site: CSS ≤ 40 KB gzip, JS ≤ 120 KB gzip (stylesheets, module
// scripts, island component/renderer URLs and their static imports; lazy `import()` chunks don't count).
// KB = 1,000 bytes, the stricter reading. Usage: node scripts/check-budgets.mjs [distDir]
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { gzipSync } from 'node:zlib';

const DIST = process.argv[2] ?? 'apps/web/dist';
const LIMIT = { css: 40_000, js: 120_000 };
// The S-38 limits are hard: the 133 KB JS ratchet held while ARTUI trimmed SiteHeader's import chain was removed
// on 20 Dec 2026 (PR #7: icon pages 132.5 -> 106.4 KB). Keep CEILING equal to LIMIT; a new overage needs an ASK.
const CEILING = { ...LIMIT };
// Non-content pages with their own cap: the shared live-demo frame (S-08) holds every ArtUI gallery demo so the 669
// component pages stay small, the static palette previews (S-11) carry the component CSS their composition needs, and a
// template preview (S-15) is a whole site page in any of 16 style packs. All are noindex and load inside an <iframe> on a
// content page. Hisan (21 Dec, demo_frame_budget): no need to shrink these, smoothness matters more. The cap only catches
// a runaway jump.
const FRAME_CAP = { css: 72_000, js: 450_000 };
// /bn/templates/{slug}/preview is the same template preview in Bangla (PRESS-IT.md §7).
const capOf = (page) => (/^\/frame\/|^\/(?:bn\/)?templates\/[^/]+\/preview\.html$/.test(page) ? FRAME_CAP : null);
const gz = new Map();
const size = (buf) => gzipSync(buf, { level: 9 }).length;
const fileGz = (url) => {
  if (!gz.has(url)) gz.set(url, size(readFileSync(join(DIST, url))));
  return gz.get(url);
};
const STATIC_IMPORT = /\bfrom\s*["'](\.{1,2}\/[^"']+)["']|\bimport\s*["'](\.{1,2}\/[^"']+)["']/g;
function jsClosure(url, seen) {
  if (seen.has(url)) return;
  seen.add(url);
  const src = readFileSync(join(DIST, url), 'utf8');
  for (const m of src.matchAll(STATIC_IMPORT)) jsClosure(posix.join(posix.dirname(url), m[1] ?? m[2]), seen);
}
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));

const worst = { css: { n: 0, page: '' }, js: { n: 0, page: '' } };
const over = [];
const overSpec = { css: 0, js: 0 };
const frameWorst = { css: { n: 0, page: '' }, js: { n: 0, page: '' } };
let frames = 0;
const pages = walk(DIST).filter((f) => f.endsWith('.html'));
if (!pages.length) { console.error(`::error::no built pages in ${DIST}`); process.exit(1); }
for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  const page = '/' + file.slice(DIST.length + 1).replace(/\\/g, '/');
  let css = 0;
  for (const m of html.matchAll(/<link[^>]+rel="stylesheet"[^>]*href="(\/[^"]+)"/g)) css += fileGz(m[1]);
  for (const m of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) css += size(Buffer.from(m[1]));
  const seen = new Set();
  for (const m of html.matchAll(/<script[^>]+src="(\/[^"]+\.js)"/g)) jsClosure(m[1], seen);
  for (const m of html.matchAll(/(?:component|renderer)-url="(\/[^"]+\.js)"/g)) jsClosure(m[1], seen);
  let js = [...seen].reduce((n, u) => n + fileGz(u), 0);
  for (const m of html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) if (m[1].trim()) js += size(Buffer.from(m[1]));
  const cap = capOf(page);
  if (cap) {
    frames++;
    for (const [k, n] of [['css', css], ['js', js]]) {
      if (n > cap[k]) over.push(`${page}: ${k.toUpperCase()} ${(n / 1000).toFixed(1)} KB gzip > the frame cap ${cap[k] / 1000} KB`);
      if (n > frameWorst[k].n) frameWorst[k] = { n, page };
    }
    continue;
  }
  for (const [k, n] of [['css', css], ['js', js]]) {
    if (n > worst[k].n) worst[k] = { n, page };
    if (n > CEILING[k]) over.push(`${page}: ${k.toUpperCase()} ${(n / 1000).toFixed(1)} KB gzip > ${CEILING[k] / 1000} KB`);
    else if (n > LIMIT[k]) overSpec[k]++;
  }
}
const kb = (n) => `${(n / 1000).toFixed(1)} KB`;
if (frames) console.log(`budgets: ${frames} frame page(s) (capped ${FRAME_CAP.css / 1000}/${FRAME_CAP.js / 1000} KB) · worst CSS ${kb(frameWorst.css.n)} · worst JS ${kb(frameWorst.js.n)} (${frameWorst.js.page})`);
console.log(`budgets: ${pages.length - frames} content pages · worst CSS ${kb(worst.css.n)} (${worst.css.page}) · worst JS ${kb(worst.js.n)} (${worst.js.page})`);
for (const k of ['css', 'js']) if (overSpec[k]) console.warn(`::warning::${overSpec[k]} page(s) over the S-38 ${k.toUpperCase()} limit (${LIMIT[k] / 1000} KB) but under the recorded ceiling (${CEILING[k] / 1000} KB).`);
if (over.length) {
  console.error(`::error::S-38 budget exceeded on ${over.length} page(s):\n${over.slice(0, 20).join('\n')}`);
  process.exit(1);
}
