#!/usr/bin/env node
// S-07 / S-35.5: a card picture for every component demo (WebP 320×200 in apps/web/public/shots/components/{slug}.webp,
// and the same framing in the site's dark palette in …/components/dark/{slug}.webp for dark mode)
// and each demo's height in the demo stage at three widths (apps/web/src/data/demo-heights.json), so
// /components/[slug] reserves the demo's space before it loads and nothing below it moves.
// It renders /frame/component from the built site in Chromium: the site's light and dark palettes, reduced motion and
// a fixed clock. An item is rendered again only when its source hash changes: its registry item (/r/{slug}.json and
// the items it depends on), the gallery file that holds its demo, and the frame itself. A picture is rewritten only
// when its bytes change.
//
// Usage: pnpm --filter web build && node scripts/shots-components.mjs   renders new and changed items
//        node scripts/shots-components.mjs --all                         renders everything again (about a minute)
//        node scripts/shots-components.mjs --only=Accordion,Tabs          renders these demos
//        node scripts/shots-components.mjs --check                       CI: every item has a picture and heights
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const VERSION = 5; // bump when the way pictures are taken changes, to render everything again
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const WEB = path.join(ROOT, 'apps/web');
const DIST = path.join(WEB, 'dist');
const REG = path.join(ROOT, 'packages/registry/out');
const GALLERY = path.join(ROOT, 'packages/artui/gallery');
const OUT = path.join(WEB, 'public/shots/components');
const DATA = path.join(WEB, 'src/data/demo-heights.json');
// Demo stage widths (library.css): 356 px on a 390 px phone (the page switches at 600 px), 702 px on a 768 px tablet,
// at most 1198 px from a 1232 px window up. ComponentDemo picks the matching height with the same breakpoints.
const STAGES = [356, 702, 1198];
const MIN_H = 240; // ComponentDemo's smallest stage
const LIGHT = 'cloud-dancer-persimmon'; // the site's light and dark palettes (CLAUDE.md §7)
const DARK = 'plum-noir-wasabi';

const items = JSON.parse(readFileSync(path.join(REG, 'components/index.json'), 'utf8'));
const demoOf = (c) => c.demo ?? c.name;
const old = existsSync(DATA) ? JSON.parse(readFileSync(DATA, 'utf8')) : {};
const heights = { ...(old.heights ?? {}) };
const src = { ...(old.src ?? {}) };
const none = new Set(old.none ?? []);

// ---- source hashes ----
const sha = (...parts) => { const h = createHash('sha256'); for (const p of parts) h.update(p).update('\0'); return h.digest('hex').slice(0, 16); };
const read = (f) => (existsSync(f) ? readFileSync(f, 'utf8') : '');
const shared = sha(String(VERSION), read(path.join(GALLERY, 'demo-kit.tsx')), read(path.join(WEB, 'src/components/DemoFrame.tsx')), read(path.join(WEB, 'src/pages/frame/component.astro')));
const demoFile = new Map(); // demo name → the gallery file that defines it
for (const f of readdirSync(GALLERY).filter((n) => /^demos.*\.tsx$/.test(n)).sort()) {
  const text = read(path.join(GALLERY, f));
  for (const m of text.matchAll(/^ {2}(\w+): \{/gm)) if (!demoFile.has(m[1])) demoFile.set(m[1], text);
}
function itemText(slug, seen = new Set()) { // the registry item and everything it depends on, each once
  if (seen.has(slug)) return '';
  seen.add(slug);
  const text = read(path.join(REG, 'r', `${slug}.json`));
  if (!text) return '';
  const deps = (JSON.parse(text).registryDependencies ?? []).map((u) => String(u).match(/\/r\/([\w-]+)\.json$/)?.[1]).filter(Boolean);
  return text + deps.sort().map((d) => itemText(d, seen)).join('');
}
const hashOf = (c) => sha(shared, itemText(c.slug), demoFile.get(demoOf(c)) ?? '');
const picture = (c, mode = 'light') => path.join(OUT, mode === 'dark' ? 'dark' : '', `${c.slug}.webp`);
const done = (c) => none.has(demoOf(c)) || (heights[demoOf(c)]?.length === STAGES.length && existsSync(picture(c)) && existsSync(picture(c, 'dark')));

if (process.argv.includes('--check')) {
  const missing = items.filter((c) => !done(c));
  const stale = items.filter((c) => done(c) && src[demoOf(c)] !== hashOf(c));
  if (stale.length) console.log(`::warning::shots-components: ${stale.length} picture(s) older than their source (${stale.slice(0, 8).map((c) => c.name).join(', ')}${stale.length > 8 ? ' …' : ''}). Run: pnpm --filter web build && node scripts/shots-components.mjs`);
  if (missing.length) {
    console.error(`::error::shots-components: ${missing.length} item(s) without a card picture or demo heights: ${missing.slice(0, 12).map((c) => c.name).join(', ')}${missing.length > 12 ? ' …' : ''}\nRun: pnpm --filter web build && node scripts/shots-components.mjs`);
    process.exit(1);
  }
  console.log(`shots-components: OK (${items.length - none.size} pictures with heights, ${none.size} item(s) without a demo, ${stale.length} stale)`);
  process.exit(0);
}

if (!existsSync(path.join(DIST, 'frame/component.html'))) { console.error('shots-components: build the site first (pnpm --filter web build)'); process.exit(1); }
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',');
const all = process.argv.includes('--all');
const todo = items.filter((c) => (only ? only.includes(demoOf(c)) || only.includes(c.name) : all || !done(c) || src[demoOf(c)] !== hashOf(c)));
if (!todo.length) { console.log('shots-components: every picture is up to date'); process.exit(0); }

const require = createRequire(path.join(WEB, 'package.json'));
const { chromium } = require('@playwright/test');
const sharp = require('sharp');

// A small static server for dist/ (build.format 'file': /a/b → a/b.html).
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff', '.svg': 'image/svg+xml', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
const server = createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const base = path.join(DIST, rel);
  const file = [base, `${base}.html`, path.join(base, 'index.html')].find((f) => f.startsWith(DIST) && existsSync(f) && statSync(f).isFile());
  if (!file) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;

const settle = (page) => page.evaluate(async () => {
  await document.fonts.ready;
  await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; }))));
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 60))));
  return document.querySelector('.demo-frame')?.getBoundingClientRect().height ?? 0;
});

// The part of the page the demo paints on: text, pictures, controls and anything with a fill, border or shadow.
const contentBox = (page) => page.evaluate(() => {
  const stage = document.querySelector('.demo-frame__stage');
  if (!stage) return null;
  const W = document.documentElement.clientWidth;
  let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
  const add = (q) => {
    if (q.width < 1 || q.height < 1 || q.right <= 0 || q.left >= W) return;
    l = Math.min(l, Math.max(0, q.left)); t = Math.min(t, q.top); r = Math.max(r, Math.min(W, q.right)); b = Math.max(b, q.bottom);
  };
  const walk = document.createTreeWalker(stage, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (n.nodeType === Node.TEXT_NODE) {
      if (n.textContent.trim()) { const g = document.createRange(); g.selectNodeContents(n); add(g.getBoundingClientRect()); }
      continue;
    }
    const s = getComputedStyle(n);
    if (s.visibility === 'hidden' || s.opacity === '0') continue;
    const edge = ['Top', 'Right', 'Bottom', 'Left'].some((k) => parseFloat(s[`border${k}Width`]) > 0 && s[`border${k}Style`] !== 'none');
    const paints = /^(IMG|INPUT|TEXTAREA|SELECT|CANVAS|VIDEO|PROGRESS|METER|svg)$/.test(n.tagName) || edge
      || s.backgroundColor !== 'rgba(0, 0, 0, 0)' || s.backgroundImage !== 'none' || s.boxShadow !== 'none';
    if (paints) add(n.getBoundingClientRect());
  }
  return Number.isFinite(l) ? { l, t: t + scrollY, r, b: b + scrollY, W, H: document.documentElement.scrollHeight } : null;
});

// Two renders of the same demo can differ by anti-aliasing noise (a few hundred pixels, a few levels). Treat that as the
// same picture, so a re-render doesn't rewrite files nobody could tell apart.
async function alike(a, b) {
  if (a.equals(b)) return true;
  const [x, y] = await Promise.all([a, b].map((f) => sharp(f).raw().toBuffer({ resolveWithObject: true })));
  if (x.info.width !== y.info.width || x.info.height !== y.info.height || x.data.length !== y.data.length) return false;
  let off = 0;
  for (let i = 0; i < x.data.length; i++) {
    const d = Math.abs(x.data[i] - y.data[i]);
    if (d > 48) return false;
    if (d > 8) off++;
  }
  return off < x.data.length * 0.01;
}

async function one(page, c) {
  const demo = demoOf(c);
  await page.setViewportSize({ width: STAGES[STAGES.length - 1], height: 800 });
  await page.goto(`${origin}/frame/component?${new URLSearchParams({ name: demo, palette: LIGHT, mode: 'light', pack: 'clean-minimal' })}`);
  await page.waitForSelector('.demo-frame__root', { timeout: 15_000 });
  await settle(page);
  if (await page.locator('.demo-frame__error').count()) { none.add(demo); delete heights[demo]; src[demo] = hashOf(c); return; }
  const hs = [];
  for (const w of STAGES) { await page.setViewportSize({ width: w, height: 800 }); hs.push(Math.max(MIN_H, Math.ceil(await settle(page)))); }
  // The card: the demo as a desktop shows it, cropped around what it paints at 16:10 and fitted into 320×200.
  await page.setViewportSize({ width: (await page.locator('.demo-frame__stage--wide').count()) ? 960 : 688, height: 800 });
  await settle(page);
  const box = await contentBox(page);
  if (!box) throw new Error('the demo painted nothing');
  const P = 20, R = 1.6, MAX_W = 720; // wider than 720 px reads too small at 320 px: keep the start (logo, first columns)
  const cw = box.r - box.l + 2 * P, ch = box.b - box.t + 2 * P;
  let w = Math.min(MAX_W, Math.max(400, cw));
  if (w / ch < R) w = Math.min(box.W, MAX_W, Math.max(w, ch * R)); // tall: widen first
  const cut = w / ch < R; // still too tall: keep the top part
  const long = cw > w; // wider than the crop: keep the start
  const h = w / R;
  const x = Math.min(Math.max(0, long ? box.l - P : (box.l + box.r) / 2 - w / 2), box.W - w);
  const y = cut ? Math.max(0, box.t - P) : (box.t + box.b) / 2 - h / 2; // above the page top when short: filled below
  const top = Math.round(Math.max(0, -y));
  const clip = { x: Math.round(x), y: Math.round(Math.max(0, y)), width: Math.round(w), height: Math.round(Math.min(h - top, box.H - Math.max(0, y))) };
  const shoot = async (file) => {
    const bg = await page.locator('.demo-frame__root').evaluate((el) => {
      const c = getComputedStyle(el).backgroundColor;
      for (const e of [document.documentElement, document.body]) e.style.background = c; // no white band below a short demo
      return c;
    });
    // The crop is always inside the 800 px window (h ≤ 450); a full-page capture would re-lay out viewport-height demos.
    const png = await page.screenshot({ clip, animations: 'disabled', caret: 'hide' });
    const webp = await sharp(await sharp(png).extend({ top, background: bg }).toBuffer()).resize(320, 200, { fit: 'contain', background: bg }).webp({ quality: 82, effort: 6 }).toBuffer();
    if (existsSync(file) && await alike(readFileSync(file), webp)) same++;
    else { writeFileSync(file, webp); written++; }
  };
  await shoot(picture(c));
  // Dark: the same page re-themed in place (the frame's own message), so the framing matches the light picture.
  await page.evaluate((palette) => postMessage({ type: 'artui-demo', mode: 'dark', palette }, location.origin), DARK);
  await page.waitForSelector('.demo-frame__root[data-aui-mode="dark"]', { timeout: 5_000 });
  await settle(page);
  await shoot(picture(c, 'dark'));
  heights[demo] = hs;
  none.delete(demo);
  src[demo] = hashOf(c);
}

let written = 0, same = 0;
mkdirSync(path.join(OUT, 'dark'), { recursive: true });
const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
const queue = [...todo];
const failed = [];
const workers = Math.max(1, Math.min(6, Math.floor(availableParallelism() / 2)));
await Promise.all(Array.from({ length: workers }, async () => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce', deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'Asia/Dhaka' });
  const page = await ctx.newPage();
  await page.clock.setFixedTime(new Date('2026-12-22T10:00:00+06:00')); // clocks and countdowns look the same every run
  for (let c = queue.shift(); c; c = queue.shift()) {
    try { await one(page, c); } catch (e) { failed.push(`${c.name}: ${String(e.message).split('\n')[0]}`); }
  }
  await ctx.close();
}));
await browser.close();
server.close();

const byName = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
const lines = (o, f) => Object.entries(byName(o)).map(([k, v]) => `  ${JSON.stringify(k)}: ${f(v)}`).join(',\n');
const next = `{
 "about": ${JSON.stringify(`Generated by scripts/shots-components.mjs. heights: demo stage height in px at stage widths ${STAGES.join(', ')}. src: source hash of the picture.`)},
 "heights": {
${lines(heights, (v) => JSON.stringify(v))}
 },
 "src": {
${lines(src, (v) => JSON.stringify(v))}
 },
 "none": ${JSON.stringify([...none].sort())}
}
`;
mkdirSync(path.dirname(DATA), { recursive: true });
if (read(DATA) !== next) writeFileSync(DATA, next);
console.log(`shots-components: ${todo.length} rendered · ${written} picture(s) written · ${same} unchanged · ${none.size} item(s) without a demo${failed.length ? ` · ${failed.length} failed` : ''}`);
if (failed.length) { console.error(`  ${failed.join('\n  ')}`); process.exit(1); }
