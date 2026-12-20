// Phase 1 walking skeleton (PHASE-1 §8): /icons lists every icon, /icons/bell copies the React
// snippet, pages are noindex, robots disallows all, /mcp answers search_icons and refuses GET.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from '@playwright/test';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const meta = JSON.parse(readFileSync(path.join(ROOT, 'packages/registry/out/meta.json'), 'utf8')) as { counts: { icons: number }; registryVersion: string };

function watchConsole(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  return errors;
}

test('/icons lists every icon from the registry and filters by query', async ({ page }) => {
  const errors = watchConsole(page);
  await page.goto('/icons');
  await expect(page.locator('#icon-grid > li')).toHaveCount(meta.counts.icons);
  await page.locator('#icon-q').fill('bell');
  // The filter runs after a 100 ms debounce; wait for its effects instead of counting at once.
  await expect(page).toHaveURL(/\?q=bell/);
  await expect.poll(() => page.locator('#icon-grid > li:visible').count()).toBeLessThan(meta.counts.icons);
  await expect(page.locator('#icon-grid > li:visible').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('/icons/bell: Copy puts the React snippet on the clipboard', async ({ page }) => {
  // Record what the page writes instead of reading the OS clipboard (parallel-safe, works in every browser).
  await page.addInitScript(() => {
    const w = window as unknown as { __copied?: string };
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (s: string) => { w.__copied = s; } } });
  });
  const errors = watchConsole(page);
  await page.goto('/icons/bell');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Bell');
  await page.waitForSelector('astro-island:not([ssr]) .icon-stage', { state: 'attached' }); // island hydrated
  await page.getByRole('button', { name: /^Copy/ }).click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { __copied?: string }).__copied)).toContain("import { Bell } from '@tarunno/articon/react';");
  const clip = await page.evaluate(() => (window as unknown as { __copied?: string }).__copied);
  expect(clip).toContain('<Bell variant="outline" size={32} animate="hover" />');
  await expect(page.getByRole('status').filter({ hasText: /copied/i }).first()).toBeVisible();
  // The live counter is only shown when Convex answers; without it the page must not error.
  expect(errors.filter((e) => !/convex|Failed to fetch|ERR_/i.test(e))).toEqual([]);
});

test('every built HTML page is noindex; robots.txt disallows all', async ({ request }) => {
  const dist = path.join(ROOT, 'apps/web/dist');
  const walk = (d: string): string[] => readdirSync(d).flatMap((f) => { const p = path.join(d, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : []; });
  const missing = walk(dist).filter((f) => !/<meta name="robots" content="noindex/.test(readFileSync(f, 'utf8')));
  expect(missing).toEqual([]);
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toMatch(/User-agent: \*\s+Disallow: \/\s*$/);
});

test.describe('remote MCP /mcp', () => {
  const rpc = (id: number, method: string, params: object) => ({ jsonrpc: '2.0', id, method, params });
  const headers = { 'content-type': 'application/json', accept: 'application/json, text/event-stream' };

  test('GET → 405 with Allow: POST', async ({ request }) => {
    const r = await request.get('/mcp');
    expect(r.status()).toBe(405);
    expect(r.headers()['allow']).toBe('POST');
  });

  test('tools/list has search_icons; "bell" ranks bell first', async ({ request }) => {
    const list = await (await request.post('/mcp', { headers, data: rpc(1, 'tools/list', {}) })).json();
    expect(list.result.tools.map((t: { name: string }) => t.name)).toContain('search_icons');
    const call = await (await request.post('/mcp', { headers, data: rpc(2, 'tools/call', { name: 'search_icons', arguments: { query: 'bell' } }) })).json();
    expect(call.result.structuredContent.registryVersion).toBe(meta.registryVersion);
    expect(call.result.structuredContent.results[0].name).toBe('bell');
  });

  test('OPTIONS → 204 with CORS', async ({ request }) => {
    const r = await request.fetch('/mcp', { method: 'OPTIONS' });
    expect(r.status()).toBe(204);
    expect(r.headers()['access-control-allow-origin']).toBe('*');
    expect(r.headers()['access-control-allow-methods']).toContain('POST');
  });

  test('a body over 64 KB → 413 / -32600 (counted in bytes)', async ({ request }) => {
    // 22,000 × "ক" = 66,000 bytes of UTF-8 but only 22,000 UTF-16 units.
    const big = JSON.stringify(rpc(4, 'tools/call', { name: 'search_icons', arguments: { query: 'ক'.repeat(22_000) } }));
    const r = await request.post('/mcp', { headers, data: big });
    expect(r.status()).toBe(413);
    expect((await r.json()).error.code).toBe(-32600);
  });

  test('invalid arguments → -32602', async ({ request }) => {
    const r = await (await request.post('/mcp', { headers, data: rpc(3, 'tools/call', { name: 'search_icons', arguments: { query: '' } }) })).json();
    expect(r.error).toMatchObject({ code: -32602, message: 'Invalid arguments: query must be 1–80 characters' });
  });
});
