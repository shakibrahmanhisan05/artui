// S-31 + AC-S39-2: the live copy count on /icons/bell, with Convex mocked at the network layer.
// Needs a build made with PUBLIC_CONVEX_URL=https://convex-mock.invalid (CI sets it; see ci.yml).
import { expect, test } from '@playwright/test';

const MOCK = 'https://convex-mock.invalid';

test.skip(!process.env.E2E_CONVEX_MOCK, 'build was not made with the Convex mock URL');

test('the count stays hidden below 10, and Copy tracks then shows the new total', async ({ page }) => {
  let total = 9;
  const calls: { path: string; args: Record<string, unknown> }[] = [];
  await page.route(`${MOCK}/api/*`, async (route) => {
    const body = route.request().postDataJSON() as { path: string; args: Record<string, unknown> };
    calls.push(body);
    if (body.path === 'counters:track') {
      total += 1;
      return route.fulfill({ json: { status: 'success', value: { ok: true } } });
    }
    if (body.path === 'counters:item') return route.fulfill({ json: { status: 'success', value: total } });
    return route.fulfill({ json: { status: 'error', errorMessage: `unexpected ${body.path}` } });
  });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => {} } });
  });
  await page.goto('/icons/bell');
  await page.waitForSelector('astro-island:not([ssr]) .icon-stage', { state: 'attached' });
  const live = page.locator('.live-count');
  await expect.poll(() => calls.filter((c) => c.path === 'counters:item').length).toBeGreaterThan(0);
  await expect(live).toHaveText(''); // 9 → hidden (AC-S39-2)

  await page.getByRole('button', { name: /^Copy/ }).click();
  await expect(live).toHaveText('10 copies');
  const track = calls.find((c) => c.path === 'counters:track');
  expect(track?.args.events).toEqual([{ key: 'icon:bell:copy', n: 1 }]);
  expect(String(track?.args.sessionKey)).toMatch(/^[A-Za-z0-9-]{16,64}$/);
});

test('Convex down → the "resting" line, page still works', async ({ page }) => {
  await page.route(`${MOCK}/api/*`, (route) => route.abort());
  await page.goto('/icons/bell');
  await expect(page.locator('.live-count')).toHaveText(/resting/i, { timeout: 10_000 });
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Bell');
});
