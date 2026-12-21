// ENHANCE-ARTUI §6 / §9: axe-core (WCAG 2.0–2.2 A and AA) on every gallery route, light and dark, in Chromium.
// Serious and critical violations fail; every violation is written to qa/out/a11y-<mode>.json for docs/COVERAGE.md.
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { chunks, openGallery } from './_gallery.ts';

const ROOT = path.resolve(import.meta.dirname, '../..');
const AXE = fs.readFileSync(path.join(ROOT, 'node_modules/axe-core/axe.min.js'), 'utf8');
type V = { id: string; impact: string; nodes: number; targets: string[] };

for (const mode of ['light', 'dark'] as const) {
  test.describe(`axe ${mode}`, () => {
    test.skip(({ browserName }) => browserName !== 'chromium', 'axe runs once, in Chromium');
    chunks(60).forEach((routes, i) => {
      test(`axe ${mode} ${String(i + 1).padStart(2, '0')} (${routes[0]} … ${routes.at(-1)}): 0 serious or critical`, async ({ page }) => {
        // Light: the gallery's default theme (clean-minimal, cloud-dancer-persimmon). Dark: the same switched to dark.
        const g = await openGallery(page, { dark: mode === 'dark' });
        await page.addScriptTag({ content: AXE });
        const found: Record<string, V[]> = {};
        for (const r of routes) {
          await g.visit(r);
          const v = await page.evaluate(async () => {
            const res = await (window as any).axe.run(document.querySelector('.g-main') ?? document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }, resultTypes: ['violations'] });
            return res.violations.map((x: any) => ({ id: x.id, impact: x.impact, nodes: x.nodes.length, targets: x.nodes.slice(0, 3).map((n: any) => n.target.join(' ')) }));
          });
          if (v.length) found[r] = v;
        }
        const dir = path.join(ROOT, 'qa/out/a11y');
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, `${mode}-${String(i + 1).padStart(2, '0')}.json`), JSON.stringify(found, null, 1));
        const bad = Object.entries(found).flatMap(([r, vs]) => vs.filter((x) => x.impact === 'serious' || x.impact === 'critical').map((x) => `${r} ${x.id} (${x.impact}, ${x.nodes}): ${x.targets[0]}`));
        expect(bad).toEqual([]);
      });
    });
  });
}
