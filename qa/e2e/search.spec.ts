// S-01 site search (Ctrl+K, "/", the header button) over the shared cross-type index.
import { expect, test, type Page } from '@playwright/test';
import { mockConvex } from './_convex.ts';
import { expectAxeClean, hydrated } from './_helpers.ts';

test.beforeEach(async ({ page }) => { await mockConvex(page); });
/** The header listens for the shortcuts once its key hint is in the page. */
const ready = async (page: Page) => { await hydrated(page); await expect(page.locator('.site-search__keys')).toBeAttached(); };

test('opens with Ctrl+K and "/", finds across types, and Enter opens the first result', async ({ page }) => {
  await page.goto('/about');
  await ready(page);
  await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog');
  const box = dialog.getByRole('combobox');
  await expect(box).toBeFocused();
  await box.fill('bell');
  await expect(dialog.getByRole('option').first()).toContainText(/bell/i);
  await expectAxeClean(page);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await page.keyboard.press('/');
  await expect(box).toBeFocused();
  await box.fill('dhaka rickshaw');
  await expect(dialog.getByRole('option').first()).toContainText(/dhaka rickshaw/i);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/palettes\/dhaka-rickshaw-art$/);
});

test('works in Bangla, says when nothing matches, and offers the draw page', async ({ page }) => {
  await page.goto('/about');
  await ready(page);
  await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('combobox').fill('ঘণ্টা');
  await expect(dialog.getByRole('option').first()).toContainText(/bell/i);
  await dialog.getByRole('combobox').fill('zzzqqqxx');
  await expect(dialog.getByText('Nothing matches "zzzqqqxx". Try a simpler word, or draw it.')).toBeVisible();
  await expect(dialog.getByRole('link', { name: 'Draw it instead' })).toHaveAttribute('href', '/draw');
});

// Requests that a service worker makes never reach page.route, so these run without one.
test.describe('when loading fails', () => {
  test.use({ serviceWorkers: 'block' });

  test('when the index can’t load it says so, and a retry works', async ({ page }) => {
    await page.route('**/search/all.json', (r) => r.abort());
    await page.goto('/about');
    await ready(page);
    await page.keyboard.press('Control+k');
    const dialog = page.getByRole('dialog');
    const note = dialog.locator('.search-note');
    await expect(note).toContainText("Search couldn't load. Check your connection and try again.");
    await page.unroute('**/search/all.json');
    await note.getByRole('button').click();
    await dialog.getByRole('combobox').fill('bell');
    await expect(dialog.getByRole('option').first()).toContainText(/bell/i);
  });

  test('when the search window itself can’t load, the header stays and says so, and a retry works', async ({ page }) => {
    await page.route(/SearchDialog[^/]*\.js/, (r) => r.abort());
    await page.goto('/about');
    await ready(page);
    await page.keyboard.press('Control+k');
    const alert = page.getByRole('alert').filter({ hasText: "Search couldn't load. Check your connection and try again." });
    await expect(alert).toBeVisible();
    await expect(page.getByRole('banner').getByRole('link', { name: /ArtUI/ }).first()).toBeVisible();
    await expectAxeClean(page);
    await alert.getByRole('button', { name: 'Close' }).click();
    await expect(alert).toHaveCount(0);
    await page.keyboard.press('/');
    await expect(alert).toBeVisible();
    await page.unroute(/SearchDialog[^/]*\.js/);
    await alert.getByRole('button', { name: 'Try again' }).click();
    await expect(page.getByRole('dialog').getByRole('combobox')).toBeFocused();
    await expect(alert).toHaveCount(0);
  });
});
