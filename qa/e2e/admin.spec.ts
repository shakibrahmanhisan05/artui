// S-28 /admin against a stand-in Convex: the token gate, reviewing, deleting and the offline state.
import { expect, test, type Page } from '@playwright/test';
import { mockConvex, REQUESTS, type Handlers } from './_convex.ts';
import { expectAxeClean, watchConsole } from './_helpers.ts';

const TOKEN = 'test-admin-token';
const NOW = Date.UTC(2026, 11, 21, 6);
const no = { errorData: { code: 'UNAUTHORIZED', message: 'That token did not work.' } } as const;
const guard = (value: unknown) => (args: Record<string, unknown>) => (args.adminToken === TOKEN ? { value } : no);
const handlers = (): Handlers => ({
  'admin:health': guard({ now: NOW, sketches: 3, sketchesMore: false, refused24h: { lead: 2 }, email: true, turnstile: true, mcpStats: false }),
  'admin:listPending': guard({
    requests: [{ ...REQUESTS[0], id: 'p1', title: 'Tea stall', status: 'pending', votes: 0 }, { ...REQUESTS[1], id: 'p2' }],
    supporters: [{ id: 's1', displayName: 'Test Supporter One', link: 'https://www.example.com/', message: 'A test message.', channel: 'bkash', proofHint: 'ends in 12', status: 'pending', month: '2026-12', createdAt: NOW }],
  }),
  'admin:listLeads': guard([{ id: 'l1', name: 'Test Person', email: 'test.person@example.com', need: 'site', budget: 'bdt2', timeline: 'asap', country: 'BD', message: 'First line.\nSecond line.', lang: 'en', status: 'new', createdAt: NOW, emailed: false }]),
  'admin:topCounters': guard({ items: [{ key: 'icon:bell:copy', count: 14 }], partial: false }),
  ...Object.fromEntries(['reviewRequest', 'reviewSupporter', 'markLead', 'deleteLead', 'deleteSketches'].map((f) => [`admin:${f}`, guard({ ok: true })])),
});
async function open(page: Page) {
  const calls = await mockConvex(page, handlers());
  await page.goto('/admin');
  await page.getByLabel('Admin token', { exact: true }).fill(TOKEN);
  await page.getByRole('button', { name: 'Open', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Tea stall' })).toBeVisible();
  return calls;
}
const row = (page: Page, title: string) => page.locator('.board__item', { has: page.getByRole('heading', { name: title }) });

test('a wrong token is refused; the right one stays in this tab and never reaches the URL', async ({ page }) => {
  await mockConvex(page, handlers());
  const res = await page.goto('/admin');
  expect(await res!.text()).toMatch(/<meta name="robots" content="noindex/);
  await page.getByLabel('Admin token', { exact: true }).fill('nope');
  await page.getByRole('button', { name: 'Open', exact: true }).click();
  await expect(page.getByText("That token didn't work.")).toBeVisible();
  await expectAxeClean(page);
  await page.getByLabel('Admin token', { exact: true }).fill(TOKEN);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Tea stall' })).toBeVisible();
  expect(page.url()).not.toContain(TOKEN);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(TOKEN);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Tea stall' })).toBeVisible();
  await page.getByRole('button', { name: 'Forget token' }).click();
  await expect(page.getByLabel('Admin token', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => JSON.stringify(sessionStorage))).not.toContain(TOKEN);
});

test('requests: approve and done keep the row, so it can still be taken down; reject removes it; the outcome is announced', async ({ page }) => {
  const errors = watchConsole(page);
  const calls = await open(page);
  await row(page, 'Tea stall').getByRole('button', { name: /^Approve/ }).click();
  await expect(row(page, 'Tea stall').getByText('Approved', { exact: true })).toBeVisible();
  await expect(page.getByRole('status').filter({ hasText: 'Tea stall: Approve' })).toBeFocused();
  await row(page, 'Tea stall').getByRole('button', { name: /^Mark done/ }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Link (optional)').fill('/icons/cup');
  await dialog.getByRole('button', { name: 'Mark done' }).click();
  await expect(row(page, 'Tea stall').getByRole('button')).toHaveText(['Take down: Tea stall']);
  await row(page, 'Tea stall').getByRole('button').click();
  await expect(row(page, 'Tea stall')).toHaveCount(0);
  await row(page, 'Seat map').getByRole('button', { name: /^Take down/ }).click();
  await expect(page.getByText('Nothing waiting.')).toBeVisible();
  expect(calls.filter((c) => c.path === 'admin:reviewRequest').map(({ args }) => [args.requestId, args.status, args.doneUrl])).toEqual([['p1', 'approved', undefined], ['p1', 'done', '/icons/cup'], ['p1', 'rejected', undefined], ['p2', 'rejected', undefined]]);
  expect(errors()).toEqual([]);
});

test('leads: the choices read as words; deleting asks first', async ({ page }) => {
  const calls = await open(page);
  await page.getByRole('tab', { name: 'Leads' }).click();
  await expect(page.getByText('Website or app · ৳25,000–৳1,00,000')).toBeVisible();
  await expect(page.getByRole('link', { name: 'test.person@example.com' })).toHaveAttribute('href', 'mailto:test.person@example.com');
  await row(page, 'Test Person').getByRole('button', { name: /^Mark replied/ }).click();
  await expect(row(page, 'Test Person').getByText('Replied', { exact: true })).toBeVisible();
  await expectAxeClean(page);
  await row(page, 'Test Person').getByRole('button', { name: /^Delete/ }).click();
  const ask = page.getByRole('alertdialog');
  await expect(ask).toContainText("Delete this for good? This can't be undone.");
  await ask.getByRole('button', { name: 'Cancel' }).click();
  await expect(ask).toHaveCount(0);
  expect(calls.some((c) => c.path === 'admin:deleteLead')).toBe(false);
  await row(page, 'Test Person').getByRole('button', { name: /^Delete/ }).click();
  await ask.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText('Nothing waiting.')).toBeVisible();
  expect(calls.filter((c) => c.path === 'admin:deleteLead')).toHaveLength(1);
});

test('supporters, sketches, counters and health', async ({ page }) => {
  const calls = await open(page);
  await page.getByRole('tab', { name: 'Supporters' }).click();
  await expect(page.getByText('Payment hint: ends in 12')).toBeVisible();
  await row(page, 'Test Supporter One').getByRole('button', { name: /^Approve/ }).click();
  await expect(row(page, 'Test Supporter One').getByText('On the wall', { exact: true })).toBeVisible();
  await expect(page.getByText('Payment hint: ends in 12')).toHaveCount(0);
  await row(page, 'Test Supporter One').getByRole('button', { name: /^Take down/ }).click();
  await expect(page.getByText('Nothing waiting.')).toBeVisible();
  expect(calls.filter((c) => c.path === 'admin:reviewSupporter').map((c) => c.args.status)).toEqual(['approved', 'rejected']);
  await page.getByRole('tab', { name: 'Sketches' }).click();
  await expect(page.getByText('3 sketches stored.')).toBeVisible();
  await page.getByRole('button', { name: 'Delete all sketches' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText('0 sketches stored.')).toBeVisible();
  await page.getByRole('tab', { name: 'Counters' }).click();
  await expect(page.getByRole('row', { name: /icon:bell:copy 14/ })).toBeVisible();
  await page.getByRole('tab', { name: 'Health' }).click();
  await expect(page.getByRole('row', { name: /MCP usage counts Not set up/ })).toBeVisible();
  await expect(page.getByRole('row', { name: /Refused in the last 24 hours lead 2/ })).toBeVisible();
  await expect(page.getByRole('row', { name: /Library version on this site \d+\.\d+\.\d+/ })).toBeVisible();
  await expectAxeClean(page);
});

test('offline: a banner, and the actions are off', async ({ page, context }) => {
  await open(page);
  await context.setOffline(true);
  await expect(page.locator('.aui-alert', { hasText: "You're offline." })).toBeVisible();
  await expect(row(page, 'Tea stall').getByRole('button', { name: /^Approve/ })).toBeDisabled();
  await context.setOffline(false);
  await expect(row(page, 'Tea stall').getByRole('button', { name: /^Approve/ })).toBeEnabled();
});
