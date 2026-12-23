// Icons hub (S-03 /icons, S-04 /icons/category/[slug], S-05 /icons/[name]), rebuilt in Polish Phase 6 as a keyboard
// (PRESS-IT.md §6.6), and the S-01 Display menu's Sound switch. AC-S03-1 (টাকা → taka-sign) and AC-S05-3 (/icons/bdt) wait for the Bangladesh pack (Phase 5, skipped
// for now by the owner); the same paths are covered here with icons that exist today.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { captureClipboard, copied, distHtml, DIST, expectAxeClean, hydrated, meta, readOut, ROOT, watchConsole } from './_helpers.ts';

type Rec = { name: string; displayName: string; component: string; durationMs: number; animatedParts: string[]; a11y: { suggestedLabel: string }; svg: Record<string, string> };
const VERSION = readOut<{ packages: Record<string, string> }>('meta.json').packages['@tarunno/articon'];
const desktop = (name: string) => name === 'desktop-1440';

/** Count Web Audio sources the page starts (Articon builds every sound from oscillators and noise buffers). */
async function countSounds(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __sounds: number; AudioContext: typeof AudioContext };
    w.__sounds = 0;
    const Orig = w.AudioContext;
    w.AudioContext = class extends Orig {
      createOscillator() { w.__sounds++; return super.createOscillator(); }
      createBufferSource() { w.__sounds++; return super.createBufferSource(); }
    };
  });
}
const sounds = (page: Page) => page.evaluate(() => (window as unknown as { __sounds: number }).__sounds);

/** The board's script has run (static Astro + one script; no islands on the icon pages). */
const ready = (page: Page, sel = '[data-ix]') => expect(page.locator(`${sel}[data-ready]`)).toHaveCount(1);
const LOVED_FIRST = ['bell', 'heart', 'rocket', 'camera'];

test.describe('S-03 /icons (v2 keyboard)', () => {
  test('AC-S03-5: every icon is a key in the HTML exactly once, the loved ones first; the count line comes from meta.json', async ({ page }) => {
    const html = readFileSync(path.join(DIST, 'icons.html'), 'utf8');
    const names = [...html.matchAll(/class="key ik" href="\/icons\/([a-z0-9-]+)"/g)].map((m) => m[1]);
    const all = readOut<{ name: string }[]>('icons/index.json').map((r) => r.name);
    expect(names.length).toBe(meta().counts.icons);
    expect(new Set(names).size).toBe(names.length);
    expect([...names].sort()).toEqual([...all].sort());
    expect(names.slice(0, 4)).toEqual(LOVED_FIRST);
    const loved = html.slice(0, html.indexOf('id="s-universal"')).match(/class="key ik"/g)?.length ?? 0;
    expect(loved).toBeGreaterThanOrEqual(55);
    expect(loved).toBeLessThanOrEqual(65);
    expect(html).toContain(`${meta().counts.icons} hand-drawn icons`);
    expect(html).toContain(`placeholder="Search ${meta().counts.icons} icons"`);
    const errors = watchConsole(page);
    await page.goto('/icons');
    await ready(page);
    expect(errors()).toEqual([]);
  });

  test('AC-S03-5: 4 keys a row on phones, 10 to 12 on desktop', async ({ page }, info) => {
    await page.goto('/icons');
    const tops = await page.locator('[data-loved] > li').evaluateAll((li) => li.slice(0, 14).map((l) => Math.round(l.getBoundingClientRect().top)));
    const perRow = tops.filter((t) => t === tops[0]).length;
    if (desktop(info.project.name)) { expect(perRow).toBeGreaterThanOrEqual(10); expect(perRow).toBeLessThanOrEqual(12); }
    else expect(perRow).toBe(4);
  });

  test('search uses the shared scorer: "bell" and "ঘণ্টা" put bell first; the URL mirrors the query', async ({ page }) => {
    await page.goto('/icons');
    await ready(page);
    const search = page.getByRole('searchbox', { name: `Search ${meta().counts.icons} icons` });
    await search.fill('bell');
    await expect(page).toHaveURL(/\?q=bell/);
    const first = page.locator('[data-results-list] .ik').first();
    await expect(first).toHaveAttribute('data-n', 'bell');
    await expect(page.locator('[data-status]')).toContainText('results for "bell"');
    await expect(page.locator('[data-browse]')).toBeHidden();
    await search.fill('ঘণ্টা');
    await expect(first).toHaveAttribute('data-n', 'bell');
    await search.fill('');
    await expect(page.locator('[data-browse]')).toBeVisible();
    await expect(page).not.toHaveURL(/q=/);
  });

  test('empty state offers drawing and a prefilled request', async ({ page }) => {
    await page.goto('/icons?q=zzqqxx');
    await ready(page);
    await expect(page.getByRole('heading', { name: 'No icon matches "zzqqxx" yet.' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Try drawing it' })).toHaveAttribute('href', '/draw');
    await expect(page.getByRole('link', { name: 'Request this icon' })).toHaveAttribute('href', '/requests?type=icon&q=zzqqxx');
  });

  test('AC-S03-3: ?q=bell&variant=solid opens pre-filtered with the solid variant', async ({ page }) => {
    await page.goto('/icons?q=bell&variant=solid');
    await ready(page);
    const first = page.locator('[data-results-list] .ik').first();
    await expect(first).toHaveAttribute('data-n', 'bell');
    await expect(first.locator('use')).toHaveAttribute('href', '/sprites/solid.svg#bell');
    await page.getByRole('button', { name: 'Style' }).click();
    await expect(page.getByRole('group', { name: 'Icon style' }).getByRole('radio', { name: 'Solid' })).toBeChecked();
  });

  test('AC-S03-2: changing variant re-renders every key within 100 ms', async ({ page }) => {
    await page.goto('/icons');
    await ready(page);
    await page.getByRole('button', { name: 'Style' }).click();
    const ms = await page.evaluate(async () => {
      const label = [...document.querySelectorAll<HTMLElement>('#ix-style .ix-radio')].find((r) => r.textContent?.trim() === 'Duotone')!;
      const t0 = performance.now();
      label.click();
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      const uses = [...document.querySelectorAll('.ik use')];
      if (uses.length < 597 || uses.some((u) => !u.getAttribute('href')!.startsWith('/sprites/duotone.svg#'))) return -1;
      return performance.now() - t0;
    });
    expect(ms).toBeGreaterThanOrEqual(0);
    expect(ms).toBeLessThanOrEqual(100);
  });

  test('AC-S03-4: no horizontal overflow at 320 px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto('/icons');
    await ready(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.locator('.ik[data-n="rocket"]').click();
    await expect(page.getByRole('dialog', { name: 'rocket' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });

  test('AC-S03-6: a press opens the sheet; Copy copies the React import; Escape returns to the key', async ({ page }) => {
    await captureClipboard(page);
    await page.goto('/icons');
    await ready(page);
    const key = page.locator('[data-loved] .ik[data-n="bell"]');
    await key.focus();
    await page.keyboard.press('Enter');
    const sheet = page.getByRole('dialog', { name: 'bell' });
    await expect(sheet).toBeVisible();
    await expect(page).toHaveURL(/\/icons$/); // the key is a link, but a press stays on the board
    await expect(sheet.getByRole('button', { name: 'Copy React import' })).toBeFocused();
    await expect(sheet.getByRole('radio')).toHaveCount(5);
    await expect(sheet.getByRole('link', { name: 'Open page' })).toHaveAttribute('href', '/icons/bell');
    await page.keyboard.press('Enter');
    await expect.poll(() => copied(page)).toEqual(["import { Bell } from '@tarunno/articon/react';"]);
    await expect(sheet.getByRole('status')).toHaveText('Copied');
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('artui:q') ?? '[]').map((e: { key: string }) => e.key))).toEqual(['icon:bell:copy']);
    await sheet.locator('label', { hasText: 'Glass' }).click();
    await expect(sheet.getByRole('radio', { name: 'Glass' })).toBeChecked();
    await expect(sheet.getByRole('link', { name: 'Open page' })).toHaveAttribute('href', '/icons/bell?variant=glass');
    await expect(key.locator('use')).toHaveAttribute('href', '/sprites/glass.svg#bell');
    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
    await expect(key).toBeFocused();
  });

  test('AC-S03-6: without JS every key is a link to its page', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto('/icons');
    const key = page.locator('[data-loved] .ik[data-n="heart"]');
    await expect(key).toHaveAttribute('href', '/icons/heart');
    await expect(page.getByRole('button', { name: 'Style' })).toBeHidden();
    await key.click();
    await expect(page).toHaveURL(/\/icons\/heart$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Heart' })).toBeVisible();
    await ctx.close();
  });

  test('AC-S03-7: the Style key sets variant, size, stroke and colour, kept in this tab across the icon pages', async ({ page }) => {
    await page.goto('/icons');
    await ready(page);
    const style = page.getByRole('button', { name: 'Style' });
    await style.click();
    await expect(style).toHaveAttribute('aria-expanded', 'true');
    const box = page.getByRole('group', { name: 'Icon style' });
    await box.locator('label', { hasText: 'Glass' }).click();
    await box.getByRole('slider', { name: /Size/ }).fill('24');
    await expect(page.locator('[data-ix]')).toHaveAttribute('style', /--ik-g: 24px/);
    await expect(box.getByRole('slider', { name: /Stroke/ })).toBeDisabled(); // glass has no stroke control
    await box.getByRole('button', { name: 'Done' }).click();
    await expect(box).toBeHidden();
    await expect(style).toBeFocused();
    await page.goto('/icons/category/finance');
    await ready(page);
    await expect(page.locator('.ik use').first()).toHaveAttribute('href', /^\/sprites\/glass\.svg#/);
    await page.goto('/icons/bell');
    await ready(page, '[data-ip]');
    await expect(page.locator('input[name="ip-variant"][value="glass"]')).toBeChecked();
  });

  test('AC-S03-9: the animations load in packs, one per section, never one file per icon', async ({ page }, info) => {
    test.skip(!desktop(info.project.name), 'hover');
    const asked: string[] = [];
    page.on('request', (r) => { const u = new URL(r.url()); if (u.pathname.startsWith('/data/icon-packs/') || /\/icons\/[a-z0-9-]+\.js$/.test(u.pathname)) asked.push(u.pathname); });
    await page.goto('/icons');
    await ready(page);
    for (const n of ['bell', 'heart', 'rocket', 'camera', 'coffee']) await page.locator(`[data-loved] .ik[data-n="${n}"]`).hover();
    await expect.poll(() => asked).toEqual(['/data/icon-packs/loved.json']);
    await expect(page.locator('[data-loved] .ik[data-n="coffee"] .ik__g svg[data-ac="coffee"]')).toHaveCount(1); // mounted live
  });

  test('mobile: the jump list leads to each category section', async ({ page }, info) => {
    test.skip(desktop(info.project.name), 'mobile layout');
    await page.goto('/icons');
    const jump = page.getByRole('navigation', { name: 'Jump to a category' });
    await jump.getByRole('link', { name: 'Finance' }).click();
    await expect(page).toHaveURL(/#s-finance$/);
    await expect(page.getByRole('heading', { name: 'Finance', level: 2 })).toBeInViewport();
  });

  test('AC-S03-8: the empty Bangladesh category is in no list, menu or sitemap; its page stays, noindex', async ({ page }) => {
    const html = readFileSync(path.join(DIST, 'icons.html'), 'utf8');
    expect(html).not.toContain('/icons/category/bangladesh');
    expect(html).not.toContain('Bangladesh &amp; South Asia');
    for (const f of distHtml('icons/category')) expect(f.html, f.file).not.toContain('href="/icons/category/bangladesh"');
    const sitemaps = readdirSync(DIST).filter((f) => /^sitemap.*\.xml$/.test(f)).map((f) => readFileSync(path.join(DIST, f), 'utf8')).join('');
    expect(sitemaps).toContain('/icons/category/finance');
    expect(sitemaps).not.toContain('/icons/category/bangladesh');
    await page.goto('/icons/category/bangladesh');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });
});

test.describe('S-04 /icons/category/[slug]', () => {
  test('AC-S04-1: 24 pages with unique titles, descriptions and H1s; intro ≤ 160 chars', () => {
    const pages = distHtml('icons/category');
    expect(pages.length).toBe(24);
    const pick = (re: RegExp) => pages.map((p) => p.html.match(re)?.[1] ?? '');
    for (const list of [pick(/<title>([^<]*)<\/title>/), pick(/<meta name="description" content="([^"]*)"/), pick(/<h1[^>]*>([^<]*)<\/h1>/)]) {
      expect(new Set(list).size).toBe(24);
      expect(list.every(Boolean)).toBe(true);
    }
    for (const intro of pick(/data-testid="iconcat-intro"[^>]*>([^<]*)</)) expect(intro.length).toBeLessThanOrEqual(160);
  });

  test('every icon of the category is in the HTML; AC-S04-2 breadcrumbs JSON-LD', async ({ page }) => {
    const finance = readOut<{ name: string; categories: string[] }[]>('icons/index.json').filter((r) => r.categories.includes('finance'));
    const html = readFileSync(path.join(DIST, 'icons/category/finance.html'), 'utf8');
    for (const r of finance) expect(html).toContain(`href="/icons/${r.name}"`);
    await page.goto('/icons/category/finance');
    // SEO-PLAN §3: one JSON-LD script per page, in @graph form.
    const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').first().textContent() ?? '{}')['@graph'] ?? [];
    const ld = graph.find((n: { '@type': string }) => n['@type'] === 'BreadcrumbList');
    expect(ld?.['@type']).toBe('BreadcrumbList');
    expect(ld.itemListElement.map((i: { name: string }) => i.name)).toEqual(['Icons', 'Finance']);
    await expect(page.getByRole('navigation', { name: /breadcrumb/i }).getByRole('link', { name: 'Icons' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Related categories' })).toBeVisible();
    await expect(page.locator('.iconcat-related li')).toHaveCount(3);
  });

  test('bangladesh shows its note and an empty state until the pack lands', async ({ page }) => {
    await page.goto('/icons/category/bangladesh');
    await hydrated(page);
    await expect(page.getByText('Religious and national symbols are drawn with equal care')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'No icons in this category yet.' })).toBeVisible();
  });
});

test.describe('S-05 /icons/[name] (v2 huge key)', () => {
  const bell = readOut<Rec>('icons/bell.json');

  test('AC-S05-1: each format key makes Copy copy exactly the S-05 template', async ({ page }) => {
    await captureClipboard(page);
    const errors = watchConsole(page);
    await page.goto('/icons/bell');
    await ready(page, '[data-ip]');
    const formats = page.getByRole('radiogroup', { name: 'Code formats' });
    const pick = async (label: string) => {
      await formats.locator('label', { hasText: new RegExp(`^${label}$`) }).click();
      await expect(formats.getByRole('radio', { name: label, exact: true })).toBeChecked();
      await expect(page.getByTestId('icon-copy')).toHaveText(`Copy ${label}`);
      await page.getByTestId('icon-copy').click();
    };
    await pick('React');
    await pick('JSX');
    await pick('SVG');
    await pick('HTML');
    await pick('Vue');
    await pick('Agent prompt');
    const got = await copied(page);
    expect(got[0]).toBe("import { Bell } from '@tarunno/articon/react';\n\n<Bell variant=\"outline\" size={32} animate=\"hover\" />");
    expect(got[1]).toContain('<svg');
    expect(got[1]).not.toContain(' class="');
    expect(got[1]).toContain('strokeWidth=');
    expect(got[2]).toBe(bell.svg.outline);
    expect(got[3]).toBe(`<script type="module" src="https://cdn.jsdelivr.net/npm/@tarunno/articon@${VERSION}/dist/element.js"></script>\n<articon-icon name="bell" variant="outline" animate="hover"></articon-icon>`);
    expect(got[4]).toBe('<articon-icon name="bell" variant="outline" animate="hover" />');
    expect(got[5]).toBe(`Use the Articon icon "bell" (Bell) from @tarunno/articon. React: import { Bell } from '@tarunno/articon/react'. Variant: outline. It animates on hover/focus (${bell.durationMs} ms, parts: ${bell.animatedParts.join(', ')}); respect prefers-reduced-motion (built in). If it's decorative, leave label unset; otherwise pass label="${bell.a11y.suggestedLabel}". Docs: https://artui.tarunno.tech/icons/bell`);
    // The code box shows what Copy gives.
    await expect(page.getByTestId('icon-code')).toHaveText(got[5]);
    expect(errors()).toEqual([]);
  });

  test('AC-S05-2: Download SVG saves {name}-{variant}.svg byte-equal to the package file', async ({ page }, info) => {
    test.skip(!desktop(info.project.name), 'one download check is enough');
    await page.goto('/icons/bell?variant=glass');
    await ready(page, '[data-ip]');
    await expect(page.getByRole('radio', { name: 'Glass' })).toBeChecked();
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByTestId('icon-download').click()]);
    expect(dl.suggestedFilename()).toBe('bell-glass.svg');
    const saved = readFileSync(await dl.path());
    expect(saved.equals(readFileSync(path.join(ROOT, 'packages/articon/svg/glass/bell.svg')))).toBe(true);
  });

  test('AC-S05-5: one huge key (280 px phone, 480 px desktop); five variant keys; Copy and Download directly below; nothing scrolls sideways', async ({ page }, info) => {
    await page.goto('/icons/bell');
    await ready(page, '[data-ip]');
    const key = page.getByRole('button', { name: 'Play animation' });
    const box = (await key.boundingBox())!;
    expect(Math.round(box.width)).toBe(desktop(info.project.name) ? 480 : 280);
    const variants = page.locator('input[name="ip-variant"]');
    await expect(variants).toHaveCount(5);
    const vTop = (await page.locator('.ip-variants').boundingBox())!;
    const copyBox = (await page.getByTestId('icon-copy').boundingBox())!;
    expect(vTop.y).toBeGreaterThan(box.y + box.height - 1);
    expect(copyBox.y).toBeGreaterThan(vTop.y + vTop.height - 1);
    expect(copyBox.y - (box.y + box.height)).toBeLessThan(200);
    await expect(page.getByText('Also found by')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
    const controls = await page.locator('.ip-controls').evaluate((el) => el.scrollWidth <= el.clientWidth);
    expect(controls).toBe(true);
    // A variant key changes the huge key and the code.
    await page.locator('.ip-variants label', { hasText: 'Solid' }).click();
    await expect(page.locator('[data-glyph] svg')).toHaveAttribute('data-variant', 'solid');
    await expect(page.getByTestId('icon-code')).toContainText('variant="solid"');
    await expect(page).toHaveURL(/\?variant=solid$/);
  });

  test('legacy icon names 301 to the canonical page (AC-S05-3 path; /icons/bdt waits for the BD pack)', async ({ request }) => {
    const aliases = readOut<{ name: string; aliases: string[] }[]>('icons/index.json').flatMap((r) => r.aliases.map((a) => [a, r.name] as const));
    expect(aliases.length).toBe(62);
    for (const [alias, to] of aliases.slice(0, 5)) {
      const r = await request.get(`/icons/${alias}`, { maxRedirects: 0 });
      expect(r.status(), alias).toBe(301);
      expect(r.headers().location).toMatch(new RegExp(`/icons/${to}$`));
    }
  });

  test('JSON-LD: ImageObject + SoftwareSourceCode + BreadcrumbList; contentUrl is served', async ({ page, request }) => {
    await page.goto('/icons/bell');
    const ld = JSON.parse(await page.locator('script[type="application/ld+json"]').first().textContent() ?? '{}');
    expect(ld['@graph'].map((n: { '@type': string }) => n['@type'])).toEqual(['ImageObject', 'SoftwareSourceCode', 'BreadcrumbList']);
    const url = new URL(ld['@graph'][0].contentUrl);
    expect(url.pathname).toBe('/data/registry/svg/bell-outline.svg');
    expect(await (await request.get(url.pathname)).text()).toBe(bell.svg.outline);
  });

  test('sections: motion and accessibility facts folded, 8 related keys (same family first)', async ({ page }) => {
    await page.goto('/icons/bell');
    const motion = page.locator('details', { has: page.getByRole('heading', { name: 'Motion and sound' }) });
    await expect(motion.getByRole('heading', { name: 'Motion and sound' })).toBeVisible();
    await expect(page.getByRole('row', { name: /Duration/ })).toBeHidden();
    await motion.locator('summary').click();
    await expect(page.getByRole('row', { name: /Duration/ })).toContainText(`${bell.durationMs} ms`);
    const a11y = page.locator('details', { has: page.getByRole('heading', { name: 'Accessibility' }) });
    await a11y.locator('summary').click();
    await expect(page.getByText(`label="${bell.a11y.suggestedLabel}"`)).toBeVisible();
    const related = page.locator('.ip-related .ik');
    await expect(related).toHaveCount(8);
    await expect(related.first()).toHaveAttribute('data-n', /^bell-/);
  });

  test('pressing the key plays it; sound only when Sound is on', async ({ page }) => {
    await countSounds(page);
    await page.goto('/icons/bell');
    await ready(page, '[data-ip]');
    const key = page.getByRole('button', { name: 'Play animation' });
    await key.click();
    await expect(page.locator('[data-glyph] svg[data-ac="bell"]')).toHaveCount(1);
    await page.waitForTimeout(300);
    expect(await sounds(page)).toBe(0);
    await page.evaluate(() => localStorage.setItem('artui:prefs', JSON.stringify({ ...JSON.parse(localStorage.getItem('artui:prefs') ?? '{}'), sound: true })));
    await page.reload();
    await ready(page, '[data-ip]');
    await key.click();
    await expect.poll(() => sounds(page)).toBeGreaterThan(0);
  });
});

test('S-01 Display menu: turning Sound on makes icons sound on hover, and it persists', async ({ page }, info) => {
  test.skip(!desktop(info.project.name), 'the menu sits in the drawer on mobile; hover is desktop');
  await countSounds(page);
  await page.goto('/icons?q=bell');
  await ready(page);
  await page.getByRole('button', { name: 'Display' }).click();
  await page.getByRole('switch', { name: 'Sound' }).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('artui:prefs') ?? '{}').sound)).toBe(true);
  await page.keyboard.press('Escape');
  await page.locator('[data-results-list] .ik').first().hover();
  await expect.poll(() => sounds(page), { timeout: 5000 }).toBeGreaterThan(0);
  await page.reload();
  await hydrated(page);
  await page.getByRole('button', { name: 'Display' }).click();
  await expect(page.getByRole('switch', { name: 'Sound' })).toBeChecked();
});

test('S-01 Display menu: "Back to the ArtUI theme" shows only while a tried palette styles the site (lab.site.applied)', async ({ page }, info) => {
  test.skip(!desktop(info.project.name), 'the menu sits in the drawer on mobile');
  const reset = page.getByRole('button', { name: 'Back to the ArtUI theme' });
  await page.goto('/icons');
  await hydrated(page);
  await page.getByRole('button', { name: 'Display' }).click();
  await expect(reset).toHaveCount(0);
  await page.keyboard.press('Escape');
  await page.goto('/palettes');
  await hydrated(page);
  await page.locator('[data-try="monsoon-teal-marigold"]').click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('artui:theme-css:v2'))).not.toBeNull();
  await page.goto('/icons');
  await hydrated(page);
  await page.getByRole('button', { name: 'Display' }).click();
  await reset.click();
  await expect(page.locator('#aui-site-palette')).toHaveCount(0);
  await expect(page.locator('html')).not.toHaveAttribute('data-palette', /./);
  await expect(reset).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('artui:theme-css:v2'))).toBeNull();
});

for (const url of ['/icons', '/icons/category/finance', '/icons/bell']) {
  test(`axe clean: ${url}`, async ({ page }) => {
    await page.goto(url);
    await hydrated(page);
    await expectAxeClean(page);
  });
}
