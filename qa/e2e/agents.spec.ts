// PHASE-8 — S-17 /agents, v2 (PRESS-IT §6.7: command first and large, static client keys, three proofs, folded tools) (AC-S17-2, AC-S17-3, AC-S41-1, AC-S41-3) and S-42 llms files (AC-S42-1, AC-S42-2).
import { expect, test, type Page } from '@playwright/test';
import { AGENT_CLIENTS, CURSOR_DEEPLINK_SHOWN, INSTALL, MCP_RATE_PER_MIN, cliCreate } from '../../packages/registry/src/install.ts';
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
  await expect(page.locator('html')).toHaveAttribute('data-js', ''); // the page script runs with the shell's
}
/** Press a client key (a label around a visually hidden radio). */
async function choose(page: Page, label: string) {
  await page.locator('[data-ag-clients] label').filter({ hasText: new RegExp(`^${label.replace(/[()]/g, '\\$&')}$`) }).click();
  await expect(page.getByRole('radio', { name: label, exact: true })).toBeChecked();
}
const panelCode = (page: Page) => page.locator('.agents-panel:visible .ag-code .aui-code__pre').allInnerTexts();
const norm = (s: string) => s.replace(/\n+$/, '');

test('v2: the first client\'s command is in the HTML (no island), first and large, plain text', async ({ page, request }) => {
  const html = await (await request.get('/agents')).text();
  expect(html).not.toContain('astro-island'); // static: no empty box waiting for an island
  expect(html).toContain('data-panel="claude-code"');
  expect(html).toContain(INSTALL.claudeCode);
  const first = SHOWN[0]!;
  expect(first.id).toBe('claude-code');
  const big = page.locator('.ag-code--big');
  await ready(page);
  await expect(big).toHaveCount(1);
  await expect(big.locator('.aui-code__pre')).toHaveText(INSTALL.claudeCode);
  // It is the first code on the page, above the fold, and large.
  await expect(page.locator('.aui-code__pre').first()).toHaveText(INSTALL.claudeCode);
  const box = (await big.boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(page.viewportSize()!.height);
  expect(parseFloat(await big.locator('.aui-code__pre').evaluate((el) => getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16);
  // No highlighter colours: an address is never painted as a comment.
  await expect(page.locator('.ag-code .aui-tok-comment, .ag-code [class*="tok"]')).toHaveCount(0);
});

test('v2: the command wraps and is never cut off (390 and 1440); no sideways scroll', async ({ page }) => {
  await ready(page);
  const pre = page.locator('.ag-code--big .aui-code__pre');
  const fit = await pre.evaluate((el) => ({ sw: el.scrollWidth, cw: el.clientWidth, ws: getComputedStyle(el).whiteSpace }));
  expect(fit.ws).toBe('pre-wrap');
  expect(fit.sw).toBeLessThanOrEqual(fit.cw);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});

test('v2: without JavaScript every client\'s steps are shown (no keys to press)', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('/agents');
  await expect(page.locator('.agents-panel')).toHaveCount(SHOWN.length);
  for (const panel of await page.locator('.agents-panel').all()) await expect(panel).toBeVisible();
  await expect(page.locator('[data-ag-clients]')).toBeHidden();
  await ctx.close();
});

test('clients: S-17 order, VS Code and Claude Desktop hidden (AC-S17-2); every code block is an install.ts string (AC-S41-1)', async ({ page }) => {
  const errors = watchConsole(page);
  await ready(page);
  await expect(page.locator('[data-ag-clients] label')).toHaveText(SHOWN.map((c) => LABELS[c.id]!));
  await expect(page.getByText('VS Code', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Claude Desktop', { exact: true })).toHaveCount(0);
  await expect(page.locator('.agents-panel:visible')).toHaveCount(1);
  for (const c of SHOWN) {
    await choose(page, LABELS[c.id]!);
    await expect(page.locator('.agents-panel:visible')).toHaveCount(1);
    await expect(page.locator('.agents-panel:visible')).toHaveAttribute('data-panel', c.id);
    if (c.id === 'cursor' && CURSOR_DEEPLINK_SHOWN) await page.getByRole('button', { name: /paste this into your mcp\.json/ }).click();
    const blocks = (await panelCode(page)).map(norm);
    expect(blocks.length, c.id).toBeGreaterThan(0);
    for (const b of blocks) expect(ALLOWED.has(b), `${c.id}: ${b}`).toBe(true);
    await expect(page.locator('.agents-panel:visible').getByText('Use ArtUI to find a bell icon')).toBeVisible();
  }
  const pageBlocks = (await page.locator('.agents-endpoint .aui-code__pre, #plugin .aui-code__pre').allInnerTexts()).map(norm);
  expect(pageBlocks).toEqual([INSTALL.remoteUrl, INSTALL.claudePlugin.join('\n')]);
  expect(errors()).toEqual([]);
});

test('copy keys copy the exact strings', async ({ page }) => {
  await captureClipboard(page);
  await ready(page);
  const expected: string[] = [];
  await page.locator('.agents-endpoint').getByRole('button', { name: /copy/i }).click();
  expected.push(INSTALL.remoteUrl);
  for (const c of SHOWN.filter((x) => x.id !== 'cursor' || !CURSOR_DEEPLINK_SHOWN)) {
    await choose(page, LABELS[c.id]!);
    const panel = page.locator('.agents-panel:visible');
    const blocks = (await panelCode(page)).map(norm);
    const buttons = panel.locator('.ag-code .aui-code__bar').getByRole('button', { name: /^Copy: / });
    await expect(buttons).toHaveCount(blocks.length);
    for (let i = 0; i < blocks.length; i++) { await buttons.nth(i).click(); expected.push(blocks[i]!); }
  }
  await expect.poll(async () => (await copied(page)).length).toBe(expected.length);
  expect((await copied(page)).map(norm)).toEqual(expected);
  await expect(page.locator('[data-copy-live]')).toHaveText('Copied');
});

test('Cursor: until click-tested, the client shows the mcp.json entry and no deeplink (PROGRESS §5)', async ({ page }) => {
  test.skip(CURSOR_DEEPLINK_SHOWN, 'the deeplink button is shown: the next test covers it');
  await ready(page);
  await choose(page, 'Cursor');
  await expect(page.locator('a[href^="cursor:"]')).toHaveCount(0);
  await expect(page.locator('.agents-panel:visible .aui-code__pre')).toHaveText(INSTALL.cursorJson);
});

test('Cursor: the deeplink decodes to the S-41 JSON (AC-S41-3); without Cursor the mcp.json fallback opens', async ({ page }) => {
  test.skip(!CURSOR_DEEPLINK_SHOWN, 'hidden until click-tested in real Cursor (PROGRESS §5); readmes.test checks the decoded JSON');
  await ready(page);
  await choose(page, 'Cursor');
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

test('v2: three proofs, each a prompt, the tools it calls and what the registry really returns', async ({ page }) => {
  await ready(page);
  const proofs = page.locator('.ag-proof');
  await expect(proofs).toHaveCount(3);
  const names = Object.keys(TOOL_EXAMPLES);
  for (const p of await proofs.all()) {
    await expect(p.locator('.ag-proof__ask')).not.toBeEmpty();
    const calls = await p.locator('.ag-proof__calls code').allInnerTexts();
    expect(calls.length).toBeGreaterThan(0);
    for (const c of calls) expect(names, c).toContain(c);
  }
  const icons = readOut<{ name: string }[]>('icons/index.json').map((i) => i.name);
  await expect(proofs.nth(0).locator('.ag-proof__back')).toContainText("from '@tarunno/articon/react'");
  expect(icons).toContain('bell');
  const dark = readOut<{ mode: string; name: string }[]>('palettes/index.json').filter((p) => p.mode === 'dark');
  await expect(proofs.nth(1).locator('.ag-proof__back')).toHaveText(`${dark.length} dark palettes, starting with ${dark.slice(0, 3).map((p) => p.name).join(', ')}.`);
  await expect(proofs.nth(2).locator('.ag-proof__back')).toHaveText(cliCreate('saas-landing', 'astro'));
});

test('v2: the long tool list is folded, and opens to every tool', async ({ page }) => {
  await ready(page);
  const fold = page.locator('details.ag-fold');
  await expect(fold).not.toHaveAttribute('open', /.*/);
  await expect(page.locator('.agents-tool').first()).toBeHidden();
  await expect(fold.locator('summary')).toContainText(`${Object.keys(TOOL_EXAMPLES).length} tools`);
  await fold.locator('summary').click();
  await expect(page.locator('.agents-tool')).toHaveCount(Object.keys(TOOL_EXAMPLES).length);
  await expect(page.locator('.agents-tool').first()).toBeVisible();
});

test('tools, limits and endpoint facts come from the shared constants (AC-S17-3); axe clean', async ({ page }) => {
  await ready(page);
  await page.locator('details.ag-fold summary').click();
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
