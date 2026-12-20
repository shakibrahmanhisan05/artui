'use client';
import { forwardRef, useEffect, useState } from 'react';
import type { IconDef } from '../core/types';
import { Icon, type IconHandle, type IconProps } from './createIcon';
import { loadIcon, resolveName, type IconName } from '../generated/loaders';

/**
 * <DynamicIcon name="bell" /> — resolve by name (or legacy alias) and lazy-load just that icon.
 * Use for CMS-driven or user-configurable icons. For first-paint/SSR-critical icons prefer the
 * static per-icon import (`import { Bell } from '@tarunno/articon/react'`), which renders on the server.
 * Until the icon chunk arrives, an empty, same-size, aria-hidden SVG holds the space (no layout shift).
 */
export const DynamicIcon = forwardRef<IconHandle, IconProps & { name: IconName | (string & {}) }>(function DynamicIcon({ name, ...props }, ref) {
  const [def, setDef] = useState<IconDef | null>(null);
  useEffect(() => {
    let live = true;
    const canonical = resolveName(name);
    if (!canonical) {
      if (typeof console !== 'undefined') console.warn(`[articon] unknown icon "${name}"`);
      return;
    }
    loadIcon(canonical).then((d) => live && setDef(d));
    return () => {
      live = false;
    };
  }, [name]);
  if (!def) {
    const s = props.size ?? 24;
    return <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true" className={props.className} style={props.style} />;
  }
  return <Icon ref={ref} icon={def} {...props} />;
});
