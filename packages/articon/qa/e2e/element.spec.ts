/** The S-05 HTML copy template: one module script (cross-origin, like jsDelivr) + <articon-icon>. */
import { test, expect } from '@playwright/test';
import { record } from './helpers';

test.describe('element snippet', () => {
  test('self-registers from another origin and lazy-loads icon chunks by relative import', async ({ page, hasTouch }, info) => {
    const errors: string[] = [];
    const urls: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('requestfinished', (r) => urls.push(r.url()));
    page.on('requestfailed', (r) => errors.push('request failed: ' + r.url()));
    await page.goto('/qa/out/harness/element.html');
    await expect(page.locator('#a svg')).toHaveCount(1, { timeout: 15_000 });
    await expect(page.locator('#b svg')).toHaveCount(1);
    const r = await page.evaluate(async () => {
      const a = document.getElementById('a') as any, b = document.getElementById('b') as any, c = document.getElementById('c')!;
      const sa = a.querySelector('svg'), sb = b.querySelector('svg');
      a.play();
      const playing = sa.getAnimations({ subtree: true }).length;
      return { defined: !!customElements.get('articon-icon'), a: sa.getAttribute('data-ac') + '/' + sa.getAttribute('data-variant'), b: sb.getAttribute('data-ac') + '/' + sb.getAttribute('data-variant') + '/' + sb.getAttribute('width'), unknownEmpty: c.querySelector('svg') === null, playing, hiddenFromAT: sa.getAttribute('aria-hidden') };
    });
    const chunk = urls.filter((u) => u.startsWith('http://127.0.0.1:4174/dist/generated/icons/'));
    const ok = r.defined && r.a === 'bell/outline' && r.b === 'house/solid/48' && r.unknownEmpty && r.playing > 0 && chunk.length >= 2 && errors.length === 0;
    record(info, 'element', { id: 'cdn-snippet', ok, defined: r.defined, bell: r.a, aliasHome: r.b, unknownNameRendersNothing: r.unknownEmpty, playAnimations: r.playing, iconChunksFromCdnOrigin: chunk.length, consoleErrors: errors.length });
    expect(errors).toEqual([]);
    expect(r.defined).toBe(true);
    expect(r.a).toBe('bell/outline');
    expect(r.b).toBe('house/solid/48'); // alias home -> house
    expect(r.unknownEmpty).toBe(true);
    expect(r.playing, 'element.play() animates').toBeGreaterThan(0);
    expect(chunk.length, 'icon chunks loaded relative to element.js on the other origin').toBeGreaterThanOrEqual(2);
    if (!hasTouch) {
      await page.hover('#a');
      expect(await page.evaluate(() => document.querySelector('#a svg')!.getAnimations({ subtree: true }).length)).toBeGreaterThan(0);
    }
  });

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });
    test('element.play() creates no animation', async ({ page }, info) => {
      await page.goto('/qa/out/harness/element.html');
      await expect(page.locator('#a svg')).toHaveCount(1, { timeout: 15_000 });
      const n = await page.evaluate(() => { (document.getElementById('a') as any).play(); return document.querySelector('#a svg')!.getAnimations({ subtree: true }).length; });
      record(info, 'element-reduced-motion', { id: 'element-rm', ok: n === 0, animations: n });
      expect(n).toBe(0);
    });
  });
});
