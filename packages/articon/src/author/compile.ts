import type { IconDef, PartDef, SoundEv, Track } from '../core/types';
import { compileMotion, findPart, sampleTrack } from '../core/motion';
import type { Authored } from './kit';
import { clone } from './kit';
import { applyTrim, loadTrims } from './soundTrim';

const TRIMS = loadTrims();

/** Turn an authored icon into the runtime IconDef: mark draw parts, resolve sound sync points, compute duration. */
/** Motion budget: icons should settle within this many ms (prompt: ≈450–950 ms). */
export const MOTION_BUDGET_MS = 950;
const MIN_DAMPING = 12;

/**
 * Normalise springs to the motion budget without changing their character: settle time ≈ 8.9 / c (s),
 * overshoot depends on ζ = c / (2√k). We raise c and scale k by (c'/c)² so ζ (the bounce) is preserved.
 */
function budgetSprings(tracks: Track[]) {
  const scaleAll = (f: number) => tracks.forEach((tr) => tr.seq.forEach((sg) => { if (sg.k != null && sg.c != null) { sg.k *= f * f; sg.c *= f; } }));
  tracks.forEach((tr) => tr.seq.forEach((sg) => { if (sg.k != null && sg.c != null && sg.c < MIN_DAMPING) { const f = MIN_DAMPING / sg.c; sg.k *= f * f; sg.c = MIN_DAMPING; } }));
  for (let i = 0; i < 12; i++) {
    const dur = Math.max(0, ...tracks.map((tr) => { const s = sampleTrack(tr); return s.at + s.dur; }));
    if (dur <= MOTION_BUDGET_MS) break;
    scaleAll(1.08);
  }
  tracks.forEach((tr) => tr.seq.forEach((sg) => { if (sg.k != null) { sg.k = Math.round(sg.k); sg.c = Math.round((sg.c ?? 0) * 10) / 10; } }));
}

/** `o.trim: false` compiles the authored gains untouched (used by the loudness pass to measure the baseline). */
export function compileIcon(a: Authored, o: { trim?: boolean } = {}): IconDef {
  const parts: PartDef[] = clone(a.parts);
  const tracks = clone(a.tracks);
  budgetSprings(tracks);
  const sampled = tracks.map(sampleTrack);
  sampled.forEach((s, i) => {
    if (s.usesDraw) {
      const part = findPart(parts, tracks[i].p);
      if (!part) throw new Error(`${a.name}: draw track on unknown part ${tracks[i].p}`);
      part.dr = 1;
    }
  });
  const resolveAt = (at: number | string): number => {
    if (typeof at === 'number') return at;
    const m = at.match(/^([\w-]+):(\d+)([+-]\d+)?$/);
    if (!m) throw new Error(`${a.name}: bad sound sync "${at}"`);
    const idx = tracks.findIndex((tr) => tr.p === m[1]);
    if (idx < 0) throw new Error(`${a.name}: sound sync references missing track "${m[1]}"`);
    const end = sampled[idx].segEnds[+m[2]];
    if (end == null) throw new Error(`${a.name}: sound sync "${at}" has no such segment`);
    return Math.max(0, Math.round(end + (m[3] ? +m[3] : 0)));
  };
  const resolved: SoundEv[] = a.sound.map((s) => ({ ...s, at: resolveAt(s.at) }));
  const sound: SoundEv[] = o.trim === false ? resolved : applyTrim(resolved, TRIMS[a.name] ?? 0);
  const def: IconDef = {
    name: a.name,
    parts,
    ...(a.cut ? { cut: clone(a.cut) } : {}),
    motion: { trigger: a.trigger ?? 'hover', concept: a.concept, tracks, ...(a.still ? { still: a.still } : {}) },
    sound,
  };
  def.motion.dur = Math.round(compileMotion(def).dur);
  return def;
}
