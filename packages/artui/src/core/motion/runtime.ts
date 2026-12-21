/**
 * Motion runtime. CSS transitions carry most component motion (durations/easings come from tokens).
 * This module covers the JS-driven parts: resolving the effective motion level for an element and
 * running one-shot WAAPI choreography with deterministic start, end, interruption and cleanup.
 */
export type MotionLevel = 'full' | 'reduced' | 'none';
export type DurationSlot = 'press' | 'micro' | 'control' | 'menu' | 'dialog' | 'spatial' | 'exit';

const isBrowser = () => typeof window !== 'undefined' && typeof document !== 'undefined';

export function systemPrefersReduced(): boolean {
  try {
    return isBrowser() && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/** Effective level: product preference (auto | reduced | none) on the nearest ArtUI root, combined with the OS setting. */
export function motionLevel(el?: Element | null): MotionLevel {
  if (!isBrowser()) return 'none';
  const pref = el?.closest?.('[data-aui-motion]')?.getAttribute('data-aui-motion') ?? 'auto';
  if (pref === 'none') return 'none';
  if (pref === 'reduced') return 'reduced';
  return systemPrefersReduced() ? 'reduced' : 'full';
}

/**
 * Calls `onChange` whenever the effective motion level may have changed: the OS reduced-motion setting, or a
 * `data-aui-motion` attribute changing on any ArtUI root (a Display-menu toggle mid-session). Returns an unsubscribe.
 */
export function watchMotion(onChange: () => void): () => void {
  if (!isBrowser()) return () => {};
  const mq = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  mq?.addEventListener?.('change', onChange);
  const mo = typeof MutationObserver === 'function' ? new MutationObserver(onChange) : null;
  mo?.observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ['data-aui-motion'] });
  return () => { mq?.removeEventListener?.('change', onChange); mo?.disconnect(); };
}

/** Read a duration token (ms) from the element's theme. */
export function tokenMs(el: Element, slot: DurationSlot): number {
  if (!isBrowser()) return 0;
  const v = getComputedStyle(el).getPropertyValue(`--aui-d-${slot}`).trim();
  return v.endsWith('ms') ? parseFloat(v) : v.endsWith('s') ? parseFloat(v) * 1000 : parseFloat(v) || 0;
}
export function tokenEase(el: Element, which: 'ease' | 'enter' | 'exit' | 'spring'): string {
  if (!isBrowser()) return 'ease';
  const name = which === 'ease' ? '--aui-ease' : `--aui-ease-${which}`;
  const v = getComputedStyle(el).getPropertyValue(name).trim();
  return v || 'ease';
}

const running = new WeakMap<Element, Animation>();

export interface Choreo {
  slot: DurationSlot;
  easing?: 'ease' | 'enter' | 'exit' | 'spring';
  delay?: number;
  /** Keyframes used at full motion. */
  full: Keyframe[];
  /** Keyframes used under reduced motion (defaults to an opacity-only version, or nothing). */
  reduced?: Keyframe[] | null;
}

/**
 * Run a one-shot animation on `el`. Interrupting a running animation on the same element commits its
 * current style first, so the new animation starts where the old one visually was (no jump).
 * Resolves when finished or cancelled; never leaves fill styles behind.
 */
export function play(el: Element | null | undefined, c: Choreo): Promise<void> {
  if (!el || typeof (el as any).animate !== 'function') return Promise.resolve();
  const level = motionLevel(el);
  const frames = level === 'full' ? c.full : level === 'reduced' ? c.reduced === undefined ? opacityOnly(c.full) : c.reduced : null;
  const prev = running.get(el);
  if (prev && prev.playState === 'running') {
    try { prev.commitStyles?.(); } catch { /* element may be detached */ }
    prev.cancel();
  }
  if (!frames || !frames.length) return Promise.resolve();
  const duration = level === 'reduced' ? Math.min(140, tokenMs(el, c.slot)) : tokenMs(el, c.slot);
  if (!duration) return Promise.resolve();
  const a = el.animate(frames, { duration, delay: c.delay ?? 0, easing: tokenEase(el, c.easing ?? 'ease'), fill: 'none', iterations: 1 });
  running.set(el, a);
  return a.finished.then(() => { (el as HTMLElement).style?.removeProperty?.('opacity'); (el as HTMLElement).style?.removeProperty?.('transform'); }, () => {});
}

function opacityOnly(frames: Keyframe[]): Keyframe[] | null {
  const o = frames.map((f) => (f.opacity !== undefined ? { opacity: f.opacity, offset: f.offset } : null));
  return o.every(Boolean) ? (o as Keyframe[]) : null;
}

/** FLIP helper: animate an element from a previous rect to where it now is (used for travelling indicators). */
export function flipFrom(el: HTMLElement, prev: DOMRect, slot: DurationSlot = 'control') {
  if (motionLevel(el) !== 'full') return;
  const now = el.getBoundingClientRect();
  if (!now.width || !prev.width) return;
  const dx = prev.left - now.left, dy = prev.top - now.top, sx = prev.width / now.width, sy = prev.height / now.height || 1;
  if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(sx - 1) < 0.01) return;
  play(el, { slot, easing: 'spring', full: [{ transformOrigin: '0 0', transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` }, { transformOrigin: '0 0', transform: 'none' }], reduced: null });
}
