// S-13 / S-14 / S-15 templates. The site lists what the registry lists: templates with qa "pass", which needs Hisan's
// approval in packages/artui/templates/review.json. With none listed, /templates shows its empty state and the
// per-template tests have nothing to check (they say so as skips).
import { existsSync } from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { cliCreate } from '../../packages/registry/src/install.ts';
import { mockConvex } from './_convex.ts';
import { ROOT, captureClipboard, copied, expectAxeClean, meta, readOut, watchConsole } from './_helpers.ts';

interface Tpl { slug: string; name: string; recommendedPalettes: string[]; targets: string[]; tags: string[] }
const list = readOut<Tpl[]>('templates/index.json');
const TAGS = ['business', 'commerce', 'bangladesh', 'education', 'health', 'personal'];
const wide = (page: Page) => (page.viewportSize()?.width ?? 0) > 600;

test.beforeEach(async ({ page }) => { await mockConvex(page); });

test('AC-S13-2: the count line equals the listed templates; with none, the empty state and a request link', async ({ page }) => {
  await page.goto('/templates');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Templates');
  const n = meta().counts.templates ?? 0;
  expect(n).toBe(list.length);
  await expect(page.locator('[data-tpl]')).toHaveCount(n);
  if (!n) {
    await expect(page.getByTestId('templates-count')).toHaveCount(0); // no count, no claim
    await expect(page.locator('#tpl-empty')).toBeVisible();
    await expect(page.locator('#tpl-empty a')).toHaveAttribute('href', '/requests?type=template');
    return;
  }
  await expect(page.getByTestId('templates-count')).toContainText(String(n));
  await expect(page.locator('#tpl-empty')).toBeHidden();
});

test('AC-S13-1 (v2): every card has both pictures, painted on its palette from the start; phones see the phone one; the first two are large; axe', async ({ page }) => {
  test.skip(!list.length, 'no templates listed yet');
  await page.goto('/templates');
  const rgb = (hex: string) => { const n = parseInt(hex.slice(1), 16); return `rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})`; };
  const cards = page.locator('[data-tpl]');
  for (const [i, t] of list.entries()) {
    const card = cards.filter({ has: page.locator(`h2 a[href="/templates/${t.slug}"]`) });
    const desktop = card.locator('img.tpl-card__desktop'); // a missing shot would be a ScenePlaceholder, not an <img>
    const phone = card.locator('img.tpl-card__phone');
    await expect(desktop).toHaveCount(1);
    await expect(phone).toHaveCount(1);
    for (const img of [desktop, phone]) expect((await page.request.get((await img.getAttribute('src'))!)).ok()).toBe(true);
    if (wide(page)) { await expect(desktop).toBeVisible(); await expect(phone).toBeVisible(); }
    else { await expect(phone).toBeVisible(); await expect(desktop).toBeHidden(); }
    // Never blank or grey: until a picture decodes, its box shows the template's first palette, and the first three load at once.
    const bg = readOut<{ colors: Record<string, string> }>(`palettes/${t.recommendedPalettes[0]}.json`).colors.bg!;
    const shown = wide(page) ? desktop : phone;
    expect(await shown.evaluate((el) => getComputedStyle(el).backgroundColor), t.slug).toBe(rgb(bg));
    if (i < 3) expect(await shown.getAttribute('loading'), t.slug).toBe('eager');
  }
  // Two large cards on top, the rest smaller.
  const big = Math.min(2, list.length);
  await expect(page.locator('[data-tpl].tpl-card--big')).toHaveCount(big);
  for (let i = 0; i < big; i++) await expect(cards.nth(i)).toHaveClass(/tpl-card--big/);
  if (list.length > big && (page.viewportSize()?.width ?? 0) >= 1000) {
    const [w0, w2] = [(await cards.nth(0).boundingBox())!.width, (await cards.nth(big).boundingBox())!.width];
    expect(w0).toBeGreaterThan(w2 * 1.3);
  }
  await expectAxeClean(page);
});

test('S-13 filter chips hide the other cards, keep ?tag=, and show the empty line for a group with none', async ({ page }) => {
  test.skip(!list.length, 'no templates listed yet');
  await page.goto('/templates');
  await expect(page.locator('[data-tpl-filter][data-ready]')).toHaveCount(1); // the inline script has read ?tag=
  const used = TAGS.find((tag) => list.some((t) => t.tags.includes(tag)) && list.some((t) => !t.tags.includes(tag)));
  test.skip(!used, 'every template shares one tag');
  // The keys are labels around visually hidden radios: press the key, check the radio.
  const key = (name: string) => page.locator('[data-tpl-filter] label').filter({ hasText: new RegExp(`^${name}$`, 'i') });
  await key(used!).click();
  await expect(page.getByRole('radio', { name: new RegExp(`^${used}$`, 'i') })).toBeChecked();
  await expect(page).toHaveURL(new RegExp(`[?&]tag=${used}`));
  await expect(page.locator('[data-tpl]:visible')).toHaveCount(list.filter((t) => t.tags.includes(used!)).length);
  const unused = TAGS.find((tag) => !list.some((t) => t.tags.includes(tag)));
  if (unused) {
    await key(unused).click();
    await expect(page.locator('[data-tpl]:visible')).toHaveCount(0);
    await expect(page.locator('#tpl-empty')).toBeVisible();
  }
  await key('All').click();
  await expect(page.getByRole('radio', { name: 'All', exact: true })).toBeChecked();
  await expect(page.locator('[data-tpl]:visible')).toHaveCount(list.length);
  await expect(page).not.toHaveURL(/tag=/);
});

test('S-14: the exact start command per target, copied; the frame stays embedded without its bar', async ({ page }) => {
  test.skip(!list.length, 'no templates listed yet');
  const t = list[0]!;
  await captureClipboard(page);
  const errors = watchConsole(page);
  await page.goto(`/templates/${t.slug}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(t.name);
  await expect(page.locator('astro-island[component-url*="TemplateTryout"]')).not.toHaveAttribute('ssr'); // started
  const use = page.locator('#use');
  for (const target of t.targets) {
    if (wide(page)) await use.getByRole('tab', { name: new RegExp(target, 'i') }).click();
    else { await use.getByRole('combobox').click(); await page.getByRole('option', { name: new RegExp(target, 'i') }).click(); }
    const block = use.locator('.aui-code:visible');
    await expect(block).toContainText(cliCreate(t.slug, target as 'astro' | 'next' | 'vite'));
    await block.getByRole('button', { name: /copy/i }).click();
    await expect.poll(() => copied(page)).toContain(cliCreate(t.slug, target as 'astro' | 'next' | 'vite'));
  }
  // The GitHub link shows only when the repo has the template's folder (scripts/sync-templates.mjs).
  const github = use.getByRole('link', { name: 'Use the GitHub template' });
  if (existsSync(path.join(ROOT, 'templates', t.slug))) await expect(github).toHaveAttribute('href', new RegExp(`/tree/main/templates/${t.slug}$`));
  else await expect(github).toHaveCount(0);
  await expect(page.locator('.tpl-stage')).toHaveAttribute('data-state', 'ready', { timeout: 20_000 });
  const frame = page.frameLocator('.tpl-stage__frame');
  await expect(frame.locator('[data-template]')).toBeVisible();
  await expect(frame.locator('.tpl-bar')).toHaveCount(0); // S-15: no bar when embedded
  expect(errors()).toEqual([]);
});

test('AC-S14-2: a palette or mode switch re-themes the frame without reloading it or the page', async ({ page }) => {
  test.skip(!list.length, 'no templates listed yet');
  const t = list[0]!;
  await page.goto(`/templates/${t.slug}`);
  await expect(page.locator('.tpl-stage')).toHaveAttribute('data-state', 'ready', { timeout: 20_000 });
  const frame = page.frame({ url: new RegExp(`/templates/${t.slug}/preview`) })!;
  await page.evaluate(() => { (window as unknown as { __kept: boolean }).__kept = true; });
  await frame.evaluate(() => { (window as unknown as { __kept: boolean }).__kept = true; });
  const css = () => frame.evaluate(() => document.getElementById('tpl-root')!.textContent);
  const before = await css();
  await page.getByRole('combobox', { name: 'Palette' }).click();
  const other = page.getByRole('option').nth(1);
  const name = (await other.textContent())!.trim();
  await other.click();
  await expect.poll(css).not.toBe(before);
  const mode = await frame.evaluate(() => document.querySelector('[data-template]')!.getAttribute('data-aui-mode'));
  await page.getByRole('radiogroup', { name: 'Mode' }).getByRole('radio', { checked: false }).click();
  await expect.poll(() => frame.evaluate(() => document.querySelector('[data-template]')!.getAttribute('data-aui-mode'))).not.toBe(mode);
  expect(await page.evaluate(() => (window as unknown as { __kept?: boolean }).__kept)).toBe(true);
  expect(await frame.evaluate(() => (window as unknown as { __kept?: boolean }).__kept)).toBe(true);
  await expect(page.locator('#use .aui-code:visible')).toContainText('--palette');
  expect(name.length).toBeGreaterThan(0);
});

test('S-14 reduced motion reaches the frame', async ({ page }) => {
  test.skip(!list.length, 'no templates listed yet');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`/templates/${list[0]!.slug}`);
  await expect(page.locator('.tpl-stage__frame')).toHaveAttribute('src', /[?&]motion=reduce/, { timeout: 20_000 });
});

test('S-14 low data: the stage keeps its picture and waits for a small "Preview" key, which then loads the frame', async ({ page }) => {
  test.skip(!list.length, 'no templates listed yet');
  await page.addInitScript(() => localStorage.setItem('artui:prefs', JSON.stringify({ lowData: true })));
  await page.goto(`/templates/${list[0]!.slug}`);
  const key = page.locator('.tpl-stage__load');
  await expect(key).toBeVisible();
  await expect(page.locator('.tpl-stage__frame')).toHaveCount(0);
  // It sits in the middle at its own size: it once filled the stage's height as a bar across the picture.
  const [k, st] = [(await key.boundingBox())!, (await page.locator('.tpl-stage').boundingBox())!];
  expect(k.height).toBeLessThan(80);
  expect(Math.abs(k.y + k.height / 2 - (st.y + st.height / 2))).toBeLessThan(2);
  expect(Math.abs(k.x + k.width / 2 - (st.x + st.width / 2))).toBeLessThan(2);
  await key.click();
  await expect(page.locator('.tpl-stage__frame')).toHaveCount(1);
  await expect(page.locator('.tpl-stage')).toHaveAttribute('data-state', 'ready', { timeout: 20_000 });
});

test('S-15: the preview is noindex, points its canonical at the template page, and its bar can be hidden', async ({ page }) => {
  test.skip(!list.length, 'no templates listed yet');
  const t = list[0]!;
  await page.goto(`/templates/${t.slug}/preview`);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`/templates/${t.slug}$`));
  const bar = page.locator('.tpl-bar');
  await expect(bar.getByRole('link', { name: new RegExp(t.name) })).toHaveAttribute('href', `/templates/${t.slug}`);
  await bar.getByRole('button', { name: 'Hide bar' }).click();
  await expect(bar).toHaveCount(0);
});

for (const t of list) {
  for (const mode of ['light', 'dark'] as const) {
    test(`AC-S15-1: axe clean: ${t.slug} (${mode}, ${t.recommendedPalettes[0]})`, async ({ page }) => {
      await page.goto(`/templates/${t.slug}/preview?palette=${t.recommendedPalettes[0]}&mode=${mode}`);
      await expect(page.locator('[data-template]')).toHaveAttribute('data-aui-mode', mode);
      await page.evaluate(() => document.fonts.ready);
      await expectAxeClean(page);
    });
  }
}
