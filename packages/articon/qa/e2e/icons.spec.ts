/**
 * ENHANCE-ARTICON section 5 over a 60-icon sample x 5 variants:
 *  1. static render (non-blank in every variant; ink recorded so engines can be compared);
 *  2. play() reaches the exact rest pose (frame after the animation ends equals the static frame; DOM unchanged);
 *  3. masks follow moving parts (the frame painted by the animation equals the same pose painted from static
 *     styles, so a mask that did not repaint with its animated content would show up as a difference);
 *  4. reduced motion (see the second describe block).
 * Plus a programmatic sweep over all 597 icons x 5 variants.
 */
import { test, expect, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { pickSample, ROOT } from './sample';
import { loadHarness, record, comparePng, inkOf } from './helpers';

const VARIANTS = ['outline', 'solid', 'duotone', 'tonal', 'glass'];
const SAMPLE = pickSample();
// Pixel tolerances. A pixel "differs" when any RGB channel differs by more than 32/255.
// Measured values are recorded in qa/crossbrowser.md; these are the pass limits.
const REST_MAX_RATIO = 0.0005; // frame after play() vs static frame (tolerant count, see comparePng): about 28 px of 57k
const MASK_MAX_BLOCKS = 2; // animated frame vs the same pose painted from static styles: blocks (4 CSS px) whose ink differs by >20%
const MIN_INK = 0.003;

const settle = (page: Page) => page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));

/** Render the five variants of `name` into #stage (and, when asked, a twin in #stageB). */
async function build(page: Page, name: string, stage: 'stage' | 'stageB' | 'stageC' = 'stage') {
  await page.evaluate(
    ([n, v, st]) => {
      const A = (window as any).Articon;
      const def = (window as any).ARTICON_DEFS.find((d: any) => d.name === n);
      const el = document.getElementById(st)!;
      el.innerHTML = (v as string[]).map((x) => `<div class="slot" data-v="${x}">${A.renderSVG(def, { variant: x, size: 96, uid: st + x })}</div>`).join('');
    },
    [name, VARIANTS, stage] as const,
  );
}

test.describe('sample: static render, rest pose, masks', () => {
  for (const s of SAMPLE) {
    test(s.name, async ({ page }, info) => {
      await loadHarness(page);
      await build(page, s.name);
      await settle(page);
      const row = page.locator('#stage');

      // 1. static render
      const statics: Buffer[] = [];
      for (const v of VARIANTS) statics.push(await page.locator(`#stage .slot[data-v="${v}"]`).screenshot());
      const ink = await inkOf(page, statics);
      const S = await row.screenshot();

      // 2. play() reaches the exact rest pose
      const rest = await page.evaluate(async (n) => {
        const A = (window as any).Articon;
        const def = (window as any).ARTICON_DEFS.find((d: any) => d.name === n);
        const svgs = [...document.querySelectorAll('#stage svg')] as SVGSVGElement[];
        const before = svgs.map((s) => s.outerHTML);
        const compiled = A.compileMotion(def);
        const anims: Animation[] = [];
        for (const s of svgs) {
          A.play(s, def, { reason: 'api', sound: false });
          anims.push(...s.getAnimations({ subtree: true }));
        }
        const maxEnd = Math.max(0, ...anims.map((a) => Number((a.effect as AnimationEffect).getComputedTiming().endTime)));
        await Promise.race([Promise.all(anims.map((a) => a.finished)), new Promise((r) => setTimeout(r, 3000))]);
        await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
        const leftover = svgs.reduce((c, s) => c + s.getAnimations({ subtree: true }).length, 0);
        const after = svgs.map((s) => s.outerHTML);
        return { count: anims.length, maxEnd, compiledDur: compiled.dur, leftover, domSame: before.every((b, i) => b === after[i]) };
      }, s.name);
      const P = await row.screenshot();
      const restCmp = await comparePng(page, S, P);

      // 3. masks follow moving parts: animation paused mid-motion vs the same pose from static styles
      const mid = await page.evaluate(async (n) => {
        const A = (window as any).Articon;
        const def = (window as any).ARTICON_DEFS.find((d: any) => d.name === n);
        const cm = A.compileMotion(def);
        const times = new Set<number>();
        cm.tracks.forEach((t: any) => t.samples.forEach((x: any) => times.add(Math.round(t.at + x.t))));
        let best = -1, T = Math.round(cm.dur / 2);
        for (const t of [...times].sort((a, b) => a - b)) {
          if (t >= cm.dur - 20) continue;
          let dev = 0;
          for (const tr of cm.tracks) {
            const lt = t - tr.at;
            if (lt < 0 || lt > tr.dur) continue;
            let x = tr.samples[0];
            for (const q of tr.samples) if (q.t <= lt) x = q; else break;
            const v = x.v;
            dev += Math.abs(v.x) + Math.abs(v.y) + Math.abs(v.r) / 8 + Math.abs(v.s - 1) * 8 + Math.abs(v.sx - 1) * 8 + Math.abs(v.sy - 1) * 8 + (1 - v.draw) * 10 + (1 - v.o) * 10;
          }
          if (dev > best) { best = dev; T = t; }
        }
        const svgs = [...document.querySelectorAll('#stage svg')] as SVGSVGElement[];
        for (const s of svgs) {
          A.play(s, def, { reason: 'api', sound: false });
          for (const a of s.getAnimations({ subtree: true })) { a.pause(); a.currentTime = T; }
        }
        await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
        return { T, dur: cm.dur };
      }, s.name);
      // Twin B: same markup, the pose painted from static styles copied off the animated elements.
      // Twin C (control): the same, but elements inside <mask> keep the REST pose, i.e. a mask that did not follow.
      await build(page, s.name, 'stageB');
      await build(page, s.name, 'stageC');
      const copyStyles = (twin: string, skipMasks: boolean) => page.evaluate(([tw, skip]) => {
        const A = [...document.querySelectorAll('#stage svg')] as SVGSVGElement[];
        const B = [...document.querySelectorAll(`#${tw} svg`)] as SVGSVGElement[];
        let animated = 0, inMask = 0, mismatch = 0;
        A.forEach((sa, k) => {
          const ea = [...sa.querySelectorAll('*')] as SVGElement[];
          const eb = [...B[k].querySelectorAll('*')] as SVGElement[];
          if (ea.length !== eb.length) { mismatch++; return; }
          ea.forEach((e, i) => {
            if (!e.getAnimations().length) return;
            animated++;
            if (e.closest('mask')) inMask++;
            if (skip && e.closest('mask')) return;
            const cs = getComputedStyle(e);
            const t = eb[i] as SVGElement;
            t.style.transform = cs.transform;
            t.style.opacity = cs.opacity;
            if (cs.strokeDasharray && cs.strokeDasharray !== 'none') { t.style.strokeDasharray = cs.strokeDasharray; t.style.strokeDashoffset = cs.strokeDashoffset; }
          });
        });
        return { animated, inMask, mismatch };
      }, [twin, skipMasks] as const);
      const copied = await copyStyles('stageB', false);
      await copyStyles('stageC', true);
      await settle(page);
      const A = await row.screenshot();
      const Bs = await page.locator('#stageB').screenshot();
      const Cs = await page.locator('#stageC').screenshot();
      const blockPx = Math.round(4 * (await page.evaluate(() => devicePixelRatio)));
      const maskCmp = await comparePng(page, A, Bs, 32, 1, blockPx);
      const control = copied.inMask > 0 ? await comparePng(page, A, Cs, 32, 1, blockPx) : null;
      const moved = await comparePng(page, S, A); // the paused pose must differ from rest, or the test proves nothing

      if (maskCmp.blockDiffs > MASK_MAX_BLOCKS || restCmp.ratio > REST_MAX_RATIO) {
        const dir = path.join(ROOT, 'qa/out/crossbrowser/diffs', info.project.name);
        fs.mkdirSync(dir, { recursive: true });
        for (const [k, b] of Object.entries({ static: S, afterPlay: P, midAnimated: A, midStaticStyles: Bs, midControl: Cs })) fs.writeFileSync(path.join(dir, `${s.name}-${k}.png`), b);
      }
      const ok =
        ink.every((i) => i >= MIN_INK) &&
        rest.count > 0 && rest.leftover === 0 && rest.domSame && Math.abs(rest.maxEnd - rest.compiledDur) <= 2 && rest.compiledDur <= 950 &&
        restCmp.sameSize && restCmp.ratio <= REST_MAX_RATIO &&
        copied.mismatch === 0 && maskCmp.sameSize && maskCmp.blockDiffs <= MASK_MAX_BLOCKS && moved.diffPx > 0;
      record(info, 'sample', {
        icon: s.name,
        why: s.why.join(' '),
        ok,
        ink: ink.map((i) => +i.toFixed(4)),
        animations: rest.count,
        durMs: Math.round(rest.compiledDur),
        endsAtMs: Math.round(rest.maxEnd),
        leftover: rest.leftover,
        domSame: rest.domSame,
        restRawDiffPx: restCmp.rawDiffPx,
        restDiffPx: restCmp.diffPx,
        restMaxChannelDiff: restCmp.maxDiff,
        restRatio: restCmp.ratio,
        midAtMs: mid.T,
        animatedEls: copied.animated,
        animatedInMasks: copied.inMask,
        maskRawDiffPx: maskCmp.rawDiffPx,
        maskDiffPx: maskCmp.diffPx,
        maskMaxChannelDiff: maskCmp.maxDiff,
        maskBlockDiffs: maskCmp.blockDiffs,
        controlBlockDiffs: control ? control.blockDiffs : null,
        movedPx: moved.diffPx,
        pixels: restCmp.w * restCmp.h,
      });

      expect(ink.map((i) => +i.toFixed(4)), 'static render has ink in all 5 variants').toEqual(ink.map((i) => expect.any(Number)));
      for (const i of ink) expect(i).toBeGreaterThanOrEqual(MIN_INK);
      expect(rest.count, 'play() created animations').toBeGreaterThan(0);
      expect(Math.abs(rest.maxEnd - rest.compiledDur), 'animation ends when the compiled motion says').toBeLessThanOrEqual(2);
      expect(rest.compiledDur, 'motion budget').toBeLessThanOrEqual(950);
      expect(rest.leftover, 'no animation left running or holding a value').toBe(0);
      expect(rest.domSame, 'DOM identical before and after play()').toBe(true);
      expect(restCmp.sameSize).toBe(true);
      expect(restCmp.ratio, `rest pose: ${restCmp.diffPx} px differ`).toBeLessThanOrEqual(REST_MAX_RATIO);
      expect(copied.mismatch).toBe(0);
      expect(moved.diffPx, 'paused mid-motion frame differs from rest').toBeGreaterThan(0);
      expect(maskCmp.blockDiffs, `mask follows motion: ${maskCmp.blockDiffs} blocks differ`).toBeLessThanOrEqual(MASK_MAX_BLOCKS);
    });
  }
});

test.describe('all 597 icons x 5 variants (programmatic)', () => {
  test('render, play, finish, return to the DOM they started from', async ({ page }, info) => {
    test.setTimeout(180_000);
    await loadHarness(page);
    const r = await page.evaluate(async (variants) => {
      const A = (window as any).Articon;
      const defs = (window as any).ARTICON_DEFS as any[];
      const host = document.getElementById('bulk')!;
      const res = { icons: defs.length, svgs: 0, animations: 0, maxEndMs: 0, noMotion: [] as string[], overBudget: [] as string[], leftover: [] as string[], domChanged: [] as string[], blank: [] as string[], errors: [] as string[] };
      for (let i = 0; i < defs.length; i += 60) {
        const batch = defs.slice(i, i + 60);
        host.innerHTML = batch.map((d, k) => variants.map((v) => `<span data-n="${d.name}">${A.renderSVG(d, { variant: v, size: 32, uid: `b${i + k}${v}` })}</span>`).join('')).join('');
        const nodes = [...host.querySelectorAll('svg')] as SVGSVGElement[];
        res.svgs += nodes.length;
        for (const s of nodes) {
          const b = s.getBBox();
          if (!(Math.max(b.width, b.height) > 0.5)) res.blank.push(s.getAttribute('data-ac') + '/' + s.getAttribute('data-variant'));
        }
        const before = nodes.map((s) => s.outerHTML);
        const all: Animation[] = [];
        const perIcon = new Map<string, number>();
        nodes.forEach((s) => {
          const def = batch.find((d) => d.name === s.getAttribute('data-ac'))!;
          try { A.play(s, def, { reason: 'api', sound: false }); } catch (e) { res.errors.push(def.name + ': ' + e); }
          const an = s.getAnimations({ subtree: true });
          all.push(...an);
          perIcon.set(def.name, (perIcon.get(def.name) ?? 0) + an.length);
          for (const a of an) res.maxEndMs = Math.max(res.maxEndMs, Number((a.effect as AnimationEffect).getComputedTiming().endTime));
        });
        res.animations += all.length;
        for (const [n, c] of perIcon) if (!c) res.noMotion.push(n);
        for (const a of all) if (Number((a.effect as AnimationEffect).getComputedTiming().endTime) > 950) { res.overBudget.push(host.contains(a.effect!.target as Node) ? 'x' : 'y'); }
        await Promise.race([Promise.all(all.map((a) => a.finished)), new Promise((r) => setTimeout(r, 4000))]);
        await new Promise<void>((r) => requestAnimationFrame(() => r()));
        nodes.forEach((s, k) => {
          if (s.getAnimations({ subtree: true }).length) res.leftover.push(s.getAttribute('data-ac')!);
          if (s.outerHTML !== before[k]) res.domChanged.push(s.getAttribute('data-ac')!);
        });
      }
      host.innerHTML = '';
      return res;
    }, VARIANTS);
    const uniq = (a: string[]) => [...new Set(a)];
    const ok = r.errors.length === 0 && !r.noMotion.length && !r.overBudget.length && !r.leftover.length && !r.domChanged.length && !r.blank.length;
    record(info, 'sweep', { id: 'all-597', ok, icons: r.icons, svgs: r.svgs, animations: r.animations, maxEndMs: Math.round(r.maxEndMs), noMotion: uniq(r.noMotion).length, overBudget: r.overBudget.length, leftover: uniq(r.leftover).length, domChanged: uniq(r.domChanged).length, blank: r.blank.length, errors: r.errors.length });
    expect(r.errors).toEqual([]);
    expect(r.blank, 'every svg paints something').toEqual([]);
    expect(uniq(r.noMotion), 'every icon animates').toEqual([]);
    expect(r.overBudget).toEqual([]);
    expect(uniq(r.leftover)).toEqual([]);
    expect(uniq(r.domChanged)).toEqual([]);
    expect(r.svgs).toBe(r.icons * 5);
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('system preference: play() and triggers create no animation; output equals the static frame', async ({ page }, info) => {
    test.setTimeout(120_000);
    await loadHarness(page);
    const r = await page.evaluate(async () => {
      const A = (window as any).Articon;
      const defs = (window as any).ARTICON_DEFS as any[];
      const out = { matches: matchMedia('(prefers-reduced-motion: reduce)').matches, allowed: false, icons: defs.length, animationsFromPlay: 0, animationsFromHover: 0, animationsFromFocus: 0, domChanged: 0, overrideFullPlays: 0, overrideReduceHolds: 0 };
      const host = document.getElementById('bulk')!;
      for (const d of defs) {
        host.innerHTML = `<button type="button">${A.renderSVG(d, { size: 32, uid: 'rm' })}</button>`;
        const btn = host.firstElementChild as HTMLElement;
        const svg = btn.querySelector('svg')!;
        const before = svg.outerHTML;
        A.attach(svg, d, { animate: 'hover' });
        A.play(svg, d, { reason: 'api', sound: false });
        out.animationsFromPlay += svg.getAnimations({ subtree: true }).length;
        btn.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
        out.animationsFromHover += svg.getAnimations({ subtree: true }).length;
        btn.focus();
        out.animationsFromFocus += svg.getAnimations({ subtree: true }).length;
        if (svg.outerHTML !== before) out.domChanged++;
      }
      // In-product overrides beat the system value in both directions.
      const d0 = defs.find((d) => d.name === 'bell');
      host.innerHTML = A.renderSVG(d0, { size: 32, uid: 'ov' });
      const sv = host.querySelector('svg')!;
      A.setMotionPreference('full');
      A.play(sv, d0, { reason: 'api', sound: false });
      out.overrideFullPlays = sv.getAnimations({ subtree: true }).length;
      A.cancelMotion(sv);
      A.setMotionPreference('reduce');
      A.play(sv, d0, { reason: 'api', sound: false });
      out.overrideReduceHolds = sv.getAnimations({ subtree: true }).length;
      A.setMotionPreference('system');
      out.allowed = A.motionAllowed ? A.motionAllowed() : false;
      host.innerHTML = '';
      return out;
    });
    // Pixel check on a few icons: output after play() under reduced motion equals the static frame.
    const pix: { icon: string; diffPx: number }[] = [];
    for (const n of ['bell', 'trash', 'loader', 'user-plus', 'shield-check', 'heart']) {
      await build(page, n);
      await settle(page);
      const S = await page.locator('#stage').screenshot();
      await page.evaluate((nm) => {
        const A = (window as any).Articon;
        const def = (window as any).ARTICON_DEFS.find((d: any) => d.name === nm);
        document.querySelectorAll('#stage svg').forEach((s) => A.play(s, def, { reason: 'api', sound: false }));
      }, n);
      await page.waitForTimeout(150);
      const P = await page.locator('#stage').screenshot();
      pix.push({ icon: n, diffPx: (await comparePng(page, S, P)).diffPx });
    }
    const ok = r.matches && r.animationsFromPlay === 0 && r.animationsFromHover === 0 && r.animationsFromFocus === 0 && r.domChanged === 0 && r.overrideFullPlays > 0 && r.overrideReduceHolds === 0 && pix.every((p) => p.diffPx === 0);
    record(info, 'reduced-motion', { id: 'system-reduce', ok, emulated: r.matches, icons: r.icons, animationsFromPlay: r.animationsFromPlay, animationsFromHover: r.animationsFromHover, animationsFromFocus: r.animationsFromFocus, domChanged: r.domChanged, overrideFullAnimates: r.overrideFullPlays > 0, overrideReduceSilent: r.overrideReduceHolds === 0, pixelDiffPx: pix.map((p) => p.diffPx).join(',') });
    expect(r.matches, 'reduced-motion emulation is active').toBe(true);
    expect(r.animationsFromPlay).toBe(0);
    expect(r.animationsFromHover).toBe(0);
    expect(r.animationsFromFocus).toBe(0);
    expect(r.domChanged).toBe(0);
    expect(r.overrideFullPlays, 'motion: "full" overrides the system preference').toBeGreaterThan(0);
    expect(r.overrideReduceHolds, 'motion: "reduce" holds').toBe(0);
    for (const p of pix) expect(p.diffPx, `${p.icon}: output equals the static frame`).toBe(0);
  });
});
