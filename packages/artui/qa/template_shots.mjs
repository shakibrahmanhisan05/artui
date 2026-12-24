// Real-browser QA for the templates (Phase 9): screenshots, axe in light and dark, console errors, layout shift,
// horizontal overflow and (Bangla templates) font loading. Writes:
//   templates/screenshots/{slug}-desktop.png (1280×800) and {slug}-phone.png (390×844)   committed, used by the site
//   templates/qa.json                                                                        automated results (exportBuilds kept)
//   <repo>/qa/out/<date>/phase-9/                                                            review sheet (gitignored, never deployed)
// Usage: node qa/template_shots.mjs [slug ...]      (QA_CHANNEL=chrome to use the installed Chrome)
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const repo = path.resolve(root, '../..');
const date = process.env.QA_DATE ?? new Date().toISOString().slice(0, 10);
const sheetDir = path.join(repo, 'qa/out', date, 'phase-9');
const shotDir = path.join(root, 'templates/screenshots');
const build = path.join(root, 'qa/out/template-preview');
for (const d of [sheetDir, shotDir]) fs.mkdirSync(d, { recursive: true });

execFileSync(process.execPath, ['scripts/preview.mjs', 'qa/template-preview.tsx', build], { cwd: root, stdio: 'inherit' });
const tsxEval = (code) => JSON.parse(execFileSync(process.execPath, ['--import', 'tsx', '-e', code], { cwd: root, encoding: 'utf8' }));
const all = tsxEval("import('./src/templates/types.ts').then((m) => console.log(JSON.stringify(m.TEMPLATE_SLUGS)))");
const slugs = process.argv.slice(2).length ? process.argv.slice(2) : all;
const metas = tsxEval(`Promise.all(${JSON.stringify(slugs)}.map((s) => import('./src/templates/' + s + '.tsx').then((m) => m.meta))).then((m) => console.log(JSON.stringify(m)))`);

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const srv = http.createServer((q, r) => {
  const f = path.join(build, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  const ff = fs.existsSync(f) && fs.statSync(f).isDirectory() ? path.join(f, 'index.html') : f;
  if (!fs.existsSync(ff)) { r.statusCode = 404; return r.end(); }
  r.setHeader('content-type', types[path.extname(ff)] ?? 'application/octet-stream');
  fs.createReadStream(ff).pipe(r);
}).listen(0);
const base = `http://localhost:${srv.address().port}/`;
const AXE = fs.readFileSync(path.join(root, 'node_modules/axe-core/axe.min.js'), 'utf8');
const browser = await chromium.launch(process.env.QA_CHANNEL ? { channel: process.env.QA_CHANNEL } : {});

/** Open one template; returns the page plus errors and layout-shift total measured from navigation. */
async function open(slug, { w, h, mode, reduced = false }) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => {
    window.__cls = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto(`${base}?t=${slug}${mode ? `&mode=${mode}` : ''}`);
  await page.waitForSelector('[data-demo-label]');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1400); // entrance motion settles (TextReveal / ScrollReveal run under a second)
  const cls = await page.evaluate(() => window.__cls);
  return { ctx, page, errors, cls };
}
/** Scroll the whole page once so scroll-triggered reveals have run, then return to the top. */
async function scrollThrough(page) {
  await page.evaluate(async () => {
    const step = innerHeight * 0.7;
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); }
    scrollTo(0, 0); await new Promise((r) => setTimeout(r, 400));
  });
}
async function axe(page) {
  await page.addScriptTag({ content: AXE });
  return page.evaluate(async () => {
    const r = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }, resultTypes: ['violations'] });
    return r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, targets: v.nodes.slice(0, 4).map((n) => n.target.join(' ')), summary: v.nodes[0]?.failureSummary?.split('\n').slice(0, 3).join(' ') }));
  });
}
const overflowX = (page) => page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - innerWidth));
const serious = (v) => v.filter((x) => x.impact === 'serious' || x.impact === 'critical').length;

const qaFile = path.join(root, 'templates/qa.json');
const qa = fs.existsSync(qaFile) ? JSON.parse(fs.readFileSync(qaFile, 'utf8')) : {};
const rows = [];
for (const meta of metas) {
  const slug = meta.slug;
  const rec = { slug, name: meta.name, lang: meta.lang, palette: meta.recommendedPalettes[0], files: {} };
  const shot = async (page, name, full) => { const f = path.join(sheetDir, `${slug}-${name}.png`); await page.screenshot({ path: f, fullPage: full }); rec.files[name] = path.basename(f); };

  // Light, desktop: committed screenshot, full-page review image, axe.
  let o = await open(slug, { w: 1280, h: 800 });
  await o.page.screenshot({ path: path.join(shotDir, `${slug}-desktop.png`) });
  await scrollThrough(o.page);
  await shot(o.page, '1280-light-full', true);
  const axeLight = await axe(o.page);
  rec.cls1280 = +o.cls.toFixed(4); rec.errors = [...o.errors];
  if (meta.lang === 'bn') rec.fonts = await o.page.evaluate(() => ({ hind: document.fonts.check('400 16px "Hind Siliguri"', 'ক্ষ্ম'), serif: document.fonts.check('700 24px "Noto Serif Bengali"', 'স্ত্র') }));
  await o.ctx.close();

  // Light, phone.
  o = await open(slug, { w: 390, h: 844 });
  await o.page.screenshot({ path: path.join(shotDir, `${slug}-phone.png`) });
  rec.overflow390 = await overflowX(o.page);
  await scrollThrough(o.page);
  await shot(o.page, '390-light-full', true);
  rec.cls390 = +o.cls.toFixed(4); rec.errors.push(...o.errors);
  await o.ctx.close();

  // Dark (the palette's pair, or the derived dark): desktop full page + axe, phone first screen.
  o = await open(slug, { w: 1280, h: 800, mode: 'dark' });
  await scrollThrough(o.page);
  await shot(o.page, '1280-dark-full', true);
  const axeDark = await axe(o.page);
  rec.errors.push(...o.errors);
  await o.ctx.close();
  o = await open(slug, { w: 390, h: 844, mode: 'dark' });
  await shot(o.page, '390-dark', false);
  rec.errors.push(...o.errors);
  await o.ctx.close();

  // Reduced motion: everything visible at once, nothing waiting on scroll.
  o = await open(slug, { w: 1280, h: 800, reduced: true });
  await shot(o.page, '1280-reduced', false);
  rec.reducedHidden = await o.page.evaluate(() => [...document.querySelectorAll('.aui-reveal[data-state="hidden"], .aui-textreveal[data-state="waiting"] .aui-textreveal__w')].filter((e) => getComputedStyle(e).opacity === '0').length);
  rec.errors.push(...o.errors);
  await o.ctx.close();

  rec.axe = { light: serious(axeLight), dark: serious(axeDark), lightAll: axeLight, darkAll: axeDark };
  qa[slug] = { ...qa[slug], checked: date, palette: rec.palette, axe: { light: rec.axe.light, dark: rec.axe.dark, other: axeLight.length + axeDark.length - rec.axe.light - rec.axe.dark }, consoleErrors: rec.errors.length, cls: Math.max(rec.cls1280, rec.cls390), overflow390: rec.overflow390, reducedHidden: rec.reducedHidden, ...(rec.fonts ? { bengaliFonts: rec.fonts.hind && rec.fonts.serif } : {}), screenshots: true, exportBuilds: qa[slug]?.exportBuilds ?? {} };
  rows.push(rec);
  console.log(`${slug}: axe serious/critical light ${rec.axe.light} dark ${rec.axe.dark} (other ${qa[slug].axe.other}) · errors ${rec.errors.length} · CLS ${qa[slug].cls} · overflow@390 ${rec.overflow390}px · reduced hidden ${rec.reducedHidden}${rec.fonts ? ` · fonts ${JSON.stringify(rec.fonts)}` : ''}`);
  for (const [mode, list] of [['light', axeLight], ['dark', axeDark]]) for (const v of list) if (v.impact === 'serious' || v.impact === 'critical') console.log(`  ${mode} ${v.id} (${v.impact}, ${v.nodes}): ${v.targets.join(' | ')} — ${v.summary}`);
}
await browser.close(); srv.close();
fs.writeFileSync(qaFile, JSON.stringify(Object.fromEntries(Object.entries(qa).sort(([a], [b]) => a.localeCompare(b))), null, 2) + '\n');

// Review sheet: one section per template, every image, the automated results and axe details.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const prev = fs.existsSync(path.join(sheetDir, 'results.json')) ? JSON.parse(fs.readFileSync(path.join(sheetDir, 'results.json'), 'utf8')) : [];
const merged = [...prev.filter((p) => !rows.some((r) => r.slug === p.slug)), ...rows].sort((a, b) => all.indexOf(a.slug) - all.indexOf(b.slug));
fs.writeFileSync(path.join(sheetDir, 'results.json'), JSON.stringify(merged, null, 2));
fs.writeFileSync(path.join(sheetDir, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Phase 9 · template review sheet</title>
<style>body{font:14px/1.5 system-ui,sans-serif;margin:24px;background:#f4f4f2;color:#1a1a1a}h1{margin:0 0 4px}section{background:#fff;border:1px solid #ddd;border-radius:8px;padding:16px;margin:16px 0}
.row{display:flex;gap:12px;align-items:flex-start;overflow-x:auto}.row figure{margin:0}.row img{display:block;border:1px solid #ccc;max-height:900px}figcaption{font-size:12px;color:#555}
.w1280 img{width:420px}.w390 img{width:200px}table{border-collapse:collapse;margin:8px 0}td,th{border:1px solid #ddd;padding:2px 8px;text-align:left;font-size:12px}.bad{color:#a00;font-weight:600}nav a{margin-right:10px}</style></head><body>
<h1>ArtUI templates · Phase 9 review sheet</h1><p>${esc(date)} · light = recommended palette, dark = its pair (or the derived dark). Committed screenshots: <code>packages/artui/templates/screenshots/</code>. Not deployed.</p>
<nav>${merged.map((r) => `<a href="#${r.slug}">${esc(r.slug)}</a>`).join('')}</nav>
${merged.map((r) => `<section id="${r.slug}"><h2>${esc(r.name)} <small>(${esc(r.slug)} · ${esc(r.palette)} · ${r.lang})</small></h2>
<table><tr><th>axe serious/critical (light / dark)</th><th>console errors</th><th>CLS 1280 / 390</th><th>overflow at 390</th><th>hidden under reduced motion</th>${r.fonts ? '<th>Bengali fonts</th>' : ''}</tr>
<tr><td class="${r.axe.light || r.axe.dark ? 'bad' : ''}">${r.axe.light} / ${r.axe.dark}</td><td class="${r.errors.length ? 'bad' : ''}">${r.errors.length}</td><td>${r.cls1280} / ${r.cls390}</td><td class="${r.overflow390 ? 'bad' : ''}">${r.overflow390}px</td><td class="${r.reducedHidden ? 'bad' : ''}">${r.reducedHidden}</td>${r.fonts ? `<td>${esc(JSON.stringify(r.fonts))}</td>` : ''}</tr></table>
${[...r.axe.lightAll.map((v) => ({ ...v, mode: 'light' })), ...r.axe.darkAll.map((v) => ({ ...v, mode: 'dark' }))].map((v) => `<p>${v.mode}: <b>${esc(v.id)}</b> (${esc(v.impact)}, ${v.nodes}) ${esc(v.targets.join(', '))}</p>`).join('')}
${r.errors.map((e) => `<p class="bad">${esc(e.slice(0, 300))}</p>`).join('')}
<div class="row"><figure class="w1280"><img src="${r.files['1280-light-full']}" loading="lazy" alt=""><figcaption>1280 light, full page</figcaption></figure><figure class="w1280"><img src="${r.files['1280-dark-full']}" loading="lazy" alt=""><figcaption>1280 dark, full page</figcaption></figure>
<figure class="w390"><img src="${r.files['390-light-full']}" loading="lazy" alt=""><figcaption>390 light, full page</figcaption></figure><figure class="w390"><img src="${r.files['390-dark']}" loading="lazy" alt=""><figcaption>390 dark, first screen</figcaption></figure><figure class="w1280"><img src="${r.files['1280-reduced']}" loading="lazy" alt=""><figcaption>1280 reduced motion, first screen</figcaption></figure></div></section>`).join('\n')}
</body></html>`);
console.log(`review sheet: ${path.join(sheetDir, 'index.html')}`);
