// S-13 / S-14 / S-15 templates. The site lists what the registry lists: templates with qa "pass", which needs Hisan's
// approval in packages/artui/templates/review.json. With none listed, /templates shows its empty state and the
// per-template tests have nothing to check (they say so as skips).
import { existsSync } from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { cliCreate } from '../../packages/registry/src/install.ts';
import { mockConvex } from './_convex.ts';
import { ROOT, captureClipboard, copied, expectAxeClean, hydrated, meta, readOut, watchConsole } from './_helpers.ts';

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

test('AC-S13-1: every listed card has both screenshots (phone one hidden at 390), and the index passes axe', async ({ page }) => {
  test.skip(!list.length, 'no templates listed yet');
  await page.goto('/templates');
  for (const t of list) {
    const card = page.locator('[data-tpl]').filter({ has: page.locator(`h2 a[href="/templates/${t.slug}"]`) });
    const desktop = card.locator('img.tpl-card__desktop'); // a missing shot would be a ScenePlaceholder, not an <img>
    const phone = card.locator('img.tpl-card__phone');
    await expect(desktop).toHaveCount(1);
    await expect(phone).toHaveCount(1);
    for (const img of [desktop, phone]) expect((await page.request.get((await img.getAttribute('src'))!)).ok()).toBe(true);
    if (wide(page)) await expect(phone).toBeVisible(); else await expect(phone).toBeHidden();
  }
  await expectAxeClean(page);
});

test('S-13 filter chips hide the other cards, keep ?tag=, and show the empty line for a group with none', async ({ page }) => {
  test.skip(!list.length, 'no templates listed yet');
  await page.goto('/templates');
  await hydrated(page); // the chips are an island that starts when the page is idle
  const used = TAGS.find((tag) => list.some((t) => t.tags.includes(tag)) && list.some((t) => !t.tags.includes(tag)));
  test.skip(!used, 'every template shares one tag');
  await page.getByRole('radio', { name: new RegExp(`^${used}$`, 'i') }).click();
  await expect(page).toHaveURL(new RegExp(`[?&]tag=${used}`));
  await expect(page.locator('[data-tpl]:visible')).toHaveCount(list.filter((t) => t.tags.includes(used!)).length);
  const unused = TAGS.find((tag) => !list.some((t) => t.tags.includes(tag)));
  if (unused) {
    await page.getByRole('radio', { name: new RegExp(`^${unused}$`, 'i') }).click();
    await expect(page.locator('[data-tpl]:visible')).toHaveCount(0);
    await expect(page.locator('#tpl-empty')).toBeVisible();
  }
  await page.getByRole('radio', { name: 'All' }).click();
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
