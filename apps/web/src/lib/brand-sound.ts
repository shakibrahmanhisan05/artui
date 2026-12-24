// Each brand's own voice (BRAND.md §5): the click of a key and the sound of its arrival. Made here from tones and noise,
// no files. Loaded only when sound is on; follows the Display menu's volume.
import type { BrandId } from '../config/brand.ts';
import { DEFAULT_VOLUME } from './display.ts';
import { readPrefs } from './prefs.ts';

let ctx: AudioContext | undefined, out: GainNode | undefined;
function open(): AudioContext | null {
  try {
    ctx ??= new AudioContext({ latencyHint: 'interactive' });
    if (!out) { out = ctx.createGain(); const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 8; lim.attack.value = 0.002; lim.release.value = 0.12; out.connect(lim).connect(ctx.destination); }
    if (ctx.state !== 'running') void ctx.resume();
    out.gain.value = ((readPrefs().volume ?? DEFAULT_VOLUME) / 100) * 0.9;
    return ctx;
  } catch { return null; }
}

/** The instruments. `c` can be an OfflineAudioContext: the kit's sound files are rendered from this same code. */
export function voices(c: BaseAudioContext, to: AudioNode) {
  const env = (t: number, peak: number, a: number, d: number) => { const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); g.connect(to); return g; };
  const tone = (t: number, f0: number, f1: number, peak: number, d: number, type: OscillatorType = 'sine', glide = d, a = 0.002) => { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + glide); o.connect(env(t, peak, a, d)); o.start(t); o.stop(t + a + d + 0.02); };
  let buf: AudioBuffer | undefined;
  const hiss = (t: number, f0: number, f1: number, q: number, peak: number, d: number, type: BiquadFilterType = 'bandpass', a = 0.001) => {
    if (!buf) { buf = c.createBuffer(1, c.sampleRate, c.sampleRate); const ch = buf.getChannelData(0); let s = 11; for (let i = 0; i < ch.length; i++) { s = (s * 48271) % 2147483647; ch[i] = (s / 2147483647) * 2 - 1; } }
    const n = c.createBufferSource(), f = c.createBiquadFilter(); n.buffer = buf; n.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + a + d);
    n.connect(f).connect(env(t, peak, a, d)); n.start(t, (t * 7.3) % 0.9); n.stop(t + a + d + 0.02);
  };
  /** A wooden bar, struck. */
  const bar = (t: number, f: number, peak = 0.16) => { tone(t, f, f, peak, 0.42); tone(t, f * 3.93, f * 3.93, peak * 0.28, 0.09); tone(t, f * 9.2, f * 9.2, peak * 0.08, 0.03); };
  const crease = (t: number, i = 0) => { hiss(t, 5200, 1700, 0.8, 0.5, 0.035); hiss(t + 0.002, 1500, 700, 1.1, 0.35, 0.06); tone(t, 330 * 2 ** (i / 6), 300 * 2 ** (i / 6), 0.16, 0.05, 'triangle'); };
  const knock = (t: number, f = 210, peak = 0.34) => { tone(t, f * 1.5, f, peak, 0.09, 'sine', 0.03); tone(t, f * 3.1, f * 3, peak * 0.4, 0.04); hiss(t, 2600, 1800, 0.7, peak * 0.4, 0.012); };

  const TAP: Record<BrandId, (t: number) => void> = {
    line: (t) => { hiss(t, 2600, 2200, 0.7, 0.16, 0.012, 'highpass'); tone(t, 1150, 880, 0.12, 0.035); },
    folded: (t) => { hiss(t, 4200, 1500, 0.9, 0.34, 0.026); tone(t, 410, 360, 0.1, 0.04, 'triangle'); },
    balloon: (t) => { tone(t, 260, 620, 0.24, 0.07, 'sine', 0.05, 0.006); tone(t + 0.012, 780, 1240, 0.05, 0.045, 'triangle', 0.04, 0.006); },
    ride: (t) => { tone(t, 1780, 1760, 0.16, 0.05); tone(t, 2890, 2880, 0.07, 0.03); hiss(t, 3600, 2800, 0.8, 0.1, 0.008); },
  };
  /** hits: seconds after t when something lands (brand-show.ts), d: how long the show is. */
  const ARRIVE: Record<BrandId, (t: number, hits: number[], d: number) => void> = {
    line: (t, _hits, d) => {
      const strokes = 7; for (let i = 0; i < strokes; i++) { const a = t + (d * i * 0.94) / strokes; hiss(a, i % 2 ? 2300 : 3400, i % 2 ? 3300 : 2200, 0.9, 0.2, d / strokes - 0.03, 'bandpass', 0.02); }
      bar(t + d * 0.95, 293.66, 0.2); bar(t + d * 0.95 + 0.07, 440); bar(t + d * 0.95 + 0.14, 587.33);
    },
    folded: (t, hits, d) => { hits.forEach((h, i) => { hiss(t + h - 0.12, 900, 3800, 0.6, 0.09, 0.1, 'bandpass', 0.03); crease(t + h, i); }); bar(t + d, 587.33); bar(t + d + 0.08, 880); },
    balloon: (t, hits, d) => {
      const pop = t + hits[hits.length - 1]!;
      hits.slice(0, -1).forEach((h, i) => { hiss(t + h, 700 + 260 * i, 1500 + 420 * i, 0.7, 0.2, 0.16, 'bandpass', 0.05); tone(t + h + 0.04, 300 + 90 * i, 520 + 150 * i, 0.07, 0.13, 'triangle', 0.12, 0.03); });
      tone(pop - 0.16, 900, 1900, 0.05, 0.14, 'sawtooth', 0.14, 0.05);
      hiss(pop, 3000, 400, 0.5, 0.95, 0.07, 'lowpass'); tone(pop, 340, 70, 0.5, 0.2, 'sine', 0.09); bar(pop + 0.12, 587.33); bar(pop + 0.19, 739.99); void d;
    },
    ride: (t, hits, d) => { hiss(t, 260, 420, 0.9, 0.16, d, 'bandpass', 0.05); hits.forEach((h, i) => { knock(t + h, 200 + 26 * i, 0.36 - 0.07 * i); bar(t + h, [293.66, 440, 587.33][i % 3]!, 0.13); }); bar(t + d + 0.02, 739.99); bar(t + d + 0.1, 880); },
  };
  /** The big logo on the home page, pressed (brand-toy.ts). */
  const TOY: Record<BrandId, (t: number) => void> = {
    line: (t) => { hiss(t, 2600, 2200, 0.7, 0.2, 0.012, 'highpass'); tone(t, 220, 219, 0.3, 0.5, 'triangle'); tone(t, 440, 438, 0.12, 0.3); bar(t + 0.8, 329.63, 0.12); },
    folded: (t) => { [0, 0.12, 0.24, 0.36].forEach((d, i) => crease(t + d, i)); bar(t + 0.44, 587.33, 0.12); [1.45, 1.57, 1.69].forEach((d, i) => crease(t + d, 3 - i)); },
    balloon: (t) => { hiss(t, 700, 1500, 0.7, 0.16, 0.14, 'bandpass', 0.03); tone(t, 260, 520, 0.12, 0.14, 'triangle', 0.12, 0.01); },
    ride: (t) => { tone(t, 420, 900, 0.1, 0.1, 'sine', 0.09); knock(t + 0.26, 230, 0.24); hiss(t + 0.28, 260, 480, 0.9, 0.16, 0.7, 'bandpass', 0.05); [293.66, 440, 587.33, 739.99].forEach((f, i) => bar(t + 0.34 + 0.17 * i, f, 0.12)); },
  };
  const POP = (t: number) => { hiss(t, 3000, 400, 0.5, 0.95, 0.07, 'lowpass'); tone(t, 340, 70, 0.5, 0.2, 'sine', 0.09); bar(t + 0.36, 587.33, 0.12); };
  return { TAP, ARRIVE, TOY, POP };
}

let v: ReturnType<typeof voices> | undefined;
const mine = () => { const c = open(); if (!c || !out) return null; v ??= voices(c, out); return { c, v }; };
let last = 0;
/** A key was pressed. False when there is nothing to play it with. */
export function tap(id: BrandId): boolean {
  const m = mine(); if (!m) return false;
  if (performance.now() - last < 45) return true;
  last = performance.now(); m.v.TAP[id](m.c.currentTime + 0.003); return true;
}
export function arrive(id: BrandId, hits: number[], d: number): void { const m = mine(); if (m) m.v.ARRIVE[id](m.c.currentTime + 0.01, hits, d); }
export function toy(id: BrandId, pop = false): void { const m = mine(); if (m) (pop ? m.v.POP : m.v.TOY[id])(m.c.currentTime + 0.003); }
