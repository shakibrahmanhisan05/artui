// Review screenshots for Chrome QA (CLAUDE.md §8): `SHOTS=1 SHOTS_DIR=qa/out/<date>/<phase> playwright test qa/e2e/shots.spec.ts`.
// Skipped unless SHOTS=1, so CI never runs it. Light, dark and reduced-motion captures at both project viewports;
// console errors are collected into console.json beside the images.
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { test } from '@playwright/test';
import { ROOT, hydrated, watchConsole } from './_helpers.ts';

const PAGES: [string, string][] = [
  ['components', '/components'],
  ['component-date-picker', '/components/date-picker'],
  ['alias-image-gallery', '/components/ImageGallery'],
  ['category-forms', '/components/category/form-fields-and-input-controls'],
  ['palettes', '/palettes'],
  ['palette-dhaka-rickshaw-art', '/palettes/dhaka-rickshaw-art'],
  ['palette-group-bangladesh', '/palettes/group/bangladesh'],
  ['theme-lab', '/theme-lab'],
];
const VARIANTS = [
  { name: 'light', colorScheme: 'light', reducedMotion: 'no-preference' },
  { name: 'dark', colorScheme: 'dark', reducedMotion: 'no-preference' },
  { name: 'reduced', colorScheme: 'light', reducedMotion: 'reduce' },
] as const;
const DIR = path.resolve(ROOT, process.env.SHOTS_DIR ?? 'qa/out/shots');
const log: Record<string, string[]> = {};

test.skip(!process.env.SHOTS, 'screenshots run only with SHOTS=1');
test.afterAll(() => { mkdirSync(DIR, { recursive: true }); writeFileSync(path.join(DIR, `console-${test.info().project.name}.json`), JSON.stringify(log, null, 2)); });

for (const [name, url] of PAGES) {
  test(`shot ${name}`, async ({ page }, info) => {
    test.setTimeout(90_000);
    mkdirSync(DIR, { recursive: true });
    for (const v of VARIANTS) {
      const errors = watchConsole(page);
      await page.emulateMedia({ colorScheme: v.colorScheme, reducedMotion: v.reducedMotion });
      await page.goto(url);
      await hydrated(page);
      await page.waitForTimeout(1500); // demo / preview frames settle
      await page.screenshot({ path: path.join(DIR, `${name}--${info.project.name}--${v.name}.png`), fullPage: false });
      const e = errors();
      if (e.length) log[`${name} ${v.name}`] = e;
    }
  });
}
