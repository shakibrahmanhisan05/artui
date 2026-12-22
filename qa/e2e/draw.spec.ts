// PHASE-8 T6 — S-06 /draw (AC-S06-1, AC-S06-3, AC-S06-4, AC-S06-5) and the draw timings for ⟦MEASURE: draw_latency_p95⟧ /
// ⟦MEASURE: draw_main_thread⟧ (desktop Chromium here; the S-06 target is a mid-range Android, measured in Chrome QA).
// v2 (PRESS-IT.md §6.3, Polish Phase 3): the dare, matches straight under the pad (the best one large), the snap after
// 900 ms of stillness, "Share my drawing" made on the device, and the first screen at 390 × 844.
import { expect, test, type Page } from '@playwright/test';
import { cleanStrokes } from '../../packages/validation/src/index.ts';
import { DARES } from '../../packages/registry/src/draw-dares.ts';
import { mockConvex, mockTurnstile } from './_convex.ts';
import { expectAxeClean, hydrated, meta, watchConsole } from './_helpers.ts';

// The service worker caches the whole page on a first visit; against the local HTTP/1.1 server (six connections, three
// test workers) that queues the snap's icon request for seconds. Only the offline test, which is about it, keeps it.
test.use({ serviceWorkers: 'block' });

const FAMILY = /clock|circle|target/;
/** The drawn matches, best first: the best key and the strip (names are in the DOM at every width). */
const names = (page: Page) => page.locator('.dr-matches button .dr-k__name');
const found = (page: Page) => page.locator('.dr-found__tile span');

/** Draw strokes given in the 480 × 480 sketch space onto the canvas with the mouse. */
async function draw(page: Page, strokes: [number, number][][]) {
  // Centre the canvas first: at its top edge, the sticky header (65 px at 390) would take the strokes that start there.
  const canvas = page.locator('.dr-canvas');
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

async function open(page: Page, url = '/draw') {
  await page.goto(url);
  await hydrated(page);
  await expect(page.getByText('Start drawing — your matches will appear here.')).toBeVisible();
}
/** Every text the polite live region shows, in order (it changes faster than polling can see). */
async function recordLive(page: Page) {
  await page.evaluate(() => {
    const el = document.querySelector('.dr-app > [aria-live="polite"]')!;
    const w = window as unknown as { __live: string[] };
    w.__live = [];
    new MutationObserver(() => { const t = el.textContent ?? ''; if (t && w.__live.at(-1) !== t) w.__live.push(t); }).observe(el, { childList: true, characterData: true, subtree: true });
  });
  return () => page.evaluate(() => (window as unknown as { __live: string[] }).__live);
}
const snapped = (page: Page) => expect(page.locator('.dr-app')).toHaveAttribute('data-snapped', '', { timeout: 5_000 });

test('AC-S06-1: a circle with a vertical line finds the clock / circle / target family in the top 12; live announcement; the snap', async ({ page }, info) => {
  const errors = watchConsole(page);
  await open(page);
  const live = await recordLive(page);
  await draw(page, CIRCLE_LINE);
  await expect(names(page)).toHaveCount(12);
  const top = await names(page).allTextContents();
  expect(top.some((n) => FAMILY.test(n)), top.join(', ')).toBe(true);
  await expect(page.locator('.dr-k__pct').first()).toHaveText(/^\d{1,3}% match$/);
  // After 900 ms without a stroke the best match takes over the pad: its own lines over a quarter-strength sketch.
  await snapped(page);
  await expect(page.locator('.dr-snapicon')).toBeVisible();
  await expect.poll(() => page.locator('.dr-snapicon__ink path').count()).toBeGreaterThan(0);
  await expect.poll(async () => Number(await page.locator('.dr-canvas').evaluate((el) => getComputedStyle(el).opacity))).toBe(0.25); // after its 200 ms fade
  await expect(page.getByRole('link', { name: 'Get this icon' })).toHaveAttribute('href', `/icons/${top[0]}`);
  await expect(page.getByRole('button', { name: 'Draw another' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Share my drawing' })).toBeVisible();
  expect(await live()).toEqual(expect.arrayContaining([`12 matches, top: ${top[0]}`, `Found it: ${top[0]}`]));
  expect((await live()).at(-1)).toBe(`Found it: ${top[0]}`);
  // A new stroke brings the sketch straight back.
  await draw(page, [[[100, 100], [140, 140]]]);
  await expect(page.locator('.dr-app')).not.toHaveAttribute('data-snapped');
  await expect(page.locator('.dr-snapicon')).toHaveCount(0);
  // Layout: the pad stays ≤ 640 px and nothing scrolls sideways.
  expect((await page.locator('.dr-canvas').boundingBox())!.width).toBeLessThanOrEqual(640);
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

test('the first screen at 390 × 844 holds the dare, the pad, the matches and the snap, without scrolling', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile-390', 'the phone layout');
  await open(page);
  const inView = (sel: string) => page.locator(sel).first().evaluate((el) => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.height > 0; });
  expect(await page.evaluate(() => scrollY)).toBe(0);
  for (const sel of ['.dr-dare h1', '.dr-pad', '.dr-best', '.dr-rest', '.dr-tools']) expect(await inView(sel), sel).toBe(true);
  // The pad is min(100vw − 32px, 44svh), and the best match sits directly under it.
  const pad = (await page.locator('.dr-pad').boundingBox())!;
  expect(Math.round(pad.width)).toBe(Math.round(Math.min(390 - 32, 0.44 * 844)));
  // Draw where it is (no scrolling): matches appear under the pad while the page stays put.
  const at = ([x, y]: [number, number]) => [pad.x + (x * pad.width) / 480, pad.y + (y * pad.height) / 480] as const;
  for (const s of CIRCLE_LINE) {
    await page.mouse.move(...at(s[0]!));
    await page.mouse.down();
    for (const p of s.slice(1)) await page.mouse.move(...at(p), { steps: 2 });
    await page.mouse.up();
  }
  await expect(names(page)).toHaveCount(12);
  const best = (await page.locator('.dr-best').boundingBox())!;
  expect(best.y).toBeGreaterThan(pad.y + pad.height);
  expect(best.y - (pad.y + pad.height)).toBeLessThanOrEqual(32);
  await snapped(page);
  for (const sel of ['.dr-dare h1', '.dr-snapicon', '.dr-best', '.dr-tools--after']) expect(await inView(sel), sel).toBe(true);
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test('tapping a match snaps that icon; Draw another clears the pad and picks a new dare', async ({ page }) => {
  await open(page);
  const dare = await page.locator('.dr-dare h1').innerText();
  await draw(page, CIRCLE_LINE);
  await expect(names(page)).toHaveCount(12);
  const second = (await names(page).nth(1).textContent())!;
  await page.locator('.dr-rest button').first().click();
  await snapped(page);
  await expect(page.getByRole('link', { name: 'Get this icon' })).toHaveAttribute('href', `/icons/${second}`);
  await expect(page.locator('.dr-rest button').first()).toHaveAttribute('data-on', '');
  await expectAxeClean(page);
  await page.getByRole('button', { name: 'Draw another' }).click();
  await expect(page.getByText('Start drawing — your matches will appear here.')).toBeVisible();
  await expect(page.locator('.dr-app')).not.toHaveAttribute('data-snapped');
  await expect(page.getByRole('button', { name: 'Undo' })).toBeDisabled();
  await expect(page.locator('.dr-dare h1')).not.toHaveText(dare);
  await expect(page.locator('.dr-dare h1')).toBeFocused();
  expect(new URL(page.url()).searchParams.get('dare')).toMatch(/^[a-z-]+$/);
});

test('dares: ?dare= opens with that word, "an" where it is due, and Another word changes it', async ({ page }) => {
  await open(page, '/draw?dare=rocket');
  await expect(page.locator('.dr-dare h1')).toHaveText('Draw a rocket. Badly.');
  await expect(page).toHaveTitle(/^Draw an icon to find it/); // the page title keeps the search words; the H1 is the dare
  await open(page, '/draw?dare=eye');
  await expect(page.locator('.dr-dare h1')).toHaveText('Draw an eye. Badly.');
  await open(page, '/draw?dare=not-a-dare');
  await expect(page.locator('.dr-dare h1')).toHaveText(`Draw a ${DARES[0]!.word}. Badly.`);
  await page.getByRole('button', { name: 'Another word' }).click();
  await expect(page.locator('.dr-dare h1')).not.toHaveText(`Draw a ${DARES[0]!.word}. Badly.`);
  const word = new URL(page.url()).searchParams.get('dare');
  expect(DARES.map((d) => d.name)).toContain(word);
});

test('AC-S06-4: drawing, the snap and the share picture send nothing over the network', async ({ page }) => {
  await open(page);
  await page.waitForLoadState('networkidle');
  const sent: string[] = [];
  page.on('request', (r) => { if (r.method() !== 'GET' || r.postData() || /stroke|sketch/i.test(r.url())) sent.push(`${r.method()} ${r.url()}`); });
  await draw(page, CIRCLE_LINE);
  await expect(names(page)).toHaveCount(12);
  const top = (await names(page).first().textContent())!;
  await snapped(page);
  await page.getByRole('button', { name: 'Share my drawing' }).click();
  // "Share my drawing" makes a 1080 × 1350 picture here, shown as a plain image (long press saves it) with Download.
  const dialog = page.getByRole('dialog', { name: 'Your picture' });
  await expect(dialog).toBeVisible();
  const img = dialog.getByRole('img', { name: `Your drawing next to the ${top} icon ArtUI found` });
  await expect(img).toBeVisible();
  await expect.poll(() => img.evaluate((el: HTMLImageElement) => [el.naturalWidth, el.naturalHeight])).toEqual([1080, 1350]);
  expect(await img.getAttribute('src')).toMatch(/^data:image\/png;base64,/);
  const download = dialog.getByRole('link', { name: 'Download' });
  await expect(download).toHaveAttribute('download', `artui-${top}.png`);
  await expect(dialog).toContainText('Made on your device. Nothing is uploaded.');
  await expectAxeClean(page);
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
  // The opt-in is worded apart from "Share my drawing", and starts unticked.
  const box = page.getByRole('checkbox', { name: 'Help improve matching: send this sketch to ArtUI (stored without your name)' });
  await expect(box).not.toBeChecked();
  await box.check();
  await send.click();
  await expect(page.getByText('Draw something first, then send it.')).toBeVisible();
  await draw(page, CIRCLE_LINE);
  await expect(names(page)).toHaveCount(12);
  const top = await names(page).first().textContent();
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
  await page.getByRole('checkbox', { name: /send this sketch to ArtUI/ }).check();
  await page.getByRole('button', { name: 'Send sketch' }).click();
  await expect(page.locator('.draw-share .aui-alert')).toContainText("That's a lot in a short time.");
  await page.getByRole('button', { name: 'Send sketch' }).click();
  await expect(page.locator('.draw-share .aui-alert')).toContainText('Thanks — sketch received.');
});

test('AC-S06-5: the text field returns the same icons as the /icons search', async ({ page }) => {
  await open(page);
  await page.getByRole('searchbox', { name: 'Searching by text instead?' }).fill('bell');
  await expect(found(page).first()).toHaveText('bell');
  const drawn = await found(page).allTextContents();
  await expect(page.locator('.dr-found .dr-k__pct')).toHaveCount(0); // text results have no similarity
  await expect(page.locator('.dr-found__tile').first()).toHaveAttribute('href', '/icons/bell');
  // S-06 Accessibility: text results are announced like drawn ones; no match says so (the /icons empty message).
  await expect(page.locator('.dr-app > [aria-live]')).toHaveText(`${drawn.length} matches, top: bell`);
  await page.getByRole('searchbox', { name: 'Searching by text instead?' }).fill('zzqx');
  await expect(page.locator('.dr-more__note')).toHaveText('No icon matches "zzqx" yet.');
  await expect(page.locator('.dr-app > [aria-live]')).toHaveText('No icon matches "zzqx" yet.');
  await expect(found(page)).toHaveCount(0);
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
  await expect(names(page)).toHaveCount(12);
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('Control+z'); // works in the snap too, where the tool keys give way to the three after-keys
  await expect(names(page)).toHaveCount(12); // one stroke (the circle) left: still matching
  await page.keyboard.press('Shift+Delete');
  await expect(page.getByText('Start drawing — your matches will appear here.')).toBeVisible();
  await expect(undo).toBeDisabled();
  await draw(page, [circle(240, 240, 150)]);
  await page.getByRole('button', { name: 'Clear' }).click(); // before the snap (900 ms of stillness)
  await expect(names(page)).toHaveCount(0);
  await expect(page.getByText('Start drawing — your matches will appear here.')).toBeVisible();
  // Thin or bold: one of two, pressed.
  const bold = page.getByRole('radio', { name: 'Bold' });
  await bold.click();
  await expect(bold).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByRole('radio', { name: 'Thin' })).toHaveAttribute('aria-checked', 'false');
});

test.describe('offline', () => {
  test.use({ serviceWorkers: 'allow' });
  test('AC-S06-3: after the first visit, drawing works offline', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'service worker offline emulation is checked in Chromium');
    await open(page);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await expect(page.getByText('Ready offline. Drawing works without internet now.')).toBeVisible({ timeout: 15_000 });
    await context.setOffline(true);
    await page.reload();
    await hydrated(page);
    await draw(page, CIRCLE_LINE);
    await expect(names(page)).toHaveCount(12);
    await snapped(page); // the icon's own file may not be stored: the snap then uses the stored sprite
    await expect(page.locator('.dr-snapicon')).toBeVisible();
    await context.setOffline(false);
  });
});

test('reduced motion: the snap is its end state at once; axe clean with results and in the snap', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await expect(page.locator('.dr-canvas')).toHaveAttribute('role', 'img');
  await draw(page, CIRCLE_LINE);
  await expect(names(page)).toHaveCount(12);
  await expectAxeClean(page);
  await snapped(page);
  await expect.poll(() => page.locator('.dr-snapicon__ink path').count()).toBeGreaterThan(0);
  expect(await page.locator('.dr-snapicon__ink path').first().evaluate((el) => [getComputedStyle(el).animationName, getComputedStyle(el).strokeDashoffset])).toEqual(['none', '0px']);
  expect(await page.locator('.dr-flood').evaluate((el) => getComputedStyle(el).clipPath)).toBe('none');
  expect(Number(await page.locator('.dr-canvas').evaluate((el) => getComputedStyle(el).opacity))).toBeCloseTo(0.25, 2);
  await expectAxeClean(page);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the page says so, keeps the dare and points to the icon list', async ({ page }) => {
    await page.goto('/draw');
    // Playwright's text and role queries skip <noscript>; CSS reaches it.
    await expect(page.locator('.dr-nojs')).toBeVisible();
    await expect(page.locator('.dr-nojs')).toHaveText('Drawing needs JavaScript. Every icon is also listed by name: Browse the icons');
    await expect(page.locator('.dr-nojs a')).toHaveAttribute('href', '/icons');
    await expect(page.getByRole('button', { name: 'Another word' })).toBeHidden();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(`Draw a ${DARES[0]!.word}. Badly.`);
    await expect(page.locator('.dr-pad')).toBeHidden(); // nothing that needs JavaScript is shown
    await expect(page.locator('.dr-tools')).toBeHidden();
  });
});
