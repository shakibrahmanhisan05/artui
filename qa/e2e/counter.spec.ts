// S-31 + AC-S39-2: the live copy count on /icons/bell, with Convex mocked at the network layer.
// Needs a build made with PUBLIC_CONVEX_URL=https://convex-mock.invalid (CI sets it; see ci.yml).
import { expect, test } from '@playwright/test';

const MOCK = 'https://convex-mock.invalid';

test.skip(!process.env.E2E_CONVEX_MOCK, 'build was not made with the Convex mock URL');

test('the count stays hidden below 10; Copy shows the new total and the batch reaches POST /track (AC-S05-4)', async ({ page }) => {
  let total = 9;
  const reads: string[] = [];
  const beacons: { sessionKey: string; events: { key: string; n: number }[] }[] = [];
  await page.route(`${MOCK}/api/*`, async (route) => {
    const body = route.request().postDataJSON() as { path: string; args: Record<string, unknown> };
    reads.push(body.path);
    if (body.path === 'counters:item') return route.fulfill({ json: { status: 'success', value: total } });
    return route.fulfill({ json: { status: 'error', errorMessage: `unexpected ${body.path}` } });
  });
  await page.route(`${MOCK}/track`, async (route) => {
    beacons.push(JSON.parse(route.request().postData() ?? '{}'));
    total += 1;
    return route.fulfill({ status: 204 });
  });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => {} } });
  });
  await page.clock.install();
  await page.goto('/icons/bell');
  await page.waitForSelector('astro-island:not([ssr]) .icon-stage', { state: 'attached' });
  const live = page.locator('.live-count');
  await expect.poll(() => reads.filter((p) => p === 'counters:item').length).toBeGreaterThan(0);
  await expect(live).toHaveText(''); // 9 → hidden (AC-S39-2)

  await page.getByTestId('icon-copy').click();
  await expect(live).toHaveText('10 copies'); // shown at once; the event waits in the S-31 queue
  await page.clock.fastForward(16_000); // the 15 s flush (AC-S05-4: counted within 30 s)
  await expect.poll(() => beacons.length).toBe(1);
  expect(beacons[0]!.events).toEqual([{ key: 'icon:bell:copy', n: 1 }]);
  expect(beacons[0]!.sessionKey).toMatch(/^[A-Za-z0-9-]{16,64}$/);
  await expect(live).toHaveText('10 copies'); // re-read after the flush: the server total agrees
  expect(await page.evaluate(() => localStorage.getItem('artui:q'))).toBe('[]');
});

test('Convex down → the "resting" line, page still works', async ({ page }) => {
  await page.route(`${MOCK}/api/*`, (route) => route.abort());
  await page.goto('/icons/bell');
  await expect(page.locator('.live-count')).toHaveText(/resting/i, { timeout: 10_000 });
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Bell');
});
