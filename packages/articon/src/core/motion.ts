import type { Ease, IconDef, PartDef, Props, Seg, Track } from './types';

/** Rest pose. Every track starts here and must end visually identical to it. */
export const REST: Required<Props> = { x: 0, y: 0, r: 0, s: 1, sx: 1, sy: 1, draw: 1, o: 1 };
const KEYS = Object.keys(REST) as (keyof Props)[];
const FRAME_MS = 1000 / 60;
const SPRING_DT = 1 / 1000;
const SPRING_CAP_MS = 1100;

function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const e = sx(t) - x;
      if (Math.abs(e) < 1e-6) break;
      const d = dx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= e / d;
    }
    return sy(Math.min(1, Math.max(0, t)));
  };
}

export const EASES: Record<Ease, (t: number) => number> = {
  out: bezier(0.2, 0.8, 0.25, 1),
  in: bezier(0.5, 0, 0.85, 0.35),
  inOut: bezier(0.6, 0, 0.35, 1),
  mech: bezier(0.75, 0, 0.2, 1),
  lin: (t) => t,
  snap: bezier(0.3, 0, 0, 1),
};
export const EASE_CSS: Record<Ease, string> = {
  out: 'cubic-bezier(.2,.8,.25,1)',
  in: 'cubic-bezier(.5,0,.85,.35)',
  inOut: 'cubic-bezier(.6,0,.35,1)',
  mech: 'cubic-bezier(.75,0,.2,1)',
  lin: 'linear',
  snap: 'cubic-bezier(.3,0,0,1)',
};

type Pose = Required<Props>;
const full = (p?: Props): Pose => ({ ...REST, ...(p ?? {}) });
const lerp = (a: Pose, b: Pose, u: number): Pose => {
  const o = {} as Pose;
  for (const k of KEYS) o[k] = b[k] + (a[k] - b[k]) * u;
  return o;
};

export interface Sample { t: number; v: Pose }
export interface CompiledTrack {
  p: string;
  at: number;
  dur: number;
  samples: Sample[];
  /** End time (ms, relative to trigger) of each segment — used to sync sound transients. */
  segEnds: number[];
  usesTransform: boolean;
  usesDraw: boolean;
  usesOpacity: boolean;
}

/** Simulate a track into ~60fps samples. Springs use mass 1, stiffness k, damping c. */
export function sampleTrack(tr: Track): CompiledTrack {
  let cur: Pose = { ...REST };
  let t = 0;
  const samples: Sample[] = [{ t: 0, v: { ...REST } }];
  const segEnds: number[] = [];
  for (const seg of tr.seq) {
    const to = full(seg.to);
    if (seg.k != null) {
      const k = seg.k, c = seg.c ?? 2 * Math.sqrt(k) * 0.5;
      let x = 1, v = 0, el = 0, next = FRAME_MS;
      // integrate normalized displacement x (1 → 0)
      while (el < SPRING_CAP_MS) {
        const a = -k * x - c * v;
        v += a * SPRING_DT;
        x += v * SPRING_DT;
        el += SPRING_DT * 1000;
        if (el >= next) {
          samples.push({ t: t + el, v: lerp(cur, to, x) });
          next += FRAME_MS;
        }
        // Perceptual settle: <1.2% of the travel remains (≤0.04u / ≤0.2° for typical icon moves) → snap to rest.
        if (Math.abs(x) < 0.012 && Math.abs(v) < 0.25) break;
      }
      t += el;
      samples.push({ t, v: { ...to } });
    } else {
      const ms = seg.ms ?? 200;
      const ease = EASES[seg.e ?? 'out'];
      const n = Math.max(2, Math.round(ms / FRAME_MS));
      for (let i = 1; i <= n; i++) samples.push({ t: t + (ms * i) / n, v: lerp(to, cur, ease(i / n)) });
      t += ms;
    }
    cur = to;
    segEnds.push((tr.at ?? 0) + t);
  }
  const used = (k: keyof Props) => samples.some((s) => Math.abs(s.v[k] - REST[k]) > 1e-6);
  return {
    p: tr.p,
    at: tr.at ?? 0,
    dur: t,
    samples,
    segEnds,
    usesTransform: (['x', 'y', 'r', 's', 'sx', 'sy'] as const).some(used),
    usesDraw: used('draw'),
    usesOpacity: used('o'),
  };
}

export function findPart(parts: PartDef[], id: string): PartDef | undefined {
  for (const p of parts) {
    if (p.id === id) return p;
    const k = p.kids && findPart(p.kids, id);
    if (k) return k;
  }
}

const f3 = (n: number) => +n.toFixed(3);
export function transformOf(v: Pose, o: [number, number]): string {
  const sx = v.s * v.sx, sy = v.s * v.sy; // negative scale allowed (2D flap flips)
  return `translate(${f3(o[0] + v.x)}px,${f3(o[1] + v.y)}px) rotate(${f3(v.r)}deg) scale(${f3(sx)},${f3(sy)}) translate(${f3(-o[0])}px,${f3(-o[1])}px)`;
}

export interface CompiledMotion { tracks: (CompiledTrack & { o: [number, number] })[]; dur: number }
const cache = new WeakMap<IconDef, CompiledMotion>();

export function compileMotion(def: IconDef): CompiledMotion {
  const hit = cache.get(def);
  if (hit) return hit;
  const tracks = def.motion.tracks.map((tr) => {
    const part = findPart(def.parts, tr.p);
    return { ...sampleTrack(tr), o: (part?.o ?? [12, 12]) as [number, number] };
  });
  const out = { tracks, dur: Math.max(0, ...tracks.map((t) => t.at + t.dur)) };
  cache.set(def, out);
  return out;
}

const running = new WeakMap<Element, Animation[]>();

export function isPlaying(svg: Element): boolean {
  const a = running.get(svg);
  return !!a && a.some((x) => x.playState === 'running' || x.pending);
}

export function cancelMotion(svg: Element) {
  running.get(svg)?.forEach((a) => a.cancel());
  running.delete(svg);
}

/** Directly owned paths of a part group (not its kids). */
function ownPaths(g: Element): Element[] {
  const out: Element[] = [];
  for (const c of Array.from(g.children)) {
    if (c.tagName.toLowerCase() === 'path') out.push(c);
    else if (c.tagName.toLowerCase() === 'g' && !c.hasAttribute('data-p') && !c.hasAttribute('data-ps'))
      for (const cc of Array.from(c.children)) if (cc.tagName.toLowerCase() === 'path') out.push(cc);
  }
  return out;
}

/** Play the icon's motion once on a rendered <svg>. Returns the created animations. */
export function playMotion(svg: Element, def: IconDef): Animation[] {
  if (typeof (svg as any).animate !== 'function') return []; // static fallback
  const cm = compileMotion(def);
  cancelMotion(svg);
  const anims: Animation[] = [];
  for (const tr of cm.tracks) {
    if (!tr.dur) continue;
    const timing: KeyframeAnimationOptions = { duration: tr.dur, delay: tr.at, easing: 'linear', fill: 'none', iterations: 1 };
    const offs = tr.samples.map((s) => Math.min(1, s.t / tr.dur));
    const groups = Array.from(svg.querySelectorAll(`[data-p="${tr.p}"]`));
    if (tr.usesTransform || tr.usesOpacity) {
      const kf = tr.samples.map((s, i) => {
        const k: Keyframe = { offset: offs[i] };
        if (tr.usesTransform) k.transform = transformOf(s.v, tr.o);
        if (tr.usesOpacity) k.opacity = Math.min(1, Math.max(0, s.v.o));
        return k;
      });
      for (const g of groups) anims.push(g.animate(kf, timing));
    }
    if (tr.usesDraw) {
      const kf = tr.samples.map((s, i) => {
        const d = Math.min(1, Math.max(0, s.v.draw));
        return { offset: offs[i], strokeDasharray: '1 1', strokeDashoffset: String(f3(1 - d)), opacity: d < 0.04 ? 0 : 1 } as Keyframe;
      });
      const owners = [...groups, ...Array.from(svg.querySelectorAll(`[data-ps="${tr.p}"]`))];
      for (const g of owners) for (const path of ownPaths(g)) anims.push(path.animate(kf, timing));
    }
  }
  running.set(svg, anims);
  return anims;
}
