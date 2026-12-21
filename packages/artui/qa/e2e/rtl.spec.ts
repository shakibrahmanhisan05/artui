// ENHANCE-ARTUI §6 RTL pass: every gallery route with dir="rtl" (no errors, nothing pushed sideways at 320 px), an
// axe sample in RTL, and screenshots of the direction-sensitive components for review (qa/out/<date>/phase-12/rtl/).
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { chunks, openGallery, OUT_DAY, overflow } from './_gallery.ts';

const ROOT = path.resolve(import.meta.dirname, '../..');
const AXE = fs.readFileSync(path.join(ROOT, 'node_modules/axe-core/axe.min.js'), 'utf8');
/** Components whose layout or keys depend on direction: indicators, drawers, carousels, steppers and the like. */
export const RTL_SAMPLE = ['/', '/showcase/saas-landing', '/showcase/storefront', '/showcase/saas-dashboard', '/c/Slider', '/c/RangeSlider', '/c/ProgressBar', '/c/Tabs', '/c/SegmentedControl', '/c/Stepper', '/c/ProgressStepper', '/c/Carousel', '/c/Drawer', '/c/BottomSheet', '/c/Sidebar', '/c/SiteHeader', '/c/Breadcrumbs', '/c/Pagination', '/c/Switch', '/c/Checkbox', '/c/RadioGroup', '/c/Select', '/c/Combobox', '/c/DropdownMenu', '/c/Popover', '/c/Tooltip', '/c/Toast', '/c/Timeline', '/c/TreeView', '/c/DataTable', '/c/TextField', '/c/SearchField', '/c/Accordion', '/c/Badge', '/c/Avatar', '/c/ChatWindow', '/c/BeforeAfterSlider', '/c/Marquee', '/c/CartDrawer', '/c/BDAddressFields'];

test.describe('RTL', () => {
  test.skip(({ browserName }) => browserName === 'webkit', 'Chromium and Firefox; WebKit runs the LTR smoke');
  test.use({ viewport: { width: 320, height: 720 } });
  chunks(60).forEach((routes, i) => {
    test(`rtl ${String(i + 1).padStart(2, '0')} (${routes[0]} … ${routes.at(-1)}): no errors, no sideways overflow at 320 px`, async ({ page }) => {
      const g = await openGallery(page, { dir: 'rtl' });
      expect(await page.evaluate(() => getComputedStyle(document.body).direction)).toBe('rtl');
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
});

test.describe('RTL sample', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Chromium');
  for (const mode of ['light', 'dark'] as const) {
    test(`axe in RTL, ${mode}: 0 serious or critical on ${RTL_SAMPLE.length} direction-sensitive routes`, async ({ page }) => {
      const g = await openGallery(page, { dir: 'rtl', dark: mode === 'dark' });
      await page.addScriptTag({ content: AXE });
      const bad: string[] = [];
      for (const r of RTL_SAMPLE) {
        await g.visit(r);
        const v: { id: string; impact: string; t: string }[] = await page.evaluate(async () => {
          const res = await (window as any).axe.run(document.querySelector('.g-main') ?? document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }, resultTypes: ['violations'] });
          return res.violations.map((x: any) => ({ id: x.id, impact: x.impact, t: x.nodes[0]?.target.join(' ') ?? '' }));
        });
        bad.push(...v.filter((x) => x.impact === 'serious' || x.impact === 'critical').map((x) => `${r} ${x.id}: ${x.t}`));
      }
      expect(g.errors).toEqual([]);
      expect(bad).toEqual([]);
    });
  }
  test('screenshots of the direction-sensitive routes at 1280 and 390 px', async ({ page }) => {
    const dir = path.join(OUT_DAY, 'rtl');
    fs.mkdirSync(dir, { recursive: true });
    const g = await openGallery(page, { dir: 'rtl' });
    for (const [w, h] of [[1280, 900], [390, 844]] as const) {
      await page.setViewportSize({ width: w, height: h });
      for (const r of RTL_SAMPLE) {
        await g.visit(r);
        await page.screenshot({ path: path.join(dir, `${r.replace(/^\/$/, 'overview').replace(/^\//, '').replace(/\//g, '_')}-${w}.png`) });
      }
    }
    expect(g.errors).toEqual([]);
  });
});
