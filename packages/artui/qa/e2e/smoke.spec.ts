// ENHANCE-ARTUI §6 cross-browser: every gallery route in Chromium, Firefox and WebKit at 320 px:
// no runtime errors and nothing pushes the page sideways.
import { expect, test } from '@playwright/test';
import { chunks, openGallery, overflow } from './_gallery.ts';

test.use({ viewport: { width: 320, height: 720 } });

chunks(40).forEach((routes, i) => {
  test(`smoke ${String(i + 1).padStart(2, '0')} (${routes[0]} … ${routes.at(-1)}): no errors, no sideways overflow at 320 px`, async ({ page }) => {
    const g = await openGallery(page);
    const wide: string[] = [];
    for (const r of routes) {
      await g.visit(r);
      const o = await overflow(page);
      if (o > 1) wide.push(`${r} (+${o} px)`);
    }
    expect(g.errors, 'runtime errors').toEqual([]);
    expect(wide, 'routes wider than 320 px').toEqual([]);
  });
});
