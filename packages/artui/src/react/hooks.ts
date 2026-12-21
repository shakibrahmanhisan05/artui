'use client';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';

export const useIsoLayout = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
export const cx = (...c: unknown[]) => c.filter((x) => typeof x === 'string' && x).join(' ');

// ── direction (RTL) ──────────────────────────────────────────────────────────
/** Right-to-left? Follows the nearest `dir` attribute, as CSS `:dir()` and the logical properties do. */
export const isRtl = (el: Element | null | undefined): boolean => (el?.closest('[dir]')?.getAttribute('dir') ?? '').toLowerCase() === 'rtl';
/**
 * The arrow key in reading order. A right-to-left row is mirrored, so ArrowLeft moves forward there and is
 * read as ArrowRight (and the reverse). Vertical keys are unchanged.
 */
export function inlineKey(e: { key: string; currentTarget: EventTarget | null }): string {
  if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && isRtl(e.currentTarget as Element | null)) return e.key === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
  return e.key;
}
/** The direction an element is laid out in, read after layout (for labels and transforms that depend on it). */
export function useDir(ref: RefObject<HTMLElement | null>): 'ltr' | 'rtl' {
  const [d, setD] = useState<'ltr' | 'rtl'>('ltr');
  useIsoLayout(() => { const n = isRtl(ref.current) ? 'rtl' : 'ltr'; if (n !== d) setD(n); });
  return d;
}

/** Controlled/uncontrolled state with one API. */
export function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (v: T) => void): [T, (v: T | ((p: T) => T)) => void] {
  const [inner, setInner] = useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? (value as T) : inner;
  const ref = useRef(current);
  ref.current = current;
  const set = useCallback((v: T | ((p: T) => T)) => {
    const next = typeof v === 'function' ? (v as (p: T) => T)(ref.current) : v;
    if (Object.is(next, ref.current)) return;
    if (!controlled) setInner(next);
    onChange?.(next);
  }, [controlled, onChange]);
  return [current, set];
}

export function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

/** Stable callback identity that always calls the latest function. */
export function useEvent<A extends unknown[], R>(fn: (...a: A) => R) {
  const r = useRef(fn);
  useIsoLayout(() => { r.current = fn; });
  return useCallback((...a: A) => r.current(...a), []);
}

// ── layer stack: Escape and outside-press close only the top-most overlay ──────
interface Layer { id: number; onDismiss: (reason: 'escape' | 'outside') => void; refs: RefObject<HTMLElement | null>[]; modal: boolean }
const layers: Layer[] = [];
let layerSeq = 0;
let listening = false;
function onKey(e: KeyboardEvent) {
  if (e.key !== 'Escape' || !layers.length) return;
  const top = layers[layers.length - 1];
  // preventDefault stops an enclosing native <dialog> from also closing on the same Escape.
  e.preventDefault();
  e.stopPropagation();
  top.onDismiss('escape');
}
function onDown(e: PointerEvent) {
  if (!layers.length) return;
  const top = layers[layers.length - 1];
  const t = e.target as Node;
  if (top.refs.some((r) => r.current?.contains(t))) return;
  // clicks inside a higher portal layer (e.g. a nested popover) belong to that layer
  if ((t as Element)?.closest?.('[data-aui-layer]') && !top.refs.some((r) => r.current?.closest('[data-aui-layer]') === (t as Element).closest('[data-aui-layer]'))) {
    const owner = (t as Element).closest('[data-aui-layer]');
    if (owner && Number(owner.getAttribute('data-aui-layer')) > top.id) return;
  }
  top.onDismiss('outside');
}
export function useLayer(active: boolean, onDismiss: Layer['onDismiss'], refs: RefObject<HTMLElement | null>[], modal = false) {
  const dismiss = useEvent(onDismiss);
  const [id] = useState(() => ++layerSeq);
  useEffect(() => {
    if (!active) return;
    if (!listening && typeof document !== 'undefined') {
      document.addEventListener('keydown', onKey, true);
      document.addEventListener('pointerdown', onDown, true);
      listening = true;
    }
    const layer: Layer = { id, onDismiss: dismiss, refs, modal };
    layers.push(layer);
    return () => { const i = layers.indexOf(layer); if (i >= 0) layers.splice(i, 1); };
  }, [active, id]); // eslint-disable-line
  return id;
}
export const isTopLayer = (id: number) => layers.length > 0 && layers[layers.length - 1].id === id;

// ── focus management ───────────────────────────────────────────────────────
const FOCUSABLE = 'a[href],area[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),iframe,[tabindex]:not([tabindex="-1"]),[contenteditable="true"]';
export const focusables = (root: HTMLElement) => Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => {
  if (el.closest('[hidden],[inert]')) return false;
  const cs = getComputedStyle(el);
  return cs.display !== 'none' && cs.visibility !== 'hidden';
});

/**
 * Trap Tab inside `ref` while active and restore focus to the previously focused element when released.
 * Focus moves immediately on open — it never waits for an entrance animation.
 */
export function useFocusScope(ref: RefObject<HTMLElement | null>, active: boolean, opts: { initial?: RefObject<HTMLElement | null>; restore?: boolean; trap?: boolean } = {}) {
  const { restore = true, trap = true } = opts;
  useEffect(() => {
    if (!active || !ref.current) return;
    const prev = document.activeElement as HTMLElement | null;
    const root = ref.current;
    const first = opts.initial?.current ?? root.querySelector<HTMLElement>('[data-autofocus]') ?? focusables(root)[0] ?? root;
    if (!root.contains(document.activeElement)) first.focus({ preventScroll: true });
    const onKeyDown = (e: KeyboardEvent) => {
      if (!trap || e.key !== 'Tab') return;
      const list = focusables(root);
      if (!list.length) { e.preventDefault(); root.focus(); return; }
      const i = list.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey && (i <= 0)) { e.preventDefault(); list[list.length - 1].focus(); }
      else if (!e.shiftKey && i === list.length - 1) { e.preventDefault(); list[0].focus(); }
    };
    root.addEventListener('keydown', onKeyDown);
    return () => {
      root.removeEventListener('keydown', onKeyDown);
      if (restore && prev && document.contains(prev)) prev.focus({ preventScroll: true });
    };
  }, [active]); // eslint-disable-line
}

/**
 * Roving tabindex for composite widgets (toolbar, tabs, radio group, menu, tab bars).
 * One item is tabbable; arrows/Home/End move focus. Returns a keydown handler for the container.
 */
export function useRoving(ref: RefObject<HTMLElement | null>, opts: { selector: string; orientation?: 'horizontal' | 'vertical' | 'both'; loop?: boolean; activeIndex?: number; onMove?: (el: HTMLElement, index: number) => void; typeahead?: boolean }) {
  const { selector, orientation = 'horizontal', loop = true, activeIndex } = opts;
  const items = () => Array.from(ref.current?.querySelectorAll<HTMLElement>(selector) ?? []).filter((el) => !el.hasAttribute('disabled') && el.getAttribute('aria-disabled') !== 'true');
  useIsoLayout(() => {
    const list = items();
    if (!list.length) return;
    const cur = list.findIndex((el) => el.tabIndex === 0);
    const idx = activeIndex !== undefined && activeIndex >= 0 ? Math.min(activeIndex, list.length - 1) : cur >= 0 ? cur : 0;
    list.forEach((el, i) => (el.tabIndex = i === idx ? 0 : -1));
  });
  const buf = useRef({ s: '', t: 0 });
  return useCallback((e: React.KeyboardEvent) => {
    const list = items();
    const i = list.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    const key = orientation === 'vertical' ? e.key : inlineKey(e);
    const prevKeys = orientation === 'vertical' ? ['ArrowUp'] : orientation === 'horizontal' ? ['ArrowLeft'] : ['ArrowLeft', 'ArrowUp'];
    const nextKeys = orientation === 'vertical' ? ['ArrowDown'] : orientation === 'horizontal' ? ['ArrowRight'] : ['ArrowRight', 'ArrowDown'];
    let j = -1;
    if (nextKeys.includes(key)) j = i + 1 >= list.length ? (loop ? 0 : i) : i + 1;
    else if (prevKeys.includes(key)) j = i - 1 < 0 ? (loop ? list.length - 1 : i) : i - 1;
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = list.length - 1;
    else if (opts.typeahead && e.key.length === 1 && /\S/.test(e.key)) {
      const now = Date.now();
      buf.current.s = now - buf.current.t > 600 ? e.key.toLowerCase() : buf.current.s + e.key.toLowerCase();
      buf.current.t = now;
      const k = list.findIndex((el, n) => n !== i && (el.textContent ?? '').trim().toLowerCase().startsWith(buf.current.s));
      if (k >= 0) j = k;
    }
    if (j < 0) return;
    e.preventDefault();
    list.forEach((el, n) => (el.tabIndex = n === j ? 0 : -1));
    list[j].focus();
    opts.onMove?.(list[j], j);
  }, [selector, orientation, loop, opts.onMove, opts.typeahead]); // eslint-disable-line
}

// ── anchored positioning (no dependency) ─────────────────────────────────────
export type Placement = 'bottom-start' | 'bottom' | 'bottom-end' | 'top-start' | 'top' | 'top-end' | 'right-start' | 'left-start' | 'right' | 'left';
export interface AnchorPos { top: number; left: number; placement: Placement; maxHeight: number; minWidth?: number; ready: boolean }
/**
 * A `position: fixed` element is placed relative to the viewport unless an ancestor creates a containing
 * block for it (transform, perspective, filter, backdrop-filter, contain: paint/layout, will-change of those).
 * Returns that ancestor's origin in viewport coordinates, so viewport positions can be converted.
 */
export function fixedOrigin(el: HTMLElement | null): { x: number; y: number; clip?: { left: number; top: number; right: number; bottom: number } } {
  if (!el || typeof getComputedStyle === 'undefined') return { x: 0, y: 0 };
  for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
    const cs = getComputedStyle(p) as CSSStyleDeclaration & { backdropFilter?: string };
    if ((cs.transform && cs.transform !== 'none') || (cs.perspective && cs.perspective !== 'none') || (cs.filter && cs.filter !== 'none') || (cs.backdropFilter && cs.backdropFilter !== 'none') || /paint|layout|strict|content/.test(cs.contain || '') || /transform|perspective|filter/.test(cs.willChange || '')) {
      const r = p.getBoundingClientRect();
      // If that ancestor also clips, the popup must stay inside it (e.g. a simulated device frame).
      const clips = cs.overflowX !== 'visible' || cs.overflowY !== 'visible';
      return { x: r.left + p.clientLeft - p.scrollLeft, y: r.top + p.clientTop - p.scrollTop, clip: clips ? { left: Math.max(0, r.left), top: Math.max(0, r.top), right: Math.min(innerWidth, r.right), bottom: Math.min(innerHeight, r.bottom) } : undefined };
    }
  }
  return { x: 0, y: 0 };
}

/**
 * Scrolls `el` into view inside its nearest scrollable ancestor only. Unlike scrollIntoView it never
 * scrolls the page, so a list or tab strip can keep its active item visible without moving the document.
 */
export function revealNearest(el: Element | null | undefined, axis: 'x' | 'y' | 'both' = 'both') {
  if (!el || typeof getComputedStyle === 'undefined') return;
  for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
    const cs = getComputedStyle(p);
    const sy = axis !== 'x' && /(auto|scroll)/.test(cs.overflowY) && p.scrollHeight > p.clientHeight;
    const sx = axis !== 'y' && /(auto|scroll)/.test(cs.overflowX) && p.scrollWidth > p.clientWidth;
    if (!sy && !sx) continue;
    const c = p.getBoundingClientRect(), r = el.getBoundingClientRect();
    if (sy) { if (r.top < c.top) p.scrollTop -= c.top - r.top; else if (r.bottom > c.bottom) p.scrollTop += r.bottom - c.bottom; }
    if (sx) { if (r.left < c.left) p.scrollLeft -= c.left - r.left; else if (r.right > c.right) p.scrollLeft += r.right - c.right; }
    return;
  }
}

export function useAnchor(anchor: RefObject<HTMLElement | null>, floating: RefObject<HTMLElement | null>, open: boolean, opts: { placement?: Placement; offset?: number; matchWidth?: boolean } = {}): AnchorPos {
  const { placement = 'bottom-start', offset = 6, matchWidth } = opts;
  const [pos, setPos] = useState<AnchorPos>({ top: -9999, left: -9999, placement, maxHeight: 400, ready: false });
  const update = useEvent(() => {
    const a = anchor.current, f = floating.current;
    if (!a || !f) return;
    const fw = f.offsetWidth, fh = f.offsetHeight;
    const o = fixedOrigin(f);
    // Positions are worked out inside a box: the viewport, or the clipping containing block the popup lives in.
    const bx = o.clip?.left ?? 0, by = o.clip?.top ?? 0;
    const vw = (o.clip?.right ?? window.innerWidth) - bx, vh = (o.clip?.bottom ?? window.innerHeight) - by, m = 8;
    const ar = a.getBoundingClientRect();
    const r = { top: ar.top - by, bottom: ar.bottom - by, left: ar.left - bx, right: ar.right - bx, width: ar.width, height: ar.height };
    let [side, align] = placement.split('-') as [string, string | undefined];
    const space = { bottom: vh - r.bottom - offset - m, top: r.top - offset - m, right: vw - r.right - offset - m, left: r.left - offset - m };
    if (side === 'bottom' && fh > space.bottom && space.top > space.bottom) side = 'top';
    else if (side === 'top' && fh > space.top && space.bottom > space.top) side = 'bottom';
    else if (side === 'right' && fw > space.right && space.left > space.right) side = 'left';
    else if (side === 'left' && fw > space.left && space.right > space.left) side = 'right';
    let top = 0, left = 0;
    if (side === 'bottom' || side === 'top') {
      top = side === 'bottom' ? r.bottom + offset : r.top - offset - fh;
      // start/end follow the reading direction: in right-to-left, "start" lines up with the anchor's right edge.
      const al = align && isRtl(a) ? (align === 'start' ? 'end' : 'start') : align;
      left = al === 'end' ? r.right - fw : al === 'start' ? r.left : r.left + r.width / 2 - fw / 2;
    } else {
      left = side === 'right' ? r.right + offset : r.left - offset - fw;
      top = align === 'start' ? r.top : r.top + r.height / 2 - fh / 2;
    }
    left = Math.max(m, Math.min(left, vw - fw - m));
    top = Math.max(m, Math.min(top, vh - fh - m));
    const maxHeight = Math.max(120, side === 'top' ? space.top : side === 'bottom' ? space.bottom : vh - 2 * m);
    // Box → viewport → the popup's own containing block.
    setPos({ top: top + by - o.y, left: left + bx - o.x, placement: `${side}${align ? '-' + align : ''}` as Placement, maxHeight, minWidth: matchWidth ? r.width : undefined, ready: true });
  });
  useIsoLayout(() => {
    if (!open) { setPos((p) => ({ ...p, ready: false })); return; }
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => update()) : null;
    if (anchor.current) ro?.observe(anchor.current);
    // The floating element is usually portalled and may attach a frame later: retry until it exists.
    let raf = 0, tries = 0;
    const attach = () => { if (floating.current) { ro?.observe(floating.current); update(); } else if (tries++ < 20 && typeof requestAnimationFrame !== 'undefined') raf = requestAnimationFrame(attach); };
    attach();
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    return () => { if (raf) cancelAnimationFrame(raf); ro?.disconnect(); window.removeEventListener('scroll', update, true); window.removeEventListener('resize', update); };
  }, [open]);
  return pos;
}

// ── scroll lock (reference counted) ─────────────────────────────────────────
let locks = 0, saved = '', savedPad = '';
export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active || typeof document === 'undefined') return;
    if (locks++ === 0) {
      const sb = window.innerWidth - document.documentElement.clientWidth;
      saved = document.body.style.overflow; savedPad = document.body.style.paddingRight;
      document.body.style.overflow = 'hidden';
      if (sb > 0) document.body.style.paddingRight = `${sb}px`;
    }
    return () => { if (--locks === 0) { document.body.style.overflow = saved; document.body.style.paddingRight = savedPad; } };
  }, [active]);
}

/** Track an element's own width (for JS-driven responsive decisions; CSS uses container queries). */
export function useWidth(ref: RefObject<HTMLElement | null>) {
  const [w, setW] = useState(0);
  useIsoLayout(() => {
    if (!ref.current || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return w;
}

/** Keep an exit animation mounted until it finishes: returns [mounted, state]. */
export function usePresence(open: boolean, exitMs: number): [boolean, 'open' | 'closed'] {
  const [mounted, setMounted] = useState(open);
  const [state, setState] = useState<'open' | 'closed'>(open ? 'open' : 'closed');
  useIsoLayout(() => {
    if (open) { setMounted(true); const r = requestAnimationFrame(() => setState('open')); return () => cancelAnimationFrame(r); }
    setState('closed');
    const t = setTimeout(() => setMounted(false), exitMs);
    return () => clearTimeout(t);
  }, [open]);
  return [mounted, state];
}
