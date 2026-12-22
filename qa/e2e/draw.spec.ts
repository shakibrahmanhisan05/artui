// PHASE-8 T6 — S-06 /draw (AC-S06-1, AC-S06-3, AC-S06-4, AC-S06-5) and the draw timings for ⟦MEASURE: draw_latency_p95⟧ /
// ⟦MEASURE: draw_main_thread⟧ (desktop Chromium here; the S-06 target is a mid-range Android, measured in Chrome QA).
import { expect, test, type Page } from '@playwright/test';
import { cleanStrokes } from '../../packages/validation/src/index.ts';
import { mockConvex, mockTurnstile } from './_convex.ts';
import { expectAxeClean, hydrated, meta, watchConsole } from './_helpers.ts';

const FAMILY = /clock|circle|target/;
const tiles = (page: Page) => page.locator('.draw-grid .draw-tile__name');

/** Draw strokes given in the 480 × 480 sketch space onto the canvas with the mouse. */
async function draw(page: Page, strokes: [number, number][][]) {
  // Centre the canvas first: at its top edge, the sticky header (65 px at 390) would take the strokes that start there.
  const canvas = page.locator('.draw-canvas');
  await canvas.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const box = (await canvas.boundingBox())!;
  const at = ([x, y]: [number, number]) => [box.x + (x * box.width) / 480, box.y + (y * box.height) / 480] as const;
  for (const s of strokes) {
    await page.mouse.move(...at(s[0]!));
    await page.mouse.down();
    for (const p of s.slice(1)) await page.mouse.move(...at(p), { steps: 2 });
    await page.mouse.up();
  }
}
const circle = (cx: number, cy: number, r: number, n = 36) =>
  Array.from({ length: n + 1 }, (_, i) => [cx + r * Math.cos((i / n) * 2 * Math.PI), cy + r * Math.sin((i / n) * 2 * Math.PI)] as [number, number]);
const CIRCLE_LINE: [number, number][][] = [circle(240, 240, 150), [[240, 60], [240, 420]]];

async function open(page: Page) {
  await page.goto('/draw');
  await hydrated(page);
  await expect(page.getByText('Start drawing — your matches will appear here.')).toBeVisible();
}

test('AC-S06-1: a circle with a vertical line finds the clock / circle / target family in the top 12; live announcement', async ({ page }, info) => {
  const errors = watchConsole(page);
  await open(page);
  await draw(page, CIRCLE_LINE);
  await expect(tiles(page)).toHaveCount(12);
  const names = await tiles(page).allInnerTexts();
  expect(names.some((n) => FAMILY.test(n)), names.join(', ')).toBe(true);
  await expect(page.locator('.draw-results [aria-live="polite"]')).toHaveText(new RegExp(`^12 matches, top: ${names[0]}$`));
  await expect(page.locator('.draw-tile__match').first()).toHaveText(/^\d{1,3}% match$/);
  await expect(page.locator('.draw-tile').first()).toHaveAttribute('href', `/icons/${names[0]}`);
  // Layout (site.css loaded inside @layer site): the canvas stays ≤ 480 px and nothing scrolls sideways.
  expect((await page.locator('.draw-canvas').boundingBox())!.width).toBeLessThanOrEqual(480);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  const timing = await page.evaluate(() => ({
    match: performance.getEntriesByName('draw-match').map((e) => e.duration),
    main: performance.getEntriesByName('draw-main').map((e) => e.duration),
  }));
  expect(timing.match.length).toBeGreaterThan(0);
  const p95 = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.min(xs.length - 1, Math.floor(0.95 * xs.length))]!;
  info.annotations.push({ type: 'draw timings', description: `round trip p95 ${p95(timing.match).toFixed(1)} ms over ${timing.match.length}; main thread p95 ${p95(timing.main).toFixed(1)} ms` });
  console.log(`[${info.project.name}] draw round trip p95 ${p95(timing.match).toFixed(1)} ms (n=${timing.match.length}); main thread per update p95 ${p95(timing.main).toFixed(1)} ms (n=${timing.main.length})`);
  expect(errors()).toEqual([]);
});

test('AC-S06-4: drawing sends nothing over the network', async ({ page }) => {
  await open(page);
  await page.waitForLoadState('networkidle');
  const sent: string[] = [];
  page.on('request', (r) => { if (r.method() !== 'GET' || r.postData() || /stroke|sketch/i.test(r.url())) sent.push(`${r.method()} ${r.url()}`); });
  await draw(page, CIRCLE_LINE);
  await expect(tiles(page)).toHaveCount(12);
  await page.waitForTimeout(500);
  expect(sent).toEqual([]);
});

test('Send sketch: off until ticked, sends one drawing once, and says so', async ({ page }) => {
  const calls = await mockConvex(page, { 'sketches:submit': () => ({ value: { ok: true } }) });
  await mockTurnstile(page);
  const cloudflare: string[] = [];
  page.on('request', (r) => { if (/challenges\.cloudflare/.test(r.url())) cloudflare.push(r.url()); });
  await open(page);
  const send = page.getByRole('button', { name: 'Send sketch' });
  await expect(send).toHaveCount(0);
  expect(cloudflare).toEqual([]);
  await page.getByRole('checkbox', { name: /Share this sketch to improve matching/ }).check();
  await send.click();
  await expect(page.getByText('Draw something first, then send it.')).toBeVisible();
  await page.locator('.draw-canvas').scrollIntoViewIfNeeded();
  await draw(page, CIRCLE_LINE);
  await expect(tiles(page)).toHaveCount(12);
  const top = await tiles(page).first().innerText();
  await send.click();
  await expect(page.getByText('Thanks — sketch received.')).toBeVisible();
  await expectAxeClean(page);
  await send.click(); // the same drawing again: nothing new to send
  await expect(page.getByText('Thanks — sketch received.')).toBeVisible();
  const sent = calls.filter((c) => c.path === 'sketches:submit');
  expect(sent).toHaveLength(1);
  expect(sent[0]!.args).toMatchObject({ topResult: top, registryVersion: meta().registryVersion, turnstileToken: 'tok-1' });
  expect(cleanStrokes(sent[0]!.args.strokes)).not.toBeNull(); // the rule the server applies
  expect(JSON.parse(String(sent[0]!.args.strokes))).toHaveLength(2);
});

test('Send sketch: a refused send says why and can be tried again', async ({ page }) => {
  let tries = 0;
  await mockConvex(page, { 'sketches:submit': () => (tries++ ? { value: { ok: true } } : { errorData: { code: 'RATE_LIMITED' } }) });
  await mockTurnstile(page);
  await open(page);
  await draw(page, CIRCLE_LINE);
  await page.getByRole('checkbox', { name: /Share this sketch/ }).check();
  await page.getByRole('button', { name: 'Send sketch' }).click();
  await expect(page.locator('.draw-share .aui-alert')).toContainText("That's a lot in a short time.");
  await page.getByRole('button', { name: 'Send sketch' }).click();
  await expect(page.locator('.draw-share .aui-alert')).toContainText('Thanks — sketch received.');
});

test('AC-S06-5: the text field returns the same icons as the /icons search', async ({ page }) => {
  await open(page);
  await page.getByRole('searchbox', { name: 'Searching by text instead?' }).fill('bell');
  await expect(tiles(page).first()).toHaveText('bell');
  const drawn = await tiles(page).allTextContents();
  await expect(page.locator('.draw-tile__bar')).toHaveCount(0); // text results have no similarity bar
  // S-06 Accessibility: text results are announced like drawn ones; no match says so (the /icons empty message).
  await expect(page.locator('.draw-results [aria-live]')).toHaveText(`${drawn.length} matches, top: bell`);
  await page.getByRole('searchbox', { name: 'Searching by text instead?' }).fill('zzqx');
  await expect(page.locator('.draw-message')).toHaveText('No icon matches "zzqx" yet.');
  await expect(page.locator('.draw-results [aria-live]')).toHaveText('No icon matches "zzqx" yet.');
  await expect(tiles(page)).toHaveCount(0);
  await page.goto('/icons');
  await hydrated(page);
  await page.getByRole('searchbox').first().fill('bell');
  // /icons answers from icon names first and adds tag/keyword matches when its search index arrives: poll until the
  // top 12 settle. textContent, because off-screen tiles skip rendering (innerText is empty there).
  await expect.poll(async () => (await page.locator('.icon-tile__name').allTextContents()).slice(0, 12), { timeout: 15_000 }).toEqual(drawn);
});

test('undo (Ctrl+Z), clear (Shift+Delete) and the buttons', async ({ page }) => {
  await open(page);
  const undo = page.getByRole('button', { name: 'Undo' });
  await expect(undo).toBeDisabled();
  await draw(page, CIRCLE_LINE);
  await expect(tiles(page)).toHaveCount(12);
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('Control+z');
  await expect(tiles(page)).toHaveCount(12); // one stroke (the circle) left: still matching
  await page.keyboard.press('Shift+Delete');
  await expect(page.getByText('Start drawing — your matches will appear here.')).toBeVisible();
  await expect(undo).toBeDisabled();
  await draw(page, CIRCLE_LINE);
  await page.getByRole('button', { name: 'Clear' }).click();
  await expect(tiles(page)).toHaveCount(0);
});

test('AC-S06-3: after the first visit, drawing works offline', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'service worker offline emulation is checked in Chromium');
  await open(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect(page.getByText('Ready offline. Drawing works without internet now.')).toBeVisible({ timeout: 15_000 });
  await context.setOffline(true);
  await page.reload();
  await hydrated(page);
  await draw(page, CIRCLE_LINE);
  await expect(tiles(page)).toHaveCount(12);
  await context.setOffline(false);
});

test('reduced motion: tiles appear without a fade; axe clean with results', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await draw(page, CIRCLE_LINE);
  await expect(tiles(page)).toHaveCount(12);
  expect(await page.locator('.draw-grid > li').first().evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
  await expect(page.locator('.draw-canvas')).toHaveAttribute('role', 'img');
  await expectAxeClean(page);
});
