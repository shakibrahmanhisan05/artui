/** Gallery smoke over the built page (gallery/dist/index.html): renders, animates, honours reduced motion. */
import { test, expect } from '@playwright/test';
import { record } from './helpers';

const URL = '/gallery/dist/index.html';

test.describe('gallery', () => {
  test('renders every icon, animates on interaction, opens the inspector, no console errors', async ({ page, hasTouch }, info) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.goto(URL);
    await expect.poll(() => page.locator('#grid .cell').count(), { timeout: 20_000 }).toBeGreaterThan(500);
    const count = await page.locator('#grid .cell').count();
    const first = page.locator('#grid .cell').first();
    await first.scrollIntoViewIfNeeded();
    if (hasTouch) await first.tap();
    else await first.hover();
    await page.waitForTimeout(120);
    const animating = await first.evaluate((el) => el.querySelector('svg')!.getAnimations({ subtree: true }).length);
    if (!hasTouch) await first.click();
    const inspector = await page.locator('#inspTitle').isVisible();
    const sizeOk = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    const ok = count === 597 && animating > 0 && inspector && errors.length === 0 && sizeOk;
    record(info, 'gallery', { id: 'smoke', ok, cells: count, animatingAfterInteraction: animating, inspectorOpens: inspector, noHorizontalScroll: sizeOk, consoleErrors: errors.length });
    expect(errors).toEqual([]);
    expect(count).toBe(597);
    expect(animating, 'interaction plays motion').toBeGreaterThan(0);
    expect(inspector).toBe(true);
    expect(sizeOk, 'no horizontal page scroll').toBe(true);
  });

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });
    test('interaction creates no animation', async ({ page, hasTouch }, info) => {
      await page.goto(URL);
      await expect.poll(() => page.locator('#grid .cell').count(), { timeout: 20_000 }).toBeGreaterThan(500);
      const first = page.locator('#grid .cell').first();
      if (hasTouch) await first.tap();
      else await first.hover();
      await page.waitForTimeout(150);
      const n = await first.evaluate((el) => el.querySelector('svg')!.getAnimations({ subtree: true }).length);
      record(info, 'gallery-reduced-motion', { id: 'gallery-rm', ok: n === 0, animations: n });
      expect(n).toBe(0);
    });
  });
});
