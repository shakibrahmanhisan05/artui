// S-36 / SEO-PLAN checks over the built site (apps/web/dist). Run after `pnpm build`: `pnpm seo:check`.
// The sitemaps are the list of indexable pages. For each listed URL:
//   the page exists as a real HTML file (no alias, no preview: AC-S36-4), its canonical is that URL, its title is ≤ 60
//   and its description ≤ 155 characters and both are unique (AC-S36-1), its JSON-LD parses and has no rating or
//   review markup (S-36 "nothing invented"), its og:image file exists, and lastmod is a real date.
// Every page: INDEXING=off → noindex on every page and robots.txt "Disallow: /"; INDEXING=on → sitemap pages carry no
// noindex and robots.txt is S-36's exact text (AC-S36-3). hreflang pairs (S-36) and llms links (S-42) are checked too.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'apps/web/dist');
const SITE = 'https://artui.tarunno.tech';
const INDEXING = (process.env.INDEXING ?? 'off') === 'on';
const problems = [];
const fail = (msg) => problems.push(msg);

if (!existsSync(path.join(DIST, 'index.html'))) { console.error('check-seo: build the site first (apps/web/dist is missing)'); process.exit(1); }

const read = (rel) => readFileSync(path.join(DIST, rel), 'utf8');
const unesc = (s = '') => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#x27;/g, "'");
const metaContent = (html, attr, key) => {
  const m = html.match(new RegExp(`<meta ${attr}="${key}" content="([^"]*)"`)) ?? html.match(new RegExp(`<meta content="([^"]*)" ${attr}="${key}"`));
  return m ? unesc(m[1]) : undefined;
};
/** /icons/bell → icons/bell.html; / → index.html (Astro build.format "file"). */
const fileFor = (loc) => {
  const p = new URL(loc).pathname.replace(/^\/+|\/+$/g, '');
  return p ? `${p}.html` : 'index.html';
};
function allHtml(dir = DIST, out = []) {
  for (const f of readdirSync(dir)) {
    const p = path.join(dir, f);
    if (statSync(p).isDirectory()) { if (!['_astro', 'og', 'frame'].includes(f)) allHtml(p, out); } else if (f.endsWith('.html')) out.push(path.relative(DIST, p).replace(/\\/g, '/'));
  }
  return out;
}

// ---- robots.txt (AC-S36-3)
const robots = read('robots.txt');
const ROBOTS_ON = `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /mcp\nSitemap: ${SITE}/sitemap-index.xml\n`;
if (INDEXING ? robots !== ROBOTS_ON : robots !== 'User-agent: *\nDisallow: /\n') fail(`robots.txt does not match S-36 for INDEXING=${INDEXING ? 'on' : 'off'}`);

// ---- sitemaps (S-36: index + 8 sections, ≤ 50,000 URLs each)
const SECTIONS = ['pages', 'icons', 'icon-categories', 'components', 'component-categories', 'palettes', 'templates', 'docs'];
const index = read('sitemap-index.xml');
const listed = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (JSON.stringify(listed) !== JSON.stringify(SECTIONS.map((s) => `${SITE}/sitemap-${s}.xml`))) fail('sitemap-index.xml does not list the 8 S-36 section sitemaps in order');
const urls = [];
for (const s of SECTIONS) {
  const xml = read(`sitemap-${s}.xml`);
  const entries = [...xml.matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?<\/url>/g)].map((m) => ({ loc: m[1], lastmod: m[2], section: s }));
  if (entries.length > 50000) fail(`sitemap-${s}.xml has ${entries.length} URLs (max 50,000)`);
  if (!entries.length) fail(`sitemap-${s}.xml is empty`);
  for (const e of entries) if (e.lastmod && !/^\d{4}-\d{2}-\d{2}$/.test(e.lastmod)) fail(`${e.loc}: lastmod "${e.lastmod}" is not a date`);
  urls.push(...entries);
}
const seen = new Set();
for (const u of urls) { if (seen.has(u.loc)) fail(`${u.loc} is listed twice in the sitemaps`); seen.add(u.loc); }

// ---- every listed page
const titles = new Map(), descs = new Map();
const banned = /"@type":\s*"(AggregateRating|Review|Rating|Offer)"/;
for (const { loc } of urls) {
  if (!loc.startsWith(`${SITE}/`) || loc.includes('?') || loc.includes('#')) { fail(`${loc}: not a clean URL on ${SITE}`); continue; }
  const rel = fileFor(loc);
  if (!existsSync(path.join(DIST, rel))) { fail(`${loc}: listed in a sitemap but there is no page (alias or missing)`); continue; }
  const html = read(rel);
  const title = unesc(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '');
  const desc = metaContent(html, 'name', 'description') ?? '';
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  const robotsMeta = metaContent(html, 'name', 'robots') ?? '';
  if (!title) fail(`${loc}: no <title>`);
  if ([...title].length > 60) fail(`${loc}: title is ${[...title].length} characters (max 60): ${title}`);
  if (!desc) fail(`${loc}: no meta description`);
  if ([...desc].length > 155) fail(`${loc}: description is ${[...desc].length} characters (max 155)`);
  if (titles.has(title)) fail(`${loc}: same title as ${titles.get(title)}: ${title}`); else titles.set(title, loc);
  if (descs.has(desc)) fail(`${loc}: same description as ${descs.get(desc)}`); else descs.set(desc, loc);
  if (canonical !== loc) fail(`${loc}: canonical is ${canonical ?? 'missing'}`);
  if (/noindex/.test(robotsMeta) !== !INDEXING) fail(`${loc}: robots meta "${robotsMeta}" with INDEXING=${INDEXING ? 'on' : 'off'}`);
  if (/\/preview$/.test(loc)) fail(`${loc}: previews are never listed`);
  for (const k of ['og:title', 'og:description', 'og:url', 'og:type', 'og:image']) if (!metaContent(html, 'property', k)) fail(`${loc}: no ${k}`);
  if (metaContent(html, 'property', 'og:url') !== loc) fail(`${loc}: og:url differs from the canonical`);
  if (metaContent(html, 'name', 'twitter:card') !== 'summary_large_image') fail(`${loc}: twitter:card is not summary_large_image`);
  const og = metaContent(html, 'property', 'og:image');
  if (og && !existsSync(path.join(DIST, new URL(og).pathname))) fail(`${loc}: og:image ${og} was not built`);
  const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  if (blocks.length > 1) fail(`${loc}: ${blocks.length} JSON-LD blocks (SEO-PLAN §3: one, in @graph form)`);
  for (const b of blocks) {
    try { const j = JSON.parse(b); if (!j['@context'] || !Array.isArray(j['@graph'])) fail(`${loc}: JSON-LD is not in @graph form`); } catch (e) { fail(`${loc}: JSON-LD does not parse (${e.message})`); }
    if (banned.test(b)) fail(`${loc}: JSON-LD has rating, review or offer markup`);
    if (b.includes('\\n')) fail(`${loc}: JSON-LD text has a line break (rich results show it as is)`);
  }
  if (!/^(\/|\/(icons|components|palettes|templates|docs|draw|theme-lab|agents|support|hire|changelog|requests|supporters|privacy|license|about|bn)(\/.*)?)$/.test(new URL(loc).pathname)) fail(`${loc}: not a known URL pattern (SEO-PLAN §1)`);
}

// ---- pages that must never be listed, and noindex everywhere before launch
const listedFiles = new Set(urls.map((u) => fileFor(u.loc)));
for (const rel of allHtml()) {
  const html = read(rel);
  const robotsMeta = metaContent(html, 'name', 'robots') ?? '';
  if (!INDEXING && !/noindex/.test(robotsMeta)) fail(`/${rel}: INDEXING=off but no noindex`);
  if (listedFiles.has(rel) && /noindex/.test(robotsMeta) && INDEXING) fail(`/${rel}: noindex page in a sitemap`);
  if (/^(admin|404|500|offline)\.html$/.test(rel) && listedFiles.has(rel)) fail(`/${rel}: must not be in a sitemap`);
}

// ---- hreflang pairs (S-36): en, bn and x-default on both pages of each pair
const PAIRS = [['/', '/bn'], ['/support', '/bn/support'], ['/privacy', '/bn/privacy'], ['/docs/getting-started', '/bn/guide']];
for (const [en, bn] of PAIRS) for (const p of [en, bn]) {
  const html = read(fileFor(SITE + p));
  for (const [lang, target] of [['en', en], ['bn', bn], ['x-default', en]]) {
    const want = `<link rel="alternate" hreflang="${lang}" href="${SITE}${target === '/' ? '/' : target}"`;
    if (!html.includes(want) && !html.includes(want.replace(`${SITE}/"`, `${SITE}"`))) fail(`${p}: no hreflang ${lang} → ${target}`);
  }
}

// ---- llms files (S-42): served, linked from /agents, never in a sitemap
for (const f of ['llms.txt', 'llms-full.txt']) {
  if (!existsSync(path.join(DIST, f))) fail(`/${f} is missing`);
  if (!read('agents.html').includes(`href="/${f}"`)) fail(`/agents does not link /${f}`);
  if (seen.has(`${SITE}/${f}`)) fail(`/${f} is in a sitemap`);
}

const n = urls.length;
if (problems.length) {
  console.error(`check-seo: ${problems.length} problem(s) over ${n} sitemap URLs:\n  ${problems.slice(0, Number(process.env.SEO_SHOW ?? 60)).join('\n  ')}${problems.length > Number(process.env.SEO_SHOW ?? 60) ? `\n  … and ${problems.length - Number(process.env.SEO_SHOW ?? 60)} more` : ''}`);
  process.exit(1);
}
console.log(`check-seo: OK — ${n} sitemap URLs (INDEXING=${INDEXING ? 'on' : 'off'}): titles ≤ 60 and descriptions ≤ 155, unique; canonical, OG and JSON-LD on each; robots and hreflang as S-36.`);
