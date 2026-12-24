// The big logo at the end of the home page is a toy, and each brand plays differently (BRAND.md §6). Loaded when it is near.
//   One line: press, the line becomes something else    Folded: press, the strip folds something else
//   Balloon: hold, it grows, and bursts in the end       The ride: press, another ball takes the ride
// Works with a finger, a mouse, Space and Enter. Reduced motion or low data: a press shows the result at once.
import type { BrandId } from '../config/brand.ts';
import { reducedMotion } from './display.ts';
import { lowDataOn, readPrefs } from './prefs.ts';

type Layers = unknown[];
interface Toy { down(t: number): void; up(t: number): void; frame(t: number): { p: Layers; live: boolean; pop?: boolean } }
const calm = () => reducedMotion() || lowDataOn();
const sound = (id: BrandId, pop = false) => { if (readPrefs().sound === true) void import('./brand-sound.ts').then((s) => s.toy(id, pop), () => undefined); };

/** A scene that runs once per press; a press during it starts the next one, from where it stands if `early` says so. */
interface Scene { rest(n: number): Layers; press(n: number, u: number, from: number): Layers }
function pressed(c: Scene, o: { min: number; long: number; still: number; early(u: number): boolean }, tap: () => void): Toy {
  let n = 0, t0 = -99, from = -1, busy = false;
  return {
    down(t) { const u = t - t0; if (busy) { if (u < o.min) return; from = o.early(u) ? n : -1; n++; } t0 = t; busy = true; tap(); },
    up() { /* a press is enough */ },
    frame(t) {
      if (!busy) return { p: c.rest(n), live: false };
      const u = t - t0;
      if (u >= o.long) { busy = false; from = -1; n++; return { p: c.rest(n), live: false }; }
      return { p: c.press(n, calm() ? o.still : u, from), live: true };
    },
  };
}
const TOYS: Record<BrandId, () => Promise<Toy>> = {
  line: async () => { const { C2 } = await import('./brand-toys/line.ts'); return pressed(C2, { min: 0.3, long: 1.75, still: 0.79, early: (u) => u < C2.HOLD }, () => sound('line')); },
  folded: async () => { const { V2 } = await import('./brand-toys/folded.ts'); return pressed(V2, { min: 0.55, long: 2.4, still: 1.3, early: (u) => u < V2.HOLD }, () => sound('folded')); },
  balloon: async () => { const { V3 } = await import('./brand-toys/balloon.ts'); V3.hold.reset(); return { down(t) { V3.hold.down(t); sound('balloon'); }, up(t) { V3.hold.up(t); }, frame: (t) => V3.hold.frame(t) }; },
  ride: async () => { const { V4 } = await import('./brand-toys/ride.ts'); V4.live.reset(); return { down(t) { V4.live.down(t); sound('ride'); }, up() { /* a press is enough */ }, frame: (t) => V4.live.frame(t) }; },
};

/** Puts the brand's toy into `stage`, a <button> with an <svg viewBox="0 0 1000 1000"> in it. Returns what takes it out again. */
export async function mountToy(stage: HTMLElement, id: BrandId): Promise<() => void> {
  const [{ svgStage }, toy] = await Promise.all([import('./brand-toys/draw.ts'), TOYS[id]()]);
  const old = stage.querySelector('svg')!, svg = old.cloneNode(false) as SVGSVGElement;
  const draw = svgStage(svg) as (p: Layers) => void;
  let raf = 0;
  const now = () => performance.now() / 1000;
  const frame = () => { const r = toy.frame(now()); if (r.pop) sound(id, true); draw(r.p); raf = r.live ? requestAnimationFrame(frame) : 0; };
  const go = () => { if (!raf) raf = requestAnimationFrame(frame); };
  frame(); (old.closest('span') ?? old).replaceWith(svg);
  const off = new AbortController(), on = { signal: off.signal };
  const down = () => { toy.down(now()); go(); }, up = () => { toy.up(now()); go(); };
  stage.addEventListener('pointerdown', (e) => { if (e.button) return; try { stage.setPointerCapture(e.pointerId); } catch { /* a synthetic press */ } down(); }, on);
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) stage.addEventListener(type, up, on);
  stage.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); down(); } }, on);
  stage.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') up(); }, on);
  stage.addEventListener('contextmenu', (e) => e.preventDefault(), on); // a long press is part of the balloon
  return () => { off.abort(); cancelAnimationFrame(raf); };
}
