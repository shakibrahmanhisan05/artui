'use client';
import { isValidElement, useCallback, useContext, type ComponentType, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cue as busCue, type Cue } from '../core/sound/bus';
import { ThemeContext } from './context';
import { cx, useMounted } from './hooks';

// ThemeRoot (and with it the theme engine and the 68 palettes) lives in ./theme-root so that components that only read
// the context, such as Button or SiteHeader, never pull the engine into an app that resolves its theme on the server.

export const useTheme = () => useContext(ThemeContext);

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
/** The big icon of a card, a feature, an option or an empty state. The theme's style decides its weight: `press-it` uses the solid cut. */
export function LeadIcon({ icon, size }: { icon: IconSource; size: number }) {
  return renderIcon(icon, { size, variant: useTheme()?.theme.attrs['data-aui-icons'] });
}
