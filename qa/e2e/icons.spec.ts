// Phase 4 — icons hub (S-03 /icons, S-04 /icons/category/[slug], S-05 /icons/[name]) and the S-01 Display menu's
// Sound switch. AC-S03-1 (টাকা → taka-sign) and AC-S05-3 (/icons/bdt) wait for the Bangladesh pack (Phase 5, skipped
// for now by the owner); the same paths are covered here with icons that exist today.
import { readFileSync } from 'node:fs';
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

test.describe('S-03 /icons', () => {
  test('the first 96 tiles are static HTML; the count line comes from meta.json; scrolling windows in the rest', async ({ page }) => {
    const html = readFileSync(path.join(DIST, 'icons.html'), 'utf8');
    expect(html.match(/class="icon-tile"/g)?.length).toBe(96);
    expect(html).toContain(`${meta().counts.icons} hand-drawn icons`);
    const errors = watchConsole(page);
    await page.goto('/icons');
    await hydrated(page);
    const tiles = page.getByTestId('icon-grid').locator('> li.icon-cell');
    await expect(tiles).toHaveCount(96);
    await page.locator('.icons-more').scrollIntoViewIfNeeded();
    await expect.poll(() => tiles.count()).toBeGreaterThan(96);
    expect(errors()).toEqual([]);
  });

  test('search uses the shared scorer: "bell" and "ঘণ্টা" put bell first; the URL mirrors the query', async ({ page }) => {
    await page.goto('/icons');
    await hydrated(page);
    const search = page.getByRole('searchbox');
    await search.fill('bell');
    await expect(page).toHaveURL(/\?q=bell/);
    await expect(page.locator('.icon-tile__name').first()).toHaveText('bell');
    await expect(page.locator('.icons-status')).toContainText('results for "bell"');
    await search.fill('ঘণ্টা');
    await expect(page.locator('.icon-tile__name').first()).toHaveText('bell');
  });

  test('empty state offers drawing and a prefilled request', async ({ page }) => {
    await page.goto('/icons?q=zzqqxx');
    await hydrated(page);
    await expect(page.getByRole('heading', { name: 'No icon matches "zzqqxx" yet.' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Try drawing it' })).toHaveAttribute('href', '/draw');
    await expect(page.getByRole('link', { name: 'Request this icon' })).toHaveAttribute('href', '/requests?type=icon&q=zzqqxx');
  });

  test('AC-S03-3: ?q=bell&variant=solid opens pre-filtered with the solid variant', async ({ page }, info) => {
    await page.goto('/icons?q=bell&variant=solid');
    await hydrated(page);
    await expect(page.locator('.icon-tile__name').first()).toHaveText('bell');
    await expect(page.locator('.icon-tile use').first()).toHaveAttribute('href', '/sprites/solid.svg#bell');
    if (desktop(info.project.name)) await expect(page.getByRole('radio', { name: 'Solid' })).toBeChecked();
  });

  test('AC-S03-2: changing variant re-renders every visible tile within 100 ms', async ({ page }, info) => {
    test.skip(!desktop(info.project.name), 'the control bar is inline on desktop (mobile uses the Filters sheet)');
    await page.goto('/icons');
    await hydrated(page);
    const ms = await page.evaluate(async () => {
      const radio = [...document.querySelectorAll<HTMLElement>('[role="radio"]')].find((r) => r.textContent?.trim() === 'Duotone')!;
      const t0 = performance.now();
      radio.click();
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      const uses = [...document.querySelectorAll('.icon-tile use')];
      if (!uses.length || uses.some((u) => !u.getAttribute('href')!.startsWith('/sprites/duotone.svg#'))) return -1;
      return performance.now() - t0;
    });
    expect(ms).toBeGreaterThanOrEqual(0);
    expect(ms).toBeLessThanOrEqual(100);
  });

  test('AC-S03-4: no horizontal overflow at 320 px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto('/icons');
    await hydrated(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });

  test('tile Copy copies the React import line and is the next Tab stop after its link', async ({ page }) => {
    await captureClipboard(page);
    await page.goto('/icons?q=bell');
    await hydrated(page);
    const first = page.locator('.icon-cell').first();
    await first.locator('.icon-tile').focus();
    await page.keyboard.press('Tab');
    await expect(first.getByRole('button', { name: 'Copy React import: Bell' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect.poll(() => copied(page)).toEqual(["import { Bell } from '@tarunno/articon/react';"]);
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('artui:q') ?? '[]').map((e: { key: string }) => e.key))).toEqual(['icon:bell:copy']);
  });

  test('controls persist in this tab (sessionStorage) across pages', async ({ page }, info) => {
    test.skip(!desktop(info.project.name), 'inline controls');
    await page.goto('/icons');
    await hydrated(page);
    await page.getByRole('radio', { name: 'Glass' }).click();
    await page.goto('/icons/category/finance');
    await hydrated(page);
    await expect(page.locator('.icon-tile use').first()).toHaveAttribute('href', /^\/sprites\/glass\.svg#/);
  });

  test('mobile: Filters opens a sheet with the controls and categories', async ({ page }, info) => {
    test.skip(desktop(info.project.name), 'mobile layout');
    await page.goto('/icons');
    await hydrated(page);
    await page.getByRole('button', { name: 'Filters' }).click();
    const sheet = page.getByRole('dialog', { name: 'Filters' });
    await expect(sheet).toBeVisible();
    await expect(sheet.getByRole('link', { name: /^Finance/ })).toBeVisible();
    await sheet.getByRole('link', { name: /^Finance/ }).click();
    await expect(page).toHaveURL(/category=finance/);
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

test.describe('S-05 /icons/[name]', () => {
  const bell = readOut<Rec>('icons/bell.json');

  test('AC-S05-1: each Copy tab copies exactly the S-05 template', async ({ page }, info) => {
    await captureClipboard(page);
    const errors = watchConsole(page);
    await page.goto('/icons/bell');
    await hydrated(page);
    const pick = async (label: string) => {
      if (desktop(info.project.name)) await page.getByRole('tab', { name: label, exact: true }).click();
      else { // the tabs become a Select at ≤ 600 px (S-05 @390)
        await page.locator('.icon-copy').getByRole('combobox').click();
        await page.getByRole('option', { name: label, exact: true }).click();
      }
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
    expect(errors()).toEqual([]);
  });

  test('AC-S05-2: Download SVG saves {name}-{variant}.svg byte-equal to the package file', async ({ page }, info) => {
    test.skip(!desktop(info.project.name), 'one download check is enough');
    await page.goto('/icons/bell?variant=glass');
    await hydrated(page);
    await expect(page.getByRole('radio', { name: 'Glass' })).toBeChecked();
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByTestId('icon-download').click()]);
    expect(dl.suggestedFilename()).toBe('bell-glass.svg');
    const saved = readFileSync(await dl.path());
    expect(saved.equals(readFileSync(path.join(ROOT, 'packages/articon/svg/glass/bell.svg')))).toBe(true);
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

  test('sections: motion table, accessibility, variants strip, 8 related icons', async ({ page }) => {
    await page.goto('/icons/bell');
    await expect(page.getByRole('heading', { name: 'Motion and sound' })).toBeVisible();
    await expect(page.getByRole('row', { name: /Duration/ })).toContainText(`${bell.durationMs} ms`);
    await expect(page.getByText(`label="${bell.a11y.suggestedLabel}"`)).toBeVisible();
    await expect(page.locator('.icon-variants li')).toHaveCount(5);
    await expect(page.locator('.icon-grid--related li')).toHaveCount(8);
    await expect(page.locator('.icon-grid--related .icon-tile__name').first()).toHaveText(/^bell-/); // same family first
  });

  test('Preview sound plays once with Sound off; hovering stays silent', async ({ page }, info) => {
    test.skip(!desktop(info.project.name), 'hover');
    await countSounds(page);
    await page.goto('/icons/bell');
    await hydrated(page);
    const preview = page.getByRole('button', { name: 'Preview sound' });
    await expect(preview).toBeEnabled();
    await page.locator('.icon-stage svg').hover();
    await page.waitForTimeout(300);
    expect(await sounds(page)).toBe(0);
    await preview.click();
    await expect.poll(() => sounds(page)).toBeGreaterThan(0);
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('artui:prefs') ?? '{}').sound)).toBeFalsy();
  });
});

test('S-01 Display menu: turning Sound on makes icons sound on hover, and it persists', async ({ page }, info) => {
  test.skip(!desktop(info.project.name), 'the menu sits in the drawer on mobile; hover is desktop');
  await countSounds(page);
  await page.goto('/icons?q=bell');
  await hydrated(page);
  await page.getByRole('button', { name: 'Display' }).click();
  await page.getByRole('switch', { name: 'Sound' }).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('artui:prefs') ?? '{}').sound)).toBe(true);
  await page.keyboard.press('Escape');
  await page.locator('.icon-tile').first().hover();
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
