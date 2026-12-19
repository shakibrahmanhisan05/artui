'use client';
import { forwardRef, type ComponentType, type ForwardRefExoticComponent, type RefAttributes } from 'react';
import type { Variant } from '../core/types';
import type { IconHandle, IconProps } from './createIcon';

/** Alias component that presets a variant (e.g. StarFilled = Star in 'solid'). */
export function withVariant(C: ForwardRefExoticComponent<IconProps & RefAttributes<IconHandle>> | ComponentType<any>, variant: Variant, displayName: string) {
  const W = forwardRef<IconHandle, IconProps>(function Preset(props, ref) {
    const Comp = C as any;
    return <Comp ref={ref} variant={variant} {...props} />;
  });
  W.displayName = displayName;
  return W;
}
