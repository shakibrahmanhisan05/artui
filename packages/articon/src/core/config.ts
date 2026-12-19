/** Global, shared runtime configuration. Sound is OFF until the user opts in. */
export type MotionPreference = 'system' | 'reduce' | 'full';

export interface ArticonConfig {
  sound: {
    enabled: boolean;
    /** 0..1 master volume. */
    volume: number;
    /** Subtle stereo panning that follows moving parts. Mono-safe when off. */
    spatial: boolean;
    /** Also play sounds on hover/focus (default: press/click and play() only). */
    onHover: boolean;
  };
  /** 'system' follows prefers-reduced-motion; 'reduce'/'full' are explicit in-product overrides. */
  motion: MotionPreference;
}

type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? Partial<T[K]> : T[K] };

const DEFAULTS: ArticonConfig = {
  sound: { enabled: false, volume: 0.6, spatial: true, onHover: false },
  motion: 'system',
};

let cfg: ArticonConfig = structuredCloneSafe(DEFAULTS);
const subs = new Set<(c: ArticonConfig) => void>();

function structuredCloneSafe<T>(v: T): T {
  return JSON.parse(JSON.stringify(v));
}

export const getConfig = (): Readonly<ArticonConfig> => cfg;

export function configure(patch: DeepPartial<ArticonConfig>): ArticonConfig {
  cfg = {
    sound: { ...cfg.sound, ...(patch.sound ?? {}) },
    motion: patch.motion ?? cfg.motion,
  };
  cfg.sound.volume = Math.min(1, Math.max(0, Number(cfg.sound.volume) || 0));
  subs.forEach((fn) => fn(cfg));
  return cfg;
}

export const setSoundEnabled = (enabled: boolean) => configure({ sound: { enabled } });
export const setVolume = (volume: number) => configure({ sound: { volume } });
export const setSpatialAudio = (spatial: boolean) => configure({ sound: { spatial } });
export const setMotionPreference = (motion: MotionPreference) => configure({ motion });
/** Restore defaults (sound off, motion follows system). Mainly for tests. */
export const resetConfig = () => configure(structuredCloneSafe(DEFAULTS));

/** Subscribe to changes, e.g. to persist preferences in the host app's own settings store. */
export function subscribe(fn: (c: ArticonConfig) => void): () => void {
  subs.add(fn);
  return () => subs.delete(fn);
}

export function prefersReducedMotion(): boolean {
  try {
    return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false;
  } catch {
    return false;
  }
}

/** True when motion may play right now. */
export function motionAllowed(): boolean {
  if (cfg.motion === 'full') return true;
  if (cfg.motion === 'reduce') return false;
  return !prefersReducedMotion();
}
