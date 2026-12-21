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
let dialogs: MutationObserver | null = null;
// `prevent` only stops new wheel turns; a glide already running would carry on behind a dialog that opens mid-glide.
// Stop it where it is when a modal opens, and pick up again when the last one closes. A glide stopped part-way can
// leave the page on a fraction of a pixel, which some browsers round on the next wheel turn: settle on a whole one.
const hold = () => {
  if (!lenis) return;
  if (!document.querySelector('dialog:modal')) { lenis.start(); return; }
  if (lenis.isStopped) return;
  const at = lenis.animatedScroll;
  lenis.stop();
  if (at !== Math.round(at)) scrollTo({ top: Math.round(at), behavior: 'instant' });
};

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
      dialogs = new MutationObserver(hold);
      dialogs.observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['open'] });
    }
  } catch { /* offline: native scrolling */ }
  loading = false;
}
const stop = () => { dialogs?.disconnect(); dialogs = null; lenis?.destroy(); lenis = null; };

export function smoothScroll(): void {
  addEventListener('wheel', () => void start(), { passive: true });
  // The Display menu writes `data-motion` just after this event; look once it has.
  const check = () => setTimeout(() => { if (!wanted()) stop(); }, 0);
  addEventListener(PREFS_EVENT, check);
  calm.addEventListener('change', check);
  fine.addEventListener('change', check);
}
