import type { SoundEv, Voice } from './types';
import { getConfig, subscribe } from './config';

/**
 * One lazily created, shared AudioContext for every icon. Nothing is constructed during SSR,
 * before the user has interacted with the page, or while sound is disabled. Sounds are never
 * queued: if the context is not running at trigger time the sound is dropped, with one exception.
 * A context that is still starting (observed in Firefox, which creates it suspended even inside a click;
 * Safari is expected to behave the same but has not been verified) holds the latest sound for up to
 * GRACE_MS so the very first press is not lost.
 */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;

const recent: number[] = [];
const lastByKey = new WeakMap<object, number>();
let active = 0;

export const AUDIO_LIMITS = { minIntervalMs: 140, windowMs: 700, maxPerWindow: 8, maxVoices: 10, density: 0.7, maxPan: 0.35 };

/**
 * How long the latest sound waits for a still-starting context to reach "running" before it is dropped.
 * Measured in Firefox (headless, Windows): 71 to 96 ms from creation to running when idle, 459 ms with eight
 * browsers running at once. Longer than this and the click that asked for the sound is already history.
 */
export const GRACE_MS = 600;
/** Upper bound on how long a voice's nodes are kept when the audio clock is not advancing (suspended context). */
const MAX_HOLD_MS = 5000;
/** The settings a press was accepted under. A held press plays with these even if the host changes them meanwhile. */
type PressCfg = { volume: number; spatial: boolean };
let waiting: { events: SoundEv[]; key: object; panBias: number; at: number; cfg: PressCfg } | null = null;
const clockMs = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/** Testing hook: inspect whether a context exists without creating one. */
export const audioState = () => ({ created: !!ctx, state: ctx?.state ?? 'none', active });

export function userHasInteracted(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = (navigator as any).userActivation;
  return ua ? !!ua.hasBeenActive : true; // browsers without the API: rely on the gesture-gated call site
}

function getCtor(): (typeof AudioContext) | null {
  if (typeof window === 'undefined') return null;
  return (window as any).AudioContext || (window as any).webkitAudioContext || null;
}

function ensure(): AudioContext | null {
  if (ctx) return ctx;
  const AC = getCtor();
  if (!AC || !userHasInteracted()) return null;
  ctx = new AC({ latencyHint: 'interactive' });
  master = createChain(ctx);
  return ctx;
}

/**
 * The output stage every sound passes through: master gain (starts silent) into a gentle compressor into the
 * destination. Shared by live playback and the offline loudness pass (scripts/sound-measure.ts), so what is
 * measured is what ships.
 */
export function createChain(c: BaseAudioContext): GainNode {
  const comp = c.createDynamicsCompressor();
  comp.threshold.value = -20;
  comp.knee.value = 8;
  comp.ratio.value = 8;
  comp.attack.value = 0.002;
  comp.release.value = 0.12;
  const m = c.createGain();
  m.gain.value = 0;
  m.connect(comp).connect(c.destination);
  return m;
}

/** Call from an explicit user gesture (e.g. the "enable sound" toggle) to warm the context. */
export function unlockAudio(): boolean {
  const c = ensure();
  if (c && c.state !== 'running') void c.resume();
  return !!c;
}

// Turning sound on IS the opt-in gesture. When that happens while the browser still counts the click as
// active, warm the context right there, so the first press afterwards is audible even if the host's switch
// only calls setSoundEnabled(true). Outside a gesture (a saved preference restored at load) nothing is created.
subscribe((c) => {
  if (!c.sound.enabled || typeof navigator === 'undefined') return;
  if ((navigator as any).userActivation?.isActive) unlockAudio();
});

function noiseBuf(c: BaseAudioContext): AudioBuffer {
  if (noise && noise.sampleRate === c.sampleRate) return noise;
  const len = Math.floor(c.sampleRate * 1);
  noise = c.createBuffer(1, len, c.sampleRate);
  const d = noise.getChannelData(0);
  let s = 1234567;
  for (let i = 0; i < len; i++) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    d[i] = (s / 0x7fffffff) * 2 - 1;
  }
  return noise;
}

const T = (ms: number) => ms / 1000;

/** Exponential attack/decay envelope on a gain param. */
function env(g: AudioParam, t: number, peak: number, att: number, dec: number) {
  g.setValueAtTime(0.0001, t);
  g.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + att);
  g.exponentialRampToValueAtTime(0.0001, t + att + dec);
}

function osc(c: BaseAudioContext, type: OscillatorType, f: number, t: number, end: number, f2?: number, glide = 0.03) {
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + glide);
  o.start(t);
  o.stop(end + 0.02);
  return o;
}

function noiseSrc(c: BaseAudioContext, t: number, end: number) {
  const n = c.createBufferSource();
  n.buffer = noiseBuf(c);
  n.loop = true;
  n.start(t, Math.random() * 0.5);
  n.stop(end + 0.02);
  return n;
}

function filt(c: BaseAudioContext, type: BiquadFilterType, f: number, q = 0.8) {
  const b = c.createBiquadFilter();
  b.type = type;
  b.frequency.value = f;
  b.Q.value = q;
  return b;
}

type VoiceFn = (c: BaseAudioContext, out: AudioNode, t: number, ev: SoundEv) => number;

function partials(ratios: number[], amps: number[], defF: number, defD: number, type: OscillatorType = 'sine'): VoiceFn {
  return (c, out, t, ev) => {
    const f = ev.f ?? defF, dec = T(ev.d ?? defD), g = (ev.g ?? 0.5) * 0.5;
    ratios.forEach((r, i) => {
      const end = t + 0.002 + dec / (1 + i * 0.7);
      const o = osc(c, type, f * r, t, end);
      const a = c.createGain();
      env(a.gain, t, g * amps[i], 0.002, dec / (1 + i * 0.7));
      o.connect(a).connect(out);
    });
    return t + dec + 0.01;
  };
}

const VOICES: Record<Voice, VoiceFn> = {
  tick: partials([1, 2.76, 5.4], [1, 0.32, 0.1], 2400, 45),
  glass: partials([1, 2.32, 4.25], [1, 0.3, 0.1], 3000, 140),
  metal: partials([1, 1.5, 2.0, 2.74, 3.76], [1, 0.45, 0.32, 0.2, 0.08], 900, 380),
  wood(c, out, t, ev) {
    const f = ev.f ?? 520, dec = T(ev.d ?? 60), g = (ev.g ?? 0.5) * 0.6;
    const o = osc(c, 'sine', f, t, t + dec + 0.01, f * 0.82, 0.03);
    const a = c.createGain();
    env(a.gain, t, g, 0.002, dec);
    o.connect(a).connect(out);
    const n = noiseSrc(c, t, t + 0.02);
    const bp = filt(c, 'bandpass', f * 2.6, 3);
    const na = c.createGain();
    env(na.gain, t, g * 0.5, 0.001, 0.012);
    n.connect(bp).connect(na).connect(out);
    return t + dec + 0.02;
  },
  rubber(c, out, t, ev) {
    const f = ev.f ?? 170, dec = T(ev.d ?? 90), g = (ev.g ?? 0.5) * 0.7;
    const o = osc(c, 'sine', f, t, t + dec + 0.01, f * 0.7, 0.06);
    const a = c.createGain();
    env(a.gain, t, g, 0.004, dec);
    o.connect(a).connect(out);
    const n = noiseSrc(c, t, t + 0.04);
    const lp = filt(c, 'lowpass', 700);
    const na = c.createGain();
    env(na.gain, t, g * 0.25, 0.003, 0.03);
    n.connect(lp).connect(na).connect(out);
    return t + dec + 0.02;
  },
  paper(c, out, t, ev) {
    const d = T(ev.d ?? 140), g = (ev.g ?? 0.5) * 0.45;
    const n = noiseSrc(c, t, t + d + 0.02);
    const bp = filt(c, 'bandpass', ev.f ?? 3200, 0.7);
    const flutter = c.createGain();
    flutter.gain.value = 0.55;
    const lfo = osc(c, 'square', 34, t, t + d);
    const depth = c.createGain();
    depth.gain.value = 0.45;
    lfo.connect(depth).connect(flutter.gain);
    const a = c.createGain();
    env(a.gain, t, g, 0.012, d);
    n.connect(bp).connect(flutter).connect(a).connect(out);
    return t + d + 0.02;
  },
  air(c, out, t, ev) {
    const d = T(ev.d ?? 200), g = (ev.g ?? 0.5) * 0.4;
    const n = noiseSrc(c, t, t + d + 0.02);
    const bp = filt(c, 'bandpass', ev.f ?? 700, 1.3);
    bp.frequency.setValueAtTime(ev.f ?? 700, t);
    bp.frequency.exponentialRampToValueAtTime(ev.f2 ?? 2200, t + d);
    const a = c.createGain();
    env(a.gain, t, g, d * 0.4, d * 0.6);
    n.connect(bp).connect(a).connect(out);
    return t + d + 0.02;
  },
  digital(c, out, t, ev) {
    const notes = ev.n ?? [0];
    const f = ev.f ?? 880, step = T(ev.d ?? 70), g = (ev.g ?? 0.5) * 0.28;
    const lp = filt(c, 'lowpass', 3600, 0.5);
    lp.connect(out);
    notes.forEach((st, i) => {
      const tt = t + i * step;
      const o = osc(c, 'triangle', f * Math.pow(2, st / 12), tt, tt + step * 1.4);
      const a = c.createGain();
      env(a.gain, tt, g, 0.003, step * 1.3);
      o.connect(a).connect(lp);
    });
    return t + step * (notes.length + 0.5);
  },
  click(c, out, t, ev) {
    const g = (ev.g ?? 0.5) * 0.45;
    const n = noiseSrc(c, t, t + 0.01);
    const hp = filt(c, 'highpass', 1800, 0.7);
    const na = c.createGain();
    env(na.gain, t, g, 0.0008, 0.006);
    n.connect(hp).connect(na).connect(out);
    const o = osc(c, 'sine', ev.f ?? 3200, t, t + 0.02);
    const a = c.createGain();
    env(a.gain, t, g * 0.5, 0.001, 0.012);
    o.connect(a).connect(out);
    return t + 0.03;
  },
  thud(c, out, t, ev) {
    const f = ev.f ?? 110, dec = T(ev.d ?? 110), g = (ev.g ?? 0.5) * 0.8;
    const o = osc(c, 'sine', f, t, t + dec + 0.01, f * 0.6, 0.08);
    const a = c.createGain();
    env(a.gain, t, g, 0.003, dec);
    o.connect(a).connect(out);
    const n = noiseSrc(c, t, t + 0.05);
    const lp = filt(c, 'lowpass', 320);
    const na = c.createGain();
    env(na.gain, t, g * 0.35, 0.002, 0.035);
    n.connect(lp).connect(na).connect(out);
    return t + dec + 0.02;
  },
  pop(c, out, t, ev) {
    const f = ev.f ?? 520, dec = T(ev.d ?? 60), g = (ev.g ?? 0.5) * 0.4;
    const o = osc(c, 'sine', f, t, t + dec + 0.01, ev.f2 ?? f * 1.8, 0.035);
    const a = c.createGain();
    env(a.gain, t, g, 0.003, dec);
    o.connect(a).connect(out);
    return t + dec + 0.02;
  },
  drop(c, out, t, ev) {
    const f = ev.f ?? 900, dec = T(ev.d ?? 70), g = (ev.g ?? 0.5) * 0.35;
    const o = osc(c, 'sine', f, t, t + dec + 0.01, ev.f2 ?? f * 1.9, dec * 0.6);
    const a = c.createGain();
    env(a.gain, t, g, 0.002, dec);
    o.connect(a).connect(out);
    return t + dec + 0.02;
  },
  crackle(c, out, t, ev) {
    const d = T(ev.d ?? 220), g = (ev.g ?? 0.5) * 0.35;
    const bp = filt(c, 'bandpass', ev.f ?? 2600, 1.5);
    bp.connect(out);
    let s = 97;
    const bursts = 7;
    for (let i = 0; i < bursts; i++) {
      s = (s * 16807) % 2147483647;
      const tt = t + (d * (i + (s % 100) / 160)) / bursts;
      const n = noiseSrc(c, tt, tt + 0.008);
      const a = c.createGain();
      env(a.gain, tt, g * (0.4 + (s % 60) / 100), 0.0008, 0.004 + (s % 5) / 1000);
      n.connect(a).connect(bp);
    }
    return t + d + 0.02;
  },
  spark(c, out, t, ev) {
    const g = (ev.g ?? 0.5) * 0.3, d = T(ev.d ?? 70);
    const n = noiseSrc(c, t, t + d);
    const hp = filt(c, 'bandpass', ev.f ?? 4200, 3);
    const a = c.createGain();
    env(a.gain, t, g, 0.001, d);
    n.connect(hp).connect(a).connect(out);
    const o = osc(c, 'sawtooth', 90, t, t + d * 0.7);
    const lp = filt(c, 'lowpass', 900);
    const oa = c.createGain();
    env(oa.gain, t, g * 0.35, 0.002, d * 0.6);
    o.connect(lp).connect(oa).connect(out);
    return t + d + 0.02;
  },
  engine(c, out, t, ev) {
    const d = T(ev.d ?? 260), g = (ev.g ?? 0.5) * 0.3, f = ev.f ?? 55;
    const o = osc(c, 'sawtooth', f, t, t + d, ev.f2 ?? f * 1.4, d * 0.7);
    const lp = filt(c, 'lowpass', 380, 1);
    const a = c.createGain();
    env(a.gain, t, g, d * 0.25, d * 0.75);
    o.connect(lp).connect(a).connect(out);
    return t + d + 0.02;
  },
  pluck(c, out, t, ev) {
    const f = ev.f ?? 440, dec = T(ev.d ?? 260), g = (ev.g ?? 0.5) * 0.35;
    const o = osc(c, 'triangle', f, t, t + dec);
    const lp = filt(c, 'lowpass', 4200, 1);
    lp.frequency.setValueAtTime(4200, t);
    lp.frequency.exponentialRampToValueAtTime(500, t + dec * 0.6);
    const a = c.createGain();
    env(a.gain, t, g, 0.002, dec);
    o.connect(lp).connect(a).connect(out);
    return t + dec + 0.02;
  },
  scratch(c, out, t, ev) {
    const d = T(ev.d ?? 150), g = (ev.g ?? 0.5) * 0.3;
    const bp = filt(c, 'bandpass', ev.f ?? 4600, 1.2);
    bp.connect(out);
    for (let i = 0; i < 3; i++) {
      const tt = t + (d * i) / 3;
      const n = noiseSrc(c, tt, tt + d / 3);
      const a = c.createGain();
      env(a.gain, tt, g * (1 - i * 0.2), d / 9, d / 4.5);
      n.connect(a).connect(bp);
    }
    return t + d + 0.02;
  },
};

/**
 * Play an icon's sound events. `key` identifies the instance for per-icon throttling.
 * Returns true when the sound is scheduled now, or held for up to GRACE_MS while the browser finishes starting
 * audio (then it plays with the settings it was accepted under, or is dropped). Returns false when skipped:
 * disabled, no gesture yet, throttled, over the density caps, or no Web Audio.
 */
export function playSound(events: SoundEv[], key: object, panBias = 0): boolean {
  const cfg = getConfig().sound;
  if (!cfg.enabled || cfg.volume <= 0 || !events.length) return false;
  const now = clockMs();
  const last = lastByKey.get(key);
  if (last != null && now - last < AUDIO_LIMITS.minIntervalMs) return false;
  while (recent.length && now - recent[0] > AUDIO_LIMITS.windowMs) recent.shift();
  if (recent.length >= AUDIO_LIMITS.maxPerWindow || active >= AUDIO_LIMITS.maxVoices) return false;
  const c = ensure();
  if (!c || !master) return false;
  if (c.state !== 'running') {
    // The browser is still starting audio. Keep only the latest sound, only for GRACE_MS; the promise below
    // plays it if the context gets to "running" in time, otherwise it is dropped, never queued.
    // The press was accepted under the current settings, so it keeps them: a host that enables sound for one
    // explicit preview press and switches it off straight away (the site's icon workbench does) must still hear it.
    const mine = (waiting = { events, key, panBias, at: now, cfg: { volume: cfg.volume, spatial: cfg.spatial } });
    const done = () => { if (waiting === mine) waiting = null; };
    c.resume().then(
      () => {
        if (waiting !== mine) return;
        done();
        if (c.state === 'running' && clockMs() - mine.at <= GRACE_MS) start(c, mine.events, mine.key, mine.panBias, mine.cfg);
      },
      done,
    );
    return true;
  }
  start(c, events, key, panBias, { volume: cfg.volume, spatial: cfg.spatial });
  return true;
}

/** Schedule the sound on a running context and keep its nodes only as long as the audio clock needs them. */
function start(c: AudioContext, events: SoundEv[], key: object, panBias: number, cfg: PressCfg): void {
  if (!master) return;
  const now = clockMs();
  while (recent.length && now - recent[0] > AUDIO_LIMITS.windowMs) recent.shift(); // a held press plays up to GRACE_MS later: count only what is recent now
  lastByKey.set(key, now);
  const density = Math.pow(AUDIO_LIMITS.density, recent.length);
  recent.push(now);
  master.gain.setTargetAtTime(cfg.volume * 0.9, c.currentTime, 0.01);
  scheduleEvents(c, master, events, c.currentTime + 0.005, { density, panBias, spatial: cfg.spatial }, (bus, end) => {
    active++;
    const began = clockMs();
    // Clean up by the AUDIO clock, not the wall clock: a context whose clock starts late (slow audio device,
    // loaded machine) must not have its voice disconnected before it has played.
    const release = () => {
      const left = end - c.currentTime;
      if (left > 0.03 && clockMs() - began < MAX_HOLD_MS) return void setTimeout(release, Math.max(50, left * 1000 + 60));
      active = Math.max(0, active - 1);
      bus.disconnect();
    };
    setTimeout(release, Math.max(50, (end - c.currentTime) * 1000 + 60));
  });
}

/**
 * Build the node graph for `events` (bus gain, optional stereo pan, voice) on any audio context, starting at
 * `t0` seconds. `onVoice` runs per event with its bus and end time. Used by `playSound` and by the offline
 * loudness pass.
 */
export function scheduleEvents(
  c: BaseAudioContext,
  dest: AudioNode,
  events: SoundEv[],
  t0: number,
  o: { density: number; panBias: number; spatial: boolean },
  onVoice?: (bus: GainNode, end: number) => void,
): void {
  for (const ev of events) {
    const at = typeof ev.at === 'number' ? ev.at : 0;
    const t = t0 + at / 1000;
    const bus = c.createGain();
    bus.gain.value = o.density;
    let node: AudioNode = bus;
    if (o.spatial && typeof c.createStereoPanner === 'function') {
      const p = c.createStereoPanner();
      const clamp = (v: number) => Math.max(-AUDIO_LIMITS.maxPan, Math.min(AUDIO_LIMITS.maxPan, v + o.panBias));
      const pan = ev.pan ?? 0;
      if (Array.isArray(pan)) {
        p.pan.setValueAtTime(clamp(pan[0]), t);
        p.pan.linearRampToValueAtTime(clamp(pan[1]), t + T(ev.d ?? 150));
      } else p.pan.value = clamp(pan);
      bus.connect(p).connect(dest);
    } else bus.connect(dest);
    const end = VOICES[ev.v](c, node, t, ev);
    onVoice?.(bus, end);
  }
}

export const VOICE_NAMES = Object.keys(VOICES) as Voice[];
