import fs from 'node:fs';
import path from 'node:path';
import type { Page, TestInfo } from '@playwright/test';
import { ROOT } from './sample';

export const HARNESS = '/qa/out/harness/index.html';

export async function loadHarness(page: Page) {
  await page.goto(HARNESS);
  await page.waitForFunction(() => (window as any).__ready === true && !!(window as any).Articon && !!(window as any).ARTICON_DEFS);
}

/**
 * Load the harness with a renderer-initiated navigation. Playwright's page.goto is browser-initiated, which
 * Chromium treats as a user activation (navigator.userActivation.hasBeenActive is already true), so a test
 * of "no sound before the first gesture" would be meaningless. A page-script navigation carries none.
 */
export async function loadHarnessCold(page: Page, baseURL: string | undefined) {
  await page.goto('about:blank');
  await page.evaluate((u) => { setTimeout(() => { location.href = u; }, 0); }, new URL(HARNESS, baseURL).href);
  await page.waitForFunction(() => (window as any).__ready === true && !!(window as any).Articon, undefined, { timeout: 15_000 });
}

/** Append a result row for the report (one small JSON file per row, safe under parallel workers). */
export function record(info: TestInfo, check: string, row: Record<string, unknown>) {
  const dir = path.join(ROOT, 'qa/out/crossbrowser/results', info.project.name);
  fs.mkdirSync(dir, { recursive: true });
  const slug = `${check}__${String(row.icon ?? row.id ?? 'all')}`.replace(/[^a-z0-9._-]+/gi, '_');
  fs.writeFileSync(path.join(dir, `${slug}.json`), JSON.stringify({ project: info.project.name, check, ...row }));
}

/**
 * Pixel comparison of two PNG buffers, done in the page so it works in every engine (no dependency).
 * `rawDiffPx` counts pixels whose RGB differs by more than `threshold` at the same position. `diffPx` is the
 * tolerant count used for pass/fail: a pixel only counts when NO pixel within `radius` px in the other image
 * matches it (checked both ways, larger side reported). That ignores one-pixel anti-aliasing shifts between
 * an animated and a statically styled frame, but still catches a mask or part that is displaced or missing.
 */
export async function comparePng(page: Page, a: Buffer, b: Buffer, threshold = 32, radius = 1, block = 0) {
  return page.evaluate(
    async ([x, y, t, rad, blk]) => {
      const load = async (b64: string) => {
        const bin = atob(b64);
        const u = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
        const bmp = await createImageBitmap(new Blob([u], { type: 'image/png' }));
        const c = document.createElement('canvas');
        c.width = bmp.width;
        c.height = bmp.height;
        const g = c.getContext('2d', { willReadFrequently: true })!;
        g.drawImage(bmp, 0, 0);
        return g.getImageData(0, 0, c.width, c.height);
      };
      const A = await load(x as string);
      const B = await load(y as string);
      if (A.width !== B.width || A.height !== B.height) return { sameSize: false, w: A.width, h: A.height, rawDiffPx: -1, diffPx: -1, blockDiffs: -1, maxDiff: -1, ratio: 1, inkA: 0, inkB: 0 };
      const w = A.width, h = A.height, n = w * h, T = t as number, R = rad as number;
      const d = (P: ImageData, i: number, Q: ImageData, j: number) => Math.max(Math.abs(P.data[i] - Q.data[j]), Math.abs(P.data[i + 1] - Q.data[j + 1]), Math.abs(P.data[i + 2] - Q.data[j + 2]));
      const unmatched = (P: ImageData, Q: ImageData) => {
        let c = 0;
        for (let yy = 0; yy < h; yy++)
          for (let xx = 0; xx < w; xx++) {
            const i = (yy * w + xx) * 4;
            if (d(P, i, Q, i) <= T) continue;
            let hit = false;
            for (let dy = -R; dy <= R && !hit; dy++)
              for (let dx = -R; dx <= R && !hit; dx++) {
                const x2 = xx + dx, y2 = yy + dy;
                if (x2 < 0 || y2 < 0 || x2 >= w || y2 >= h) continue;
                if (d(P, i, Q, (y2 * w + x2) * 4) <= T) hit = true;
              }
            if (!hit) c++;
          }
        return c;
      };
      let raw = 0, maxDiff = 0, inkA = 0, inkB = 0;
      for (let i = 0; i < n; i++) {
        const m = d(A, i * 4, B, i * 4);
        if (m > maxDiff) maxDiff = m;
        if (m > T) raw++;
        inkA += 1 - (0.2126 * A.data[i * 4] + 0.7152 * A.data[i * 4 + 1] + 0.0722 * A.data[i * 4 + 2]) / 255;
        inkB += 1 - (0.2126 * B.data[i * 4] + 0.7152 * B.data[i * 4 + 1] + 0.0722 * B.data[i * 4 + 2]) / 255;
      }
      const diffPx = raw === 0 ? 0 : Math.max(unmatched(A, B), unmatched(B, A));
      // Blur-tolerant check: mean ink per block must agree (a blurred or re-rasterised edge keeps its ink, a missing,
      // extra or displaced region does not). Blocks that differ by more than 20% of full ink are counted.
      let blockDiffs = 0;
      const bs = blk as number;
      if (bs > 0) {
        const lum = (P: ImageData, i: number) => 1 - (0.2126 * P.data[i] + 0.7152 * P.data[i + 1] + 0.0722 * P.data[i + 2]) / 255;
        for (let by = 0; by + bs <= h; by += bs)
          for (let bx = 0; bx + bs <= w; bx += bs) {
            let sa = 0, sb = 0;
            for (let yy = by; yy < by + bs; yy++) for (let xx = bx; xx < bx + bs; xx++) { const i = (yy * w + xx) * 4; sa += lum(A, i); sb += lum(B, i); }
            if (Math.abs(sa - sb) / (bs * bs) > 0.2) blockDiffs++;
          }
      }
      return { sameSize: true, w, h, rawDiffPx: raw, diffPx, blockDiffs, maxDiff, ratio: diffPx / n, inkA: inkA / n, inkB: inkB / n };
    },
    [a.toString('base64'), b.toString('base64'), threshold, radius, block] as const,
  );
}

/** Mean "ink" (darkness, 0..1) of each PNG, computed in the page. Used to compare static renders across engines. */
export async function inkOf(page: Page, pngs: Buffer[]): Promise<number[]> {
  return page.evaluate(async (list) => {
    const out: number[] = [];
    for (const b64 of list) {
      const bin = atob(b64);
      const u = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      const bmp = await createImageBitmap(new Blob([u], { type: 'image/png' }));
      const c = document.createElement('canvas');
      c.width = bmp.width;
      c.height = bmp.height;
      const g = c.getContext('2d', { willReadFrequently: true })!;
      g.drawImage(bmp, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      let ink = 0;
      for (let i = 0; i < d.length; i += 4) ink += 1 - (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
      out.push(ink / (d.length / 4));
    }
    return out;
  }, pngs.map((b) => b.toString('base64')));
}
