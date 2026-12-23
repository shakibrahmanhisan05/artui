// S-07 /components (the shop window, PRESS-IT.md §6.4), group and category pages, the A–Z list; S-08 component pages
// (§6.5), S-09 categories, /r/*.json (AC-S07…AC-S09, §8).
import { expect, test, type Page } from '@playwright/test';
import { captureClipboard, copied, distHtml, expectAxeClean, hydrated, meta, readOut, watchConsole } from './_helpers.ts';

interface Rec { name: string; slug: string; kind: string; status: string; behaviour: string; catalogue?: false; categorySlug: string; presetOf?: string }
const pages = readOut<Rec[]>('components/index.json');
const catalogue = pages.filter((c) => c.catalogue !== false);
const isTested = (c: Rec) => (c.status === 'tested' || c.status === 'documented') && c.behaviour !== 'none';
const tested = catalogue.filter(isTested);
const wide = (page: Page) => (page.viewportSize()?.width ?? 0) >= 1024;

/** Every tile's slug and every chip's target on one built page. */
function itemsOn(html: string): string[] {
  const tiles = [...html.matchAll(/<li class="ct"[^>]*data-slug="([^"]+)"/g)].map((m) => m[1]!);
  const chips = [...html.matchAll(/<a\b[^>]*class="[^"]*\bct__chip\b[^"]*"[^>]*>/g)].map((m) => /href="\/components\/([^"#]+)"/.exec(m[0])?.[1] ?? '?');
  return [...tiles, ...chips];
}
const groups = distHtml('components/group');

test('AC-S07-1: /components shows the one "650+" number from the registry and eight shelves of six', async ({ page }) => {
  const errors = watchConsole(page);
  await page.goto('/components');
  const m = meta().counts;
  expect(catalogue.length).toBe(m.components);
  const line = (await page.getByTestId('comps-count').textContent()) ?? '';
  const n = Number(/(\d+)\+ components/.exec(line)?.[1]);
  expect(n).toBeGreaterThan(0);
  expect(n).toBeLessThanOrEqual(m.components!);
  const shelves = page.locator('.shelf');
  await expect(shelves).toHaveCount(8);
  for (let i = 0; i < 8; i++) {
    const shelf = shelves.nth(i);
    await expect(shelf.locator('.tiles > .ct')).toHaveCount(6);
    const id = await shelf.getAttribute('id');
    await expect(shelf.locator('.shelf__all')).toHaveAttribute('href', `/components/group/${id}`);
  }
  expect(errors()).toEqual([]);
});

test('§6.4: the eight group pages hold every catalogue item exactly once, as a tile or a variant chip', () => {
  expect(groups.length).toBe(8);
  const seen = groups.flatMap((g) => itemsOn(g.html));
  const want = catalogue.map((c) => c.slug).sort();
  expect([...seen].sort()).toEqual(want);
});

test('§6.4: the A–Z list links every component page; the shop window links the A–Z list (two taps to any component)', async ({ page }) => {
  await page.goto('/components');
  const az = page.locator('.cw-nav').getByRole('link', { name: 'Every component, A to Z' });
  await expect(az).toBeVisible();
  await expect(az).toHaveAttribute('href', '/components/all');
  const html = distHtml('components').find((h) => h.file === 'all.html')!.html;
  const missing = pages.filter((c) => !html.includes(`href="/components/${c.slug}"`)).map((c) => c.slug);
  expect(missing).toEqual([]);
});

for (const group of ['forms-and-buttons', 'menus-and-pop-ups']) {
  test(`AC-S07-2: "Only behaviour-tested" on /components/group/${group} shows exactly its tested items and syncs the URL`, async ({ page }) => {
    const testedSet = new Set(pages.filter(isTested).map((c) => c.slug));
    const html = groups.find((x) => x.file === `${group}.html`)!.html;
    // Each tile with its variant chips, from the built page; what should stay comes from the registry.
    const tiles = html.split('<li class="ct"').slice(1).map((seg) => ({ slug: /data-slug="([^"]+)"/.exec(seg)![1]!, chips: itemsOn(`<li class="ct"${seg}`).slice(1) }));
    const wantTiles = tiles.filter((x) => testedSet.has(x.slug) || x.chips.some((c) => testedSet.has(c))).map((x) => x.slug).sort();
    const wantChips = tiles.flatMap((x) => x.chips).filter((c) => testedSet.has(c)).sort();
    expect(wantTiles.length).toBeGreaterThan(0);
    await page.goto(`/components/group/${group}`);
    const sw = page.getByRole('switch', { name: 'Only behaviour-tested' });
    await sw.check();
    await expect(page).toHaveURL(/tested=1/);
    // Computed display, not :visible: sections off screen skip layout (content-visibility: auto) but keep their style.
    const shownTiles = () => page.locator('.ct').evaluateAll((els) => els.filter((e) => getComputedStyle(e).display !== 'none').map((e) => (e as HTMLElement).dataset.slug!).sort());
    const shownChips = () => page.locator('.ct__chips li').evaluateAll((els) => els
      .filter((e) => [e, e.parentElement!, e.closest('.ct')!].every((x) => getComputedStyle(x).display !== 'none'))
      .map((e) => e.querySelector('a')!.getAttribute('href')!.replace('/components/', '')).sort());
    await expect.poll(shownTiles).toEqual(wantTiles);
    await expect.poll(shownChips).toEqual(wantChips);
    await page.reload();
    await expect(sw).toBeChecked();
    await expect.poll(shownTiles).toEqual(wantTiles);
    await sw.uncheck();
    await expect(page).not.toHaveURL(/tested=1/);
    await expect.poll(async () => (await shownTiles()).length).toBe(tiles.length);
    await expect.poll(async () => (await shownChips()).length).toBe(tiles.flatMap((x) => x.chips).length);
  });
}

test('§6.4: search finds components and presets, and offers a request when nothing matches', async ({ page }) => {
  const preset = pages.find((c) => c.name === 'PromoBar')!;
  await page.goto('/components');
  const box = page.getByRole('searchbox', { name: 'Search components' });
  await box.fill('promo bar');
  const found = page.locator('#cw-found');
  await expect(found.locator(`a[href="/components/${preset.slug}"]`)).toBeVisible();
  await expect(found).toContainText(/\d+ found/);
  await box.fill('zzqxv');
  await expect(found.locator('a[href^="/requests?type=component"]')).toBeVisible();
  // Without JS the form lands on the A–Z list.
  await expect(page.locator('form.cw-search')).toHaveAttribute('action', '/components/all');
});

test('§6.4: no picture on the shop window is cut, stretched or scaled up', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('/components');
  const pics = page.locator('.shelf .ct__pic');
  await expect(pics).toHaveCount(48);
  const bad: string[] = [];
  for (let i = 0; i < 48; i++) {
    const pic = pics.nth(i);
    await pic.scrollIntoViewIfNeeded();
    // The picture for the current mode (the other one is display: none and never fetched).
    const ready = () => pic.evaluate((p) => [...p.querySelectorAll('img')].some((el) => getComputedStyle(el).display !== 'none' && el.complete && el.naturalWidth > 0));
    await expect.poll(ready).toBe(true);
    const r = await pic.evaluate((p) => {
      const el = [...p.querySelectorAll('img')].find((x) => getComputedStyle(x).display !== 'none')!;
      const b = el.getBoundingClientRect();
      const box = p.getBoundingClientRect();
      // The picture's true size in CSS px is its width/height attributes (component-shots.json). naturalWidth/Height
      // can't be used for the ratio: with srcset widths they come from `sizes` and are rounded to whole pixels.
      return { src: el.getAttribute('src'), w: b.width, h: b.height, nw: Number(el.getAttribute('width')), nh: Number(el.getAttribute('height')), loaded: el.naturalWidth > 0,
        inside: b.left >= box.left - 0.5 && b.right <= box.right + 0.5 && b.top >= box.top - 0.5 && b.bottom <= box.bottom + 0.5 };
    });
    if (!r.loaded) bad.push(`${r.src}: not loaded`);
    if (!r.inside) bad.push(`${r.src}: outside its box`);
    if (r.w > r.nw + 0.5) bad.push(`${r.src}: scaled up`);
    if (Math.abs(r.w / r.h - r.nw / r.nh) > 0.02) bad.push(`${r.src}: stretched`);
  }
  expect(bad).toEqual([]);
});

test('§6.4: the Dashboards shelf goes live in one shared frame on a desktop, and never on a phone', async ({ page }) => {
  await page.goto('/components');
  if (wide(page)) {
    const frame = page.locator('.shelf[data-live] iframe.cw-live');
    await expect(frame).toHaveCount(1, { timeout: 15_000 });
    await expect(frame).toHaveAttribute('data-on', '', { timeout: 20_000 });
    await expect(page.locator('iframe')).toHaveCount(1);
  } else {
    await page.waitForTimeout(5000);
    await expect(page.locator('iframe')).toHaveCount(0);
  }
});

test('§6.4: with reduced motion the shop window stays pictures', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/components');
  await page.waitForTimeout(5000);
  await expect(page.locator('iframe')).toHaveCount(0);
});

test('§8: one detail page per docs record; every props table matches its docs JSON (AC-S08-2)', () => {
  const html = distHtml('components').filter((h) => h.file !== 'all.html');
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

test('S-09: category names inside sentences keep their acronyms ("AI product…", never "aI product…")', () => {
  const bad: string[] = [];
  for (const h of [...distHtml('components/category').map((x) => ({ ...x, file: 'category/' + x.file })), ...groups.map((x) => ({ ...x, file: 'group/' + x.file }))]) {
    const intro = h.html.match(/<h1[^>]*>[\s\S]*?<\/h1>\s*<p[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '';
    const description = h.html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
    for (const m of `${intro} ${description}`.matchAll(/\b[a-z][A-Z]+\b/g)) bad.push(`${h.file}: ${m[0]}`);
  }
  expect(bad).toEqual([]);
});

// A frame whose colour scheme differs from its page's root gets an opaque canvas: with the system in dark, the live
// Dashboards shelf covered its tile names with a white box. Every frame and its page's root must agree (light).
test.describe('dark mode frames', () => {
  test.use({ colorScheme: 'dark' });
  for (const path of ['/components', '/components/analytics-dashboard', '/theme-lab', '/palettes/cobalt-citrus']) {
  test(`frames on ${path} share their page's colour scheme in dark mode, so none paints an opaque box`, async ({ page }, info) => {
    test.skip(path === '/components' && info.project.name !== 'desktop-1440', 'the live shelf runs on desktops only');
    await page.goto(path);
    await hydrated(page);
    if (path === '/components') await expect(page.locator('iframe.cw-live[data-on]')).toHaveCount(1, { timeout: 15000 });
    else {
      await page.locator('iframe').first().scrollIntoViewIfNeeded();
      await expect.poll(() => page.frames().length, { timeout: 15000 }).toBeGreaterThan(1);
    }
    const pairs: string[] = [];
    for (const f of page.frames().slice(1)) {
      const outer = await (await f.frameElement()).evaluate((e) => getComputedStyle(e).colorScheme);
      const inner = await f.evaluate(() => [getComputedStyle(document.documentElement).colorScheme, document.querySelector('meta[name="color-scheme"]')?.getAttribute('content') ?? '']);
      pairs.push(`${outer} | ${inner[0]} ${inner[1]}`.trim());
    }
    expect(pairs.length).toBeGreaterThan(0);
    for (const p of pairs) expect(p, 'frame element light; frame root light or default, with no dark in its meta').toMatch(/^light \| (normal|light)$/);
  });
  }
});

test('§6.5: no component page shows the generated filler sentence or a status badge in its header', () => {
  const bad: string[] = [];
  for (const h of distHtml('components').filter((x) => x.file !== 'all.html')) {
    const head = h.html.match(/<header class="cp__head"[\s\S]*?<\/header>/)?.[0] ?? '';
    if (!head) bad.push(`${h.file}: no header`);
    if (/is a component in the .+ category\b/.test(head)) bad.push(`${h.file}: filler`);
    if (/aui-status-badge|data-status/.test(head)) bad.push(`${h.file}: badge`);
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

test('§6.5: the first screen has one install line, one stylesheet import, and Copy copies them', async ({ page }) => {
  await captureClipboard(page);
  await page.goto('/components/date-picker');
  const code = page.locator('.cp__code');
  await expect(code.locator('.cp__sheet')).toContainText('npm i @tarunno/artui');
  await expect(code.locator('.cp__sheet')).toContainText("import { DatePicker } from '@tarunno/artui';");
  await expect(code.locator('.cp__sheet')).toContainText("import '@tarunno/artui/styles.css';");
  await expect(code.locator('.cp__sheet pre')).toHaveCount(2);
  await expect(code.locator('.cp__smaller')).not.toHaveAttribute('open', /.*/); // the separate files are folded away
  await code.getByRole('button', { name: 'Copy' }).click();
  await expect.poll(async () => (await copied(page)).join('\n')).toContain("import { DatePicker } from '@tarunno/artui';\nimport '@tarunno/artui/styles.css';");
  await expect(code.locator('[data-copied]')).toHaveText('Copied');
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

test('AC-S08-4: the live demo follows the stage\'s mode and palette keys', async ({ page }) => {
  await page.goto('/components/button');
  const stage = page.locator('[data-cs]');
  const root = page.frameLocator('iframe.cs__frame').locator('.demo-frame__root');
  await expect(root).toBeVisible({ timeout: 15_000 });
  await expect(stage.locator('iframe.cs__frame')).toHaveAttribute('data-on', '');
  await expect(stage.locator('[data-pic]')).toBeHidden(); // the picture gave its place to the live demo
  const bg = () => root.evaluate((el) => getComputedStyle(el).backgroundColor);
  const before = await bg();
  await stage.getByRole('button', { name: 'Dark', exact: true }).click();
  await expect(stage.getByRole('button', { name: 'Dark', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(bg).not.toBe(before);
  const dark = await bg();
  await stage.getByRole('button', { name: 'Obsidian Mint' }).click();
  await expect(stage.getByRole('button', { name: 'Obsidian Mint' })).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(bg).not.toBe(dark);
});

test('§6.5: the stage starts in the palette the visitor tried on the site', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('artui:prefs', JSON.stringify({ theme: { palette: 'festival-poster', mode: 'light' } })));
  await page.goto('/components/alert');
  await expect(page.locator('iframe.cs__frame')).toHaveAttribute('src', /palette=festival-poster/);
  await expect(page.locator('[data-cs]').getByRole('button', { name: 'Festival Poster' })).toHaveAttribute('aria-pressed', 'true');
});

test('§6.5: the picture holds the live demo\'s exact place, so nothing moves when it swaps in', async ({ page }) => {
  for (const slug of ['button', 'date-picker', 'data-table', 'accordion']) {
    await page.goto(`/components/${slug}`);
    const view = page.locator('[data-view]');
    const before = (await view.boundingBox())!;
    const code = (await page.locator('.cp__code').boundingBox())!;
    await expect(page.locator('iframe.cs__frame')).toHaveAttribute('data-on', '', { timeout: 15_000 });
    await page.waitForTimeout(400); // the frame's size report
    const after = (await view.boundingBox())!;
    expect(Math.abs(after.height - before.height), slug).toBeLessThanOrEqual(2);
    expect(Math.abs((await page.locator('.cp__code').boundingBox())!.y - code.y), slug).toBeLessThanOrEqual(2);
  }
});

test('S-38 CLS: controls revealed by scripts hold their place, so nothing below them moves', async ({ page }) => {
  // Each page twice: once before any external script has run (they are blocked, the inline head script still marks
  // the page as having JS), once fully loaded with the controls shown. What sits below them must not have moved.
  const cases = [
    { path: '/components/date-picker', ready: '.cs__keys:not([hidden])', below: ['.cp__code', '[data-testid="props-table"]'] },
    { path: '/components/alert', ready: '.cs__keys:not([hidden])', below: ['.cs__variants', '.cp__code'] },
    { path: '/components/group/forms-and-buttons', ready: '.cw-tested:not([hidden])', below: ['[data-cw-list] .ct'] },
  ];
  const tops = (sels: string[]) => page.evaluate((ss) => ss.map((s) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect().top + scrollY : null; }), sels);
  for (const c of cases) {
    await page.route(/\.m?js(\?.*)?$/, (r) => r.abort());
    await page.goto(c.path);
    const early = await tops(c.below);
    await page.unrouteAll();
    await page.goto(c.path);
    await expect(page.locator(c.ready)).toHaveCount(1);
    const late = await tops(c.below);
    c.below.forEach((sel, i) => {
      expect(early[i], `${c.path} ${sel}`).not.toBeNull();
      expect(Math.abs(late[i]! - early[i]!), `${c.path}: ${sel} moved when the controls appeared`).toBeLessThanOrEqual(1);
    });
  }
});

test('§6.5: variant chips change the stage without leaving the page', async ({ page }) => {
  await page.goto('/components/alert');
  await expect(page.locator('iframe.cs__frame')).toHaveAttribute('data-on', '', { timeout: 15_000 });
  const chips = page.locator('#variants .cs__chip');
  expect(await chips.count()).toBeGreaterThan(1);
  await expect(chips.first()).toHaveAttribute('aria-current', 'true');
  const second = chips.nth(1);
  const name = (await second.getAttribute('data-variant'))!;
  await second.click();
  await expect(page).toHaveURL(/\/components\/alert$/);
  await expect(second).toHaveAttribute('aria-current', 'true');
  await expect(page.locator('iframe.cs__frame')).toHaveAttribute('src', new RegExp(`name=${name}\\b`));
  await expect(page.locator('.cp__code [data-cs-name]')).toHaveText(name);
  await expect(page.locator('iframe.cs__frame')).toHaveAttribute('data-on', '', { timeout: 15_000 });
});

test('§11: without JS the stage shows its picture, hides its keys, and the chips are links', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('/components/alert');
  await expect(page.locator('[data-pic] img:visible')).toHaveCount(1);
  await expect(page.locator('[data-keys]')).toBeHidden();
  await expect(page.locator('#variants .cs__chip').nth(1)).toHaveAttribute('href', /^\/components\/[a-z0-9-]+$/);
  await page.goto('/components');
  await expect(page.locator('.ct').first()).toBeVisible();
  await expect(page.locator('iframe')).toHaveCount(0);
  await ctx.close();
});

test('AC-S09-1: category, group and A–Z pages have unique titles and descriptions', () => {
  const cats = distHtml('components/category');
  expect(cats.length).toBe(meta().counts.componentCategories);
  const html = [...cats, ...groups, ...distHtml('components').filter((h) => h.file === 'all.html'), ...distHtml('components').filter((h) => h.file === 'index.html')];
  const titles = html.map((h) => h.html.match(/<title>([^<]+)<\/title>/)?.[1]);
  const descs = html.map((h) => h.html.match(/<meta name="description" content="([^"]+)"/)?.[1]);
  expect(titles.every(Boolean)).toBe(true);
  expect(descs.every(Boolean)).toBe(true);
  expect(new Set(titles).size).toBe(html.length);
  expect(new Set(descs).size).toBe(html.length);
});

for (const url of ['/components', '/components/date-picker', '/components/alert', `/components/category/${catalogue[0]!.categorySlug}`, '/components/group/dashboards', '/components/all']) {
  test(`axe clean: ${url}`, async ({ page }) => {
    await page.goto(url);
    await hydrated(page);
    await expectAxeClean(page);
  });
}

// Phase 13 sweep: 131 detail pages scrolled sideways at 390 (the install box grew to its longest code line) and long
// names (MediaUploadPreview) were wider than the phone. No page here ever scrolls sideways.
for (const path of ['/components/transparent-hero-navbar', '/components/media-upload-preview', '/components/button', '/components/kanban-board', '/components', '/components/group/dashboards', '/components/all']) {
  test(`S-08 @390: ${path} has no sideways scroll`, async ({ page }) => {
    await page.goto(path);
    await hydrated(page);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}
