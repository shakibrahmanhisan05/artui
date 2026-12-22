// PHASE-8 — S-17 /agents (AC-S17-2, AC-S17-3, AC-S41-1, AC-S41-3) and S-42 llms files (AC-S42-1, AC-S42-2).
import { expect, test, type Page } from '@playwright/test';
import { AGENT_CLIENTS, CURSOR_DEEPLINK_SHOWN, INSTALL, MCP_RATE_PER_MIN } from '../../packages/registry/src/install.ts';
// examples.ts has the tool names in TOOLS order (mcp-core test); tools.ts itself imports JSON Playwright can't load.
import { TOOL_EXAMPLES } from '../../packages/mcp-core/src/examples.ts';
import { captureClipboard, copied, expectAxeClean, readOut, watchConsole } from './_helpers.ts';

const registryVersion = readOut<{ registryVersion: string }>('meta.json').registryVersion;
/** Every string the page may show in a code block (AC-S41-1: nothing else). */
const ALLOWED = new Set<string>([
  INSTALL.remoteUrl, INSTALL.local, INSTALL.claudeCode, INSTALL.claudeCodeLocal, INSTALL.claudePlugin.join('\n'), INSTALL.cursorJson,
  INSTALL.codex, INSTALL.codexToml, INSTALL.codexLocal, INSTALL.otherRemoteJson, INSTALL.otherStdioJson,
]);
const SHOWN = AGENT_CLIENTS.filter((c) => c.shown);
const LABELS: Record<string, string> = { 'claude-code': 'Claude Code', cursor: 'Cursor', codex: 'Codex', generic: 'Other clients', local: 'Local (npx)' };

async function ready(page: Page) {
  await page.goto('/agents');
  const install = page.locator('.agents-install');
  await install.scrollIntoViewIfNeeded();
  await expect(page.locator('astro-island[ssr]').filter({ has: page.locator('.agents-install') })).toHaveCount(0);
}
const isMobile = (name: string) => name === 'mobile-390';
async function choose(page: Page, mobile: boolean, label: string) {
  if (mobile) {
    await page.getByRole('combobox', { name: 'Your client' }).click();
    await page.getByRole('option', { name: label, exact: true }).click();
  } else {
    await page.getByRole('tab', { name: label, exact: true }).click();
  }
}
const panelCode = (page: Page) => page.locator('.agents-panel:visible .aui-code__pre').allInnerTexts();
const norm = (s: string) => s.replace(/\n+$/, '');

test('tabs: S-17 order, VS Code and Claude Desktop hidden (AC-S17-2); every code block is an install.ts string (AC-S41-1)', async ({ page }, info) => {
  const errors = watchConsole(page);
  await ready(page);
  const mobile = isMobile(info.project.name);
  if (!mobile) {
    await expect(page.getByRole('tab')).toHaveText(SHOWN.map((c) => LABELS[c.id]!));
  } else {
    await page.getByRole('combobox', { name: 'Your client' }).click();
    await expect(page.getByRole('option')).toHaveText(SHOWN.map((c) => LABELS[c.id]!));
    await page.keyboard.press('Escape');
  }
  await expect(page.getByText('VS Code', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Claude Desktop', { exact: true })).toHaveCount(0);
  const seen = new Set<string>();
  for (const c of SHOWN) {
    await choose(page, mobile, LABELS[c.id]!);
    if (c.id === 'cursor' && CURSOR_DEEPLINK_SHOWN) await page.getByRole('button', { name: /paste this into your mcp\.json/ }).click();
    const blocks = (await panelCode(page)).map(norm);
    expect(blocks.length, c.id).toBeGreaterThan(0);
    for (const b of blocks) { expect(ALLOWED.has(b), `${c.id}: ${b}`).toBe(true); seen.add(b); }
    await expect(page.locator('.agents-panel:visible').getByText('Use ArtUI to find a bell icon')).toBeVisible();
  }
  const pageBlocks = (await page.locator('.agents-endpoint .aui-code__pre, #plugin .aui-code__pre').allInnerTexts()).map(norm);
  expect(pageBlocks).toEqual([INSTALL.remoteUrl, INSTALL.claudePlugin.join('\n')]);
  expect(errors()).toEqual([]);
});

test('copy buttons copy the exact strings', async ({ page }, info) => {
  await captureClipboard(page);
  await ready(page);
  const mobile = isMobile(info.project.name);
  const expected: string[] = [];
  await page.locator('.agents-endpoint').getByRole('button', { name: /copy/i }).click();
  expected.push(INSTALL.remoteUrl);
  for (const c of SHOWN.filter((x) => x.id !== 'cursor' || !CURSOR_DEEPLINK_SHOWN)) {
    await choose(page, mobile, LABELS[c.id]!);
    const panel = page.locator('.agents-panel:visible');
    const blocks = (await panelCode(page)).map(norm);
    const buttons = panel.locator('.aui-code__bar button');
    await expect(buttons).toHaveCount(blocks.length);
    for (let i = 0; i < blocks.length; i++) { await buttons.nth(i).click(); expected.push(blocks[i]!); }
  }
  await expect.poll(async () => (await copied(page)).length).toBe(expected.length);
  expect(await copied(page)).toEqual(expected);
});

test('Cursor: until click-tested, the tab shows the mcp.json entry and no deeplink (PROGRESS §5)', async ({ page }, info) => {
  test.skip(CURSOR_DEEPLINK_SHOWN, 'the deeplink button is shown: the next test covers it');
  await ready(page);
  await choose(page, isMobile(info.project.name), 'Cursor');
  await expect(page.locator('a[href^="cursor:"]')).toHaveCount(0);
  await expect(page.locator('.agents-panel:visible .aui-code__pre')).toHaveText(INSTALL.cursorJson);
});

test('Cursor: the deeplink decodes to the S-41 JSON (AC-S41-3); without Cursor the mcp.json fallback opens', async ({ page }, info) => {
  test.skip(!CURSOR_DEEPLINK_SHOWN, 'hidden until click-tested in real Cursor (PROGRESS §5); readmes.test checks the decoded JSON');
  await ready(page);
  await choose(page, isMobile(info.project.name), 'Cursor');
  const button = page.getByRole('link', { name: 'Add to Cursor' });
  const href = (await button.getAttribute('href'))!;
  expect(href).toBe(INSTALL.cursorDeeplink);
  expect(JSON.parse(atob(new URL(href).searchParams.get('config')!))).toEqual({ url: 'https://artui.tarunno.tech/mcp' });
  const fallback = page.getByRole('button', { name: /paste this into your mcp\.json/ });
  await expect(fallback).toHaveAttribute('aria-expanded', 'false');
  // No app handles cursor:// here: keep the click from leaving the page, then the 2 s no-blur rule opens the fallback.
  await page.evaluate(() => document.addEventListener('click', (e) => { if ((e.target as Element).closest('a[href^="cursor:"]')) e.preventDefault(); }, true));
  await button.click();
  await expect(fallback).toHaveAttribute('aria-expanded', 'true', { timeout: 5000 });
  await expect(page.locator('.agents-panel:visible .aui-code__pre')).toHaveText(INSTALL.cursorJson);
});

test('tools, limits and endpoint facts come from the shared constants (AC-S17-3); axe clean', async ({ page }) => {
  await ready(page);
  await expect(page.locator('.agents-tool h3')).toHaveText(Object.keys(TOOL_EXAMPLES));
  await expect(page.getByText(`Each IP can make ${MCP_RATE_PER_MIN} calls a minute.`)).toBeVisible();
  await expect(page.locator('.agents-endpoint')).toContainText(`Registry ${registryVersion}.`);
  await expect(page.getByText('Client names show compatibility only')).toBeVisible();
  await expectAxeClean(page);
});

test('layout: no sideways scroll; code blocks styled; the header CTA keeps its contrast (ADR-03 layer order)', async ({ page }) => {
  for (const path of ['/agents', '/docs/getting-started']) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(0);
  }
  await page.goto('/agents');
  const code = page.locator('.aui-code').first();
  expect(await code.evaluate((el) => getComputedStyle(el).borderStyle)).not.toBe('none'); // content.css loaded
  // The v2 primary key (PRESS-IT.md §6.1): its label against the key top, at both ends of the top's light gradient.
  const cta = page.locator('header .sh-cta').filter({ hasText: /agent/i }).first();
  if (await cta.isVisible()) {
    const ratio = await cta.evaluate((el) => {
      const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
      const rgb = (css: string) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = css; ctx.fillRect(0, 0, 1, 1); return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3); };
      const lum = (c: number[]) => {
        const [r, g, b] = c.map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
      };
      const at = (css: string) => { const probe = document.createElement('span'); probe.style.color = css; el.append(probe); const c = getComputedStyle(probe).color; probe.remove(); return rgb(c); };
      const text = lum(rgb(getComputedStyle(el.querySelector('.key__label')!).color));
      return Math.min(...[at('var(--top)'), at('color-mix(in oklab, var(--top) 86%, white)')].map(lum)
        .map((bg) => (Math.max(text, bg) + 0.05) / (Math.min(text, bg) + 0.05)));
    });
    expect(ratio, 'header CTA text contrast').toBeGreaterThanOrEqual(4.5);
  }
});

test('llms.txt and llms-full.txt: plain UTF-8, registry version on line 1, size limits (AC-S42-1, AC-S42-2)', async ({ request }) => {
  for (const [file, max] of [['/llms.txt', 10 * 1024], ['/llms-full.txt', 2 * 1024 * 1024]] as const) {
    const res = await request.get(file);
    expect(res.status(), file).toBe(200);
    expect(res.headers()['content-type'], file).toMatch(/^text\/plain/);
    const body = await res.body();
    expect(body.length, file).toBeLessThanOrEqual(max);
    const text = body.toString('utf8');
    expect(text.split('\n')[0], file).toContain(registryVersion);
    expect(text, file).toContain(INSTALL.remoteUrl);
  }
});
