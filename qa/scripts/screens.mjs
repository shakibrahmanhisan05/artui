// Visual QA screenshots (CLAUDE.md §8 fallback when the Chrome extension is not connected).
// Usage: node qa/scripts/screens.mjs <phase> [baseURL] [path ...]   (PW_CHANNEL=chrome on Windows)
// Writes qa/out/<YYYY-MM-DD>/<phase>/<page>-<viewport>-<mode>.png (gitignored).
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const [phase = 'adhoc', base = 'http://127.0.0.1:8787', ...paths] = process.argv.slice(2);
const pages = paths.length ? paths : ['/', '/icons', '/icons/bell', '/nope'];
const day = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' }); // project days run on Asia/Dhaka
const dir = path.join('qa/out', day, phase);
mkdirSync(dir, { recursive: true });

const viewports = { m390: { width: 390, height: 844 }, d1440: { width: 1440, height: 900 } };
const variants = [
  { tag: 'light', colorScheme: 'light', reducedMotion: 'no-preference' },
  { tag: 'dark', colorScheme: 'dark', reducedMotion: 'no-preference' },
  { tag: 'reduced', colorScheme: 'light', reducedMotion: 'reduce' },
];
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined });
const problems = [];
for (const [vp, size] of Object.entries(viewports)) {
  for (const v of variants) {
    if (v.tag === 'reduced' && vp === 'd1440') continue;
    const ctx = await browser.newContext({ viewport: size, colorScheme: v.colorScheme, reducedMotion: v.reducedMotion });
    for (const p of pages) {
      const page = await ctx.newPage();
      page.on('console', (m) => { if (m.type() === 'error') problems.push(`${p} ${vp} ${v.tag}: ${m.text()}`); });
      page.on('pageerror', (e) => problems.push(`${p} ${vp} ${v.tag}: ${e}`));
      await page.goto(base + p, { waitUntil: 'networkidle' });
      await page.waitForTimeout(400);
      const name = (p === '/' ? 'home' : p.slice(1).replace(/\//g, '_')) + `-${vp}-${v.tag}.png`;
      await page.screenshot({ path: path.join(dir, name), fullPage: false });
      await page.close();
    }
    await ctx.close();
  }
}
await browser.close();
console.log(`screens: ${dir}`);
console.log(problems.length ? `console errors:\n${problems.join('\n')}` : 'console errors: none');
