// Review screenshots for Chrome QA (CLAUDE.md §8):
// `SHOTS=1 SHOTS_SET=phase-4 SHOTS_DIR=qa/out/<date>/<phase> playwright test qa/e2e/shots.spec.ts`.
// Skipped unless SHOTS=1, so CI never runs it. Light, dark and reduced-motion captures at both project viewports;
// console errors are collected into console.json beside the images.
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { test, type Page } from '@playwright/test';
import { ROOT, hydrated, watchConsole } from './_helpers.ts';

type Shot = [name: string, url: string, act?: (page: Page) => Promise<void>];
// SHOTS_SET picks one phase's pages (default: all).
const SETS: Record<string, Shot[]> = {
  'phase-7': [
    ['components', '/components'],
    ['component-date-picker', '/components/date-picker'],
    ['alias-image-gallery', '/components/ImageGallery'],
    ['category-forms', '/components/category/form-fields-and-input-controls'],
    ['palettes', '/palettes'],
    ['palette-dhaka-rickshaw-art', '/palettes/dhaka-rickshaw-art'],
    ['palette-group-bangladesh', '/palettes/group/bangladesh'],
    ['theme-lab', '/theme-lab'],
  ],
  'phase-4': [
    ['icons', '/icons'],
    ['icons-q-bell', '/icons?q=bell'],
    ['icons-q-bangla-bell', `/icons?q=${encodeURIComponent('ঘণ্টা')}`],
    ['icons-q-taka', '/icons?q=taka'],
    ['icons-q-rickshaw', '/icons?q=rickshaw'],
    ['icons-variant-glass', '/icons?variant=glass'],
    ['icons-sheet', '/icons?q=bell', async (page) => {
      await page.locator('[data-results-list] .ik').first().click();
      await page.getByRole('dialog').getByRole('button', { name: 'Copy React import' }).click();
    }],
    ['icons-display-menu', '/icons?q=bell', async (page) => {
      const display = page.getByRole('button', { name: 'Display' });
      if (await display.isVisible()) await display.click();
      else await page.getByRole('button', { name: /menu/i }).first().click();
    }],
    ['iconcat-finance', '/icons/category/finance'],
    ['iconcat-bangladesh', '/icons/category/bangladesh'],
    ['icon-bell', '/icons/bell'],
    ['icon-bell-glass', '/icons/bell?variant=glass'],
    ['icon-bell-agent-tab', '/icons/bell', async (page) => {
      const tab = page.getByRole('tab', { name: 'Agent prompt' });
      if (await tab.isVisible()) await tab.click();
      else { await page.locator('.icon-copy').getByRole('combobox').click(); await page.getByRole('option', { name: 'Agent prompt' }).click(); }
    }],
  ],
};
const PAGES: Shot[] = process.env.SHOTS_SET ? SETS[process.env.SHOTS_SET] ?? [] : Object.values(SETS).flat();
const VARIANTS = [
  { name: 'light', colorScheme: 'light', reducedMotion: 'no-preference' },
  { name: 'dark', colorScheme: 'dark', reducedMotion: 'no-preference' },
  { name: 'reduced', colorScheme: 'light', reducedMotion: 'reduce' },
] as const;
const DIR = path.resolve(ROOT, process.env.SHOTS_DIR ?? 'qa/out/shots');
const log: Record<string, string[]> = {};

test.skip(!process.env.SHOTS, 'screenshots run only with SHOTS=1');
test.afterAll(() => { mkdirSync(DIR, { recursive: true }); writeFileSync(path.join(DIR, `console-${test.info().project.name}.json`), JSON.stringify(log, null, 2)); });

for (const [name, url, act] of PAGES) {
  test(`shot ${name}`, async ({ page }, info) => {
    test.setTimeout(90_000);
    mkdirSync(DIR, { recursive: true });
    for (const v of VARIANTS) {
      const errors = watchConsole(page);
      await page.emulateMedia({ colorScheme: v.colorScheme, reducedMotion: v.reducedMotion });
      await page.goto(url);
      await hydrated(page);
      if (act) await act(page);
      await page.waitForTimeout(1500); // demo / preview frames settle
      await page.screenshot({ path: path.join(DIR, `${name}--${info.project.name}--${v.name}.png`), fullPage: false });
      const e = errors();
      if (e.length) log[`${name} ${v.name}`] = e;
    }
  });
}
