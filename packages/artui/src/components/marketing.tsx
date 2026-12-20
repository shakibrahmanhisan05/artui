'use client';
import { useEffect, useRef, useState, type CSSProperties, type ElementType, type HTMLAttributes, type PointerEvent as RPointerEvent, type ReactNode, type RefObject } from 'react';
import { motionLevel } from '../core/motion/runtime';
import { formatNumber, type FormatNumberOptions } from '../core/format';
import { cx, useEvent, useIsoLayout } from '../react/hooks';
import { Button } from './buttons';

/*
 * Marketing motion (ENHANCE-ARTUI §5). Rules shared by every component here:
 * - The server render is the rest state: full text, final number, a static list. Nothing depends on JS to be readable.
 * - Motion runs only when motionLevel() is 'full' (no OS reduce, no data-aui-motion="reduced|none" on the root).
 * - One-shot effects (reveal, ticker, text) run once on first view and never reverse; Marquee is the only loop and it
 *   pauses on hover, on focus and with its own Pause button, and is a static wrapping list under reduced motion.
 */

const inViewport = (el: Element) => {
  if (typeof window === 'undefined') return true;
  const r = el.getBoundingClientRect();
  return r.top < window.innerHeight && r.bottom > 0;
};

/** Calls `onSeen` once, the first time `ref` intersects the viewport (immediately when IntersectionObserver is missing). */
function useOnceInView(ref: RefObject<Element | null>, active: boolean, onSeen: () => void, rootMargin = '0px 0px -10% 0px') {
  const seen = useEvent(onSeen);
  useEffect(() => {
    const el = ref.current; if (!active || !el) return;
    if (typeof IntersectionObserver === 'undefined') { seen(); return; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); seen(); } }, { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [active, rootMargin]); // eslint-disable-line react-hooks/exhaustive-deps
}

// ── ScrollReveal ───────────────────────────────────────────────────────────
export interface ScrollRevealProps extends HTMLAttributes<HTMLElement> {
  children?: ReactNode;
  as?: ElementType;
  /** Entrance: rise a short distance (default) or fade only. */
  variant?: 'rise' | 'fade';
  /** Delay before the entrance, ms (for a small stagger between siblings). */
  delay?: number;
  /**
   * Also play when the element is already on screen at mount. Only for client-rendered pages: on a server-rendered
   * page the text was already painted, so hiding it to play the entrance would flash. Default false.
   */
  animateOnMount?: boolean;
}
/**
 * One-time entrance on intersection. Content is visible in the server render; only blocks that start below the fold
 * are hidden after mount, and only when motion is full. Focus moving into a hidden block reveals it at once.
 */
export function ScrollReveal({ as: Tag = 'div', variant = 'rise', delay = 0, animateOnMount = false, className, style, children, onFocusCapture, ...rest }: ScrollRevealProps) {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<'static' | 'hidden' | 'shown'>('static');
  useIsoLayout(() => {
    const el = ref.current; if (!el) return;
    if (motionLevel(el) === 'full' && (animateOnMount || !inViewport(el))) setState('hidden');
  }, []);
  useOnceInView(ref, state === 'hidden', () => setState('shown'));
  return (
    <Tag ref={ref} className={cx('aui-reveal', className)} data-state={state} data-variant={variant}
      style={delay ? { ...style, '--rv-delay': `${Math.max(0, delay)}ms` } as CSSProperties : style}
      onFocusCapture={(e: React.FocusEvent<HTMLElement>) => { if (state === 'hidden') setState('shown'); onFocusCapture?.(e); }} {...rest}>
      {children}
    </Tag>
  );
}

// ── NumberTicker ───────────────────────────────────────────────────────────
export interface NumberTickerProps extends Omit<FormatNumberOptions, 'minimumFractionDigits'> {
  /** The real value to show. Not finite (undefined, NaN, Infinity) → the ticker renders nothing: it never invents a number. */
  value: number | null | undefined;
  /** Where the count starts. Default 0. */
  from?: number;
  /** Count duration in ms. Default 1200. */
  duration?: number;
  /** Fixed decimals while counting and at rest. Default 0. */
  decimals?: number;
  /** Custom formatter; overrides digits/grouping/decimals. */
  format?: (n: number) => string;
  prefix?: string;
  suffix?: string;
  className?: string;
  lang?: string;
  /**
   * Also play when the element is already on screen at mount. Only for client-rendered pages: on a server-rendered
   * page the text was already painted, so hiding it to play the entrance would flash. Default false.
   */
  animateOnMount?: boolean;
}
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
/**
 * Counts once, on first view, from `from` to `value`. The final value is in the server render and in a visually hidden
 * span for assistive technology from the start; the moving digits are aria-hidden. Reduced motion: static final value.
 */
export function NumberTicker({ value, from = 0, duration = 1200, animateOnMount = false, decimals = 0, format, prefix = '', suffix = '', className, lang, digits, grouping, maximumFractionDigits }: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const valid = typeof value === 'number' && Number.isFinite(value);
  const fmt = (n: number) => format ? format(n) : formatNumber(n, { digits, grouping, minimumFractionDigits: decimals, maximumFractionDigits: maximumFractionDigits ?? decimals });
  const [shown, setShown] = useState<number | null>(null); // null = rest (final value)
  const [armed, setArmed] = useState(false);
  const done = useRef(false);
  const raf = useRef(0);
  useIsoLayout(() => {
    const el = ref.current; if (!el || !valid || done.current) return;
    if (motionLevel(el) !== 'full' || !Number.isFinite(from) || from === value || (!animateOnMount && inViewport(el))) { done.current = true; return; }
    setShown(from); setArmed(true);
  }, [valid]);
  useOnceInView(ref, armed, () => {
    const start = performance.now(), to = value as number, d = Math.max(1, duration);
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / d);
      if (t >= 1) { done.current = true; setShown(null); return; }
      const p = Math.pow(10, decimals);
      setShown(Math.round((from + (to - from) * easeOut(t)) * p) / p);
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, '0px');
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  // Counted, or never armed: a value that changes later simply shows (ticks once, never again).
  useEffect(() => { if (done.current) setShown(null); }, [value]);
  if (!valid) return null;
  const final = `${prefix}${fmt(value as number)}${suffix}`;
  return (
    <span ref={ref} className={cx('aui-ticker', className)} lang={lang} data-state={shown === null ? 'rest' : 'counting'}>
      <span className="aui-vh">{final}</span>
      <span className="aui-ticker__stack" aria-hidden="true">
        <span className="aui-ticker__ghost">{final}</span>
        <span className="aui-ticker__num">{shown === null ? final : `${prefix}${fmt(shown)}${suffix}`}</span>
      </span>
    </span>
  );
}

// ── TextReveal ─────────────────────────────────────────────────────────────
export interface TextRevealProps {
  /** Plain text. It is split on whitespace only (never inside a word), so Bengali conjuncts stay whole. */
  children: string;
  as?: ElementType;
  lang?: string;
  /** Delay between words, ms. Default 40. */
  stagger?: number;
  className?: string;
  id?: string;
  /**
   * Also play when the element is already on screen at mount. Only for client-rendered pages: on a server-rendered
   * page the text was already painted, so hiding it to play the entrance would flash. Default false.
   */
  animateOnMount?: boolean;
}
/**
 * Word-by-word entrance, once, on first view. Rest state (server render, reduced motion, and after the entrance) is the
 * plain text node; while words move, the full text is in a visually hidden span and the moving words are aria-hidden.
 */
export function TextReveal({ children, as: Tag = 'p', lang, stagger = 40, className, id, animateOnMount = false }: TextRevealProps) {
  const ref = useRef<HTMLElement>(null);
  const text = String(children ?? '');
  const [state, setState] = useState<'rest' | 'waiting' | 'playing'>('rest');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useIsoLayout(() => {
    const el = ref.current; if (!el || !text.trim()) return;
    if (motionLevel(el) === 'full' && (animateOnMount || !inViewport(el))) setState('waiting');
  }, []);
  useOnceInView(ref, state === 'waiting', () => setState('playing'));
  const parts = text.split(/(\s+)/);
  const words = parts.filter((p) => p && !/^\s+$/.test(p)).length;
  useEffect(() => {
    if (state !== 'playing') return;
    // Return to the plain text node once the last word has landed (CSS duration ≈ the spatial token, ≤ 600 ms).
    timer.current = setTimeout(() => setState('rest'), words * Math.max(0, stagger) + 700);
    return () => clearTimeout(timer.current);
  }, [state, words, stagger]);
  if (state === 'rest') return <Tag ref={ref} id={id} lang={lang} className={cx('aui-textreveal', className)} data-state="rest">{text}</Tag>;
  let i = 0;
  return (
    <Tag ref={ref} id={id} lang={lang} className={cx('aui-textreveal', className)} data-state={state} style={{ '--tr-stagger': `${Math.max(0, stagger)}ms` } as CSSProperties}>
      <span className="aui-vh">{text}</span>
      <span aria-hidden="true">{parts.map((p, k) => /^\s+$/.test(p) || !p ? p : <span key={k} className="aui-textreveal__w" style={{ '--i': i++ } as CSSProperties}>{p}</span>)}</span>
    </Tag>
  );
}

// ── Marquee ────────────────────────────────────────────────────────────────
export interface MarqueeProps {
  /** Items to scroll. Each is rendered in a list item. */
  items: ReactNode[];
  /** Accessible name of the region, e.g. "Templates". */
  label: string;
  /** Seconds per loop. Default 40. */
  speed?: number;
  direction?: 'start' | 'end';
  pauseLabel?: string;
  playLabel?: string;
  className?: string;
  /** Hide the Pause button (only when the marquee is shorter than five seconds of motion or purely decorative). */
  hideControl?: boolean;
}
/**
 * The only looping motion in ArtUI. Pauses on hover, on focus inside and with a visible Pause button (WCAG 2.2.2).
 * Static (a wrapping list, no duplicate) in the server render and under reduced motion. The loop copy is aria-hidden
 * and inert, so each item is read and tabbed to once.
 */
export function Marquee({ items, label, speed = 40, direction = 'start', pauseLabel = 'Pause', playLabel = 'Play', className, hideControl }: MarqueeProps) {
  const ref = useRef<HTMLElement>(null);
  const [moving, setMoving] = useState(false);
  const [paused, setPaused] = useState(false);
  const [offscreen, setOffscreen] = useState(false);
  useIsoLayout(() => {
    const el = ref.current; if (!el) return;
    const sync = () => setMoving(motionLevel(el) === 'full');
    sync();
    const mq = typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    mq?.addEventListener?.('change', sync);
    return () => mq?.removeEventListener?.('change', sync);
  }, []);
  useEffect(() => {
    const el = ref.current; if (!moving || !el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((es) => setOffscreen(!es[0]?.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [moving]);
  const list = (copy: boolean) => (
    <ul className="aui-marquee__list" aria-hidden={copy || undefined} {...(copy ? { inert: true } : {})}>
      {items.map((it, i) => <li key={i} className="aui-marquee__item">{it}</li>)}
    </ul>
  );
  return (
    <section ref={ref} aria-label={label} className={cx('aui-marquee', className)} data-static={moving ? undefined : ''} data-paused={paused || offscreen ? '' : undefined} data-direction={direction}>
      <div className="aui-marquee__viewport">
        <div className="aui-marquee__track" style={{ '--mq-dur': `${Math.max(5, speed)}s` } as CSSProperties}>
          {list(false)}
          {moving && list(true)}
        </div>
      </div>
      {moving && !hideControl && (
        <Button variant="ghost" tone="neutral" size="xs" className="aui-marquee__toggle" aria-pressed={paused} onClick={() => setPaused((p) => !p)}
          icon={<span className="aui-marquee__glyph" data-paused={paused ? '' : undefined} />}>{paused ? playLabel : pauseLabel}</Button>
      )}
    </section>
  );
}

// ── SpotlightCard ──────────────────────────────────────────────────────────
export interface SpotlightCardProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  children?: ReactNode;
}
/**
 * A card with a soft tint that follows a mouse or pen. Touch: no tint. Reduced motion: the tint does not follow; it sits
 * in the centre while hovered or focused. At rest there is no tint.
 */
export function SpotlightCard({ as: Tag = 'div', className, children, onPointerMove, onPointerLeave, ...rest }: SpotlightCardProps) {
  const ref = useRef<HTMLElement>(null);
  const frame = useRef(0);
  const move = (e: RPointerEvent<HTMLElement>) => {
    onPointerMove?.(e as any);
    const el = ref.current; if (!el || e.pointerType === 'touch') return;
    el.setAttribute('data-lit', '');
    if (motionLevel(el) !== 'full') { el.style.removeProperty('--sx'); el.style.removeProperty('--sy'); return; }
    const { clientX, clientY } = e;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--sx', `${Math.round(clientX - r.left)}px`);
      el.style.setProperty('--sy', `${Math.round(clientY - r.top)}px`);
    });
  };
  const leave = (e: RPointerEvent<HTMLElement>) => { onPointerLeave?.(e as any); cancelAnimationFrame(frame.current); ref.current?.removeAttribute('data-lit'); };
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  return <Tag ref={ref} className={cx('aui-spotlight', className)} onPointerMove={move} onPointerLeave={leave} {...rest}>{children}</Tag>;
}

// ── StickyStorySection ─────────────────────────────────────────────────────
export interface StoryStep { id: string; title: ReactNode; body?: ReactNode; media?: ReactNode }
export interface StickyStorySectionProps {
  steps: StoryStep[];
  /** Section heading (rendered as h2). */
  title?: ReactNode;
  /** Accessible name when there is no title. */
  label?: string;
  /** Min viewport width for the sticky layout, px. Default 900. Narrower screens get the list. */
  minWidth?: number;
  onStepChange?: (id: string, index: number) => void;
  className?: string;
  id?: string;
}
/**
 * Scroll-linked steps: on wide screens with full motion a sticky stage beside the steps shows the active step's media
 * and a progress rail follows the scroll. The ordered list of steps (with each step's media inline) is the real
 * content and the fallback: server render, narrow screens and reduced motion all get the static two-column list.
 */
export function StickyStorySection({ steps, title, label, minWidth = 900, onStepChange, className, id }: StickyStorySectionProps) {
  const ref = useRef<HTMLElement>(null);
  const [sticky, setSticky] = useState(false);
  const [active, setActive] = useState(0);
  const changed = useEvent((i: number) => { const s = steps[i]; if (s) onStepChange?.(s.id, i); });
  useIsoLayout(() => {
    const el = ref.current; if (!el || typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const wide = window.matchMedia(`(min-width: ${minWidth}px)`);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setSticky(wide.matches && motionLevel(el) === 'full');
    sync();
    wide.addEventListener?.('change', sync); reduce.addEventListener?.('change', sync);
    return () => { wide.removeEventListener?.('change', sync); reduce.removeEventListener?.('change', sync); };
  }, [minWidth]);
  useEffect(() => {
    const el = ref.current; if (!sticky || !el || typeof IntersectionObserver === 'undefined') return;
    const items = Array.from(el.querySelectorAll<HTMLElement>('.aui-stickystory__step'));
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) { const i = items.indexOf(e.target as HTMLElement); if (i >= 0) { setActive(i); changed(i); } }
    }, { rootMargin: '-45% 0px -45% 0px' });
    items.forEach((it) => io.observe(it));
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (window.innerHeight / 2 - r.top) / Math.max(1, r.height)));
        el.style.setProperty('--story-p', p.toFixed(3));
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { io.disconnect(); window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, [sticky, steps.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section ref={ref} id={id} className={cx('aui-stickystory', className)} data-mode={sticky ? 'sticky' : 'static'}
      aria-labelledby={title && headingId ? headingId : undefined} aria-label={title ? undefined : label}>
      {title && <h2 id={headingId} className="aui-stickystory__title">{title}</h2>}
      <div className="aui-stickystory__grid">
        <ol className="aui-stickystory__steps">
          {steps.map((s, i) => (
            <li key={s.id} className="aui-stickystory__step" data-step={s.id} data-active={sticky && i === active ? '' : undefined}>
              <span className="aui-stickystory__n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <div className="aui-stickystory__text">
                <h3 className="aui-stickystory__h">{s.title}</h3>
                {s.body && <div className="aui-stickystory__body">{s.body}</div>}
              </div>
              {s.media && <div className="aui-stickystory__inline">{s.media}</div>}
            </li>
          ))}
        </ol>
        {sticky && (
          <div className="aui-stickystory__stage" aria-hidden="true">
            <div className="aui-stickystory__pin">
              <div className="aui-stickystory__rail"><span /></div>
              <div className="aui-stickystory__frames">
                {steps.map((s, i) => <div key={s.id} className="aui-stickystory__frame" data-active={i === active ? '' : undefined} {...{ inert: true }}>{s.media}</div>)}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
