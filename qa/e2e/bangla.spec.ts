// PHASE-11 T7/T8: S-21 /bn and S-22 /bn/guide.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { expect, test, type Page } from '@playwright/test';
import { INSTALL, cliAdd, cliCreate } from '../../packages/registry/src/install.ts';
import { mockConvex } from './_convex.ts';
import { captureClipboard, copied, expectAxeClean, hydrated, readOut, ROOT, watchConsole } from './_helpers.ts';

/** Elements with Bangla text of their own whose computed letter-spacing isn't normal. */
const spaced = (page: Page) => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('body *')]
  .filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && /[\u0980-\u09FF]/.test(n.textContent!)))
  .filter((el) => !['normal', '0px'].includes(getComputedStyle(el).letterSpacing))
  .map((el) => `${el.tagName}.${el.className}: ${el.textContent!.slice(0, 30)}`));

for (const url of ['/bn', '/bn/guide']) {
  test(`${url}: Bangla page, axe, AC-S21-1 no letter-spacing, no sideways scroll`, async ({ page }) => {
    const errors = watchConsole(page);
    await mockConvex(page);
    await page.goto(url);
    await hydrated(page);
    await expect(page.locator('html')).toHaveAttribute('lang', 'bn');
    await expect(page.locator('h1:visible')).toHaveText(/[\u0980-\u09FF]/);
    expect(await spaced(page)).toEqual([]);
    // Same check as before; the message names what sticks out (an overflow seen only on CI's Linux fonts was blind).
    const side = await page.evaluate(() => {
      const w = innerWidth;
      const who = [...document.querySelectorAll('body *')].filter((el) => {
        if (el.getBoundingClientRect().right <= w + 0.5) return false;
        for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) if (getComputedStyle(a).overflowX !== 'visible') return false;
        return true;
      }).slice(0, 6).map((el) => `${el.tagName}.${el.getAttribute('class') ?? ''} "${(el.textContent ?? '').trim().slice(0, 24)}"`);
      return { over: document.documentElement.scrollWidth - w, who };
    });
    expect(side.over, `sideways scroll from: ${side.who.join(' | ')}`).toBeLessThanOrEqual(0);
    await expectAxeClean(page);
    expect(errors()).toEqual([]);
  });
}

// PRESS-IT §6.8: /bn is the v2 home in Bangla: the same keys, layout and dashboard, with its own palette, Bengali fonts and
// low-data default. Its Bangladesh sections sit before the last screen.
test('/bn has the home\u2019s sections in the same order, the same board and dashboard, in its own palette and fonts', async ({ page }) => {
  await mockConvex(page);
  const look = async (url: string) => {
    await page.goto(url);
    return page.evaluate(() => ({
      sections: [...document.querySelectorAll('main section[class^="hm-"]')].map((el) => el.className.split(' ')[0]),
      keys: document.querySelectorAll('.hm-board .key').length,
      dash: document.querySelectorAll('.hm-dash [class*="aui-"]').length > 0,
      canvas: getComputedStyle(document.documentElement).getPropertyValue('--aui-c-canvas').trim().toLowerCase(),
      display: getComputedStyle(document.querySelector('h1')!).fontFamily,
      lowdata: document.documentElement.dataset.lowdata ?? '',
    }));
  };
  const en = await look('/');
  const bn = await look('/bn');
  expect(bn.sections).toEqual(en.sections);
  expect(bn.sections).toEqual(expect.arrayContaining(['hm-hero', 'hm-looks', 'hm-draw', 'hm-end']));
  expect(bn.keys).toBe(en.keys);
  expect(bn.keys).toBeGreaterThan(20);
  expect(bn.dash).toBe(true);
  const rickshaw = JSON.parse(readFileSync(path.join(ROOT, 'packages/registry/out/palettes/dhaka-rickshaw-art.json'), 'utf8')).colors.bg.toLowerCase();
  expect(bn.canvas).toBe(rickshaw);
  expect(en.canvas).not.toBe(rickshaw);
  // Low data is the default here: system fonts, nothing to download. With it off, the Bengali faces.
  expect(bn.lowdata).toBe('true');
  expect(en.lowdata).not.toBe('true');
  expect(bn.display).toMatch(/^system-ui/);
  await page.evaluate(() => localStorage.setItem('artui:prefs', JSON.stringify({ lowData: false })));
  const full = await look('/bn');
  expect(full.lowdata).not.toBe('true');
  expect(full.display).toMatch(/^"?Noto Serif Bengali/);
  expect(full.sections).toEqual(en.sections);
  // Numbers in its Bangla lines are in Bangla digits (S-00); Latin digits stay only in code, names and the demo dashboard.
  const latinNumbers = await page.evaluate(() => {
    const out: string[] = [];
    const walk = document.createTreeWalker(document.querySelector('main')!, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const text = n.textContent!.replace(/\b01X{3,}\b/g, ''); // the phone number pattern people type, not a number
      if (/[\u0980-\u09FF]/.test(text) && /\d/.test(text) && !n.parentElement!.closest('code, pre, .hm-dash, [lang="en"], input')) out.push(text.trim());
    }
    return out;
  });
  expect(latinNumbers).toEqual([]);
  // Its own Bangladesh sections come before the last screen.
  await expect(page.locator('.bn-taka')).toBeVisible();
  expect(await page.evaluate(() => {
    const taka = document.querySelector('.bn-taka')!, end = document.querySelector('.hm-end')!;
    return Boolean(taka.compareDocumentPosition(end) & Node.DOCUMENT_POSITION_FOLLOWING);
  })).toBe(true);
});

test('AC-S21-2: the Bangla headline leaves room for stacked conjuncts', async ({ page }) => {
  await mockConvex(page);
  await page.goto('/bn');
  const h1 = page.locator('h1:visible');
  await h1.evaluate((el) => { el.textContent = 'ক্ষ্ম স্ত্র ড়ি'; });
  await page.evaluate(() => document.fonts.ready);
  const room = await h1.evaluate((el) => {
    const cs = getComputedStyle(el);
    const g = document.createElement('canvas').getContext('2d')!;
    g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const m = g.measureText(el.textContent!);
    return { ink: m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, line: parseFloat(cs.lineHeight), overflow: cs.overflow };
  });
  expect(room.overflow).toBe('visible');
  expect(room.line).toBeGreaterThanOrEqual(room.ink);
});

test('S-21 performance: the first load is at most 150 KB without fonts', async ({ page, baseURL }, info) => {
  test.skip(/:4331/.test(baseURL ?? ''), 'the dev server serves unbundled files');
  await mockConvex(page);
  const sizes: [string, number][] = [];
  const reads: Promise<void>[] = [];
  page.on('response', (r) => {
    if (r.request().resourceType() === 'font' || /convex/.test(r.url())) return;
    reads.push(r.body().then((b) => { sizes.push([new URL(r.url()).pathname, gzipSync(b).length]); }, () => undefined));
  });
  await page.goto('/bn');
  await hydrated(page);
  await page.waitForLoadState('networkidle');
  await Promise.all(reads);
  const total = sizes.reduce((n, [, s]) => n + s, 0) / 1000;
  const list = sizes.sort((a, b) => b[1] - a[1]).slice(0, 8).map(([p, s]) => `${p} ${(s / 1000).toFixed(1)}`).join(', ');
  console.log(`[${info.project.name}] /bn first load ${total.toFixed(1)} KB gzip without fonts (${list})`);
  expect(total).toBeLessThanOrEqual(150);
});

test('fonts: English pages load no Bangla font, and Bangla pages none of the English display fonts', async ({ page }) => {
  await mockConvex(page);
  const seen: string[] = [];
  page.on('request', (r) => { if (r.resourceType() === 'font') seen.push(new URL(r.url()).pathname.split('/').pop()!); });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(seen.length).toBeGreaterThan(0);
  expect(seen.filter((f) => /bengali/i.test(f))).toEqual([]);
  seen.length = 0;
  await page.goto('/bn');
  await page.waitForLoadState('networkidle');
  expect(seen.filter((f) => /fraunces|instrument|mona-sans|martian-mono|bricolage/i.test(f))).toEqual([]);
});

// PRESS-IT.md §7: no Bangla letters or digits on any page outside /bn (৳ U+09F3 only), checked after the islands and
// the demo frames have run, so text that scripts write counts too. scripts/check-bangla.mjs checks the built HTML.
const BANGLA = /[\u0980-\u09F2\u09F4-\u09FF]+/;
const ENGLISH_PAGES = [
  '/', '/icons', '/icons/bell', '/icons/category/finance', '/components', '/components/button', '/components/bd-phone-field',
  '/components/cash-on-delivery-checkout', '/components/text-reveal', '/templates', '/templates/bd-cod-storefront',
  '/templates/bd-cod-storefront/preview', '/templates/coaching-centre/preview', '/palettes', '/palettes/dhaka-rickshaw-art',
  '/palettes/group/bangladesh', '/theme-lab', '/draw', '/agents', '/docs', '/docs/icons', '/docs/theming', '/support', '/hire',
  '/requests', '/about', '/privacy', '/license', '/changelog', '/nothing-here', '/offline', '/500',
];
for (const slug of ['bd-cod-storefront', 'coaching-centre']) {
  test(`/bn shows ${slug} in Bangla; /templates/${slug}/preview in English`, async ({ page }) => {
    await page.goto('/bn');
    await page.locator(`.bn-parts a[href="/bn/templates/${slug}/preview"]`).click();
    await expect(page).toHaveURL(new RegExp(`/bn/templates/${slug}/preview`));
    const root = page.locator(`[data-template="${slug}"]`);
    await expect(root).toHaveAttribute('lang', 'bn');
    await expect(root.locator('h1').first()).toHaveText(/[\u0980-\u09FF]/);
    await expect(page.locator('.tpl-bar__back')).toHaveAttribute('href', '/bn');
    await page.goto(`/templates/${slug}/preview`);
    await expect(page.locator(`[data-template="${slug}"]`)).toHaveAttribute('lang', 'en');
    await expect(page.locator(`[data-template="${slug}"] h1`).first()).not.toHaveText(/[\u0980-\u09FF]/);
  });
}

for (const url of ENGLISH_PAGES) {
  test(`no Bangla on ${url} (PRESS-IT.md §7)`, async ({ page }) => {
    await mockConvex(page);
    await page.goto(url);
    await hydrated(page);
    await page.waitForLoadState('networkidle');
    // Scroll once, so islands and frames that wait to be seen run too.
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += innerHeight) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); });
    await page.waitForLoadState('networkidle');
    await hydrated(page);
    for (const frame of page.frames()) {
      if (frame.url() === 'about:blank') continue;
      await frame.waitForLoadState('domcontentloaded');
      const html = await frame.evaluate(() => document.documentElement.outerHTML);
      const hit = BANGLA.exec(html);
      expect(hit, `${frame === page.mainFrame() ? url : frame.url()}: …${hit ? html.slice(Math.max(0, hit.index - 80), hit.index + 40) : ''}…`).toBeNull();
    }
  });
}

test('/bn: the taka demo writes Bangla digits; the low-data note closes for good', async ({ page }) => {
  await mockConvex(page);
  await page.goto('/bn');
  await page.locator('#taka').fill('150000');
  await expect(page.locator('.bn-taka__out')).toContainText('১,৫০,০০০');
  const note = page.locator('#lowdata-note');
  await expect(note).toBeVisible();
  await note.getByRole('button').click();
  await expect(note).toBeHidden();
  await page.reload();
  await expect(page.locator('h1:visible')).toBeVisible();
  await expect(note).toBeHidden();
});

test('AC-S22-1: every install command in the guide is the registry’s own, and copies exactly', async ({ page }) => {
  await captureClipboard(page);
  await mockConvex(page);
  await page.goto('/bn/guide');
  const blocks = (await page.locator('main pre').allTextContents()).map((x) => x.trim());
  const known = new Set(Object.values(INSTALL).filter((x): x is string => typeof x === 'string').map((x) => x.trim()));
  known.add(cliAdd('button'));
  // With templates listed, the guide also shows how to start one (`artui create`).
  for (const t of readOut<{ slug: string; targets: string[] }[]>('templates/index.json')) for (const x of t.targets) known.add(cliCreate(t.slug, x));
  for (const need of [INSTALL.claudeCode, INSTALL.cursorJson]) expect(blocks).toContain(need.trim());
  for (const b of blocks.filter((x) => /^(claude mcp add|npx|npm|codex|\{)/.test(x))) expect(known.has(b), b).toBe(true);
  const first = page.locator('main pre').filter({ hasText: 'claude mcp add' }).first();
  await first.locator('xpath=..').getByRole('button').first().click();
  await expect.poll(async () => (await copied(page)).at(-1)?.trim()).toBe(INSTALL.claudeCode);
});
