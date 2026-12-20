'use client';
import { forwardRef, useCallback, useId, useMemo, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { resolveTheme, type Vars } from '../core/theme/resolve';
import type { ThemeConfig } from '../core/theme/types';
import { ThemeContext } from './context';
import { cx } from './hooks';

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
    // typography.script 'auto': Bengali line heights and zero letter-spacing for lang="bn" content (the root itself or any descendant).
    const bn = Object.keys(resolved.bengali).length ? block(`${sel}:lang(bn),${sel} :lang(bn)`, resolved.bengali) : '';
    const base = block(sel, resolved.shared) + block(sel, m === 'dark' ? resolved.dark : resolved.light) + bn;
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
    <ThemeContext.Provider value={ctx}>
      <div ref={ref} data-aui-theme={id} {...resolved.attrs} data-aui-sound={soundPolicy} className={cx('aui-root', className)} {...rest}>
        <style dangerouslySetInnerHTML={{ __html: css }} />
        {children}
        <div className="aui-portal" ref={setPortal} />
        <div className="aui-vh" aria-live="polite" ref={polite} />
        <div className="aui-vh" aria-live="assertive" ref={assertive} />
      </div>
    </ThemeContext.Provider>
  );
});
/** Alias with provider semantics. */
export const ThemeProvider = ThemeRoot;
