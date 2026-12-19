'use client';
import { forwardRef, useEffect, useId, useImperativeHandle, useMemo, useRef, type CSSProperties, type SVGProps } from 'react';
import type { IconDef, Variant } from '../core/types';
import { opticalStroke, renderInner } from '../core/render';
import { attach, play, type AnimateProp, type SoundMode } from '../core/attach';

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'ref' | 'children' | 'dangerouslySetInnerHTML'> {
  /** Visual variant. Default 'outline'. */
  variant?: Variant;
  /** Pixel size (number) or any CSS length. Default 24. */
  size?: number | string;
  /** Override the optical stroke (viewBox units). Default depends on size. */
  strokeWidth?: number;
  /** Motion trigger. 'hover' = hover + keyboard focus + press. false/'none' = static. Default 'hover'. */
  animate?: AnimateProp;
  /** Sound eligibility (global sound must also be enabled). true = on press/play(). 'always' = also hover/focus. */
  sound?: SoundMode;
  /** Accessible name. Without it the icon is decorative (aria-hidden). */
  label?: string;
  /** Duotone accent color (CSS color). */
  accent?: string;
  color?: string;
}

export interface IconHandle {
  /** Play the icon's motion (+ sound, if enabled) once — e.g. after an action completes. */
  play(): void;
  readonly element: SVGSVGElement | null;
}

const toNum = (s: number | string | undefined) => (typeof s === 'number' ? s : s && /^\d+(\.\d+)?(px)?$/.test(s) ? parseFloat(s) : 24);

/** Build a React component for one icon definition (tree-shakeable: one import per icon). */
export function createIcon(def: IconDef, displayName: string) {
  const C = forwardRef<IconHandle, IconProps>(function ArticonIcon(
    { variant = 'outline', size = 24, strokeWidth, animate = 'hover', sound = true, label, accent, color, className, style, onClick, ...rest },
    ref,
  ) {
    const rid = useId();
    const uid = 'ac' + rid.replace(/[^a-zA-Z0-9_-]/g, '');
    const svgRef = useRef<SVGSVGElement>(null);
    const px = toNum(size);
    const sw = strokeWidth ?? opticalStroke(px);
    const inner = useMemo(() => renderInner(def, { variant, uid, size: px, strokeWidth: sw }), [variant, uid, px, sw]);

    useImperativeHandle(ref, () => ({
      play: () => {
        if (svgRef.current) play(svgRef.current, def, { reason: 'api', sound });
      },
      get element() {
        return svgRef.current;
      },
    }), [sound]);

    // Behaviour is attached progressively on the client; the server renders the static SVG only.
    useEffect(() => {
      const el = svgRef.current;
      if (!el) return;
      return attach(el, def, { animate, sound });
    }, [animate, sound]);

    const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true as const };
    const st: CSSProperties = {
      ...(onClick ? {} : { pointerEvents: 'none' }),
      ...(color ? { color } : {}),
      ...(accent ? ({ '--ac-accent': accent, '--ac-accent-opacity': 1 } as CSSProperties) : {}),
      ...style,
    };
    return (
      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth={sw}
        strokeLinecap="round"
        strokeLinejoin="round"
        focusable="false"
        className={`ac ac-${def.name}${className ? ' ' + className : ''}`}
        data-ac={def.name}
        data-variant={variant}
        style={st}
        onClick={onClick}
        {...a11y}
        {...rest}
        dangerouslySetInnerHTML={{ __html: inner }}
      />
    );
  });
  C.displayName = displayName;
  return C;
}

/** Render any icon definition: <Icon icon={bell} />. */
export const Icon = forwardRef<IconHandle, IconProps & { icon: IconDef }>(function Icon({ icon, ...props }, ref) {
  const Comp = useMemo(() => createIcon(icon, 'Icon'), [icon]);
  return <Comp ref={ref} {...props} />;
});
