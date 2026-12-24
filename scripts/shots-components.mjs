#!/usr/bin/env node
// S-07 / S-35.5 (v2, PRESS-IT.md §6.4): a picture of every component demo as the component page's stage shows it on a
// desktop (702 px wide), cut around everything the demo paints and nothing cut off (apps/web/public/shots/components/
// {slug}.webp, and the same framing in the site's dark colours in …/components/dark/{slug}.webp), with its size, where
// it sits in the stage and the tile shape it gets (apps/web/src/data/component-shots.json: 160, 240 or 360 px tall, one
// or two columns wide); and each demo's height in the stage at the phone and desktop widths
// (apps/web/src/data/demo-heights.json), so /components/[slug] shows the picture on the same pixels the live demo
// then takes, and nothing below it moves.
// It renders /frame/component from the built site in Chromium: the site's light and dark palettes, reduced motion and
// a fixed clock, at 2× pixel density so text stays sharp on phones: each picture is saved at 2× ({slug}.2x.webp) and
// scaled down to 1× ({slug}.webp); pages offer both with srcset + sizes (lib/shelves.ts), so a phone gets the smaller
// file whenever it is already sharp at the size shown, and the size in CSS pixels stays the one recorded here. An item is rendered again only when its source hash changes: its registry item (/r/{slug}.json and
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

const VERSION = 8; // bump when the way pictures are taken changes, to render everything again
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const WEB = path.join(ROOT, 'apps/web');
const DIST = path.join(WEB, 'dist');
const REG = path.join(ROOT, 'packages/registry/out');
const GALLERY = path.join(ROOT, 'packages/artui/gallery');
const OUT = path.join(WEB, 'public/shots/components');
const DATA = path.join(WEB, 'src/data/demo-heights.json');
const SHOTS = path.join(WEB, 'src/data/component-shots.json');
// Demo stage widths (component.css): 356 px on a 390 px phone, 702 px from a tablet up (the desktop stage is 702 px).
// ComponentStage (components/site/ComponentStage.astro) picks the matching height with the same breakpoint.
const STAGES = [356, 702];
const MIN_H = 240; // the stage's smallest height
const PALETTE = 'site'; // the site's own colours, light and dark (DemoFrame)
// Tile shapes (components.css): inside its 8 px padding and 1 px border a desktop tile's picture box is 222 px wide
// (two columns: 470) and 142 / 222 / 342 px tall; the picture is never scaled up, and shrinks to fit when taller.
const COL = 222, WIDE_COL = 470, PAD = 16;
const INNER = { s: 160 - 18, m: 240 - 18 };
// A demo wider than about two thirds of the stage takes two columns, so it isn't shrunk below half its size; the
// height is the smallest of 160 / 240 / 360 that holds the picture at that width (taller ones are fitted to 360).
function shape(w, h) {
  const wide = w >= 450;
  const shown = h * Math.min(1, (wide ? WIDE_COL : COL) / w);
  return { wide, tall: shown <= INNER.s ? 's' : shown <= INNER.m ? 'm' : 'l' };
}

const items = JSON.parse(readFileSync(path.join(REG, 'components/index.json'), 'utf8'));
const demoOf = (c) => c.demo ?? c.name;
const old = existsSync(DATA) ? JSON.parse(readFileSync(DATA, 'utf8')) : {};
const heights = { ...(old.heights ?? {}) };
const src = { ...(old.src ?? {}) };
const none = new Set(old.none ?? []);
const shots = existsSync(SHOTS) ? { ...JSON.parse(readFileSync(SHOTS, 'utf8')).shots } : {};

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
/** {slug}.webp is 1× (the 2× capture scaled down), {slug}.2x.webp the 2× capture; pages pick one with srcset + sizes. */
const picture = (c, mode = 'light', x2 = false) => path.join(OUT, mode === 'dark' ? 'dark' : '', `${c.slug}${x2 ? '.2x' : ''}.webp`);
/** Writes component-shots.json; every tile shape is worked out again from its size, so a change to shape() needs no re-render. */
function writeShots() {
  for (const k of Object.keys(shots)) if (!items.some((c) => c.slug === k)) delete shots[k];
  for (const v of Object.values(shots)) Object.assign(v, shape(v.w, v.h));
  const sorted = Object.fromEntries(Object.entries(shots).sort(([a], [b]) => a.localeCompare(b)));
  const body = Object.entries(sorted).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n');
  const next = `{
 "about": "Generated by scripts/shots-components.mjs. Per item: the picture's place in the stage (x, y) and size (w, h) in px, the stage width it was taken at (sw: 702, or wider for a component that scrolls sideways at 702, or 390 for a part made for phones), its tile shape (tall s/m/l = 160/240/360 px boxes, wide = two columns), and pressed when it shows what the demo opens (Demo.press).",
 "shots": {
${body}
 }
}
`;
  if (read(SHOTS) !== next) writeFileSync(SHOTS, next);
}
const done = (c) => none.has(demoOf(c)) || (heights[demoOf(c)]?.length === STAGES.length && !!shots[c.slug] && [false, true].every((x2) => existsSync(picture(c, 'light', x2)) && existsSync(picture(c, 'dark', x2))));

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
if (!todo.length) { writeShots(); console.log('shots-components: every picture is up to date'); process.exit(0); }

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
// Something inside the demo scrolls sideways (a board wider than the stage): the window is too narrow for it.
const overflows = (page) => page.evaluate(() => {
  const stage = document.querySelector('.demo-frame__stage');
  if (!stage) return false;
  if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) return true;
  for (const n of stage.querySelectorAll('*')) {
    if (n.scrollWidth <= n.clientWidth + 1) continue;
    const s = getComputedStyle(n);
    if (/(auto|scroll)/.test(s.overflowX) && n.clientWidth > 0) return true;
  }
  return false;
});
const WIDER = [900, 1100, 1198]; // tried in turn for a demo that scrolls sideways at 702 px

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

// What a press opened (Demo.press): the outermost dialog, sheet, menu, list or tooltip on show, wherever it is drawn (most
// are portalled out of the stage). A modal is pictured by its panel (the <dialog> itself fills the window); anything else
// with the demo beside it (the key it hangs from), unless it floats away from the demo.
const SURFACE = "[role='dialog'], [role='alertdialog'], [role='menu'], [role='listbox'], [role='tooltip'], [popover]:popover-open, dialog[open]";
const openedBox = (page, near) => page.evaluate(([sel, near]) => {
  const on = [...document.querySelectorAll(sel)].filter((n) => {
    const q = n.getBoundingClientRect(), s = getComputedStyle(n);
    return q.width > 4 && q.height > 4 && s.visibility !== 'hidden' && s.display !== 'none' && s.opacity !== '0';
  });
  const top = on.filter((n) => !on.some((m) => m !== n && m.contains(n)));
  if (!top.length) return null;
  const modal = top.some((n) => n.getAttribute('aria-modal') === 'true' || n.matches('dialog:modal'));
  const boxes = top.map((n) => (n.querySelector('.aui-dialog__panel') ?? n).getBoundingClientRect());
  if (!modal && near) {
    const l = Math.min(...boxes.map((q) => q.left)), t = Math.min(...boxes.map((q) => q.top)), r = Math.max(...boxes.map((q) => q.right)), b = Math.max(...boxes.map((q) => q.bottom));
    const gap = Math.max(near.l - r, l - near.r, near.t - b, t - near.b, 0);
    if (gap < 48) boxes.push({ left: near.l, top: near.t, right: near.r, bottom: near.b });
  }
  const W = document.documentElement.clientWidth;
  return { l: Math.max(0, Math.min(...boxes.map((q) => q.left))), t: Math.max(0, Math.min(...boxes.map((q) => q.top))), r: Math.min(W, Math.max(...boxes.map((q) => q.right))), b: Math.max(...boxes.map((q) => q.bottom)) };
}, [SURFACE, near]);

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
  await page.goto(`${origin}/frame/component?${new URLSearchParams({ name: demo, palette: PALETTE, mode: 'light', pack: 'press-it' })}`);
  await page.waitForSelector('.demo-frame__root', { timeout: 15_000 });
  await settle(page);
  if (await page.locator('.demo-frame__error').count()) { none.add(demo); delete heights[demo]; delete shots[c.slug]; src[demo] = hashOf(c); return; }
  const hs = [];
  for (const w of STAGES) { await page.setViewportSize({ width: w, height: 800 }); hs.push(Math.max(MIN_H, Math.ceil(await settle(page)))); }
  // The picture: the demo at the desktop stage width, everything it paints plus a margin, never cut. A demo taller
  // than the window gets a taller window (one that fills the window grows with it and is taken at the window's height).
  // The component's own natural width: the desktop stage, or wider until nothing in it scrolls sideways.
  // A demo that opens something (Demo.press) is pictured open, at the desktop stage or a phone's width (Demo.stage);
  // its heights above stay the closed demo's, which is how the live demo starts.
  const opener = await page.evaluate(() => {
    const st = document.querySelector('.demo-frame__stage');
    return st?.hasAttribute('data-press') ? { sel: st.getAttribute('data-press'), phone: st.getAttribute('data-stage') === 'phone' } : null;
  });
  let W = opener?.phone ? 390 : STAGES[STAGES.length - 1];
  let vh = opener ? (opener.phone ? 844 : 900) : 800;
  await page.setViewportSize({ width: W, height: vh });
  await settle(page);
  let box;
  if (opener) {
    const key = page.locator(`.demo-frame__stage ${opener.sel || 'button'}`).first();
    const at = await contentBox(page); // the closed demo (no scroll here, so page and window places agree)
    for (const how of ['left', 'right', 'hover']) { // a context menu opens on the right press, a tooltip on a hover (a press hides it)
      if (how === 'hover') { await page.mouse.move(0, 0); await key.hover({ timeout: 3_000 }); await page.waitForTimeout(900); }
      else { await key.click({ button: how, timeout: 3_000 }); await page.waitForTimeout(400); }
      await settle(page);
      box = await openedBox(page, at);
      if (box) break;
    }
    if (!box) throw new Error(`pressing ${opener.sel || 'its first button'} opened nothing`);
  } else {
    for (const w of WIDER) {
      if (!(await overflows(page))) break;
      W = w;
      await page.setViewportSize({ width: W, height: vh });
      await settle(page);
    }
    box = await contentBox(page);
    if (!box) throw new Error('the demo painted nothing');
    if (box.b + PAD > vh) {
      vh = Math.min(4000, Math.ceil(box.b + PAD));
      await page.setViewportSize({ width: W, height: vh });
      await settle(page);
      box = (await contentBox(page)) ?? box;
    }
  }
  const x = Math.max(0, Math.floor(box.l - PAD)), y = Math.max(0, Math.floor(box.t - PAD));
  const clip = { x, y, width: Math.min(W, Math.ceil(box.r + PAD)) - x, height: Math.min(vh, Math.ceil(box.b + PAD)) - y };
  const shoot = async (mode) => {
    await page.locator('.demo-frame__root').evaluate((el) => {
      const bg = getComputedStyle(el).backgroundColor;
      for (const e of [document.documentElement, document.body]) e.style.background = bg; // the margin in the demo's own canvas
    });
    const png = await page.screenshot({ clip, animations: 'disabled', caret: 'hide' }); // 2× (deviceScaleFactor)
    const files = [
      [picture(c, mode, true), await sharp(png).webp({ quality: 82, effort: 6 }).toBuffer()],
      [picture(c, mode), await sharp(png).resize(clip.width, clip.height, { kernel: 'lanczos3' }).webp({ quality: 82, effort: 6 }).toBuffer()],
    ];
    for (const [file, webp] of files) {
      if (existsSync(file) && await alike(readFileSync(file), webp)) same++;
      else { writeFileSync(file, webp); written++; }
    }
  };
  await shoot('light');
  // Dark: the same page re-themed in place (the frame's own message), so the framing matches the light picture.
  await page.evaluate(() => postMessage({ type: 'artui-demo', mode: 'dark', palette: 'site' }, location.origin));
  await page.waitForSelector('.demo-frame__root[data-aui-mode="dark"]', { timeout: 5_000 });
  await settle(page);
  await shoot('dark');
  heights[demo] = hs;
  shots[c.slug] = { x: clip.x, y: clip.y, w: clip.width, h: clip.height, sw: W, ...shape(clip.width, clip.height), ...(opener ? { pressed: true } : {}) };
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
  const ctx = await browser.newContext({ reducedMotion: 'reduce', deviceScaleFactor: 2, locale: 'en-GB', timezoneId: 'Asia/Dhaka' });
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
writeShots();
console.log(`shots-components: ${todo.length} rendered · ${written} picture(s) written · ${same} unchanged · ${none.size} item(s) without a demo${failed.length ? ` · ${failed.length} failed` : ''}`);
if (failed.length) { console.error(`  ${failed.join('\n  ')}`); process.exit(1); }
