// S-02 home, v2 "Press it" (PRESS-IT.md §6.2; AC-S02-1 to AC-S02-5 and its states). AC-S02-6 (Lighthouse) runs in
// Lighthouse CI. The page is laid out twice (phones / 960 px and up); tests that need one layout set its size.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { INSTALL } from '../../packages/registry/src/install.ts';
import { mockConvex } from './_convex.ts';
import { ROOT, captureClipboard, copied, expectAxeClean, meta, readOut, watchConsole } from './_helpers.ts';

/** The one limit the live numbers wait for (apps/web/src/config/site.ts), read rather than copied. */
const FROM = Number(/LIVE_NUMBERS_FROM = (\d+)/.exec(readFileSync(path.join(ROOT, 'apps/web/src/config/site.ts'), 'utf8'))![1]);
const TOTALS = { 'all:copy': 1234, 'all:install_copy': 5, 'all:mcp_call': 0 };
const totals = { 'counters:totals': () => ({ value: TOTALS }) };
const WIDE = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };
const isWide = (page: Page) => page.viewportSize()!.width >= 960;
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
/** The board keys a visitor can see now, with each one's grey cover (1 = grey, 0 = in colour) and the moment the wave
 *  lights it (seconds after the press; lib/home.ts keeps it in data-at). */
const boardState = (page: Page) => page.evaluate(() => {
  const press = document.querySelector('[data-press-me]')!.getBoundingClientRect();
  const [px, py] = [press.left + press.width / 2, press.top + press.height / 2];
  return [...document.querySelectorAll<HTMLElement>('.hm-k')]
    .filter((k) => k.offsetParent !== null && !k.hasAttribute('data-under') && getComputedStyle(k).visibility === 'visible')
    .map((k) => {
      const r = k.getBoundingClientRect();
      return {
        name: k.dataset.n!, cover: Number(getComputedStyle(k.querySelector('.key__top')!, '::after').opacity),
        d: Number(k.dataset.at ?? '0') / 1000, far: Math.hypot(r.left + r.width / 2 - px, r.top + r.height / 2 - py),
      };
    });
});

test('AC-S02-1: one H1 "Press it.", only counts the library really has, nothing sideways, axe', async ({ page }) => {
  const errors = watchConsole(page);
  await mockConvex(page, totals);
  await page.goto('/');
  await expect(page).toHaveTitle(meta().counts.templates ? 'ArtUI — free animated icons, UI components & templates' : 'ArtUI — free animated icons & UI components');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Press it.');
  const line = await page.locator('.hm-line').innerText();
  const { counts } = meta();
  expect(Number(/(\d+) icons that move and make sounds/.exec(line)?.[1]), 'icons').toBe(counts.icons);
  const comps = Number(/(\d+)\+ components/.exec(line)?.[1]);
  expect(comps, 'components').toBeGreaterThan(0);
  expect(comps, 'components').toBeLessThanOrEqual(counts.components!);
  expect(line).not.toMatch(/\$|token|minutes|\{|⟦/);
  const sideways = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(await sideways()).toBeLessThanOrEqual(0);
  await page.getByRole('button', { name: 'Press me' }).click();
  expect(await sideways()).toBeLessThanOrEqual(0); // the lit board still runs off the sides without a scrollbar
  await expectAxeClean(page);
  expect(errors()).toEqual([]);
});

test('the board: eight keys in colour, one tab stop, arrow keys, and Press me lights it from the pressed key outward', async ({ page }) => {
  await mockConvex(page, totals);
  await page.goto('/');
  const board = page.getByRole('toolbar', { name: 'Icon keys' });
  await expect(board).not.toHaveAttribute('inert');
  const before = await boardState(page);
  expect(before.filter((k) => k.cover === 0), JSON.stringify(before.filter((k) => k.cover === 0))).toHaveLength(8);
  expect(before.length).toBeGreaterThan(16);
  // The eight in colour are the eight nearest Press me.
  const nearest = [...before].sort((a, b) => a.far - b.far).slice(0, 8).map((k) => k.name).sort();
  expect(before.filter((k) => k.cover === 0).map((k) => k.name).sort()).toEqual(nearest);

  // One tab stop; the arrows move to the nearest key that way; Home and End.
  await expect(board.locator('[tabindex="0"]')).toHaveCount(1);
  const press = board.getByRole('button', { name: 'Press me' });
  await press.focus();
  const at = () => page.evaluate(() => { const r = document.activeElement!.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, key: document.activeElement!.matches('.hm-k') }; });
  const a = await at();
  await page.keyboard.press('ArrowRight');
  const b = await at();
  expect(b.key).toBe(true);
  expect(b.x).toBeGreaterThan(a.x);
  await page.keyboard.press('ArrowDown');
  expect((await at()).y).toBeGreaterThan(b.y);
  await expect(board.locator('[tabindex="0"]')).toHaveCount(1);
  await page.keyboard.press('Home');
  await expect(press).toBeFocused();
  await page.keyboard.press('End');
  expect((await at()).key).toBe(true);

  // The press: colour spreads outward (nearer keys start sooner), about 12 icons play, and it is remembered.
  await press.click();
  await expect(board).toHaveAttribute('data-lit', '');
  expect(await page.evaluate(() => localStorage.getItem('artui:pressed'))).toBe('1'); // the html flag, next visit
  const spread = await boardState(page);
  const byDistance = [...spread].sort((x, y) => x.far - y.far);
  expect(byDistance[0]!.d).toBeLessThan(byDistance.at(-1)!.d);
  for (let i = 1; i < byDistance.length; i++) expect(byDistance[i]!.d).toBeGreaterThanOrEqual(byDistance[i - 1]!.d - 0.001);
  await expect.poll(async () => (await boardState(page)).filter((k) => k.cover > 0.01).length, { timeout: 5000 }).toBe(0);
  const playing = () => page.locator('.hm-board .hm-ico svg[style*="pointer-events"]').count(); // re-rendered by Articon
  await expect.poll(playing).toBeGreaterThan(0);
  expect(await playing()).toBeLessThanOrEqual(12);

  // A live key plays and names itself, with a link to its page.
  const key = board.locator('.hm-k:visible').filter({ hasNot: page.locator('[data-under]') }).nth(4);
  const name = (await key.getAttribute('data-n'))!;
  const label = (await key.getAttribute('aria-label'))!;
  await key.click();
  const chip = page.locator('.hm-name');
  await expect(chip).toBeVisible();
  await expect(chip.getByRole('link')).toHaveText(`${label}: open its page`);
  await expect(chip.getByRole('link')).toHaveAttribute('href', `/icons/${name}`);
  await expect(key.locator('.hm-ico svg[style*="pointer-events"]')).toHaveCount(1);

  // A returning visitor sees the board in colour from the first paint, and Press me never dips.
  await page.reload();
  expect(await page.evaluate(() => document.documentElement.hasAttribute('data-pressed'))).toBe(true);
  expect((await boardState(page)).filter((k) => k.cover > 0.01)).toEqual([]);
  await page.waitForTimeout(1800);
  await expect(press).not.toHaveAttribute('data-dip');
});

test('the press lights the keys in sight nearest first, a few at a time; keys out of sight come lit when a resize shows them', async ({ page }) => {
  await mockConvex(page, totals);
  await page.goto('/');
  await page.evaluate(() => {
    const w = window as unknown as { lit: [number, number][] };
    w.lit = [];
    new MutationObserver((ms) => { const now = performance.now(); for (const m of ms) w.lit.push([Number((m.target as HTMLElement).dataset.at), now]); })
      .observe(document.querySelector('[data-board]')!, { subtree: true, attributeFilter: ['data-on'] });
  });
  await page.getByRole('button', { name: 'Press me' }).click();
  const shown = (await boardState(page)).length;
  const lit = () => page.evaluate(() => (window as unknown as { lit: [number, number][] }).lit);
  await expect.poll(async () => (await lit()).length, { timeout: 5000 }).toBe(shown); // every key in sight, once
  const wave = await lit();
  for (let i = 1; i < wave.length; i++) expect(wave[i]![0]).toBeGreaterThanOrEqual(wave[i - 1]![0]); // nearest first
  expect(new Set(wave.map(([, t]) => Math.round(t))).size).toBeGreaterThanOrEqual(4); // spread over the wave, not one restyle of the board
  expect(Math.max(...wave.map(([at]) => at))).toBeGreaterThan(150);
  await expect.poll(async () => (await boardState(page)).filter((k) => k.cover > 0.01).length, { timeout: 3000 }).toBe(0);

  const dark = await page.locator('[data-board] .hm-k:not([data-on])').evaluateAll((ks) => ks.map((k) => (k as HTMLElement).dataset.n!));
  expect(dark.length).toBeGreaterThan(0); // out of sight (under the sheet, below the fold, or kept for the wide grid)
  await page.setViewportSize({ width: 1600, height: 1300 });
  await expect.poll(async () => (await boardState(page)).some((k) => dark.includes(k.name)), { timeout: 3000 }).toBe(true);
  await expect.poll(async () => (await boardState(page)).filter((k) => k.cover > 0.01).length, { timeout: 3000 }).toBe(0);
  // Narrower than 960 px (a tablet turned upright): no key in view is grey.
  await page.setViewportSize({ width: 900, height: 1000 });
  await expect.poll(async () => (await boardState(page)).filter((k) => k.cover > 0.01).map((k) => k.name), { timeout: 3000 }).toEqual([]);
});

test('nobody presses: Press me dips once by itself after 1.5 s', async ({ page }) => {
  await mockConvex(page, totals);
  await page.goto('/');
  const press = page.locator('[data-press-me]');
  await page.waitForTimeout(1000);
  await expect(press).not.toHaveAttribute('data-dip');
  await expect(press).toHaveAttribute('data-dip', '', { timeout: 2000 });
  await expect(press).not.toHaveAttribute('data-dip', { timeout: 2000 }); // once: the dip clears itself
});

test('"Send this to my computer" copies the link and says what to do with it when the device cannot share', async ({ page }) => {
  await captureClipboard(page);
  await page.addInitScript(() => Object.defineProperty(navigator, 'share', { configurable: true, value: undefined }));
  await mockConvex(page, totals);
  await page.setViewportSize(PHONE);
  await page.goto('/');
  const hero = page.locator('.hm-hero');
  await hero.getByRole('button', { name: 'Send this to my computer' }).click();
  await expect.poll(async () => (await copied(page)).at(-1)).toBe(new URL('/', page.url()).href);
  const note = hero.locator('[data-hero-live]');
  await expect(note).toHaveText('Link copied. Paste it into a message to yourself.');
  await expectJustAbove(page, note, hero.getByRole('button', { name: 'Send this to my computer' }));
});

/** A message chip a visitor can see: inside the window, just above the key it is about, and overlapping it sideways. */
async function expectJustAbove(page: Page, note: Locator, key: Locator) {
  const [n, k] = [(await note.boundingBox())!, (await key.boundingBox())!];
  const vp = page.viewportSize()!;
  expect(n.y, 'in the window').toBeGreaterThanOrEqual(0);
  expect(n.x, 'in the window').toBeGreaterThanOrEqual(0);
  expect(n.x + n.width, 'in the window').toBeLessThanOrEqual(vp.width);
  expect(n.y + n.height, 'above the key').toBeLessThanOrEqual(k.y);
  expect(k.y - (n.y + n.height), 'just above it').toBeLessThan(16);
  expect(Math.min(n.x + n.width, k.x + k.width) - Math.max(n.x, k.x), 'over the key').toBeGreaterThan(0);
}

test('wide screens: Copy in the hero says "Copied" just above the key, and the chip goes after a while', async ({ page }) => {
  await captureClipboard(page);
  await mockConvex(page, totals);
  await page.setViewportSize(WIDE);
  await page.goto('/');
  const hero = page.locator('.hm-hero');
  const copy = hero.locator('.hm-cmd').getByRole('button', { name: /^Copy/ });
  await copy.click();
  const note = hero.locator('[data-hero-live]');
  await expect(note).toHaveText('Copied');
  await expectJustAbove(page, note, copy);
  await expect(note).toHaveText('', { timeout: 6000 });
});

test('AC-S02-2: a palette key re-skins the page, says so and lasts; "ArtUI\'s own" takes it off; light keys in light mode', async ({ page }) => {
  await mockConvex(page, totals);
  await page.goto('/');
  const html = page.locator('html');
  const pals = page.getByRole('group', { name: 'Palettes' });
  const status = pals.locator('[data-pal-live]');
  const own = pals.getByRole('button', { name: "ArtUI's own" });
  const keys = pals.locator('[data-pal]:visible');
  await expect(keys).toHaveCount(5);
  await expect(own).toHaveAttribute('aria-pressed', 'true');
  await expect(pals.getByRole('link', { name: `All ${meta().counts.palettes}` })).toHaveAttribute('href', '/palettes');
  const floor = () => page.locator('.hm-hero').evaluate((el) => getComputedStyle(el).backgroundColor);
  const start = await floor();
  const slugs = (await keys.evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.pal!))).filter(Boolean);
  expect(slugs).toHaveLength(4);
  for (const slug of slugs) {
    const pal = readOut<{ name: string; mode: string }>(`palettes/${slug}.json`);
    expect(pal.mode, `${slug} is offered in light mode`).toBe('light');
    const key = pals.locator(`[data-pal="${slug}"]`);
    await key.click();
    await expect(html).toHaveAttribute('data-palette', slug);
    await expect(status).toHaveText(`Now showing ${pal.name}`);
    await expect(key).toHaveAttribute('aria-pressed', 'true');
    await expect(pals.locator('[aria-pressed="true"]')).toHaveCount(1);
    await expect.poll(floor).not.toBe(start); // the hero floor follows the palette
  }
  await page.reload();
  await expect(html).toHaveAttribute('data-palette', slugs.at(-1)!); // it lasts
  await expect(pals.locator(`[data-pal="${slugs.at(-1)}"]`)).toHaveAttribute('aria-pressed', 'true');
  await own.click();
  await expect(html).not.toHaveAttribute('data-palette');
  await expect(status).toHaveText("Now showing ArtUI's own");
  await expect(own).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(floor).toBe(start);
});

test('offline: a palette fetched before still works, and one never fetched says so', async ({ page, context }) => {
  await mockConvex(page, totals);
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  const pals = page.getByRole('group', { name: 'Palettes' });
  const keys = pals.locator('[data-pal]:visible:not([data-pal=""])');
  const [first, second] = await keys.evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.pal!));
  const palette = () => page.evaluate(() => document.documentElement.dataset.palette ?? '');
  await pals.locator(`[data-pal="${first}"]`).click();
  await expect.poll(palette).toBe(first);
  const saved = () => page.evaluate(async () => (await Promise.all((await caches.keys()).map(async (k) => (await (await caches.open(k)).keys()).map((r) => r.url)))).flat().filter((u) => u.includes('/theme/palette/')).length);
  await expect.poll(saved).toBeGreaterThan(0);
  await context.setOffline(true);
  await pals.getByRole('button', { name: "ArtUI's own" }).click();
  await expect.poll(palette).toBe('');
  await pals.locator(`[data-pal="${first}"]`).click();
  await expect.poll(palette).toBe(first);
  await page.evaluate(async () => { for (const k of await caches.keys()) { const c = await caches.open(k); for (const r of await c.keys()) if (r.url.includes('/theme/palette/')) await c.delete(r); } });
  await pals.locator(`[data-pal="${second}"]`).click();
  await expect(pals.locator('[data-pal-live]')).toHaveText("You're offline. Everything you've opened still works; live counts and forms will wait.");
  expect(await palette()).toBe(first);
});

test('the dashboard draws itself once, when it is first seen, and ends on its real figures', async ({ page }) => {
  await mockConvex(page, totals);
  await page.goto('/');
  const dash = page.locator('[data-dash]');
  await expect(dash).not.toHaveAttribute('data-seen');
  const values = dash.locator('.aui-stat__value');
  const finals = await values.allInnerTexts();
  expect(finals.length).toBe(3);
  await dash.scrollIntoViewIfNeeded();
  await expect(dash).toHaveAttribute('data-seen', '');
  await expect(values).toHaveText(finals, { timeout: 3000 }); // counted up to exactly the figures in the HTML
  // Once: when its drawing has ended, a tile that the narrow layout hides and shows again (a phone turned, a window
  // resized) comes back drawn, with nothing rising or wiping in a second time.
  const running = () => dash.evaluate((d) => d.getAnimations({ subtree: true }).filter((a) => a.playState !== 'finished').length);
  await expect.poll(running, { timeout: 5000 }).toBe(0);
  const size = page.viewportSize()!;
  await page.setViewportSize(size.width < 960 ? WIDE : PHONE);
  await page.setViewportSize(size);
  expect(await dash.evaluate((d) => d.getAnimations({ subtree: true }).length)).toBe(0);
  for (const op of await dash.locator('.hd-tile:visible').evaluateAll((ts) => ts.map((t) => getComputedStyle(t).opacity))) expect(op).toBe('1');
  await expect(dash.locator('.hm-dash__frame')).toHaveAttribute('inert', ''); // a picture: nothing in it takes focus
});

test('AC-S02-3: drawing a bell on the pad shows bell among the matches; Clear brings back the sample', async ({ page }) => {
  await page.setViewportSize(WIDE); // the live pad is the wide-screen layout; phones get the snap (next test)
  await mockConvex(page, totals);
  await page.goto('/');
  const pad = page.locator('[data-live-pad]');
  const head = pad.locator('[data-matches-head]');
  const matches = pad.locator('[data-matches] a');
  await expect(head).toHaveText('Matches for a sample rocket. Draw on the pad to find yours.');
  await expect(matches).toHaveCount(12);
  const sample = await matches.evaluateAll((els) => els.map((e) => e.getAttribute('href')));
  const strokes = await strokesOf(page, 'bell');
  const canvas = pad.locator('canvas');
  await canvas.scrollIntoViewIfNeeded();
  await canvas.hover(); // waits until it stands still
  const box = (await canvas.boundingBox())!;
  for (const s of strokes) {
    await page.mouse.move(box.x + s[0]![0] * box.width, box.y + s[0]![1] * box.height);
    await page.mouse.down();
    for (const [x, y] of s.slice(1)) await page.mouse.move(box.x + x * box.width, box.y + y * box.height);
    await page.mouse.up();
  }
  await expect(head).toHaveText('Matches for your drawing');
  await expect(pad.locator('[data-matches] a[href="/icons/bell"]')).toBeVisible();
  await expect(matches).toHaveCount(12);
  await expect(pad.locator('[data-pad-live]')).toHaveText(/^12 matches, top: /);
  await expect(pad.locator('.hm-pad__sample')).toBeHidden();
  expect((await canvas.boundingBox())!.y).toBe(box.y); // it doesn't move while someone draws
  await expectAxeClean(page);
  await pad.getByRole('button', { name: 'Clear' }).click();
  await expect(head).toHaveText('Matches for a sample rocket. Draw on the pad to find yours.');
  expect(await matches.evaluateAll((els) => els.map((e) => e.getAttribute('href')))).toEqual(sample);
  await expect(pad.locator('.hm-pad__sample')).toBeVisible();
});

test.describe(() => {
  test.use({ serviceWorkers: 'block' }); // the worker's own requests would skip the delay below
  test('the pad: a stroke made before the drawing code has loaded still counts', async ({ page }) => {
    await page.setViewportSize(WIDE);
    await mockConvex(page, totals);
    await page.route(/draw-pad[^/]*\.js/, async (r) => { await new Promise((ok) => setTimeout(ok, 1500)); await r.continue(); });
    await page.goto('/');
    const pad = page.locator('[data-live-pad]');
    const canvas = pad.locator('canvas');
    await canvas.scrollIntoViewIfNeeded();
    await canvas.hover();
    const box = (await canvas.boundingBox())!;
    await page.mouse.move(box.x + 40, box.y + 40);
    await page.mouse.down();
    for (const [x, y] of [[240, 40], [240, 240], [40, 240], [40, 40]] as const) await page.mouse.move(box.x + x, box.y + y, { steps: 4 });
    await page.mouse.up();
    await expect(pad.getByRole('button', { name: 'Clear' })).toBeVisible();
    await expect(pad.locator('[data-matches-head]')).toHaveText('Matches for your drawing');
    await expect(pad.locator('[data-matches] a')).toHaveCount(12);
  });
});

test('phones: the bad rocket snaps into its icon when seen, and again on request', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await mockConvex(page, totals);
  await page.goto('/');
  const snap = page.locator('[data-snap]');
  const art = snap.getByRole('img');
  await expect(art).toHaveAttribute('aria-label', /^A rocket, drawn badly, snapping into the (.+) icon$/);
  const label = /into the (.+) icon$/.exec((await art.getAttribute('aria-label'))!)![1];
  await expect(snap).toHaveAttribute('data-armed', '');
  await expect(snap).not.toHaveAttribute('data-play');
  await snap.scrollIntoViewIfNeeded();
  await expect(snap).toHaveAttribute('data-play', '');
  await expect(snap.locator('.hm-snap__found')).toHaveText(`Found it: ${label}`);
  const again = snap.getByRole('button', { name: 'Snap it again' });
  await expect(again).toBeVisible();
  // "Snap it again" takes data-play off and puts it back (restarting the animation): two changes, in that order.
  const changes = await snap.evaluate((el) => new Promise<(string | null)[]>((done) => {
    const mo = new MutationObserver((records) => { mo.disconnect(); done(records.map((r) => r.oldValue)); });
    mo.observe(el, { attributes: true, attributeFilter: ['data-play'], attributeOldValue: true });
    el.querySelector<HTMLButtonElement>('[data-again]')!.click();
  }));
  expect(changes).toEqual(['', null]);
  await expect(snap).toHaveAttribute('data-play', '');
  await expect(page.getByRole('link', { name: 'Draw your own' })).toHaveAttribute('href', '/draw');
});

test('sound keys: with sound off, the first tap asks once, in place; yes turns sound on', async ({ page }) => {
  await mockConvex(page, totals);
  await page.goto('/');
  const drums = page.locator('[data-drums]');
  const ask = page.locator('[data-ask]');
  await expect(drums.getByRole('button')).toHaveText(['Package', 'Hammer', 'Camera', 'Bell']);
  await drums.getByRole('button', { name: 'Package' }).click();
  await expect(ask).toBeVisible();
  await expect(ask).toContainText('Turn sound on?');
  await ask.getByRole('button', { name: 'Not now' }).click();
  await expect(ask).toBeHidden();
  await expect(drums.getByRole('button', { name: 'Package' })).toBeFocused();
  await drums.getByRole('button', { name: 'Hammer' }).click();
  await expect(ask).toBeHidden(); // asked once
  // The key plays its icon and keeps its name.
  await expect(drums.getByRole('button', { name: 'Hammer' }).locator('.hm-ico svg[style*="pointer-events"]')).toHaveCount(1);
  await expect(drums.getByRole('button', { name: 'Hammer' })).toHaveText('Hammer');
  await page.reload();
  await drums.getByRole('button', { name: 'Bell' }).click();
  await ask.getByRole('button', { name: 'Turn it on' }).click();
  await expect(ask).toBeHidden();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('artui:prefs') ?? '{}').sound)).toBe(true);
  await expect(page.locator('.hm-soundkey')).toHaveAttribute('aria-pressed', 'true');
  await drums.getByRole('button', { name: 'Camera' }).click();
  await expect(ask).toBeHidden(); // sound is on: nothing to ask
});

test('AC-S02-4: every client tab copies its exact command, and the arrow keys move between tabs', async ({ page }) => {
  await captureClipboard(page);
  await mockConvex(page, totals);
  await page.goto('/');
  const block = page.locator('[data-agent]:visible');
  await expect(block).toHaveCount(1);
  const want: Record<string, string> = {
    'Claude Code': INSTALL.claudeCode, Codex: INSTALL.codex, Cursor: INSTALL.cursorJson, 'Any MCP client': INSTALL.otherRemoteJson, 'Local (npx)': INSTALL.local,
  };
  const tabs = block.getByRole('tab');
  await expect(tabs).toHaveText(Object.keys(want));
  for (const [name, text] of Object.entries(want)) {
    await block.getByRole('tab', { name, exact: true }).click();
    await expect(block.getByRole('tab', { name, exact: true })).toHaveAttribute('aria-selected', 'true');
    const panel = block.getByRole('tabpanel');
    await expect(panel).toHaveCount(1);
    await expect(panel).toHaveAccessibleName(name);
    await expect(panel.locator('code')).toHaveText(text);
    await panel.getByRole('button', { name: `Copy (${name})` }).click();
    await expect.poll(async () => (await copied(page)).at(-1)).toBe(text);
    await expect(block.locator('[data-copy-live]')).toHaveText('Copied');
  }
  await tabs.first().click();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('End');
  await expect(tabs.last()).toBeFocused();
  await page.keyboard.press('ArrowRight'); // wraps
  await expect(tabs.first()).toBeFocused();
  if (isWide(page)) { // the hero's own command
    await page.locator('.hm-cmd').getByRole('button', { name: 'Copy (Claude Code)' }).click();
    await expect.poll(async () => (await copied(page)).at(-1)).toBe(INSTALL.claudeCode);
  }
});

test(`live numbers: shown only once copies and MCP calls have each passed ${FROM}, exact; out when the server is`, async ({ page }) => {
  const section = page.locator('[data-live-numbers]');
  const show = async (value: unknown) => {
    await page.unrouteAll();
    await mockConvex(page, { 'counters:totals': () => (value === 'abort' ? 'abort' : { value }) });
    await page.goto('/');
    await page.locator('.hm-end').scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
  };
  await show(TOTALS); // MCP calls at 0: no section, not a small number
  await expect(section).toBeHidden();
  await show({ 'all:copy': FROM - 1, 'all:install_copy': 5, 'all:mcp_call': FROM + 500 });
  await expect(section).toBeHidden();
  await show({ 'all:copy': FROM + 234, 'all:install_copy': 5, 'all:mcp_call': FROM });
  await expect(section).toBeVisible();
  await expect(section.locator('dd')).toHaveText([(FROM + 234).toLocaleString('en'), '5', FROM.toLocaleString('en')]);
  await show('abort');
  await expect(section).toBeHidden();
});

test('AC-S02-5: with reduced motion the press lights the board at once, nothing moves on scroll, and figures are final', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await mockConvex(page, totals);
  await page.goto('/');
  await page.waitForTimeout(1800);
  await expect(page.locator('[data-press-me]')).not.toHaveAttribute('data-dip');
  await page.getByRole('button', { name: 'Press me' }).click();
  const state = await boardState(page);
  expect(state.every((k) => k.d === 0)).toBe(true); // no spread
  // A fade of 150 ms at most, with no delay: read from each key's cover itself, so a busy machine (whose clock runs past
  // 400 ms while the fade is drawn) can't fail it; then the covers must be gone.
  const fades = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.hm-k')].filter((k) => k.offsetParent !== null).map((k) => {
    const c = getComputedStyle(k.querySelector('.key__top')!, '::after');
    const ms = (v: string) => Math.max(...v.split(',').map((x) => parseFloat(x) * (x.trim().endsWith('ms') ? 1 : 1000)));
    return { duration: ms(c.transitionDuration), delay: ms(c.transitionDelay) };
  }));
  expect(fades.length).toBeGreaterThan(0);
  expect(fades.filter((f) => f.duration > 150 || f.delay > 0)).toEqual([]);
  await expect.poll(async () => (await boardState(page)).filter((k) => k.cover > 0.01).length, { timeout: 3_000 }).toBe(0);
  await page.waitForTimeout(300);
  await expect(page.locator('.hm-board .hm-ico svg[style*="pointer-events"]')).toHaveCount(0); // icons stay still
  const values = page.locator('[data-dash] .aui-stat__value');
  const finals = await values.allInnerTexts();
  const moving = await page.evaluate(async () => {
    const seen: string[] = [];
    for (let y = 0; y < document.body.scrollHeight; y += innerHeight / 2) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
      for (const a of document.getAnimations().filter((a) => a.playState === 'running' && Number(a.effect?.getComputedTiming().duration) > 1)
        .filter((a) => !/^(box-shadow|opacity|.*color)$/.test((a as CSSTransition).transitionProperty ?? ''))) { // a fade in place is not motion
        const t = (a.effect as KeyframeEffect | null)?.target as Element | null;
        seen.push(`${(a as CSSAnimation).animationName ?? (a as CSSTransition).transitionProperty ?? 'script'} on ${t?.tagName.toLowerCase()}.${String(t?.getAttribute('class') ?? '').split(' ')[0]}`);
      }
    }
    return seen;
  });
  expect(moving.length, `still moving: ${[...new Set(moving)].slice(0, 8).join(', ')}`).toBe(0);
  await expect(values).toHaveText(finals);
  await expect(page.locator('[data-snap]')).not.toHaveAttribute('data-armed'); // the snapped end state stays
});

test('templates: listed ones only, each once, with a link to all of them', async ({ page, request }) => {
  const listed = meta().counts.templates ?? 0;
  await mockConvex(page, totals);
  await page.goto('/');
  const section = page.locator('.hm-tpl');
  if (!listed) { await expect(section).toHaveCount(0); return; } // no approved templates yet: no row, no claim
  await expect(section.getByRole('link', { name: `See all ${listed} templates` })).toHaveAttribute('href', '/templates');
  const items = section.locator('.hm-tpl__item:visible a');
  await expect(items).toHaveCount(isWide(page) ? 3 : 2);
  const hrefs = await items.evaluateAll((els) => els.map((e) => e.getAttribute('href')!));
  expect(new Set(hrefs).size).toBe(hrefs.length);
  for (const href of hrefs) {
    expect(href).toMatch(/^\/templates\/[a-z0-9-]+$/);
    expect((await request.get(href)).status(), href).toBe(200);
  }
  await section.scrollIntoViewIfNeeded();
  for (const img of await section.locator('.hm-tpl__item:visible img').all()) {
    await expect(img).toHaveAttribute('alt', ''); // the name beside it says what it is
    await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
  }
});

test('dark mode: dark palette keys, no Bangla (PRESS-IT.md §7) and axe', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await mockConvex(page, totals);
  await page.goto('/');
  const pals = page.getByRole('group', { name: 'Palettes' });
  const slugs = (await pals.locator('[data-pal]:visible').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.pal!))).filter(Boolean);
  expect(slugs).toHaveLength(4);
  for (const slug of slugs) expect(readOut<{ mode: string }>(`palettes/${slug}.json`).mode, `${slug} is offered in dark mode`).toBe('dark');
  await pals.locator(`[data-pal="${slugs[0]}"]`).click();
  await expect(page.locator('html')).toHaveAttribute('data-palette', slugs[0]!);
  await pals.getByRole('button', { name: "ArtUI's own" }).click();
  await page.getByRole('button', { name: 'Press me' }).click();
  expect(await page.evaluate(() => /[\u0980-\u09F2\u09F4-\u09FF]/.test(document.documentElement.outerHTML))).toBe(false);
  await expectAxeClean(page);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the page reads as it is: the board as a picture, the dashboard and the snap at their end, one command shown', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Press it.');
    await expect(page.locator('[data-board]')).toHaveAttribute('inert', ''); // keys that would do nothing don't take focus
    await expect(page.locator('[data-press-me]')).toBeVisible();
    // Nothing that needs JavaScript is shown.
    for (const sel of ['[data-send]', '.hm-soundkey', '[data-pal]', '[data-tabs]', '[data-again]', '[data-live-numbers]']) {
      await expect(page.locator(sel).first(), sel).toBeHidden();
    }
    if (isWide(page)) await expect(page.locator('.hm-sheet').getByRole('link', { name: 'Browse components' })).toHaveAttribute('href', '/components');
    else await expect(page.locator('.hm-acts').getByRole('link', { name: 'See the icons' })).toHaveAttribute('href', '/icons');
    const dash = page.locator('[data-dash]');
    await dash.scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' || a.playState === 'paused')
      .filter((a) => ((a as CSSAnimation).effect as KeyframeEffect | null)?.target instanceof Element && ((a as CSSAnimation).effect as KeyframeEffect).target!.closest('.hm-dash')).length)).toBe(0);
    await expect(page.locator('[data-agent]:visible').locator('code').filter({ visible: true })).toHaveText([INSTALL.claudeCode]);
    await expect(page.getByRole('link', { name: 'All install options' }).filter({ visible: true })).toHaveAttribute('href', '/agents');
    if (isWide(page)) await expect(page.locator('[data-live-pad] .hm-pad__sample')).toBeVisible(); // the sample sketch and its matches
    else await expect(page.locator('[data-snap] .hm-snap__icon')).toBeVisible(); // the icon the sketch snapped into
  });
});
