'use client';
import { forwardRef, useEffect, useMemo, useRef, useState, type CSSProperties, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import { cx, inlineKey, isRtl, useControllable, useEvent } from '../react/hooks';
import { motionLevel, watchMotion } from '../core/motion/runtime';
import { ShellNav } from '../react/shell';
import { Drawer } from './overlays';

type Space = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;
const sp = (n?: Space | string) => (n === undefined ? undefined : typeof n === 'number' ? (n === 0 ? '0px' : `var(--aui-s-${n})`) : n);
const vars = (o: Record<string, string | number | undefined>, style?: CSSProperties) => {
  const s: Record<string, string | number> = { ...(style as any) };
  for (const [k, v] of Object.entries(o)) if (v !== undefined) s[k] = v;
  return s as CSSProperties;
};

interface BoxProps extends HTMLAttributes<HTMLElement> { as?: ElementType; gap?: Space | string }

export const Stack = forwardRef<HTMLElement, BoxProps & { align?: CSSProperties['alignItems'] }>(function Stack({ as: C = 'div', gap, align, className, style, ...r }, ref) {
  return <C ref={ref} className={cx('aui-stack', className)} style={vars({ '--gap': sp(gap), alignItems: align as string }, style)} {...r} />;
});
export const Inline = forwardRef<HTMLElement, BoxProps & { align?: CSSProperties['alignItems']; justify?: CSSProperties['justifyContent']; wrap?: boolean }>(function Inline({ as: C = 'div', gap, align, justify, wrap, className, style, ...r }, ref) {
  return <C ref={ref} className={cx('aui-inline', className)} style={vars({ '--gap': sp(gap), '--align': align as string, justifyContent: justify as string, flexWrap: wrap ? 'wrap' : undefined }, style)} {...r} />;
});
export const Cluster = forwardRef<HTMLElement, BoxProps & { align?: CSSProperties['alignItems']; justify?: CSSProperties['justifyContent'] }>(function Cluster({ as: C = 'div', gap, align, justify, className, style, ...r }, ref) {
  return <C ref={ref} className={cx('aui-cluster', className)} style={vars({ '--gap': sp(gap), '--align': align as string, justifyContent: justify as string }, style)} {...r} />;
});
/** Responsive grid: `min` = auto-fill with a minimum track; `cols` = explicit preset that collapses at narrow container widths. */
/** `fit` stretches items to fill the row when there are fewer items than columns (auto-fit instead of auto-fill). */
export const Grid = forwardRef<HTMLElement, BoxProps & { min?: string; cols?: 1 | 2 | 3 | 4 | 5 | 6 | 12; fit?: boolean }>(function Grid({ as: C = 'div', gap, min, cols, fit, className, style, ...r }, ref) {
  return <C ref={ref} className={cx('aui-grid', className)} data-cols={cols} data-fit={fit || undefined} style={vars({ '--gap': sp(gap), '--min': min, '--cols': cols }, style)} {...r} />;
});
export const MasonryGrid = forwardRef<HTMLElement, BoxProps & { min?: string }>(function MasonryGrid({ as: C = 'div', gap, min, className, style, ...r }, ref) {
  return <C ref={ref} className={cx('aui-masonry', className)} style={vars({ '--gap': sp(gap), '--min': min }, style)} {...r} />;
});
export const PageContainer = forwardRef<HTMLElement, BoxProps & { max?: string }>(function PageContainer({ as: C = 'div', max, className, style, ...r }, ref) {
  return <C ref={ref} className={cx('aui-container', className)} style={vars({ '--max': max }, style)} {...r} />;
});
export interface ContentSectionProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> { title?: ReactNode; description?: ReactNode; headingLevel?: 2 | 3; pad?: Space | string; motif?: boolean; container?: boolean | string; actions?: ReactNode }
export const ContentSection = forwardRef<HTMLElement, ContentSectionProps>(function ContentSection({ title, description, headingLevel = 2, pad, motif, container = true, actions, className, style, children, id, ...r }, ref) {
  const H = `h${headingLevel}` as 'h2';
  const hid = id ? `${id}-title` : undefined;
  const inner = (
    <>
      {(title || description) && (
        <div className="aui-section-head" data-actions={actions ? '' : undefined}>
          <div className="aui-stack" style={{ ['--gap' as any]: 'var(--aui-s-3)' }}>
            {title && <H id={hid}>{title}</H>}
            {description && <p className="aui-lead">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </>
  );
  return (
    <section ref={ref} id={id} aria-labelledby={title ? hid : undefined} className={cx('aui-section', motif && 'aui-motif', className)} style={vars({ '--pad': sp(pad) }, style)} {...r}>
      {container ? <div className="aui-container" style={typeof container === 'string' ? { ['--max' as any]: container } : undefined}>{inner}</div> : inner}
    </section>
  );
});
export const AnchorSection = forwardRef<HTMLElement, ContentSectionProps & { id: string }>(function AnchorSection(p, ref) {
  return <ContentSection ref={ref} data-anchor-section="" style={{ scrollMarginTop: 'calc(var(--aui-ctl-h-lg) + var(--aui-s-8))', ...p.style }} {...p} />;
});

export const Surface = forwardRef<HTMLElement, BoxProps & { elevation?: 'flat' | 'raised' | 'overlay'; pad?: Space | string; motif?: boolean; radius?: string }>(function Surface({ as: C = 'div', elevation = 'flat', pad = 6, motif, radius, className, style, ...r }, ref) {
  return <C ref={ref} className={cx('aui-surface', motif && 'aui-motif', className)} data-elevation={elevation} style={vars({ padding: sp(pad), borderRadius: radius }, style)} {...r} />;
});
export const Inset = forwardRef<HTMLElement, BoxProps>(function Inset({ as: C = 'div', className, ...r }, ref) {
  return <C ref={ref} className={cx('aui-inset', className)} {...r} />;
});
export function Divider({ orientation = 'horizontal', label, decorative = !label, className, ...r }: HTMLAttributes<HTMLElement> & { orientation?: 'horizontal' | 'vertical'; label?: ReactNode; decorative?: boolean }) {
  if (label) return <div role="separator" aria-orientation={orientation} className={cx('aui-divider', className)} data-label="" {...r}>{label}</div>;
  return <div role={decorative ? 'presentation' : 'separator'} aria-orientation={decorative ? undefined : orientation} className={cx('aui-divider', className)} data-orientation={orientation} {...r} />;
}
export function Rule({ variant = 'solid', className, ...r }: HTMLAttributes<HTMLHRElement> & { variant?: 'solid' | 'double' | 'dotted' | 'motif' }) {
  return <hr className={cx('aui-rule', className)} data-variant={variant} {...r} />;
}
export function AspectRatioBox({ ratio = 16 / 9, className, style, ...r }: HTMLAttributes<HTMLDivElement> & { ratio?: number | string }) {
  return <div className={cx('aui-aspect', className)} style={vars({ '--ratio': String(ratio) }, style)} {...r} />;
}
export function VisuallyHidden({ as: C = 'span', ...r }: HTMLAttributes<HTMLElement> & { as?: ElementType }) {
  return <C className="aui-vh" {...r} />;
}
export function SkipLink({ href = '#main', children = 'Skip to main content', ...r }: HTMLAttributes<HTMLAnchorElement> & { href?: string }) {
  return <a href={href} className="aui-skip" {...r}>{children}</a>;
}
export const ScrollArea = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & { maxHeight?: string; label?: string }>(function ScrollArea({ maxHeight, label, className, style, ...r }, ref) {
  // Focusable + labelled so keyboard users can scroll it (WCAG 2.1.1).
  return <div ref={ref} tabIndex={0} role={label ? 'region' : undefined} aria-label={label} className={cx('aui-scroll', className)} style={vars({ maxHeight }, style)} {...r} />;
});
export function StickyRegion({ top = '0px', z = 10, className, style, ...r }: HTMLAttributes<HTMLDivElement> & { top?: string; z?: number }) {
  return <div className={cx('aui-sticky', className)} style={vars({ '--top': top, '--z': z }, style)} {...r} />;
}
export function ResponsiveSpacer({ size = 8, small = 6 }: { size?: Space; small?: Space }) {
  return <div aria-hidden="true" className="aui-spacer" style={vars({ '--h': sp(size), '--h-sm': sp(small) })} />;
}

/**
 * Reading progress for the page (or a scroll container via `target`). Decorative: progress is not announced.
 * Scroll-linked motion, so it only runs with full motion: under OS reduced motion or `data-aui-motion="reduced|none"`
 * (also when that changes mid-session) the scroll listener stops and the bar is hidden (its 3 px box stays, no shift).
 */
export function ScrollProgress({ target, position = 'fixed', label = 'Reading progress' }: { target?: React.RefObject<HTMLElement | null>; position?: 'fixed' | 'contained'; label?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [off, setOff] = useState(false);
  useEffect(() => {
    const el = target?.current ?? null;
    const src: HTMLElement | Window = el ?? window;
    const upd = () => {
      const s = el ? el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight) : window.scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
      bar.current?.style.setProperty('--p', String(Math.min(1, Math.max(0, s))));
    };
    let listening = false;
    const sync = () => {
      const full = motionLevel(host.current) === 'full';
      setOff(!full);
      if (full && !listening) { upd(); src.addEventListener('scroll', upd, { passive: true }); listening = true; }
      else if (!full && listening) { src.removeEventListener('scroll', upd); listening = false; }
    };
    sync();
    const stop = watchMotion(sync);
    return () => { stop(); if (listening) src.removeEventListener('scroll', upd); };
  }, [target]);
  return <div ref={host} className="aui-scrollprogress" data-position={position} data-off={off ? '' : undefined} aria-hidden="true" title={label}><span ref={bar} /></div>;
}

export function BackToTop({ threshold = 600, target, label = 'Back to top', children }: { threshold?: number; target?: React.RefObject<HTMLElement | null>; label?: string; children?: ReactNode }) {
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const el = target?.current ?? null;
    const src: HTMLElement | Window = el ?? window;
    const upd = () => setVis((el ? el.scrollTop : window.scrollY) > threshold);
    upd();
    src.addEventListener('scroll', upd, { passive: true });
    return () => src.removeEventListener('scroll', upd);
  }, [threshold, target]);
  const go = () => {
    const el = target?.current;
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    (el ?? window).scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
    const main = document.querySelector<HTMLElement>('main, [role=main]');
    main?.setAttribute('tabindex', '-1');
    main?.focus({ preventScroll: true });
  };
  return (
    <div className="aui-backtotop" data-visible={vis}>
      <button type="button" className="aui-btn" data-variant="soft" data-size="md" data-shape="round" aria-label={label} tabIndex={vis ? 0 : -1} aria-hidden={!vis} onClick={go}>
        {children ?? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg>}
      </button>
    </div>
  );
}

// ── shells ───────────────────────────────────────────────────────────────
export function AppShell({ header, footer, children, className, height, ...r }: HTMLAttributes<HTMLDivElement> & { header?: ReactNode; footer?: ReactNode; height?: string }) {
  return <div className={cx('aui-appshell', className)} style={vars({ '--shell-h': height })} {...r}>{header ?? <span />}<main id="main" tabIndex={-1} style={{ minWidth: 0 }}>{children}</main>{footer ?? <span />}</div>;
}
export const SiteShell = AppShell;
/**
 * App frame: sidebar, top bar and the page. On a narrow screen the sidebar leaves the frame and opens as a drawer
 * from the top bar's menu key (DashboardTopbar; a topbar `onMenu` handler takes over instead when given).
 */
export function DashboardShell({ sidebar, topbar, children, className, height, ...r }: HTMLAttributes<HTMLDivElement> & { sidebar?: ReactNode; topbar?: ReactNode; height?: string }) {
  const [nav, setNav] = useState(false);
  const has = !!sidebar;
  const ctx = useMemo(() => ({ openNav: has ? () => setNav(true) : undefined }), [has]);
  return (
    <ShellNav.Provider value={ctx}>
      <div className={cx('aui-dashshell', className)} style={vars({ '--shell-h': height })} {...r}>
        <div className="aui-dashshell__side">{sidebar}</div>
        <div className="aui-dashshell__top">{topbar}</div>
        <main id="main" tabIndex={-1} className="aui-dashshell__main">{children}</main>
      </div>
      {has && (
        <Drawer open={nav} onOpenChange={setNav} title="Navigation" hideTitle side="start" size="sm" className="aui-dashshell__drawer">
          <div className="aui-dashshell__drawerbody" onClick={(e) => { if ((e.target as Element).closest('a[href]')) setNav(false); }}>{sidebar}</div>
        </Drawer>
      )}
    </ShellNav.Provider>
  );
}
export function SidebarLayout({ side, children, sideWidth, position = 'start', gap, className, style, ...r }: HTMLAttributes<HTMLDivElement> & { side: ReactNode; sideWidth?: string; position?: 'start' | 'end'; gap?: Space }) {
  return <div className={cx('aui-sidebarlayout', className)} data-side={position} style={vars({ '--side': sideWidth, '--gap': sp(gap) }, style)} {...r}>{position === 'start' ? <>{side}<div>{children}</div></> : <><div>{children}</div>{side}</>}</div>;
}
export function HolyGrailLayout({ header, footer, start, end, children, className, ...r }: HTMLAttributes<HTMLDivElement> & { header?: ReactNode; footer?: ReactNode; start?: ReactNode; end?: ReactNode }) {
  return <div className={cx('aui-holygrail', className)} {...r}><header>{header}</header>{start && <aside data-slot="start">{start}</aside>}<main id="main" tabIndex={-1}>{children}</main>{end && <aside data-slot="end">{end}</aside>}<footer>{footer}</footer></div>;
}

/**
 * Two-pane layout with an accessible separator (APG "window splitter"): drag, or focus the handle and use
 * arrow keys (Home/End collapse, Enter restores). Fixed split when `resizable={false}`.
 */
export function SplitPane({ start, end, orientation = 'horizontal', value, defaultValue = 50, onValueChange, min = 15, max = 85, step = 2, resizable = true, label = 'Resize panels', className, style, ...r }: Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> & { start: ReactNode; end: ReactNode; orientation?: 'horizontal' | 'vertical'; value?: number; defaultValue?: number; onValueChange?: (v: number) => void; min?: number; max?: number; step?: number; resizable?: boolean; label?: string }) {
  const [v, setV] = useControllable(value, defaultValue, onValueChange);
  const root = useRef<HTMLDivElement>(null);
  const last = useRef(v);
  const [drag, setDrag] = useState(false);
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const onPointerDown = useEvent((e: React.PointerEvent) => {
    if (!resizable) return;
    (e.target as Element).setPointerCapture(e.pointerId);
    setDrag(true);
  });
  const onPointerMove = useEvent((e: React.PointerEvent) => {
    if (!drag || !root.current) return;
    const b = root.current.getBoundingClientRect();
    setV(clamp(orientation === 'horizontal' ? ((isRtl(root.current) ? b.right - e.clientX : e.clientX - b.left) / b.width) * 100 : ((e.clientY - b.top) / b.height) * 100));
  });
  const onKey = (e: React.KeyboardEvent) => {
    const dec = orientation === 'horizontal' ? 'ArrowLeft' : 'ArrowUp', inc = orientation === 'horizontal' ? 'ArrowRight' : 'ArrowDown';
    let n: number | null = null;
    const k = inlineKey(e);
    if (k === dec) n = v - step; else if (k === inc) n = v + step;
    else if (e.key === 'Home') { last.current = v; n = min; } else if (e.key === 'End') { last.current = v; n = max; }
    else if (e.key === 'Enter') n = last.current;
    if (n === null) return;
    e.preventDefault();
    setV(clamp(n));
  };
  return (
    <div ref={root} className={cx('aui-split', className)} data-orientation={orientation} style={vars({ '--split': `${v}%` }, style)} {...r}>
      <div>{start}</div>
      {resizable ? (
        <div role="separator" tabIndex={0} aria-label={label} aria-orientation={orientation === 'horizontal' ? 'vertical' : 'horizontal'} aria-valuenow={Math.round(v)} aria-valuemin={min} aria-valuemax={max}
          className="aui-split__handle" data-dragging={drag || undefined} onKeyDown={onKey} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={() => setDrag(false)} onPointerCancel={() => setDrag(false)} />
      ) : <div aria-hidden="true" className="aui-split__handle" style={{ cursor: 'default' }} />}
      <div>{end}</div>
    </div>
  );
}
