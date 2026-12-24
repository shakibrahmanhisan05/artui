// The site changes clothes (BRAND.md). The clock is moved forward through localStorage: `used` is how many seconds of the
// current brand have been looked at, so a page that starts at 56 of 60 changes a few seconds after it opens.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { ROOT, expectAxeClean, watchConsole } from './_helpers.ts';

const EVERY = Number(/BRAND_EVERY_SECONDS = (\d+)/.exec(readFileSync(path.join(ROOT, 'apps/web/src/config/brand.ts'), 'utf8'))![1]);
const IDS = ['folded', 'balloon', 'ride'] as const;
test.use({ storageState: { cookies: [], origins: [] } }); // no brand kept, unlike every other spec (playwright.config.ts)
test.skip(EVERY === 0, 'the brand never changes by itself');

const now = (page: Page) => page.evaluate(() => document.documentElement.dataset.brand ?? 'line');
/** Storage as an earlier visit left it, written once: a reload keeps what the page has saved since. */
const seed = (page: Page, items: Record<string, unknown>) => page.addInitScript((all) => {
  if (sessionStorage.getItem('seeded')) return;
  sessionStorage.setItem('seeded', '1');
  for (const [k, v] of Object.entries(all)) localStorage.setItem(k, JSON.stringify(v));
}, items);
const nearlyDue = { 'artui:brand': { id: 'line', used: EVERY - 4 } };
const wait = 9000; // 4 s of clock and 3 s of nobody touching anything, with room to spare
const pick = async (page: Page, id: string) => { await page.waitForFunction(() => 'brandReady' in document.documentElement.dataset); await page.evaluate((i) => document.querySelector<HTMLElement>(`[data-brand-pick="${i}"]`)!.click(), id); };

test('the default brand is the page itself: no extra style, no extra request', async ({ page }) => {
  const asked: string[] = [];
  page.on('request', (r) => { if (/\/(theme\/)?brand\//.test(r.url())) asked.push(r.url()); });
  await page.goto('/icons');
  expect(await now(page)).toBe('line');
  expect(await page.locator('#aui-site-brand').count()).toBe(0);
  expect(asked).toEqual([]);
});

test('on the hero it changes when its time is up, says so, and can be kept', async ({ page }) => {
  const errors = watchConsole(page);
  await seed(page, nearlyDue);
  await page.goto('/');
  await expect.poll(() => now(page), { timeout: wait }).toBe('folded');
  await expect(page.locator('.brand-chip [role="status"]')).toHaveText('Folded is on now.');
  await page.locator('.brand-chip button').click();
  await expect(page.locator('.brand-chip [role="status"]')).toHaveText('Folded stays.');
  await page.reload();
  expect(await now(page)).toBe('folded');
  expect(errors()).toEqual([]);
});

test('while someone reads it waits, and comes with the next page, before the first paint', async ({ page }) => {
  await seed(page, nearlyDue);
  await page.goto('/docs');
  await page.waitForTimeout(wait);
  expect(await now(page)).toBe('line');
  await page.addInitScript(() => { new MutationObserver((_l, o) => { if (document.body) { (window as unknown as { __first: string }).__first = document.documentElement.dataset.brand ?? 'line'; o.disconnect(); } }).observe(document, { childList: true, subtree: true }); });
  await page.goto('/icons');
  expect(await page.evaluate(() => (window as unknown as { __first: string }).__first)).toBe('folded');
});

test('typing, reduced motion and low data hold it back', async ({ browser }) => {
  for (const [what, options, prefs] of [['reduced motion', { reducedMotion: 'reduce' as const }, {}], ['low data', {}, { lowData: true }]] as const) {
    const page = await (await browser.newContext({ ...options, storageState: { cookies: [], origins: [] } })).newPage();
    await seed(page, { ...nearlyDue, 'artui:prefs': prefs });
    await page.goto('/');
    await page.waitForTimeout(wait);
    expect(await now(page), what).toBe('line');
    await page.context().close();
  }
});

test('/bn never changes and shows One line', async ({ page }) => {
  await seed(page, { 'artui:brand': { id: 'balloon', keep: true }, 'artui:brand-css': ':root:root{--brand-inline:none}' });
  await page.goto('/bn');
  expect(await now(page)).toBe('line');
  await expect(page.locator('.sh-logo__art svg').first()).toBeVisible();
});

test('a tried palette wins, and the brand comes back after it', async ({ page }) => {
  await page.goto('/');
  await pick(page, 'balloon');
  await expect.poll(() => now(page)).toBe('balloon');
  await page.locator('[data-pal]:not([data-pal=""]):visible').first().click();
  await expect(page.locator('html')).toHaveAttribute('data-palette', /.+/);
  expect(await now(page)).toBe('line');
  await page.locator('[data-pal=""]:visible').click();
  await expect.poll(() => now(page)).toBe('balloon');
});

// Hisan, 24 Dec 2026: "don't change the footer watermark". His lettering stays in every brand, in the same box.
test('the footer watermark is Hisan\'s lettering in every brand, in the same box', async ({ page }) => {
  await page.goto('/');
  const mark = page.locator('footer.sf .sf__mark');
  const look = () => mark.evaluate((el) => { const s = getComputedStyle(el), r = el.getBoundingClientRect(); return { logo: s.backgroundImage.startsWith('url('), lettering: getComputedStyle(el.querySelector('svg')!).visibility, box: [r.width, r.height].map(Math.round) }; });
  const own = await look();
  expect(own).toMatchObject({ logo: false, lettering: 'visible' });
  for (const id of IDS) {
    await pick(page, id);
    await expect.poll(() => now(page)).toBe(id);
    expect(await look()).toEqual({ logo: false, lettering: 'visible', box: own.box });
  }
  await pick(page, 'line');
  await expect.poll(() => now(page)).toBe('line');
  expect(await look()).toEqual(own);
});

test('a press during the show ends it and still counts', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => { const w = window as unknown as { __hits: number }; w.__hits = 0; document.querySelector('[data-press-me]')!.addEventListener('click', () => { w.__hits++; }); });
  await pick(page, 'ride');
  await page.waitForFunction(() => document.documentElement.hasAttribute('data-brand-show'));
  const box = (await page.locator('[data-press-me]').boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  expect(await page.evaluate(() => document.documentElement.hasAttribute('data-brand-show'))).toBe(false);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  expect(await page.evaluate(() => (window as unknown as { __hits: number }).__hits)).toBeGreaterThan(0);
  expect(await now(page)).toBe('ride');
});

for (const id of IDS) for (const mode of ['light', 'dark'] as const) {
  test(`${id}, ${mode}: readable, and nothing moves its place`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: mode });
    for (const url of ['/', '/icons', '/components']) {
      await seed(page, {});
      await page.goto(url);
      await page.evaluate(() => localStorage.setItem('artui:brand', '{"id":"line","keep":true}'));
      const places = () => page.evaluate(() => [...document.querySelectorAll('main :is(h1, h2, h3, p, a, button), header :is(a, button)')].filter((e) => e.checkVisibility() && !e.closest('[data-brand-logo], .brand-chip')).map((e) => { const r = e.getBoundingClientRect(); return [e.id || e.className || e.tagName, Math.round(r.x + scrollX), Math.round(r.y + scrollY), Math.round(r.height)].join(' '); }));
      const before = await places();
      const css = await (await page.request.get(`/theme/brand/${id}.css`)).text();
      await page.evaluate(([i, c]) => { localStorage.setItem('artui:brand', JSON.stringify({ id: i, keep: true })); localStorage.setItem('artui:brand-css', c!); }, [id, css]);
      await page.reload();
      expect(await now(page)).toBe(id);
      const after = await places();
      expect(after.filter((p, i) => p !== before[i]), url).toEqual([]);
      await expectAxeClean(page);
    }
  });
}
