import { test } from '@playwright/test';
import { record } from './helpers';

test('environment', async ({ browser, page, browserName }, info) => {
  // Measure on the page the checks run on. about:blank has no viewport meta, so mobile emulation reports its 980 px layout viewport there.
  await page.goto('/qa/out/harness/index.html');
  const e = await page.evaluate(() => ({ ua: navigator.userAgent, dpr: devicePixelRatio, w: innerWidth, h: innerHeight, touch: navigator.maxTouchPoints > 0, ac: typeof (window as any).AudioContext !== 'undefined', waapi: typeof Element.prototype.animate === 'function' }));
  record(info, 'env', { id: 'env', engine: browserName, version: browser.version(), viewport: `${e.w}x${e.h}`, deviceScaleFactor: e.dpr, touch: e.touch, webAudio: e.ac, webAnimations: e.waapi, ua: e.ua });
});
