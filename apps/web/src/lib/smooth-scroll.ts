// ADR-04: Lenis smooths the mouse wheel on desktops with a fine pointer. Never with reduced motion or low data, and never
// on /bn (Shell.astro doesn't call this there). Its code loads on the first wheel turn, so it costs nothing at page load
// and nothing on phones. Links, the keyboard and anything that scrolls by itself stay native.
import type Lenis from 'lenis';
import { lowDataOn, PREFS_EVENT } from './prefs.ts';

const fine = matchMedia('(pointer: fine)');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const wanted = () => fine.matches && !calm.matches && document.documentElement.dataset.motion !== 'reduce' && !lowDataOn();

let lenis: Lenis | null = null;
let loading = false;

async function start() {
  if (lenis || loading || !wanted()) return;
  loading = true;
  try {
    const { default: Smooth } = await import('lenis');
    if (wanted()) {
      lenis = new Smooth({
        autoRaf: true,
        allowNestedScroll: true,
        stopInertiaOnNavigate: true,
        prevent: () => document.querySelector('dialog:modal') !== null, // the page behind a dialog holds still (site.css)
      });
    }
  } catch { /* offline: native scrolling */ }
  loading = false;
}
const stop = () => { lenis?.destroy(); lenis = null; };

export function smoothScroll(): void {
  addEventListener('wheel', () => void start(), { passive: true });
  // The Display menu writes `data-motion` just after this event; look once it has.
  const check = () => setTimeout(() => { if (!wanted()) stop(); }, 0);
  addEventListener(PREFS_EVENT, check);
  calm.addEventListener('change', check);
  fine.addEventListener('change', check);
}
