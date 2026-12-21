// S-01 Display menu → runtime: Articon's global sound/motion config and the <html> data attributes the CSS reads.
// Sound stays off until the visitor turns it on (AC-S01-4); the islands that render Articon icons import this
// module so they follow the menu on the same page (PREFS_EVENT) and across tabs (`storage`).
import { configure, getConfig } from '@tarunno/articon';
import { PREFS_EVENT, readPrefs, lowDataOn, type Prefs } from './prefs.ts';

export const DEFAULT_VOLUME = 60;

export function applyDisplay(p: Prefs = readPrefs()): void {
  configure({
    sound: { enabled: p.sound === true, volume: Math.max(0, Math.min(100, p.volume ?? DEFAULT_VOLUME)) / 100 },
    motion: p.motion === 'reduce' ? 'reduce' : 'system',
  });
  const d = document.documentElement.dataset;
  if (p.motion === 'reduce') d.motion = 'reduce'; else delete d.motion;
  if (lowDataOn(p)) d.lowdata = 'true'; else delete d.lowdata;
  // ArtUI components read data-aui-motion: the menu's Reduce and low-data (S-00: no autoplay) both mean reduced there.
  d.auiMotion = p.motion === 'reduce' || lowDataOn(p) ? 'reduced' : 'auto';
}

type Unlock = () => boolean;
let unlock: Unlock | undefined;
let engine: Promise<Unlock | undefined> | undefined;
/** Fetch the sound engine before the click that needs it: browsers let audio start only inside that click. */
export function loadSound(): Promise<Unlock | undefined> {
  return (engine ??= import('./sound-engine.ts').then((m) => (unlock = m.unlockAudio)).catch(() => { engine = undefined; return undefined; }));
}
/** Resume audio from a click or key press: at once when the engine is here, otherwise as soon as it arrives. */
export function unlockSound(): void {
  if (unlock) unlock(); else void loadSound().then((fn) => fn?.());
}

let wired = false;
/** Apply once per page and keep following later changes. Safe to call from every island. */
export function followDisplay(): void {
  if (wired || typeof window === 'undefined') return;
  wired = true;
  const apply = () => { applyDisplay(); if (getConfig().sound.enabled) void loadSound(); };
  apply();
  // Browsers keep audio locked until a click or key press on the page. With Sound already on (from an earlier
  // visit), warm the audio on that first gesture so hover and focus sounds work from then on.
  const warm = () => { if (getConfig().sound.enabled) unlockSound(); };
  for (const type of ['pointerdown', 'keydown'] as const) window.addEventListener(type, warm, { capture: true, passive: true });
  window.addEventListener(PREFS_EVENT, apply);
  window.addEventListener('storage', (e) => { if (e.key === 'artui:prefs') apply(); });
}

/** Reduced motion from the OS or the Display menu. */
export function reducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return document.documentElement.dataset.motion === 'reduce' || matchMedia('(prefers-reduced-motion: reduce)').matches;
}
