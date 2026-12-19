'use client';
import { createContext, forwardRef, isValidElement, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, type ComponentType, type HTMLAttributes, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { resolveTheme, type ResolvedTheme, type Vars } from '../core/theme/resolve';
import type { ThemeConfig, SoundPolicy } from '../core/theme/types';
import { cue as busCue, type Cue } from '../core/sound/bus';
import { cx, useMounted } from './hooks';

interface ThemeCtx { theme: ResolvedTheme; portal: HTMLElement | null; announce: (msg: string, politeness?: 'polite' | 'assertive') => void; soundPolicy: SoundPolicy }
const Ctx = createContext<ThemeCtx | null>(null);
export const useTheme = () => useContext(Ctx);

const block = (sel: string, v: Vars) => `${sel}{${Object.entries(v).map(([k, val]) => `${k}:${val}`).join(';')}}`;

export interface ThemeRootProps extends HTMLAttributes<HTMLDivElement> {
  theme: ThemeConfig;
  /** Override mode at runtime (e.g. a user's light/dark/system switch). */
  mode?: ThemeConfig['mode'];
  children?: ReactNode;
}

/**
 * Applies a theme to a bounded surface. Tokens are emitted as a scoped <style> (works without JS,
 * SSR- and hydration-safe); `system` mode switches with prefers-color-scheme in CSS, not in JS.
 * Also hosts the overlay portal and a polite/assertive live region.
 */
export const ThemeRoot = forwardRef<HTMLDivElement, ThemeRootProps>(function ThemeRoot({ theme, mode, className, children, ...rest }, ref) {
  const raw = useId();
  const id = 'aui' + raw.replace(/[^a-zA-Z0-9]/g, '');
  const key = JSON.stringify(theme) + (mode ?? '');
  const resolved = useMemo(() => resolveTheme({ ...theme, mode: mode ?? theme.mode }), [key]); // eslint-disable-line
  const m = resolved.config.mode!;
  const sel = `[data-aui-theme="${id}"]`;
  const css = useMemo(() => {
    const base = block(sel, resolved.shared) + block(sel, m === 'dark' ? resolved.dark : resolved.light);
    return m === 'system' ? base + `@media (prefers-color-scheme: dark){${block(sel, resolved.dark)}}` : base;
  }, [resolved, sel, m]);
  const [portal, setPortal] = useState<HTMLElement | null>(null);
  const polite = useRef<HTMLDivElement>(null), assertive = useRef<HTMLDivElement>(null);
  const announce = useCallback((msg: string, p: 'polite' | 'assertive' = 'polite') => {
    const el = p === 'polite' ? polite.current : assertive.current;
    if (!el) return;
    el.textContent = '';
    setTimeout(() => { el.textContent = msg; }, 30);
  }, []);
  const soundPolicy = resolved.config.sound?.policy ?? 'optional';
  const ctx = useMemo(() => ({ theme: resolved, portal, announce, soundPolicy }), [resolved, portal, announce, soundPolicy]);
  return (
    <Ctx.Provider value={ctx}>
      <div ref={ref} data-aui-theme={id} {...resolved.attrs} data-aui-sound={soundPolicy} className={cx('aui-root', className)} {...rest}>
        <style dangerouslySetInnerHTML={{ __html: css }} />
        {children}
        <div className="aui-portal" ref={setPortal} />
        <div className="aui-vh" aria-live="polite" ref={polite} />
        <div className="aui-vh" aria-live="assertive" ref={assertive} />
      </div>
    </Ctx.Provider>
  );
});
/** Alias with provider semantics. */
export const ThemeProvider = ThemeRoot;

/** Render into the theme's overlay layer so portalled content keeps the theme tokens. */
export function Portal({ children }: { children: ReactNode }) {
  const ctx = useTheme();
  const mounted = useMounted();
  if (!mounted) return null;
  const target = ctx?.portal ?? (typeof document !== 'undefined' ? document.body : null);
  return target ? createPortal(children, target) : null;
}

export function useAnnounce() {
  return useTheme()?.announce ?? (() => {});
}

/** Component-level cue that respects the theme's sound policy and the one-event-one-cue rule. */
export function useCue() {
  const ctx = useTheme();
  return useCallback((name: Cue, event?: unknown, key?: string) => busCue(name, { event: event as any, key, policy: ctx?.soundPolicy }), [ctx?.soundPolicy]);
}

// ── icon slot ──────────────────────────────────────────────────────────────
/** An icon may be an element (rendered as given) or a component type such as an Articon icon (`icon={Bell}`). */
export type IconSource = ReactNode | ComponentType<any>;
export const isComponentType = (x: unknown): x is ComponentType<any> =>
  typeof x === 'function' || (typeof x === 'object' && x !== null && !isValidElement(x) && '$$typeof' in (x as object));
export interface IconSlotOptions { size?: number; animate?: unknown; /** ArtUI owns the cue → silence the icon's own sound. */ silent?: boolean; className?: string; variant?: string }
/**
 * Render an icon slot. Component types receive { size, animate, sound, variant, 'aria-hidden' } — the Articon
 * contract — so ArtUI decides size, decorative status and sound ownership (no double cues).
 */
export function renderIcon(icon: IconSource, o: IconSlotOptions = {}): ReactNode {
  if (icon == null || icon === false) return null;
  const { size = 18, animate, silent = true, className, variant } = o;
  if (isComponentType(icon)) {
    const C = icon;
    return <C size={size} aria-hidden="true" className={cx('aui-icon', className)} {...(animate !== undefined ? { animate } : {})} sound={!silent} {...(variant ? { variant } : {})} />;
  }
  return <span className={cx('aui-icon', className)} aria-hidden="true">{icon}</span>;
}
