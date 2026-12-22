// PHASE-11 T4/T8: S-02 home (AC-S02-1 to AC-S02-5 and its states). AC-S02-6 (Lighthouse) runs in Lighthouse CI.
import { expect, test, type Page } from '@playwright/test';
import { INSTALL } from '../../packages/registry/src/install.ts';
import { mockConvex } from './_convex.ts';
import { captureClipboard, copied, expectAxeClean, meta, watchConsole } from './_helpers.ts';

const TOTALS = { 'all:copy': 1234, 'all:install_copy': 5, 'all:mcp_call': 0 };
const totals = { 'counters:totals': () => ({ value: TOTALS }) };
/** The icon's own outline, as the strokes a careful visitor would draw. */
const strokesOf = (page: Page, name: string) => page.evaluate(async (slug) => {
  const xml = new DOMParser().parseFromString(await (await fetch('/sprites/outline.svg')).text(), 'image/svg+xml');
  const sym = xml.getElementById(slug)!;
  const svg = document.body.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'svg'));
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.append(...[...sym.childNodes].map((n) => document.importNode(n, true)));
  const out = [...svg.querySelectorAll<SVGGeometryElement>('path,circle,rect,line,ellipse,polyline')].map((p) => {
    const len = p.getTotalLength();
    return Array.from({ length: 25 }, (_, i) => { const q = p.getPointAtLength((len * i) / 24); return [q.x / 24, q.y / 24] as [number, number]; });
  });
  svg.remove();
  return out;
}, name);

test('AC-S02-1: the hero shows only counts the library really has; one H1; axe', async ({ page }) => {
  const errors = watchConsole(page);
  await mockConvex(page, totals);
  await page.goto('/');
  await expect(page).toHaveTitle(meta().counts.templates ? 'ArtUI — free animated icons, UI components & templates' : 'ArtUI — free animated icons & UI components');
  // C-05 (benchmark not run): the alternative H1 (S-02 hero rule, PX-053).
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Stop prompting buttons from scratch.');
  const sub = await page.locator('.home-hero__sub').innerText();
  const { counts } = meta();
  const real: Record<string, number> = { 'hand-animated icons': counts.icons!, components: counts.components!, palettes: counts.palettes! };
  for (const [what, n] of Object.entries(real)) {
    const shown = sub.match(new RegExp(`(\\d+)\\+? ${what}`))?.[1];
    expect(Number(shown), what).toBeGreaterThan(0);
    expect(Number(shown), what).toBeLessThanOrEqual(n);
  }
  expect(sub).not.toMatch(/\$|token|minutes|rounds|\{|⟦/);
  if (!counts.templates) expect(sub).not.toContain('templates');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await expectAxeClean(page);
  expect(errors()).toEqual([]);
});

test('AC-S02-2: Shuffle changes the palette, says so, repeats nothing, stays in light palettes in light mode, and can be undone', async ({ page }) => {
  await mockConvex(page, totals);
  await page.goto('/');
  const html = page.locator('html');
  const start = await html.getAttribute('data-palette');
  const status = page.locator('.home-palette [role="status"]');
  const chip = page.locator('.home-chip:visible');
  const reset = page.locator('.home-palette [data-reset]');
  await expect(chip).toHaveText('Cobalt Citrus');
  await expect(reset).toBeHidden();
  const dark = JSON.parse((await page.locator('.home-palette').getAttribute('data-dark'))!) as string[];
  expect(dark.length).toBeGreaterThan(0);
  const seen = new Set<string>();
  for (let i = 0; i < 6; i++) {
    const before = await status.textContent();
    await page.getByRole('button', { name: 'Shuffle palette' }).click();
    await expect(status).not.toHaveText(before!);
    const slug = (await html.getAttribute('data-palette'))!;
    const name = await chip.innerText();
    await expect(chip).toHaveAttribute('href', `/palettes/${slug}`);
    await expect(status).toHaveText(`Now showing ${name}`);
    expect(dark, `${slug} is a dark palette, shown in light mode`).not.toContain(slug);
    seen.add(slug);
  }
  expect(seen.size).toBe(6);
  await page.reload();
  await expect(chip).toHaveAttribute('href', `/palettes/${[...seen].at(-1)}`); // it lasts
  await reset.click();
  await expect(chip).toHaveText('Cobalt Citrus');
  await expect(reset).toBeHidden();
  if (start) await expect(html).toHaveAttribute('data-palette', start);
});

test('the icon field: one tab stop, arrow keys, and icons that load and play on focus', async ({ page }) => {
  await mockConvex(page, totals);
  await page.goto('/');
  const field = page.getByRole('toolbar', { name: 'Sample icons' });
  await expect(field.locator('a[tabindex="0"]')).toHaveCount(1);
  const first = field.locator('a').first();
  await first.focus();
  await page.keyboard.press('ArrowRight');
  await expect(field.locator('a').nth(1)).toBeFocused();
  await expect(field.locator('a[tabindex="0"]')).toHaveCount(1);
  await page.keyboard.press('ArrowDown');
  const cols = await field.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  await expect(field.locator('a').nth(1 + cols)).toBeFocused();
  await expect(field.locator('a').nth(1 + cols)).toHaveAttribute('data-live', '');
  await expect(field.locator('a').nth(1 + cols).locator('svg')).toBeVisible();
  await page.keyboard.press('End');
  await page.keyboard.press('ArrowRight'); // past the end: stays
  await expect(field.locator('a:focus')).toBeVisible();
});

test('AC-S02-3: drawing a bell in the teaser shows bell among the six results', async ({ page }) => {
  await mockConvex(page, totals);
  await page.goto('/');
  const strokes = await strokesOf(page, 'bell');
  const canvas = page.locator('.home-draw canvas');
  await canvas.hover(); // waits until it stands still
  const box = (await canvas.boundingBox())!;
  for (const s of strokes) {
    await page.mouse.move(box.x + s[0]![0] * box.width, box.y + s[0]![1] * box.height);
    await page.mouse.down();
    for (const [x, y] of s.slice(1)) await page.mouse.move(box.x + x * box.width, box.y + y * box.height);
    await page.mouse.up();
  }
  const tiles = page.locator('.home-draw__tile');
  await expect(tiles).toHaveCount(6);
  await expect(page.locator('.home-draw__tile[href="/icons/bell"]')).toBeVisible();
  await expect(page.locator('.home-draw [aria-live]')).toHaveText(/^6 matches, top: /);
  expect((await canvas.boundingBox())!.y).toBe(box.y); // it doesn't move while someone draws
  await expectAxeClean(page);
  await page.locator('.home-draw').getByRole('button', { name: 'Clear' }).click();
  await expect(tiles).toHaveCount(0);
});

test.describe(() => {
  test.use({ serviceWorkers: 'block' }); // the worker's own requests would skip the delay below
  test('draw teaser: a stroke made before the drawing code has loaded still counts', async ({ page }) => {
    await mockConvex(page, totals);
    await page.route(/draw-pad[^/]*\.js/, async (r) => { await new Promise((ok) => setTimeout(ok, 1500)); await r.continue(); });
    await page.goto('/');
    const canvas = page.locator('.home-draw canvas');
    await canvas.hover();
    const box = (await canvas.boundingBox())!;
    await page.mouse.move(box.x + 40, box.y + 40);
    await page.mouse.down();
    for (const [x, y] of [[240, 40], [240, 240], [40, 240], [40, 40]] as const) await page.mouse.move(box.x + x, box.y + y, { steps: 4 });
    await page.mouse.up();
    await expect(page.locator('.home-draw').getByRole('button', { name: 'Clear' })).toBeEnabled();
    await expect(page.locator('.home-draw__tile')).toHaveCount(6);
  });
});

test('offline: Shuffle still works from the palettes it fetched ahead, and says so when it has none', async ({ page, context }) => {
  await mockConvex(page, totals);
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  const button = page.getByRole('button', { name: 'Shuffle palette' });
  const palette = () => page.evaluate(() => document.documentElement.dataset.palette);
  await button.click();
  await expect.poll(palette).toBeTruthy();
  const first = await palette();
  const saved = () => page.evaluate(async () => (await Promise.all((await caches.keys()).map(async (k) => (await (await caches.open(k)).keys()).map((r) => r.url)))).flat().filter((u) => u.includes('/theme/palette/')).length);
  await expect.poll(saved).toBeGreaterThan(3);
  await context.setOffline(true);
  await button.click();
  await expect.poll(palette).not.toBe(first);
  await page.evaluate(async () => { for (const k of await caches.keys()) { const c = await caches.open(k); for (const r of await c.keys()) if (r.url.includes('/theme/palette/')) await c.delete(r); } });
  await button.click();
  await expect(page.locator('.home-palette [role="status"]')).toHaveText("You're offline. Everything you've opened still works; live counts and forms will wait.");
});

test('AC-S02-4: each agent card copies its exact command', async ({ page }) => {
  await captureClipboard(page);
  await mockConvex(page, totals);
  await page.goto('/');
  const want: Record<string, string> = {
    'Claude Code': INSTALL.claudeCode, Codex: INSTALL.codex, Cursor: INSTALL.cursorJson, 'Any MCP client': INSTALL.otherRemoteJson, 'Local (npx)': INSTALL.local,
  };
  await expect(page.locator('.home-agents li')).toHaveCount(5);
  for (const [name, text] of Object.entries(want)) {
    await page.locator('.home-agents li').filter({ has: page.getByRole('heading', { name, exact: true }) }).getByRole('button').click();
    await expect.poll(async () => (await copied(page)).at(-1)).toBe(text);
    await expect(page.locator('.home-agents [role="status"]')).toHaveText('Copied');
  }
});

test('Theme Lab teaser: a palette and a pack re-theme the sample, and the link carries them', async ({ page }) => {
  await mockConvex(page, totals);
  await page.goto('/');
  const lab = page.locator('.home-lab');
  const bg = () => lab.locator('.home-stack').evaluate((el) => getComputedStyle(el).backgroundColor);
  const before = await bg();
  await expect(lab.getByRole('radio')).toHaveCount(3); // three different palettes, no repeat
  await lab.getByRole('radio', { name: 'Midnight Ink Sky' }).check();
  await expect.poll(bg).not.toBe(before);
  await lab.getByRole('combobox', { name: 'Style pack' }).selectOption('neo-brutalist');
  await expect(lab.getByRole('link', { name: 'Open Theme Lab' })).toHaveAttribute('href', /\/theme-lab\?t=/);
  const dark = await bg();
  await lab.getByRole('link', { name: 'Open Theme Lab' }).click();
  await expect(page).toHaveURL(/\/theme-lab/);
  expect(dark).not.toBe(before);
});

test('live numbers: real totals, a real 0, and one quiet line when the server is out', async ({ page }) => {
  await mockConvex(page, totals);
  await page.goto('/');
  const live = page.locator('.home-live');
  await expect(live.locator('dd').first()).toHaveAttribute('aria-busy', 'true');
  await live.scrollIntoViewIfNeeded();
  await expect(live.locator('dd')).toHaveText(['1,234', '5', '0']);
  await expect(live).not.toContainText('tokens'); // the estimate waits for the benchmark
  await page.unrouteAll();
  await mockConvex(page, { 'counters:totals': () => 'abort' });
  await page.reload();
  await live.scrollIntoViewIfNeeded();
  await expect(live.getByText('Live numbers are resting right now. Everything else works.')).toBeVisible();
  await expect(live.locator('dl')).toBeHidden();
});

test('AC-S02-5: with reduced motion, nothing animates while the page scrolls and icons stay still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await mockConvex(page, totals);
  await page.goto('/');
  await page.locator('.home-field a').first().focus();
  await page.waitForTimeout(300);
  await expect(page.locator('.home-field a[data-live]')).toHaveCount(0);
  const moving = await page.evaluate(async () => {
    let n = 0;
    for (let y = 0; y < document.body.scrollHeight; y += innerHeight / 2) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
      n += document.getAnimations().filter((a) => a.playState === 'running' && Number(a.effect?.getComputedTiming().duration) > 1)
        .filter((a) => !/^(box-shadow|opacity|.*color)$/.test((a as CSSTransition).transitionProperty ?? '')).length; // a fade in place is not motion
    }
    return n;
  });
  expect(moving).toBe(0);
});

test('§5 templates row: listed templates only, each once, Pause works, and a still row in low-data keeps the same room around the cards', async ({ page }) => {
  const listed = meta().counts.templates ?? 0;
  await mockConvex(page, totals);
  await page.goto('/');
  const section = page.locator('.home-templates');
  if (!listed) { await expect(section).toHaveCount(0); return; } // no approved templates yet: no row, no claim
  await section.scrollIntoViewIfNeeded();
  const row = section.locator('.aui-marquee');
  await expect(row).not.toHaveAttribute('data-static'); // moving once hydrated
  const own = row.locator('.aui-marquee__list:not([aria-hidden]) a.home-tpl');
  await expect(own).toHaveCount(listed);
  await expect(own.first()).toHaveAttribute('href', /^\/templates\/[a-z0-9-]+$/);
  await expect(row.locator('.aui-marquee__list[aria-hidden="true"]')).toHaveAttribute('inert', '');
  const pause = row.getByRole('button', { name: 'Pause' });
  await pause.click();
  await expect(row.getByRole('button', { name: 'Play' })).toHaveAttribute('aria-pressed', 'true');
  // Low-data loads no web fonts (S-00), so text in the two modes can wrap differently (it does with Linux's wider
  // fallback). What the row promises is structural: the same room under the cards (the Pause button, or space kept
  // for it) and the same padding around the tallest card. Those are compared, whatever the font.
  const settled = () => section.evaluate(async (el) => {
    await document.fonts.ready; await new Promise(requestAnimationFrame);
    const h = (n: Element | null) => (n ? n.getBoundingClientRect().height : 0);
    const viewport = h(el.querySelector('.aui-marquee__viewport')), row = h(el.querySelector('.aui-marquee'));
    const tallest = Math.max(...Array.from(el.querySelectorAll('.aui-marquee__list:not([aria-hidden]) a.home-tpl'), h));
    return { below: row - viewport, around: viewport - tallest, row, viewport, tallest };
  });
  const moving = await settled();
  // Low-data (S-00: no autoplay): a still row, no button, and the same height, so nothing below it moves either way.
  await page.evaluate(() => localStorage.setItem('artui:prefs', JSON.stringify({ lowData: true })));
  await page.reload();
  await section.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await expect(row).toHaveAttribute('data-static', '');
  await expect(row.getByRole('button')).toHaveCount(0);
  const still = await settled();
  const why = `moving ${JSON.stringify(moving)} vs still ${JSON.stringify(still)}`;
  expect(Math.abs(still.below - moving.below), why).toBeLessThan(1);
  expect(Math.abs(still.around - moving.around), why).toBeLessThan(1);
});

test('dark mode: the default chip, no Bangla (PRESS-IT.md §7) and axe', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await mockConvex(page, totals);
  await page.goto('/');
  await expect(page.locator('.home-chip:visible')).toHaveText('Cobalt Citrus');
  await expect(page.locator('.home-bd')).toHaveCount(0);
  // PRESS-IT.md §4.1: in dark mode Shuffle walks the dark palettes.
  const dark = JSON.parse((await page.locator('.home-palette').getAttribute('data-dark'))!) as string[];
  const status = page.locator('.home-palette [role="status"]');
  for (let i = 0; i < 3; i++) {
    const before = await status.textContent();
    await page.getByRole('button', { name: 'Shuffle palette' }).click();
    await expect(status).not.toHaveText(before!); // the new palette is on
    const slug = await page.locator('html').getAttribute('data-palette');
    expect(slug).not.toBeNull();
    expect(dark, `${slug} is a light palette, shown in dark mode`).toContain(slug!);
  }
  await page.locator('.home-palette [data-reset]').click();
  expect(await page.evaluate(() => /[\u0980-\u09F2\u09F4-\u09FF]/.test(document.documentElement.outerHTML))).toBe(false);
  await expectAxeClean(page);
});
