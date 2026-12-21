// ADR-04: smooth wheel scrolling on desktop only, and off whenever motion or data should be saved.
import { expect, test, type Page } from '@playwright/test';
import { mockConvex } from './_convex.ts';
import { hydrated } from './_helpers.ts';

const on = (page: Page) => page.evaluate(() => document.documentElement.classList.contains('lenis'));
async function wheel(page: Page) {
  await page.mouse.move(300, 400);
  await page.mouse.wheel(0, 200);
  await page.waitForTimeout(600);
  await page.mouse.wheel(0, 200);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(150);
}

test.beforeEach(async ({ page }) => { await mockConvex(page); });

test('the wheel is smoothed on a desktop, and scrolling still works everywhere else', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 1024, 'desktop');
  await page.goto('/about');
  await hydrated(page);
  expect(await on(page)).toBe(false); // nothing loaded before the first wheel turn
  await wheel(page);
  await expect.poll(() => on(page)).toBe(true);
  // A dialog holds the page still.
  await page.keyboard.press('Control+k');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.waitForTimeout(700);
  const before = await page.evaluate(() => scrollY);
  await page.mouse.move(300, 700);
  await page.mouse.wheel(0, 400);
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => scrollY)).toBe(before);
  await page.keyboard.press('Escape');
  // Reduce motion in the Display menu switches it off at once.
  await page.evaluate(() => {
    localStorage.setItem('artui:prefs', JSON.stringify({ motion: 'reduce' }));
    dispatchEvent(new CustomEvent('artui:prefs'));
  });
  await expect.poll(() => on(page)).toBe(false);
  await wheel(page);
  expect(await on(page)).toBe(false);
});

test('never with reduced motion, and never on Bangla pages', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 1024, 'desktop');
  await page.goto('/bn');
  await wheel(page);
  expect(await on(page)).toBe(false);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/about');
  await wheel(page);
  expect(await on(page)).toBe(false);
});
