#!/usr/bin/env node
// ADR-03: every built page must declare the cascade layers in the order site.css fixes —
// artui.base, artui.components, artui.recipes, site. A layer's place is set where the page's CSS first names it, so a
// page that imports an ArtUI stylesheet (which opens `@layer artui.components`) before the Base layout's CSS flips
// base over components: links and buttons then take the base colours (PHASE 8: the header CTA turned red on red).
// Fix: import extra ArtUI stylesheets after `import Base from …`.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'apps/web/dist');
const ORDER = ['artui.base', 'artui.components', 'artui.recipes', 'site'];
if (!existsSync(DIST)) { console.error('check-css-layers: build the site first (apps/web/dist missing)'); process.exit(1); }

const fileCache = new Map();
const cssOf = (href) => {
  if (!fileCache.has(href)) fileCache.set(href, readFileSync(path.join(DIST, href), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''));
  return fileCache.get(href);
};
/** Layer names in the order the CSS first names them (statements and blocks; nested names are not used here). */
const firstSeen = (css) => {
  const seen = [];
  for (const m of css.matchAll(/@layer\s+([^{;]+)[{;]/g)) for (const n of m[1].split(',').map((s) => s.trim())) if (!seen.includes(n)) seen.push(n);
  return seen;
};

const pages = readdirSync(DIST, { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile() && e.name.endsWith('.html'))
  .map((e) => path.join(e.parentPath ?? e.path, e.name));
const verdict = new Map();
const bad = [];
// Server-rendered ArtUI markup must come with the ArtUI stylesheet that styles it. Each page imports the extra sheets it
// needs (content.css, data.css …); a page that forgets one still renders the markup unstyled (PHASE 13: the palette
// export CodeBlock got the browser's 40 px figure margin and pushed the page 56 px sideways on phones).
const SHEETS = [
  { sheet: 'content.css', mark: 'class="aui-code"', rule: /(^|[};,])\.aui-code\{/ },
  { sheet: 'content.css', mark: 'class="aui-accordion', rule: /(^|[};,])\.aui-accordion\{/ },
  { sheet: 'data.css', mark: 'class="aui-table"', rule: /(^|[};,])\.aui-table\{/ },
];
const unstyled = [];
for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  // Stylesheets and <style> blocks in document order.
  const parts = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]*href="(\/[^"]+)"[^>]*>|<style[^>]*>([\s\S]*?)<\/style>/g)];
  const key = parts.map((m) => m[1] ?? `inline:${m[2]?.length}`).join('|');
  if (!verdict.has(key)) {
    const css = parts.map((m) => (m[1] ? cssOf(m[1]) : (m[2] ?? ''))).join('\n');
    const order = firstSeen(css).filter((n) => ORDER.includes(n));
    const ok = order.every((n, i) => ORDER.indexOf(n) > (i ? ORDER.indexOf(order[i - 1]) : -1));
    verdict.set(key, ok ? null : order.join(' → '));
    verdict.set(`css:${key}`, css.replace(/\s+/g, ''));
  }
  for (const s of SHEETS) if (html.includes(s.mark) && !s.rule.test(verdict.get(`css:${key}`))) unstyled.push(`${path.relative(DIST, file)}: ${s.mark} without ${s.sheet}`);
  const wrong = verdict.get(key);
  if (wrong) bad.push(`${path.relative(DIST, file)}: ${wrong}`);
}
if (unstyled.length) {
  console.error(`::error::${unstyled.length} page(s) render ArtUI markup without its stylesheet (import it after Base):\n  ${unstyled.slice(0, 20).join('\n  ')}`);
  process.exit(1);
}
if (bad.length) {
  console.error(`::error::${bad.length} page(s) declare the cascade layers out of order (want ${ORDER.join(' → ')}):\n  ${bad.slice(0, 20).join('\n  ')}`);
  process.exit(1);
}
console.log(`check-css-layers: ${pages.length} pages declare ${ORDER.join(' → ')} in order (${verdict.size / 2} distinct stylesheet sets); ArtUI markup has its stylesheet`);
