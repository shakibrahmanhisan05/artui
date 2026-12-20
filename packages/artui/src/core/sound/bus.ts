/**
 * ArtUI interface sound bus. Original synthesized cues (no samples, no Articon voices).
 * Off by default · explicit opt-in · one shared AudioContext · never before a user gesture ·
 * never queued · one cue per DOM event · throttled per key and globally · never the only feedback.
 */
import type { SoundPolicy } from '../theme/types';

export type Cue = 'tap' | 'select' | 'toggle-on' | 'toggle-off' | 'open' | 'close' | 'navigate' | 'success' | 'error' | 'warning' | 'drop' | 'complete' | 'delete';
export const CUES: Cue[] = ['tap', 'select', 'toggle-on', 'toggle-off', 'open', 'close', 'navigate', 'success', 'error', 'warning', 'drop', 'complete', 'delete'];
/** Cues allowed under the 'essential' policy (outcome feedback only). */
export const ESSENTIAL_CUES: Cue[] = ['success', 'error', 'complete'];

export interface SoundConfig { enabled: boolean; volume: number }
let cfg: SoundConfig = { enabled: false, volume: 0.5 };
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
const subs = new Set<(c: SoundConfig) => void>();
export const getSoundConfig = (): Readonly<SoundConfig> => cfg;
export function configureSound(p: Partial<SoundConfig>) {
  const next = { ...cfg, ...p, volume: Math.min(1, Math.max(0, p.volume ?? cfg.volume)) };
  if (next.enabled === cfg.enabled && next.volume === cfg.volume) return cfg;
  cfg = next;
  subs.forEach((f) => f(cfg));
  return cfg;
}
export const setSoundEnabled = (enabled: boolean) => configureSound({ enabled });
export const setSoundVolume = (volume: number) => configureSound({ volume });
export function subscribeSound(fn: (c: SoundConfig) => void) { subs.add(fn); return () => { subs.delete(fn); }; }
export const resetSound = () => { cfg = { enabled: false, volume: 0.5 }; subs.forEach((f) => f(cfg)); lastKey.clear(); recent.length = 0; try { (ctx as any)?.close?.(); } catch { /* */ } ctx = null; master = null; };

// ── shared context ───────────────────────────────────────────────────────────
const seenEvents = new WeakSet<object>();
const lastKey = new Map<string, number>();
const recent: number[] = [];
export const LIMITS = { perKeyMs: 90, windowMs: 800, maxPerWindow: 10, repeatGain: 0.72, maxPan: 0.3 };
export const soundState = () => ({ created: !!ctx, state: ctx?.state ?? 'none' });

function activated() {
  if (typeof navigator === 'undefined') return false;
  const ua = (navigator as any).userActivation;
  return ua ? !!ua.hasBeenActive : true;
}
function ensure(): AudioContext | null {
  if (ctx) return ctx;
  if (typeof window === 'undefined' || !activated()) return null;
  const AC = (window as any).AudioContext || (window as any).webkitAudioContext;
  if (!AC) return null;
  ctx = new AC({ latencyHint: 'interactive' }) as AudioContext;
  const lim = ctx.createDynamicsCompressor();
  lim.threshold.value = -18; lim.ratio.value = 10; lim.attack.value = 0.002; lim.release.value = 0.1;
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(lim).connect(ctx.destination);
  return ctx;
}
/** Call inside the click handler of a visible "Sound" control to unlock audio. */
export function unlockSound() { const c = ensure(); if (c && c.state !== 'running') void c.resume(); return !!c; }

// ── voices (original recipes: FM, filtered noise, short tone pairs) ─────────
type V = (c: AudioContext, out: AudioNode, t: number) => number;
const env = (p: AudioParam, t: number, peak: number, a: number, d: number) => { p.setValueAtTime(0.0001, t); p.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a); p.exponentialRampToValueAtTime(0.0001, t + a + d); };
const tone = (c: AudioContext, out: AudioNode, t: number, type: OscillatorType, f0: number, f1: number, peak: number, a: number, d: number, glide = 0.05) => {
  const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + glide);
  const g = c.createGain(); env(g.gain, t, peak, a, d); o.connect(g).connect(out); o.start(t); o.stop(t + a + d + 0.02); return t + a + d;
};
let noiseBuf: AudioBuffer | null = null;
const noise = (c: AudioContext, out: AudioNode, t: number, type: BiquadFilterType, f0: number, f1: number, q: number, peak: number, a: number, d: number) => {
  if (!noiseBuf) { noiseBuf = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate); const ch = noiseBuf.getChannelData(0); let s = 7; for (let i = 0; i < ch.length; i++) { s = (s * 48271) % 2147483647; ch[i] = (s / 2147483647) * 2 - 1; } }
  const n = c.createBufferSource(); n.buffer = noiseBuf;
  const f = c.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + a + d);
  const g = c.createGain(); env(g.gain, t, peak, a, d); n.connect(f).connect(g).connect(out); n.start(t); n.stop(t + a + d + 0.02); return t + a + d;
};
const fmBell = (c: AudioContext, out: AudioNode, t: number, f: number, peak: number, d: number) => {
  const car = c.createOscillator(); car.frequency.value = f;
  const mod = c.createOscillator(); mod.frequency.value = f * 3.5;
  const mg = c.createGain(); mg.gain.setValueAtTime(f * 1.2, t); mg.gain.exponentialRampToValueAtTime(1, t + d);
  mod.connect(mg).connect(car.frequency);
  const g = c.createGain(); env(g.gain, t, peak, 0.004, d); car.connect(g).connect(out);
  car.start(t); mod.start(t); car.stop(t + d + 0.05); mod.stop(t + d + 0.05); return t + d;
};
const VOICES: Record<Cue, V> = {
  tap: (c, o, t) => { noise(c, o, t, 'highpass', 2400, 2400, 0.7, 0.08, 0.001, 0.008); return tone(c, o, t, 'sine', 1150, 880, 0.12, 0.002, 0.03, 0.03); },
  select: (c, o, t) => { tone(c, o, t, 'sine', 660, 660, 0.1, 0.003, 0.05); return tone(c, o, t + 0.035, 'sine', 990, 990, 0.08, 0.003, 0.06); },
  'toggle-on': (c, o, t) => tone(c, o, t, 'triangle', 520, 800, 0.12, 0.003, 0.07, 0.05),
  'toggle-off': (c, o, t) => tone(c, o, t, 'triangle', 720, 450, 0.1, 0.003, 0.07, 0.05),
  open: (c, o, t) => noise(c, o, t, 'bandpass', 420, 1700, 1.6, 0.12, 0.05, 0.09),
  close: (c, o, t) => noise(c, o, t, 'bandpass', 1500, 480, 1.6, 0.1, 0.03, 0.08),
  navigate: (c, o, t) => { tone(c, o, t, 'sine', 880, 880, 0.08, 0.004, 0.05); return tone(c, o, t + 0.045, 'sine', 1175, 1175, 0.05, 0.004, 0.06); },
  success: (c, o, t) => { tone(c, o, t, 'triangle', 523, 523, 0.09, 0.004, 0.07); tone(c, o, t + 0.06, 'triangle', 659, 659, 0.09, 0.004, 0.07); return tone(c, o, t + 0.12, 'triangle', 784, 784, 0.1, 0.004, 0.14); },
  complete: (c, o, t) => fmBell(c, o, t, 784, 0.12, 0.42),
  error: (c, o, t) => { tone(c, o, t, 'sine', 330, 330, 0.14, 0.004, 0.09); return tone(c, o, t + 0.1, 'sine', 311, 311, 0.13, 0.004, 0.12); },
  warning: (c, o, t) => { const end = tone(c, o, t, 'triangle', 440, 440, 0.11, 0.004, 0.1); tone(c, o, t + 0.09, 'triangle', 440, 440, 0.07, 0.004, 0.08); return end + 0.09; },
  drop: (c, o, t) => { noise(c, o, t, 'lowpass', 500, 200, 0.7, 0.1, 0.002, 0.05); return tone(c, o, t, 'sine', 150, 90, 0.18, 0.003, 0.09, 0.08); },
  delete: (c, o, t) => noise(c, o, t, 'lowpass', 1100, 180, 0.9, 0.12, 0.004, 0.12),
};

export interface CueOptions {
  /** The DOM/React event that caused the cue: guarantees one cue per event across nested components. */
  event?: { nativeEvent?: Event } | Event | null;
  /** Throttle key (defaults to the cue name). */
  key?: string;
  /** Theme-level policy (ThemeRoot passes this). */
  policy?: SoundPolicy;
  /** Horizontal pan −1..1 (clamped to ±0.3). */
  pan?: number;
}

/** Play a UI cue. Returns false when skipped. */
export function cue(name: Cue, o: CueOptions = {}): boolean {
  if (!cfg.enabled || cfg.volume <= 0) return false;
  const policy = policyFromEvent(o.event) ?? o.policy ?? 'optional';
  if (policy === 'silent' || (policy === 'essential' && !ESSENTIAL_CUES.includes(name))) return false;
  const ev = o.event ? ((o.event as any).nativeEvent ?? o.event) : null;
  if (ev && typeof ev === 'object') { if (seenEvents.has(ev)) return false; seenEvents.add(ev); }
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const key = o.key ?? name;
  const last = lastKey.get(key);
  if (last !== undefined && now - last < LIMITS.perKeyMs) return false;
  while (recent.length && now - recent[0] > LIMITS.windowMs) recent.shift();
  if (recent.length >= LIMITS.maxPerWindow) return false;
  const c = ensure();
  if (!c || !master) return false;
  if (c.state !== 'running') { void c.resume(); return false; } // drop, never queue
  lastKey.set(key, now);
  const g = c.createGain();
  g.gain.value = Math.pow(LIMITS.repeatGain, recent.length);
  recent.push(now);
  let out: AudioNode = g;
  if (o.pan && typeof c.createStereoPanner === 'function') { const p = c.createStereoPanner(); p.pan.value = Math.max(-LIMITS.maxPan, Math.min(LIMITS.maxPan, o.pan)); g.connect(p).connect(master); } else g.connect(master);
  master.gain.setTargetAtTime(cfg.volume * 0.8, c.currentTime, 0.01);
  const end = VOICES[name](c, out, c.currentTime + 0.004);
  setTimeout(() => g.disconnect(), Math.max(60, (end - c.currentTime) * 1000 + 80));
  return true;
}

function policyFromEvent(e: CueOptions['event']): SoundPolicy | undefined {
  const ev = e ? ((e as any).nativeEvent ?? e) : null;
  const t = ev?.target as Element | undefined;
  const v = t?.closest?.('[data-aui-sound]')?.getAttribute('data-aui-sound');
  return v === 'off' ? 'silent' : v === 'inherit' || !v ? undefined : (v as SoundPolicy);
}

/**
 * Bridge to Articon so one visible toggle controls both libraries and motion preferences agree.
 * Pass Articon's own public config functions (from '@tarunno/articon' or '@tarunno/articon/react').
 */
export interface ArticonConfigAPI {
  configure: (p: { sound?: { enabled?: boolean; volume?: number } }) => unknown;
  subscribe: (fn: (c: { sound: { enabled: boolean; volume: number } }) => void) => () => void;
  getConfig: () => { sound: { enabled: boolean; volume: number } };
  setMotionPreference?: (m: 'system' | 'reduce' | 'full') => unknown;
}
export function linkArticon(api: ArticonConfigAPI): () => void {
  let guard = false;
  const sync = (from: 'artui' | 'articon') => {
    if (guard) return;
    guard = true;
    try {
      if (from === 'artui') api.configure({ sound: { enabled: cfg.enabled, volume: cfg.volume } });
      else { const a = api.getConfig().sound; configureSound({ enabled: a.enabled, volume: a.volume }); }
    } finally { guard = false; }
  };
  sync('artui');
  const off1 = subscribeSound(() => sync('artui'));
  const off2 = api.subscribe(() => sync('articon'));
  return () => { off1(); off2(); };
}
