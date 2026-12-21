// The site's Sound setting (Display menu, off by default) drives ArtUI's cue bus in islands that use ArtUI controls.
import { configureSound } from '@tarunno/artui';
import { DEFAULT_VOLUME } from './display.ts';
import { PREFS_EVENT, readPrefs } from './prefs.ts';

export function followSound(): () => void {
  const apply = () => { const p = readPrefs(); configureSound({ enabled: p.sound === true, volume: (p.volume ?? DEFAULT_VOLUME) / 100 }); };
  apply();
  window.addEventListener(PREFS_EVENT, apply);
  return () => window.removeEventListener(PREFS_EVENT, apply);
}
