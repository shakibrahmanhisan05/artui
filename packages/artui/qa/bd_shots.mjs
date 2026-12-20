// Real-browser QA for the Bangladesh components review sheet (Phase 6 §6): screenshots + clipping / overflow / font checks.
//   node scripts/bd-sheet.tsx (via tsx) first, then:  node qa/bd_shots.mjs [outDir]
// Uses the chromium that @playwright/test installs. Output goes to qa/out/<date>/phase-6/ (gitignored) unless a dir is given.
import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..');
const sheet = path.join(root, 'qa/sheets/bd-components/index.html');
const date = new Date().toISOString().slice(0, 10);
const out = path.resolve(process.argv[2] ?? path.join(root, 'qa/out', date, 'phase-6'));
fs.mkdirSync(out, { recursive: true });
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const browser = await chromium.launch(process.env.QA_CHANNEL ? { channel: process.env.QA_CHANNEL } : {});
const page = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(pathToFileURL(sheet).href);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);

const fonts = await page.evaluate(async () => {
  await document.fonts.load('400 16px "Hind Siliguri"', 'ক্ষ্ম');
  await document.fonts.load('600 24px "Noto Serif Bengali"', 'স্ত্র');
  return { hind: document.fonts.check('400 16px "Hind Siliguri"', 'ক্ষ্ম'), serif: document.fonts.check('600 24px "Noto Serif Bengali"', 'স্ত্র') };
});

/** Runs in the page. For every element inside a .sheet-frame that carries Bengali text: clipped boxes, text sticking out of its clipping ancestor or out of the frame, and the ink height of the text against its line box. */
const audit = () => {
  const bn = /[\u0980-\u09FF]/;
  const canvas = document.createElement('canvas').getContext('2d');
  const res = { frames: 0, textNodes: 0, clipped: [], outside: [], tightInk: [], inkClipped: [], letterSpaced: [], lineHeightLow: [], overflowX: [] };
  const desc = (el) => `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : ''}`;
  const clipAncestor = (el, stop) => {
    for (let p = el.parentElement; p && p !== stop; p = p.parentElement) { const o = getComputedStyle(p); if (o.overflowX !== 'visible' || o.overflowY !== 'visible') return p; }
    return null;
  };
  for (const frame of document.querySelectorAll('.sheet-frame')) {
    res.frames++;
    const fr = frame.getBoundingClientRect();
    if (frame.scrollWidth > frame.clientWidth + 1) res.overflowX.push({ frame: frame.dataset.width, scrollWidth: frame.scrollWidth, clientWidth: frame.clientWidth });
    const walker = document.createTreeWalker(frame, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const t = n.textContent.trim();
      if (!t || !bn.test(t)) continue;
      const el = n.parentElement; if (!el || el.closest('style,script,.aui-vh')) continue;
      res.textNodes++;
      const cs = getComputedStyle(el);
      const range = document.createRange(); range.selectNodeContents(n);
      const rects = [...range.getClientRects()].filter((r) => r.width > 0 && r.height > 0);
      if (!rects.length) continue;
      const box = rects.reduce((a, r) => ({ l: Math.min(a.l, r.left), t: Math.min(a.t, r.top), r: Math.max(a.r, r.right), b: Math.max(a.b, r.bottom) }), { l: 1e9, t: 1e9, r: -1e9, b: -1e9 });
      // 1. text rect out of the frame
      if (box.r > fr.right + 0.5 || box.l < fr.left - 0.5) res.outside.push({ el: desc(el), text: t.slice(0, 40), by: Math.round(Math.max(box.r - fr.right, fr.left - box.l)) });
      // 2. text rect out of a clipping ancestor
      const c = clipAncestor(el, frame);
      if (c && !c.classList.contains('sr-only') && c.getBoundingClientRect().width > 2) {
        const cr = c.getBoundingClientRect();
        if (box.b > cr.bottom + 0.5 || box.t < cr.top - 0.5 || box.r > cr.right + 0.5 || box.l < cr.left - 0.5) res.clipped.push({ el: desc(el), clip: desc(c), text: t.slice(0, 40), dy: Math.round(Math.max(box.b - cr.bottom, cr.top - box.t)) });
      }
      // 3. an element that clips and is shorter / narrower than its content
      if ((cs.overflowY !== 'visible' || cs.overflowX !== 'visible') && !el.classList.contains('sr-only') && el.clientHeight > 2 && (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1)) res.clipped.push({ el: desc(el), text: t.slice(0, 40), scrollH: el.scrollHeight, clientH: el.clientHeight });
      // 3b. glyph ink against a clipping element: where the baseline sits in the line box (half-leading), how far the ink reaches above and below it
      if ((cs.overflowY !== 'visible') && !el.classList.contains('sr-only') && !el.classList.contains('aui-vh') && el.clientHeight > 2) {
        canvas.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        const mm = canvas.measureText(t.slice(0, 80));
        const f = parseFloat(cs.fontSize); const lineH = cs.lineHeight === 'normal' ? f * 1.5 : parseFloat(cs.lineHeight);
        const content = el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
        if (rects.length === 1 || box.b - box.t < lineH * 1.6) {
          const baseline = (lineH - (mm.fontBoundingBoxAscent + mm.fontBoundingBoxDescent)) / 2 + mm.fontBoundingBoxAscent;
          const top = baseline - mm.actualBoundingBoxAscent; const bottom = baseline + mm.actualBoundingBoxDescent;
          const over = Math.max(0, -top, bottom - Math.max(content, lineH));
          if (over > 0.5) res.inkClipped.push({ el: desc(el), text: t.slice(0, 30), over: +over.toFixed(1), lineHeight: +lineH.toFixed(1), content });
        }
      }
      // 4. ink height of the actual glyphs (conjuncts stack and hang below the baseline) against the line box
      const fs = parseFloat(cs.fontSize); const lh = cs.lineHeight === 'normal' ? fs * 1.5 : parseFloat(cs.lineHeight);
      canvas.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const m = canvas.measureText(t.slice(0, 80));
      const ink = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      if (lh < ink) res.tightInk.push({ el: desc(el), text: t.slice(0, 30), ink: +ink.toFixed(1), lineHeight: +lh.toFixed(1), fontSize: fs });
      // 5. Bangla must never be letter-spaced, and needs ≥ 1.5 line height at body sizes
      if (cs.letterSpacing !== 'normal' && parseFloat(cs.letterSpacing) !== 0) res.letterSpaced.push({ el: desc(el), letterSpacing: cs.letterSpacing, text: t.slice(0, 30) });
      if (lh / fs < 1.3) res.lineHeightLow.push({ el: desc(el), ratio: +(lh / fs).toFixed(2), text: t.slice(0, 30) });
      // 6. the document language
      if (!el.closest('[lang]') || !el.closest('[lang]').lang.startsWith('bn') && !el.closest('[lang="bn"]')) res.letterSpaced.push({ el: desc(el), missingLang: true });
    }
  }
  return res;
};

const sections = await page.$$eval('.sheet-section', (els) => els.map((e) => ({ id: e.id, name: e.querySelector('h2').textContent })));
const report = { date, fonts, errors, shots: [], checks: {} };
const total = { clipped: 0, inkClipped: 0, outside: 0, tightInk: 0, letterSpaced: 0, lineHeightLow: 0, overflowX: 0 };
for (const s of sections) {
  const figs = await page.$$(`#${s.id} figure`);
  for (const fig of figs) {
    const [width, theme] = await fig.evaluate((f) => [f.closest('.sheet-row').dataset.width, f.dataset.themeId]);
    const file = path.join(out, `${slug(s.name)}--${width}--${theme}.png`);
    await fig.screenshot({ path: file });
    report.shots.push(path.relative(root, file).replaceAll('\\', '/'));
  }
}
const a = await page.evaluate(audit);
report.checks = a;
for (const k of Object.keys(total)) total[k] = a[k].length;
report.total = total;
fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 2));
await browser.close();

console.log(`fonts: Hind Siliguri ${fonts.hind ? 'loaded' : 'MISSING'}, Noto Serif Bengali ${fonts.serif ? 'loaded' : 'MISSING'}`);
console.log(`frames ${a.frames}, Bengali text nodes ${a.textNodes}, screenshots ${report.shots.length} → ${path.relative(process.cwd(), out)}`);
console.log('findings:', JSON.stringify(total));
for (const k of Object.keys(total)) if (a[k].length) console.log(k, JSON.stringify(a[k].slice(0, 8)));
if (errors.length) console.log('page errors:', errors.slice(0, 5));
process.exitCode = Object.values(total).some((n) => n) || errors.length || !fonts.hind || !fonts.serif ? 1 : 0;
