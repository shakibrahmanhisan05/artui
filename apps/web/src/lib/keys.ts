// Every key on the page goes down when pressed (PRESS-IT.md §4.3): down in 55 ms, held about 100 ms, back in 160 ms
// (styles/keys.css). `:active` alone is too short on a quick tap and never fires for Enter, and iOS ignores it without a
// touch listener, so one delegated listener sets `data-down` for the hold. With sound on, plain keys give ArtUI's quiet
// click; icon keys ([data-icon-key]) play their own icon sound, and the sound key plays its own cue.
import { cue } from '@tarunno/artui';
import { isBrand } from '../config/brand.ts';
import { readPrefs } from './prefs.ts';

const HOLD = 155; // the 55 ms travel plus about 100 ms held down

/** One line keeps ArtUI's own click; the other brands bring theirs (lib/brand-sound.ts, loaded only when sound is on). */
function click(e: Event) {
  const id = document.documentElement.dataset.brand;
  if (!isBrand(id)) cue('tap', { event: e });
  else if (readPrefs().sound === true) void import('./brand-sound.ts').then((s) => s.tap(id), () => cue('tap', { event: e }));
}

function press(key: HTMLElement, e: Event): () => void {
  const t0 = performance.now();
  key.dataset.down = '';
  if (!key.matches('[data-icon-key], [data-sound-key]')) click(e);
  return () => window.setTimeout(() => { delete key.dataset.down; }, Math.max(0, HOLD - (performance.now() - t0)));
}

let wired = false;
export function pressKeys(): void {
  if (wired) return;
  wired = true;
  const keyOf = (t: EventTarget | null) => (t instanceof Element ? t.closest<HTMLElement>('.key') : null);
  document.addEventListener('pointerdown', (e) => {
    const key = keyOf(e.target);
    if (!key || e.button !== 0 || key.matches(':disabled, [aria-disabled="true"]')) return;
    const up = press(key, e);
    const end = () => { up(); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end); };
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  }, { passive: true });
  document.addEventListener('keydown', (e) => {
    if ((e.key !== 'Enter' && e.key !== ' ') || e.repeat) return;
    const key = keyOf(e.target);
    if (!key || key !== e.target || key.matches(':disabled, [aria-disabled="true"]')) return;
    const up = press(key, e);
    const end = (k: KeyboardEvent) => { if (k.key === e.key) { up(); window.removeEventListener('keyup', end); } };
    window.addEventListener('keyup', end);
    window.setTimeout(up, 600); // a link's Enter navigates away before keyup: never leave a key stuck down
  });
}
