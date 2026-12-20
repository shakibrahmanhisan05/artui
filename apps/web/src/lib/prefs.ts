// S-00 preferences in localStorage `artui:prefs`. Phase 1 uses theme.mode only.
export type Mode = 'light' | 'dark' | 'system';
export interface Prefs {
  sound?: boolean;
  motion?: 'auto' | 'reduce';
  lowData?: boolean | null;
  theme?: { palette?: string; mode?: Mode };
}
const KEY = 'artui:prefs';
export function readPrefs(): Prefs {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Prefs; } catch { return {}; }
}
export function writePrefs(patch: Prefs): void {
  try { localStorage.setItem(KEY, JSON.stringify({ ...readPrefs(), ...patch })); } catch { /* private mode: keep in-memory only */ }
}
export function applyMode(mode: Mode): void {
  document.documentElement.dataset.mode = mode;
}
