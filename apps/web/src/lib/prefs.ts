// S-00 preferences in localStorage `artui:prefs`, shown in the header Display menu (S-01).
// `volume` (0–100) is the Display menu's Volume slider; S-00's JSON lists no field for it ⟦ASK: prefs_volume⟧.
export type Mode = 'light' | 'dark' | 'system';
export interface Prefs {
  sound?: boolean;
  volume?: number;
  motion?: 'auto' | 'reduce';
  lowData?: boolean | null;
  theme?: { palette?: string; mode?: Mode };
}
const KEY = 'artui:prefs';
/** Fired on `window` after every write, so islands on the same page follow the Display menu. */
export const PREFS_EVENT = 'artui:prefs';
let memory: Prefs = {};
export function readPrefs(): Prefs {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Prefs; } catch { return memory; }
}
export function writePrefs(patch: Prefs): void {
  const next = { ...readPrefs(), ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { memory = next; /* private mode: keep in-memory only */ }
  try { window.dispatchEvent(new CustomEvent(PREFS_EVENT, { detail: next })); } catch { /* SSR */ }
}
export function applyMode(mode: Mode): void {
  document.documentElement.dataset.mode = mode;
}
/** S-00 low-data: on by default on `/bn*` and with Save-Data, unless the visitor chose otherwise. */
/** The mode the page shows now: the stored choice, or the system's when it is 'system'. */
export function shownMode(): 'light' | 'dark' {
  const m = document.documentElement.dataset.mode;
  if (m === 'light' || m === 'dark') return m;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function lowDataOn(p: Prefs = readPrefs()): boolean {
  if (typeof p.lowData === 'boolean') return p.lowData;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  return location.pathname === '/bn' || location.pathname.startsWith('/bn/') || nav.connection?.saveData === true;
}
