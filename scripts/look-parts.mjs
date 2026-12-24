#!/usr/bin/env node
// Look at the parts, many at a time: contact sheets of every component demo (or every template) at phone and desktop
// widths, light and dark, in any brand, plus a list of what a script can measure (sideways scroll, small keys, small text).
// The sheets are for eyes. Needs a built site (pnpm build). Output: qa/out/look/<label>/ (gitignored).
//   node scripts/look-parts.mjs --list
//   node scripts/look-parts.mjs --picks --w=360,390,430,702                     the 48 parts people see first
//   node scripts/look-parts.mjs --shelf=dashboards --w=390,702 --mode=light,dark
//   node scripts/look-parts.mjs --only=Dialog,Drawer --press --w=390            presses the demo's first button first
//   node scripts/look-parts.mjs --shelf=all --w=390 --brand=folded,balloon,ride
//   node scripts/look-parts.mjs --templates --w=360,390,430,1280,1440           whole pages, one picture each
// Options: --pack=clean-minimal (the old look, for a before), --label=name, --per=24 (tiles on a sheet)
// PW_CHANNEL=chrome uses the installed Chrome.
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const WEB = path.join(ROOT, 'apps/web'), DIST = path.join(WEB, 'dist');
const arg = (n, d) => { const a = process.argv.find((x) => x === `--${n}` || x.startsWith(`--${n}=`)); return a === undefined ? d : a.includes('=') ? a.slice(a.indexOf('=') + 1) : true; };
const csv = (v) => String(v).split(',').filter(Boolean);

// ---- what to look at
const items = JSON.parse(readFileSync(path.join(ROOT, 'packages/registry/out/components/index.json'), 'utf8'));
const demoOf = (c) => c.demo ?? c.name;
const shelvesTs = readFileSync(path.join(WEB, 'src/lib/shelves.ts'), 'utf8');
const SHELVES = [...shelvesTs.matchAll(/slug: '([\w-]+)', key:[\s\S]*?categories: \[([^\]]*)\][\s\S]*?picks: \[([^\]]*)\]/g)]
  .map((m) => ({ slug: m[1], categories: [...m[2].matchAll(/'([^']+)'/g)].map((x) => x[1]), picks: [...m[3].matchAll(/'([^']+)'/g)].map((x) => x[1]) }));
const catOf = (c) => c.category?.slug ?? c.category ?? '';
const slugify = (s) => String(s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const inShelf = (c, s) => s.categories.includes(catOf(c)) || s.categories.includes(slugify(catOf(c)));
const uniq = (a) => [...new Set(a)];
let groups; // [label, demo names]
const only = arg('only'), shelf = arg('shelf');
if (only) groups = [['only', csv(only)]];
else if (arg('picks')) groups = SHELVES.map((s) => [`picks-${s.slug}`, s.picks]);
else if (shelf) groups = SHELVES.filter((s) => shelf === 'all' || csv(shelf).includes(s.slug)).map((s) => [s.slug, uniq(items.filter((c) => inShelf(c, s)).map(demoOf))]);
else groups = SHELVES.map((s) => [s.slug, uniq(items.filter((c) => inShelf(c, s)).map(demoOf))]);
const templates = arg('templates');
const slugs = JSON.parse(readFileSync(path.join(ROOT, 'packages/registry/out/templates/index.json'), 'utf8'));
const tplSlugs = (Array.isArray(slugs) ? slugs : slugs.templates ?? Object.values(slugs)).map((t) => t.slug ?? t).filter((s) => typeof s === 'string' && (templates === true || !templates || csv(templates).includes(s)));
if (arg('list')) {
  for (const [g, names] of groups) console.log(`${g} (${names.length}): ${names.join(' ')}`);
  console.log(`templates (${tplSlugs.length}): ${tplSlugs.join(' ')}`);
  process.exit(0);
}
if (!existsSync(path.join(DIST, 'frame/component.html'))) { console.error('look-parts: build the site first (pnpm build)'); process.exit(1); }

const widths = csv(arg('w', templates ? '390,1280' : '390,702')).map(Number);
const modes = csv(arg('mode', 'light')), brands = csv(arg('brand', 'line')), press = !!arg('press');
const pack = arg('pack'), per = Number(arg('per', 24));
const out = path.join(ROOT, 'qa/out/look', String(arg('label', templates ? 'templates' : 'parts')));
mkdirSync(out, { recursive: true });

// ---- a small server for dist/ (build.format 'file': /a/b → a/b.html)
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
const server = createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname), base = path.join(DIST, rel);
  const file = [base, `${base}.html`, path.join(base, 'index.html')].find((f) => f.startsWith(DIST) && existsSync(f) && statSync(f).isFile());
  if (!file) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;

const require = createRequire(path.join(WEB, 'package.json'));
const { chromium } = require('@playwright/test');
const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
const settle = (page) => page.evaluate(async () => { await document.fonts.ready; await new Promise((r) => setTimeout(r, 350)); });

/** What a script can see. The rest is for eyes. */
const measure = (page, phone) => page.evaluate((phone) => {
  const bad = [], seen = new Set();
  const vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.opacity !== '0' && !e.closest('.aui-vh, [aria-hidden=true]'); };
  const add = (k) => { if (!seen.has(k) && seen.size < 12) { seen.add(k); bad.push(k); } };
  if (document.documentElement.scrollWidth > innerWidth + 1) add(`page scrolls sideways by ${document.documentElement.scrollWidth - innerWidth}px`);
  for (const e of document.querySelectorAll('body *')) {
    if (!vis(e)) continue;
    const s = getComputedStyle(e), r = e.getBoundingClientRect();
    if (phone && /(auto|scroll)/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 1) add(`${e.classList[0] ?? e.tagName} scrolls sideways`);
    if ([...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(s.fontSize) < 12) add(`${e.classList[0] ?? e.tagName} text is ${parseFloat(s.fontSize).toFixed(1)}px`);
    if (phone && e.matches('button, a[href], [role=button], [role=tab], select') && r.height < 40 && s.display !== 'inline') add(`${e.classList[0] ?? e.tagName} is only ${Math.round(r.height)}px tall`);
    if (r.right > innerWidth + 1 && !e.closest('[style*="overflow"], .aui-tablewrap')) add(`${e.classList[0] ?? e.tagName} is cut off at the right`);
  }
  return bad;
}, phone);

const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
async function sheet(ctx, name, tiles, w) {
  const cols = w <= 430 ? 6 : w <= 760 ? 4 : 2, tw = Math.round(Math.min(w, 1980 / cols));
  const page = await ctx.newPage();
  await page.setViewportSize({ width: cols * (tw + 14) + 14, height: 1000 });
  await page.setContent(`<style>body{margin:0;padding:14px;background:#777;columns:${cols};column-gap:14px;font:600 13px/1.6 ui-monospace,monospace;color:#fff}figure{break-inside:avoid;margin:0 0 14px}figcaption{background:#222;padding:2px 8px}figcaption i{color:#ffb4a8;font-style:normal;display:block;font-weight:400}img{display:block;width:100%}</style>${tiles.map((t) => `<figure><figcaption>${esc(t.name)}${t.bad.map((b) => `<i>${esc(b)}</i>`).join('')}</figcaption><img src="data:image/jpeg;base64,${t.img}"></figure>`).join('')}`);
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(out, `${name}.jpg`), fullPage: true, type: 'jpeg', quality: 82 });
  await page.close();
}

const report = [];
for (const brand of brands) for (const mode of modes) for (const w of widths) {
  const phone = w <= 430;
  const ctx = await browser.newContext({ viewport: { width: w, height: phone ? 844 : 900 }, deviceScaleFactor: phone ? 2 : 1, hasTouch: phone, reducedMotion: 'reduce', colorScheme: mode });
  await ctx.addInitScript((id) => { try { if (id === 'line') localStorage.removeItem('artui:brand'); else localStorage.setItem('artui:brand', JSON.stringify({ id })); } catch {} }, brand);
  const tag = `${w}-${mode}-${brand}`;
  if (templates) {
    for (const slug of tplSlugs) {
      const page = await ctx.newPage(); const errors = [];
      page.on('pageerror', (e) => errors.push(String(e)));
      try {
        await page.goto(`${origin}/templates/${slug}/preview?motion=reduce${arg('mode') ? `&mode=${mode}` : ''}`); // no --mode: the template's own
        // attached, not visible: a template's first section can be hidden on a phone (saas-dashboard's rail)
        await page.waitForSelector('[data-section]', { state: 'attached', timeout: 20_000 });
        await settle(page);
        await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += innerHeight * 0.7) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 90)); } scrollTo(0, 0); });
        await page.screenshot({ path: path.join(out, `${slug}-${tag}-first.png`) });
        await page.screenshot({ path: path.join(out, `${slug}-${tag}-whole.jpg`), fullPage: true, type: 'jpeg', quality: 82 });
        report.push([`${slug} ${tag}`, [...errors, ...(await measure(page, phone))]]);
      } catch (e) { report.push([`${slug} ${tag}`, [...errors, `failed: ${String(e).split('\n')[0]}`]]); console.error(`${slug} ${tag}: ${String(e).split('\n')[0]}`); }
      await page.close();
    }
  } else for (const [label, names] of groups) {
    let tiles = [], n = 0;
    const flush = async () => { if (tiles.length) await sheet(ctx, `${label}-${tag}${press ? '-pressed' : ''}-${n++}`, tiles, w); tiles = []; };
    const page = await ctx.newPage();
    for (const name of names) {
      const q = new URLSearchParams({ name, palette: 'site', mode, ...(pack ? { pack } : {}) });
      try {
        await page.setViewportSize({ width: w, height: phone ? 844 : 900 });
        await page.goto(`${origin}/frame/component?${q}`);
        await page.waitForSelector('.demo-frame__root', { timeout: 15_000 });
        await settle(page);
        let img;
        if (press) {
          const sel = await page.locator('.demo-frame__stage').getAttribute('data-press').catch(() => null); // Demo.press, or the first button
          await page.locator(`.demo-frame__stage ${sel || 'button'}`).first().click({ timeout: 3_000 }).catch(() => undefined);
          await page.waitForTimeout(450);
          img = await page.screenshot({ type: 'jpeg', quality: 85 });
        } else {
          const h = Math.min(1600, Math.ceil((await page.locator('.demo-frame').boundingBox())?.height ?? 400));
          await page.setViewportSize({ width: w, height: Math.max(120, h) });
          img = await page.screenshot({ type: 'jpeg', quality: 85, animations: 'disabled' });
        }
        const bad = await measure(page, phone);
        tiles.push({ name, img: img.toString('base64'), bad });
        if (bad.length) report.push([`${name} ${tag}`, bad]);
      } catch (e) { report.push([`${name} ${tag}`, [`failed: ${String(e).split('\n')[0]}`]]); }
      if (tiles.length >= per) await flush();
    }
    await flush();
    await page.close();
    console.log(`${label} ${tag}: ${names.length}`);
  }
  await ctx.close();
}
writeFileSync(path.join(out, 'report.md'), `# What a script can see\n\n${report.filter(([, b]) => b.length).map(([n, b]) => `- **${n}**: ${b.join('; ')}`).join('\n') || 'Nothing.'}\n`);
await browser.close(); server.close();
console.log(`Sheets and report.md in ${path.relative(ROOT, out)}. Now open them and look.`);
