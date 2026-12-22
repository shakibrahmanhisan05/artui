// Shared helpers for the Phase 7+ specs: registry data, console watching, clipboard capture and axe.
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const OUT = path.join(ROOT, 'packages/registry/out');
export const DIST = path.join(ROOT, 'apps/web/dist');
export const readOut = <T>(rel: string): T => JSON.parse(readFileSync(path.join(OUT, rel), 'utf8')) as T;
export const meta = () => readOut<{ counts: Record<string, number> }>('meta.json');
export const distHtml = (dir: string) =>
  readdirSync(path.join(DIST, dir)).filter((f) => f.endsWith('.html')).map((f) => ({ file: f, html: readFileSync(path.join(DIST, dir, f), 'utf8') }));

/** Console errors, minus the expected ones when Convex (live counters) is not reachable in a local run. */
export function watchConsole(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  return () => errors.filter((e) => !/convex|Failed to fetch|ERR_|net::/i.test(e));
}

/** Record clipboard writes instead of touching the OS clipboard (parallel-safe). Read back with `copied(page)`. */
export async function captureClipboard(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __copied?: string[] };
    w.__copied = [];
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (s: string) => { w.__copied!.push(s); } } });
  });
}
export const copied = (page: Page) => page.evaluate(() => (window as unknown as { __copied?: string[] }).__copied ?? []);

/** axe: 0 serious/critical violations (S-38 / PHASE-7 §8). */
export async function expectAxeClean(page: Page) {
  // Let entrance fades finish first (e.g. ArtUI's field error fades in over --aui-d-micro): mid-fade, axe reads a
  // half-transparent colour and reports a contrast failure nobody sees. Only finite, time-based animations count
  // (spinners never end; scroll-driven ones end only on scroll), and the wait is capped at 2 s.
  await page.evaluate(() => Promise.race([
    Promise.all(document.getAnimations()
      .filter((a) => a.timeline === document.timeline && a.effect?.getComputedTiming().iterations !== Infinity)
      .map((a) => a.finished.catch(() => undefined))),
    new Promise((done) => setTimeout(done, 2000)),
  ]));
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).exclude('iframe').analyze();
  const bad = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id} (${v.impact}): ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
  expect(bad).toEqual([]);
}

/** Wait until every island on the page has hydrated. */
// Islands that load on visibility only hydrate once scrolled to, so wait for the eager ones (load/idle).
export const hydrated = (page: Page) => page.waitForFunction(() => !document.querySelector('astro-island[ssr]:not([client="visible"])'));
