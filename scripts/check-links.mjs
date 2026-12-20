// AC-S18-2 / AC-S42-1: no broken internal links in the built site. Reads every HTML file in apps/web/dist (and the
// llms files), collects same-site href/src targets, and checks each resolves to a file, a page or a _redirects rule.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'apps/web/dist');
const SITE = 'https://artui.tarunno.tech';
if (!existsSync(DIST)) { console.error('check-links: build the site first (apps/web/dist missing)'); process.exit(1); }

const redirects = new Set();
if (existsSync(path.join(DIST, '_redirects'))) {
  for (const line of readFileSync(path.join(DIST, '_redirects'), 'utf8').split('\n')) {
    const [from] = line.trim().split(/\s+/);
    if (from && !from.startsWith('#')) redirects.add(from);
  }
}
/** Routes the Worker answers before assets (apps/edge). */
const WORKER = [/^\/mcp(\/|$)/];
/** Shell links to pages later phases build (roadmap.md). Remove each one when its page lands: a link to it then has to
 *  resolve like any other. */
const PENDING = new Set(['/templates', '/bn', '/changelog', '/hire', '/about', '/support', '/supporters', '/requests', '/privacy', '/license']);

function resolves(p) {
  if (WORKER.some((re) => re.test(p)) || redirects.has(p) || PENDING.has(p)) return true;
  const rel = decodeURIComponent(p).replace(/^\/+/, '');
  const candidates = rel === '' ? ['index.html'] : [rel, `${rel}.html`, path.join(rel, 'index.html')];
  return candidates.some((c) => existsSync(path.join(DIST, c)) && !c.endsWith(path.sep));
}

const files = readdirSync(DIST, { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile() && /\.(html|txt)$/.test(e.name) && !path.join(e.parentPath ?? e.path, e.name).includes(`${path.sep}data${path.sep}`))
  .map((e) => path.join(e.parentPath ?? e.path, e.name));
const broken = new Map();
let checked = 0;
const ATTR = /\s(?:href|src)="([^"]*)"/g;
// In llms*.txt: site URLs anywhere, relative paths only as Markdown link targets (code samples have `</main>`, `/plugin`…).
const TXT = /https:\/\/artui\.tarunno\.tech[^\s)>\]"'`]*|\]\((\/[a-z0-9][^\s)]*)\)/g;
const htmlOf = (p) => {
  const rel = decodeURIComponent(p).replace(/^\/+/, '');
  for (const c of rel === '' ? ['index.html'] : [`${rel}.html`, path.join(rel, 'index.html'), rel]) {
    const f = path.join(DIST, c);
    if (c.endsWith('.html') && existsSync(f)) return readFileSync(f, 'utf8');
  }
  return null;
};
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  const targets = file.endsWith('.html') ? [...text.matchAll(ATTR)].map((m) => m[1]) : [...text.matchAll(TXT)].map((m) => m[1] ?? m[0]);
  for (let target of new Set(targets)) {
    if (target.startsWith(SITE)) target = target.slice(SITE.length) || '/';
    if (!target.startsWith('/') || target.startsWith('//') || target.includes('{')) continue; // {placeholders} are patterns
    const [, route = '', hash] = /^([^?#]*)(?:\?[^#]*)?(?:#(.*))?$/.exec(target.replace(/[.,;:]+$/, '')) ?? [];
    checked++;
    // A #fragment on another page must name an id there (e.g. /docs/icons#draw, S-06).
    const ok = resolves(route) && (!hash || PENDING.has(route) || (htmlOf(route)?.includes(`id="${hash}"`) ?? true));
    if (!ok) {
      const from = path.relative(DIST, file);
      if (!broken.has(target)) broken.set(target, from);
    }
  }
}
if (broken.size) {
  console.error(`check-links: ${broken.size} broken internal link(s):`);
  for (const [target, from] of [...broken].slice(0, 50)) console.error(`  ${target}  (first in ${from})`);
  process.exit(1);
}
console.log(`check-links: ${checked} internal links in ${files.length} files resolve`);
