// S-26 changelog, S-27 legal pages, S-29 404 / 500 / offline.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { mockConvex } from './_convex.ts';
import { DIST, expectAxeClean, hydrated, ROOT, watchConsole } from './_helpers.ts';

test.beforeEach(async ({ page }) => { await mockConvex(page); });

test('AC-S27-1: both privacy pages have a row for every Convex table, the rate limiter’s own included', async ({ request }) => {
  const schema = readFileSync(path.join(ROOT, 'convex/schema.ts'), 'utf8');
  const tables = [...schema.matchAll(/^\s+(\w+): defineTable/gm)].map((m) => m[1]!).concat('rateLimits').sort();
  expect(tables.length).toBeGreaterThan(4);
  for (const url of ['/privacy', '/bn/privacy']) {
    const html = await (await request.get(url)).text();
    expect([...html.matchAll(/data-table="(\w+)"/g)].map((m) => m[1]!).sort(), url).toEqual(tables);
  }
});

test('AC-S27-2: the licence page keeps both copyright lines', async ({ page }) => {
  await page.goto('/license');
  for (const line of ['Copyright (c) 2026 Articon contributors', 'Copyright (c) 2026 The ArtUI authors']) await expect(page.locator('.license-text')).toContainText(line);
  await expect(page.getByText(/bKash and Binance are trademarks of their owners/)).toBeVisible();
});

test('S-26: the changelog is grouped by day, newest first, and has a feed', async ({ page, request }) => {
  await page.goto('/changelog');
  const days = await page.locator('.log-day time').evaluateAll((els) => els.map((e) => e.getAttribute('datetime')!));
  expect(days.length).toBeGreaterThan(0);
  expect(days).toEqual([...new Set(days)].sort().reverse());
  const feed = await request.get('/changelog.xml');
  expect(feed.headers()['content-type']).toMatch(/xml/);
  expect((await feed.text()).match(/<item>/g)!.length).toBe(await page.locator('.log-entry').count());
});

for (const url of ['/about', '/privacy', '/bn/privacy', '/license', '/changelog', '/nothing-here', '/offline', '/500']) {
  test(`${url}: axe clean, no console errors, no sideways scroll`, async ({ page }) => {
    const errors = watchConsole(page);
    await page.goto(url);
    await hydrated(page);
    await expect(page.locator('h1:visible')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await expectAxeClean(page);
    expect(errors().filter((e) => !/404/.test(e))).toEqual([]);
  });
}

test('footer: the ArtUI wordmark sits under the lines as a watermark you can see, in the theme colours, out of the way', async ({ page }) => {
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('/');
    const mark = page.locator('footer.sf .sf__mark');
    await mark.scrollIntoViewIfNeeded();
    await expect(mark).toBeVisible();
    const m = await mark.evaluate((el) => {
      const r = el.getBoundingClientRect(), lines = el.parentElement!.querySelector('.sf__lines')!.getBoundingClientRect();
      const s = getComputedStyle(el), i = getComputedStyle(el.querySelector('.sf__mark-i')!);
      return { w: r.width, belowLines: r.top >= lines.bottom, pe: s.pointerEvents, hidden: el.querySelector('svg')!.getAttribute('aria-hidden'), letters: s.color, i: i.fill };
    });
    expect(m.w, `${scheme}: wide enough to read`).toBeGreaterThan(300);
    expect(m.belowLines).toBe(true);
    expect(m.pe).toBe('none');
    expect(m.hidden).toBe('true');
    expect(m.letters, `${scheme}: letters are a see-through text colour`).toMatch(/\/ 0\.2\)$/);
    expect(m.i, `${scheme}: the I is a see-through accent, not black`).toMatch(/\/ 0\.6\)$/);
  }
});

test('AC-S29-1 / AC-S29-2: /icons/belll is a 404 that suggests bell; its search opens with the word', async ({ page }) => {
  const res = await page.goto('/icons/belll');
  expect(res!.status()).toBe(404);
  await expect(page.locator('h1:visible')).toHaveText("This page doesn't exist");
  const suggested = page.locator('[data-err-suggest]:visible a');
  await expect(suggested).toHaveCount(3);
  await expect(suggested.first()).toHaveAttribute('href', '/icons/bell');
  await hydrated(page);
  await expect(page.locator('.err__input:visible')).toHaveValue('belll');
  await page.locator('.err__search:visible button').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('combobox')).toHaveValue('belll');
});

test('PRESS-IT §6.8: the 404 is a grey board with one missing key, and the closest real pages are keys', async ({ page }) => {
  expect((await page.goto('/icons/belll'))!.status()).toBe(404);
  const board = page.locator('.err__board:visible');
  await expect(board).toHaveAttribute('aria-hidden', 'true');
  await expect(board.locator('.key.err__key[data-tone="grey"]')).toHaveCount(23);
  await expect(board.locator('.err__hole')).toHaveCount(1);
  // The keys are the board's own small size and never overlap one another or leave the board.
  const boxes = await board.evaluate((b) => {
    const r = (el: Element) => el.getBoundingClientRect();
    return { board: r(b).toJSON() as DOMRect, cells: [...b.children].map((c) => r(c).toJSON() as DOMRect) };
  });
  expect(new Set(boxes.cells.map((c) => Math.round(c.width))).size).toBe(1);
  expect(boxes.cells[0]!.width).toBeLessThanOrEqual(34);
  for (const [i, a] of boxes.cells.entries()) {
    expect(a.left >= boxes.board.left && a.right <= boxes.board.right && a.bottom <= boxes.board.bottom, `cell ${i} inside`).toBe(true);
    for (const b of boxes.cells.slice(i + 1)) expect(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top, `cell ${i} overlaps`).toBe(true);
  }
  // Suggestions and the way out are keys (links), not plain text links.
  await expect(page.locator('[data-err-suggest]:visible a.key')).toHaveCount(3);
  const out = page.locator('.err__links:visible a');
  await expect(out).toHaveText(['Icons', 'Components', 'Palettes', 'Home']);
  expect(await out.evaluateAll((els) => els.every((a) => a.classList.contains('key')))).toBe(true);
  await expect(out.last()).toHaveAttribute('href', '/');
});

test('404 for a component name typed the React way, and in Bangla under /bn', async ({ page }) => {
  expect((await page.goto('/components/DatePickr'))!.status()).toBe(404);
  await expect(page.locator('[data-err-suggest]:visible a').first()).toHaveAttribute('href', '/components/date-picker');
  expect((await page.goto('/bn/nei'))!.status()).toBe(404);
  await expect(page.locator('h1:visible')).toHaveText('এই পাতাটি নেই');
  await expect(page.locator('[data-err-suggest]:visible')).toHaveCount(0);
});

test('S-29 offline: visited pages still open, others show the offline page with the last five and Draw', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'service worker offline emulation is checked in Chromium');
  test.setTimeout(60_000);
  const cached = () => page.evaluate(async () => {
    const out: Record<string, string[]> = {};
    for (const k of await caches.keys()) out[k.split('-')[1]!] = (await (await caches.open(k)).keys()).map((r) => new URL(r.url).pathname);
    return out;
  });
  await page.goto('/about');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect.poll(async () => (await cached()).pages).toEqual(['/about']); // the page the worker didn't see load
  for (const url of ['/privacy', '/license', '/changelog', '/icons/bell', '/palettes']) {
    await page.goto(url);
    await expect.poll(async () => (await cached()).pages?.at(-1)).toBe(url);
  }
  expect((await cached()).pages).toEqual(['/privacy', '/license', '/changelog', '/icons/bell', '/palettes']); // five, oldest dropped
  await page.goto('/draw');
  await expect.poll(async () => (await cached()).draw?.includes('/data/registry/draw/features.bin.gz'), { timeout: 20_000 }).toBe(true);

  await context.setOffline(true);
  await page.goto('/icons/bell');
  await expect(page.locator('h1')).toContainText(/bell/i);
  await page.goto('/support');
  await expect(page.locator('h1:visible')).toHaveText("You're offline");
  const links = page.locator('[data-err-saved]:visible a');
  await expect(links).toHaveCount(6);
  expect(await links.evaluateAll((els) => els.map((a) => a.getAttribute('href')))).toEqual(['/draw', '/palettes', '/icons/bell', '/changelog', '/license', '/privacy']);
  await expect(links.nth(5)).toHaveText('Privacy');
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('.site-container')!).paddingLeft)).not.toBe('0px'); // styled
  // A /bn address gets the Bangla offline page; the English one has no Bangla (PRESS-IT.md §7). A fresh tab: Chromium
  // drops a navigation that starts in the first milliseconds after a view-transitioned offline page (people never do).
  const bn = await context.newPage();
  await bn.goto('/bn/support');
  await expect(bn.locator('html')).toHaveAttribute('lang', 'bn');
  await expect(bn.locator('h1')).toHaveText('আপনি অফলাইনে আছেন');
  await context.setOffline(false);
});

test('the service worker leaves /admin and the demo frames alone', () => {
  const sw = readFileSync(path.join(DIST, 'sw.js'), 'utf8');
  const never = new RegExp(/const NEVER = \/(.+)\/;/.exec(sw)![1]!);
  for (const p of ['/admin', '/frame/component', '/mcp', '/offline', '/bn/offline', '/bn/404']) expect(never.test(p), p).toBe(true);
  for (const p of ['/', '/icons', '/administrator', '/bn/support']) expect(never.test(p), p).toBe(false);
});
