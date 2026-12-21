// PHASE-11 T3/T8: S-20 support. The site's own values are Hisan's (config/support.ts), so what the tabs show is tested with
// the fixture values on the dev server playwright.config.ts starts; the built site is tested for everything else.
import { expect, test, type Locator, type Page } from '@playwright/test';
import jsqr from 'jsqr';
import { support as fixture } from '../fixtures/support.ts';
import { mockConvex } from './_convex.ts';
import { captureClipboard, copied, expectAxeClean, hydrated, watchConsole } from './_helpers.ts';

const FIXTURE_URL = 'http://127.0.0.1:4331';
const decode = (jsqr as unknown as { default?: typeof jsqr }).default ?? jsqr;

/** What a phone camera would read from the code on screen. */
async function readQr(svg: Locator): Promise<string | undefined> {
  const { data, size } = await svg.evaluate(async (el) => {
    const px = 400;
    const copy = el.cloneNode(true) as SVGElement;
    for (const part of ['.support-qr__quiet', '.support-qr__dark']) copy.querySelector(part)!.setAttribute('fill', getComputedStyle(el.querySelector(part)!).fill);
    copy.setAttribute('width', String(px));
    copy.setAttribute('height', String(px));
    const img = new Image();
    img.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
    await img.decode();
    const c = Object.assign(document.createElement('canvas'), { width: px, height: px });
    const g = c.getContext('2d')!;
    g.drawImage(img, 0, 0, px, px);
    return { data: [...g.getImageData(0, 0, px, px).data], size: px };
  });
  return decode(new Uint8ClampedArray(data), size, size)?.data;
}
const tab = (page: Page, name: RegExp) => page.getByRole('tab', { name });
const selected = (page: Page) => page.getByRole('tab', { selected: true });

test('AC-S20-1: all three tabs are visible at 320 px with no sideways scroll', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await mockConvex(page);
  for (const url of ['/support', '/bn/support']) {
    await page.goto(url);
    await hydrated(page);
    await expect(page.getByRole('tab')).toHaveCount(3);
    for (const t of await page.getByRole('tab').all()) {
      const box = (await t.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(320);
      expect(await t.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1); // no clipped label
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});

test('AC-S20-2: Card first for most visitors, bKash on the Bangla page; axe on every tab', async ({ page }) => {
  const errors = watchConsole(page);
  await mockConvex(page);
  await page.goto('/support');
  await hydrated(page);
  await expect(selected(page)).toContainText('Card');
  for (const name of [/Crypto/, /bKash/]) {
    await tab(page, name).click();
    await expect(selected(page)).toHaveText(name);
    await expectAxeClean(page);
  }
  await expect(page.getByRole('tabpanel')).toContainText('We will never call or message you to ask for money, a PIN or an OTP.');
  await page.goto('/bn/support');
  await hydrated(page);
  await expect(page.getByRole('tab').nth(2)).toHaveAttribute('aria-selected', 'true');
  await expectAxeClean(page);
  expect(errors()).toEqual([]);
});

test('AC-S20-2: a visitor from Bangladesh starts on bKash (the Worker marks the page)', async ({ page, baseURL }) => {
  test.skip(/:4331/.test(baseURL ?? ''), 'needs the Worker, not the dev server');
  await mockConvex(page);
  // The country header is Cloudflare's own; here the page request carries it to the Worker.
  await page.route('**/support', async (route) => route.fulfill({ response: await route.fetch({ headers: { ...route.request().headers(), 'cf-ipcountry': 'BD' } }) }));
  const res = await page.goto('/support');
  await expect(page.locator('html')).toHaveAttribute('data-country', 'BD');
  expect(res!.headers()['cache-control']).toContain('no-store');
  await hydrated(page);
  await expect(selected(page)).toContainText('bKash');
});

test('S-20 states: changing tab is silent by default and makes a sound only with Sound on', async ({ page }) => {
  await mockConvex(page);
  await page.addInitScript(() => {
    const w = window as unknown as { __tones: number };
    w.__tones = 0;
    const make = BaseAudioContext.prototype.createOscillator;
    BaseAudioContext.prototype.createOscillator = function (this: BaseAudioContext) { w.__tones += 1; return make.call(this); };
  });
  const tones = () => page.evaluate(() => (window as unknown as { __tones: number }).__tones);
  await page.goto('/support');
  await hydrated(page);
  await tab(page, /Crypto/).click();
  await expect(selected(page)).toHaveText(/Crypto/);
  expect(await tones()).toBe(0);
  await page.evaluate(() => localStorage.setItem('artui:prefs', JSON.stringify({ sound: true, volume: 40 })));
  await page.reload();
  await hydrated(page);
  await tab(page, /Crypto/).click();
  await expect.poll(tones).toBeGreaterThan(0);
});

test.describe('with test values', () => {
  test.use({ baseURL: FIXTURE_URL });
  test.skip(!!process.env.BASE_URL && !/127\.0\.0\.1|localhost/.test(process.env.BASE_URL), 'local only');

  test('AC-S20-3: every QR code reads back as exactly the value shown beside it', async ({ page }) => {
    await mockConvex(page);
    await page.goto('/support');
    await hydrated(page);
    await tab(page, /Crypto/).click();
    const codes = page.locator('.support-coin');
    const want = [fixture.binance.payId, ...fixture.crypto.map((c) => c.address)];
    await expect(codes).toHaveCount(want.length);
    for (const [i, value] of want.entries()) {
      await expect(codes.nth(i).locator('.support-value__code').first()).toHaveText(value);
      expect(await readQr(codes.nth(i).locator('.support-qr'))).toBe(value);
    }
  });

  test('copy buttons copy the exact value; each network warning names its own network', async ({ page }) => {
    await captureClipboard(page);
    await mockConvex(page);
    await page.goto('/support');
    await hydrated(page);
    const last = async () => (await copied(page)).at(-1);
    await tab(page, /Crypto/).click();
    for (const [i, c] of fixture.crypto.entries()) {
      const box = page.locator('.support-coin').nth(i + 1);
      await expect(box).toContainText(`Send only ${c.coin} on the ${c.network} network to this address.`);
      await box.getByRole('button', { name: 'Copy address' }).click();
      await expect.poll(last).toBe(c.address);
    }
    await page.getByRole('button', { name: 'Copy memo / tag' }).click();
    await expect.poll(last).toBe('TEST-MEMO');
    await tab(page, /bKash/).click();
    await page.getByRole('button', { name: 'Copy number' }).click();
    await expect.poll(last).toBe(fixture.bkash.number);
    await page.getByRole('button', { name: 'Copy ৳500' }).click();
    await expect.poll(last).toBe('500');
    await tab(page, /Card/).click();
    await expect(page.getByRole('link', { name: 'Support on Gumroad' })).toHaveAttribute('href', fixture.gumroad.url);
  });
});
