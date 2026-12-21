// Shared helpers: every gallery route, a way to visit routes in one page load, and the checks the specs run.
import fs from 'node:fs';
import path from 'node:path';
import type { Page } from '@playwright/test';

const ROOT = path.resolve(import.meta.dirname, '../..');
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'registry/manifest.json'), 'utf8')) as { items: { name: string; kind: string }[] };
const slugs = [...fs.readFileSync(path.join(ROOT, 'src/templates/types.ts'), 'utf8').match(/TEMPLATE_SLUGS = \[([^\]]*)\]/)![1]!.matchAll(/'([a-z0-9-]+)'/g)].map((m) => m[1]!);

/** Every page of the gallery: overview pages, one per template showcase, and one per component, preset and alias. */
export const ROUTES: string[] = ['/', '/lab', '/palettes', '/coverage', '/showcases', ...slugs.map((s) => `/showcase/${s}`), ...manifest.items.filter((i) => i.kind !== 'planned').map((i) => `/c/${i.name}`)];
export const ROUTE_FILTER = process.env.ROUTES ? process.env.ROUTES.split(',') : null;
const list = ROUTE_FILTER ?? ROUTES;
/** Routes split into chunks so the runner can spread them across workers. */
export const chunks = (size: number): string[][] => Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size));

// The local calendar date (en-CA prints YYYY-MM-DD), so a late-night run files under the day it ran.
export const OUT_DAY = path.resolve(ROOT, '../../qa/out', new Date().toLocaleDateString('en-CA'), 'phase-12');

/** Open the gallery once, optionally with a theme and a direction, and collect page errors. */
export async function openGallery(page: Page, opts: { theme?: Record<string, unknown>; dir?: 'rtl' | 'ltr'; dark?: boolean } = {}) {
  const errors: string[] = [];
  let at = '';
  page.on('pageerror', (e) => errors.push(`${at}: ${String(e.message).slice(0, 300)}`));
  page.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push(`${at}: ${m.text().slice(0, 300)}`); });
  await page.addInitScript((theme) => {
    if (theme) { const t = JSON.parse(localStorage.getItem('artui-gallery:theme-v2') ?? '{}'); localStorage.setItem('artui-gallery:theme-v2', JSON.stringify({ ...t, ...theme })); }
  }, opts.theme ?? null);
  await page.goto('/index.html');
  await page.locator('#root > *').first().waitFor();
  if (opts.dir) await page.evaluate((d) => { document.documentElement.dir = d; }, opts.dir);
  // Dark through the gallery's own control, so the default palette switches to its dark pair (not a bare derived theme).
  if (opts.dark) await page.getByRole('radiogroup', { name: 'Colour mode' }).getByRole('radio', { name: 'Dark' }).click();
  return {
    errors,
    /** Show a route, then wait until it has rendered and every finite animation or transition has finished
     *  (colour checks taken mid-fade measure blended colours). Looping ones (spinners, marquees) are ignored. */
    async visit(route: string) {
      at = route;
      await page.evaluate((r) => new Promise<void>((done) => {
        if (location.hash.slice(1) !== r) location.hash = r;
        const t0 = performance.now();
        const settled = () => document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity);
        const tick = () => (settled() || performance.now() - t0 > 3000 ? setTimeout(done, 30) : requestAnimationFrame(tick));
        requestAnimationFrame(() => requestAnimationFrame(tick));
      }), route);
    },
  };
}

/** Horizontal overflow of the page in px (0 when nothing sticks out sideways). */
export const overflow = (page: Page) => page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth));
