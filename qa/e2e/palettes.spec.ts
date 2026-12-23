// PHASE-7 T6 — S-10 /palettes, S-11 palette pages, S-12 group pages (AC-S10…AC-S12).
import { expect, test } from '@playwright/test';
import { captureClipboard, copied, distHtml, expectAxeClean, hydrated, meta, readOut, watchConsole } from './_helpers.ts';

interface Pal { slug: string; name: string; group: string; mode: string }
interface Detail extends Pal { contrast: Record<string, number>; colors: Record<string, string>; exportText: Record<string, string> }
const palettes = readOut<Pal[]>('palettes/index.json');
const groups = readOut<{ slug: string; count?: number; palettes?: string[] }[]>('palettes/groups.json');

test('AC-S10-1: 68 cards, group counts match the data', async ({ page }) => {
  const errors = watchConsole(page);
  await page.goto('/palettes');
  expect(palettes.length).toBe(meta().counts.palettes);
  await expect(page.locator('[data-pal]')).toHaveCount(palettes.length);
  for (const g of groups) {
    const n = palettes.filter((p) => p.group === g.slug).length;
    await expect(page.locator(`[data-pal][data-group="${g.slug}"]`), g.slug).toHaveCount(n);
  }
  expect(errors()).toEqual([]);
});

test('AC-S10-3 (v2): each card is five keys and a dashboard tile in its own colours; group headings name the group only', async ({ page }) => {
  await page.goto('/palettes');
  const p = readOut<Detail>('palettes/transformative-teal.json');
  const card = page.locator('[data-pal]', { has: page.locator('[data-try="transformative-teal"]') });
  const rgb = (hex: string) => { const n = parseInt(hex.slice(1), 16); return `rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})`; };
  const keys = card.locator('.pc__key .key__top');
  await expect(keys).toHaveCount(5);
  const tops = await keys.evaluateAll((els) => els.map((e) => getComputedStyle(e.parentElement!).getPropertyValue('--top').trim().toUpperCase()));
  expect(tops).toEqual(['surface', 'primary', 'accent', 'accent2', 'text'].map((r) => p.colors[r]!.toUpperCase()));
  await expect(card.locator('.pc__try')).toHaveCSS('background-color', rgb(p.colors.bg!));
  await expect(card.locator('.pc__dash')).toHaveCSS('background-color', rgb(p.colors.surface!));
  await expect(card.getByRole('button', { name: `Try on this site: ${p.name}`, exact: true })).toBeVisible();
  await expect(card.getByRole('link', { name: p.name })).toHaveAttribute('href', '/palettes/transformative-teal');
  for (const g of groups as { slug: string; title: string }[]) {
    expect(await page.locator(`#h-${g.slug}`).evaluate((el) => el.textContent?.trim()), g.slug).toBe(g.title);
  }
  await expect(page.getByRole('heading', { level: 2, name: 'Top 2026', exact: true })).toBeVisible();
  // The mode keys filter without an island and mirror ?mode=.
  await page.locator('[data-pal-mode] label', { hasText: 'Dark' }).click();
  await expect(page).toHaveURL(/\?mode=dark$/);
  await expect(page.locator('[data-pal][data-mode="light"]').first()).toBeHidden();
  await expect(page.locator('[data-pal][data-mode="dark"]').first()).toBeVisible();
  // Everything wraps: the page never scrolls sideways.
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});

test('AC-S10-2: "Try on this site" persists the palette in prefs and survives navigation; reset clears it', async ({ page }) => {
  await page.goto('/palettes');
  await hydrated(page);
  const slug = 'monsoon-teal-marigold';
  await page.locator(`[data-try="${slug}"]`).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('artui:prefs') ?? '{}').theme?.palette)).toBe(slug);
  await page.goto('/icons');
  await expect(page.locator('html')).toHaveAttribute('data-palette', slug);
  await expect(page.locator('#aui-site-palette')).toHaveCount(1);
  await page.goto('/palettes');
  await page.locator('[data-try-reset]').first().click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('artui:theme-css:v2'))).toBeNull();
  await page.reload();
  await expect(page.locator('#aui-site-palette')).toHaveCount(0);
});

test('S-11: swatches, contrast table and exports come straight from the data (AC-S11-1, AC-S11-2)', async ({ page }, info) => {
  const slug = 'cloud-dancer-persimmon';
  const p = readOut<Detail>(`palettes/${slug}.json`);
  await captureClipboard(page);
  await page.goto(`/palettes/${slug}`);
  await hydrated(page);
  await expect(page.locator('.swatch')).toHaveCount(Object.keys(p.colors).length);
  const table = page.getByTestId('contrast-table');
  for (const v of Object.values(p.contrast)) await expect(table).toContainText(`${v.toFixed(1)}:1`);
  // The CSS tab shows the palettes package's own file (byte-equality to the package is asserted in the registry tests).
  const code = page.locator('section[aria-labelledby="h-export"] .aui-code pre').first();
  await expect(code).toContainText(p.exportText.css.split('\n').find((l) => l.includes('--'))!.trim());
  // Long export lines scroll inside the code box; the page itself never scrolls sideways (design-reference §9.1).
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  if (info.project.name !== 'mobile-390') {
    await page.locator('.swatch').first().click();
    await expect.poll(async () => (await copied(page)).join()).toContain(p.colors.bg ?? Object.values(p.colors)[0]!);
  }
});

test('AC-S12-1: group pages have unique titles and descriptions; the Bangladesh page is English only (PRESS-IT.md §7)', async ({ page }) => {
  const html = distHtml('palettes/group');
  expect(html.length).toBe(meta().counts.paletteGroups);
  const titles = html.map((h) => h.html.match(/<title>([^<]+)<\/title>/)?.[1]);
  const descs = html.map((h) => h.html.match(/<meta name="description" content="([^"]+)"/)?.[1]);
  expect(new Set(titles).size).toBe(html.length);
  expect(new Set(descs).size).toBe(html.length);
  await page.goto('/palettes/group/bangladesh');
  await expect(page.locator('main .pal-head p')).toContainText('Bangladesh');
  await expect(page.locator('main [lang="bn"]')).toHaveCount(0);
});

for (const url of ['/palettes', '/palettes/dhaka-rickshaw-art', '/palettes/group/top-2026']) {
  test(`axe clean: ${url}`, async ({ page }) => {
    await page.goto(url);
    await hydrated(page);
    await expectAxeClean(page);
  });
}
