import type { IconDef, Trigger } from './types';
import { motionAllowed, getConfig } from './config';
import { isPlaying, playMotion } from './motion';
import { playSound } from './audio';

export type SoundMode = boolean | 'press' | 'always';
export type AnimateProp = false | 'none' | 'hover' | 'click' | 'focus' | Trigger[];

export interface PlayOptions {
  /** What caused the play: pointer hover, keyboard focus, press/click, or programmatic. */
  reason?: Trigger | 'api';
  sound?: SoundMode;
}

/** The interactive ancestor that owns the hit target. The icon itself never takes pointer events. */
export const HOST_SELECTOR =
  'button,a[href],[role="button"],[role="link"],[role="tab"],[role="menuitem"],[role="switch"],[role="checkbox"],[role="option"],label,summary,[tabindex]';

/**
 * Play one icon: motion (unless reduced motion applies) + sound (if globally enabled and allowed for
 * this trigger). Hover/focus/press never restart a motion that is already running; play() always does.
 */
export function play(svg: Element, def: IconDef, o: PlayOptions = {}): void {
  const reason = o.reason ?? 'api';
  const press = reason === 'click' || reason === 'api';
  // Programmatic play always restarts; pointer/keyboard triggers never interrupt a running motion.
  if (motionAllowed() && (reason === 'api' || !isPlaying(svg))) playMotion(svg, def);
  const mode = o.sound ?? true;
  if (mode === false) return;
  if (press || mode === 'always' || getConfig().sound.onHover) playSound(def.sound, svg, panFor(svg));
}

/** Tiny pan bias from the icon's horizontal screen position (kept subtle; clamped by the engine). */
function panFor(svg: Element): number {
  try {
    if (typeof window === 'undefined' || !getConfig().sound.spatial) return 0;
    const r = svg.getBoundingClientRect();
    const w = window.innerWidth || 1;
    return ((r.left + r.width / 2) / w - 0.5) * 0.25;
  } catch {
    return 0;
  }
}

export function normalizeTriggers(a: AnimateProp | undefined): Trigger[] {
  if (a === false || a === 'none') return [];
  // 'hover' = hover + keyboard focus for discoverability, plus press for action feedback (sound).
  if (a == null || a === 'hover') return ['hover', 'focus', 'click'];
  if (a === 'click') return ['click'];
  if (a === 'focus') return ['focus'];
  return a;
}

function focusVisible(el: Element): boolean {
  try {
    return el.matches(':focus-visible');
  } catch {
    return true;
  }
}

/** Wire triggers on the host control. Returns a cleanup function. */
export function attach(svg: Element, def: IconDef, opts: { animate?: AnimateProp; sound?: SoundMode; host?: Element | null } = {}): () => void {
  const triggers = new Set(normalizeTriggers(opts.animate));
  const host = opts.host ?? svg.parentElement?.closest(HOST_SELECTOR) ?? svg.parentElement;
  if (!host || !triggers.size) return () => {};
  const sound = opts.sound;
  const offs: (() => void)[] = [];
  const on = (type: string, fn: (e: any) => void) => {
    host.addEventListener(type, fn);
    offs.push(() => host.removeEventListener(type, fn));
  };
  if (triggers.has('hover'))
    on('pointerenter', (e: PointerEvent) => {
      if (e.pointerType === 'touch') return; // touch has no hover; press feedback covers it
      play(svg, def, { reason: 'hover', sound });
    });
  if (triggers.has('focus'))
    on('focusin', (e: FocusEvent) => {
      const t = e.target as Element;
      if (t === host || host.contains(t)) if (focusVisible(t)) play(svg, def, { reason: 'focus', sound });
    });
  if (triggers.has('click')) on('click', () => play(svg, def, { reason: 'click', sound }));
  return () => offs.forEach((f) => f());
}
