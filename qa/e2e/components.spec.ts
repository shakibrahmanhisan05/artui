// PHASE-7 T6 — S-07 /components, S-08 detail pages, S-09 categories, /r/*.json (AC-S07…AC-S09, §8).
import { expect, test } from '@playwright/test';
import { captureClipboard, copied, distHtml, expectAxeClean, hydrated, meta, readOut, watchConsole } from './_helpers.ts';

interface Rec { name: string; slug: string; kind: string; status: string; behaviour: string; catalogue?: false; categorySlug: string }
const pages = readOut<Rec[]>('components/index.json');
const catalogue = pages.filter((c) => c.catalogue !== false);
const tested = catalogue.filter((c) => (c.status === 'tested' || c.status === 'documented') && c.behaviour !== 'none');

test('AC-S07-1: /components shows every catalogue item and the registry counts', async ({ page }) => {
  const errors = watchConsole(page);
  await page.goto('/components');
  const m = meta().counts;
  await expect(page.locator('[data-comp]')).toHaveCount(catalogue.length);
  expect(catalogue.length).toBe(m.components);
  await expect(page.locator('main')).toContainText(`${m.components - m.presets} components and ${m.presets} ready-made presets`);
  expect(errors()).toEqual([]);
});

test('AC-S07-2: "Only behaviour-tested" shows exactly the tested items; search filters and syncs the URL', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile-390', 'filters sit in a bottom sheet at 390 px; covered on desktop');
  await page.goto('/components');
  await hydrated(page);
  await page.getByRole('checkbox', { name: 'Only behaviour-tested' }).check();
  await expect(page).toHaveURL(/tested=1/);
  await expect.poll(() => page.locator('[data-comp]:visible').count()).toBe(tested.length);
  await page.getByRole('checkbox', { name: 'Only behaviour-tested' }).uncheck();
  await page.getByRole('searchbox', { name: 'Search components' }).fill('date picker');
  await expect(page).toHaveURL(/q=date\+picker|q=date%20picker/);
  await expect.poll(() => page.locator('[data-comp]:visible').count()).toBeGreaterThan(0);
  await expect.poll(() => page.locator('[data-comp]:visible').count()).toBeLessThan(20);
});

test('§8: one detail page per docs record; every props table matches its docs JSON (AC-S08-2)', () => {
  const html = distHtml('components');
  expect(html.length).toBe(meta().counts.componentPages);
  const bad: string[] = [];
  for (const c of pages) {
    const page = html.find((h) => h.file === `${c.slug}.html`);
    if (!page) { bad.push(`${c.slug}: no page`); continue; }
    const props = (readOut<{ docsJson: { props?: unknown[] } | null }>(`components/${c.name}.json`).docsJson?.props ?? []).length;
    const table = page.html.match(/data-testid="props-table"[\s\S]*?<\/table>/)?.[0] ?? '';
    const rows = (table.match(/<tbody[\s\S]*?<\/tbody>/)?.[0].match(/<tr[\s>]/g) ?? []).length;
    if (rows !== props) bad.push(`${c.slug}: ${rows} rows, ${props} props`);
  }
  expect(bad).toEqual([]);
});

test('AC-S08-3: alias URLs 301 to their target; /r/{Pascal}.json 301s to kebab', async ({ request }) => {
  const r = await request.get('/components/ImageGallery', { maxRedirects: 0 });
  expect(r.status()).toBe(301);
  expect(r.headers().location).toMatch(/\/components\/masonry-gallery$/);
  const aliases = readOut<Record<string, string>>('components/aliases.json');
  for (const [alias] of Object.entries(aliases).slice(0, 5)) {
    expect((await request.get(`/components/${alias}`, { maxRedirects: 0 })).status(), alias).toBe(301);
  }
  const pj = await request.get('/r/DatePicker.json', { maxRedirects: 0 });
  expect(pj.status()).toBe(301);
  expect(pj.headers().location).toMatch(/\/r\/date-picker\.json$/);
});

test('§8: /r/{name}.json items follow the shadcn registry-item schema', async ({ request }) => {
  for (const slug of ['button', 'date-picker', 'data-table']) {
    const res = await request.get(`/r/${slug}.json`);
    expect(res.status()).toBe(200);
    const item = await res.json();
    expect(item.$schema).toBe('https://ui.shadcn.com/schema/registry-item.json');
    expect(item.name).toBe(slug);
    expect(item.type).toMatch(/^registry:/);
    expect(item.files.length).toBeGreaterThan(0);
    for (const f of item.files) { expect(typeof f.path).toBe('string'); expect(typeof f.content).toBe('string'); expect(f.type).toMatch(/^registry:/); }
  }
});

test('S-08 install: "Copy source" copies the registry files', async ({ page }, info) => {
  await captureClipboard(page);
  await page.goto('/components/button');
  await hydrated(page);
  // The install block loads when it comes into view (client:visible): bring it in and wait for it before pressing.
  await page.locator('.comp-install').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => !document.querySelector('astro-island[ssr]:has(.comp-install)'));
  if (info.project.name === 'mobile-390') { // tabs become a Select at ≤600 px
    await page.locator('.comp-install').getByRole('combobox').click();
    await page.getByRole('option', { name: /source/i }).click();
  } else await page.getByRole('tab', { name: /source/i }).click();
  await page.locator('.comp-install__source').getByRole('button', { name: /source/i }).click();
  await expect.poll(async () => (await copied(page)).join('\n')).toContain('Button');
});

test('AC-S08-4: the live demo follows mode and palette switches', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile-390', 'theme controls sit in a popover at 390 px; covered on desktop');
  await page.goto('/components/button');
  await hydrated(page);
  const frame = page.frameLocator('iframe[src*="/frame/component"]');
  const root = frame.locator('.demo-frame__root');
  await expect(root).toBeVisible({ timeout: 15_000 });
  const bg = () => root.evaluate((el) => getComputedStyle(el).backgroundColor);
  const before = await bg();
  await page.locator('.comp-demo').getByRole('radio', { name: 'Dark' }).click();
  await expect.poll(bg).not.toBe(before);
  const dark = await bg();
  await page.locator('.comp-demo').getByRole('combobox', { name: /palette/i }).click();
  await page.getByRole('option', { name: 'Monsoon Teal Marigold' }).click();
  await expect.poll(bg).not.toBe(dark);
});

test('AC-S09-1: category pages have unique titles and descriptions', () => {
  const html = distHtml('components/category');
  expect(html.length).toBe(meta().counts.componentCategories);
  const titles = html.map((h) => h.html.match(/<title>([^<]+)<\/title>/)?.[1]);
  const descs = html.map((h) => h.html.match(/<meta name="description" content="([^"]+)"/)?.[1]);
  expect(new Set(titles).size).toBe(html.length);
  expect(new Set(descs).size).toBe(html.length);
});

for (const url of ['/components', '/components/date-picker', `/components/category/${catalogue[0]!.categorySlug}`]) {
  test(`axe clean: ${url}`, async ({ page }) => {
    await page.goto(url);
    await hydrated(page);
    await expectAxeClean(page);
  });
}

// Phase 13 sweep: 131 detail pages scrolled sideways at 390 (the install box grew to its longest code line) and long
// names (MediaUploadPreview) were wider than the phone. The page itself never scrolls sideways.
for (const slug of ['transparent-hero-navbar', 'media-upload-preview', 'button']) {
  test(`S-08 @390: /components/${slug} has no sideways scroll`, async ({ page }) => {
    await page.goto(`/components/${slug}`);
    await hydrated(page);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}
