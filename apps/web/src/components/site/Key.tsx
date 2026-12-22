// The site's key for React islands: the same markup and classes as Key.astro (styles/keys.css).
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react';

export type KeyTone = 'surface' | 'plain' | 'raised' | 'primary' | 'accent' | 'accent2' | 'text' | 'grey';
type Common = { tone?: KeyTone; size?: number | 'sm' | 'md' | 'lg' | 'xl'; wide?: boolean; children?: ReactNode };
type AsLink = Common & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };
type AsButton = Common & ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };

export default function Key(props: AsLink | AsButton) {
  const { tone = 'surface', size, wide, children, className, style, ...rest } = props;
  const css = { ...(typeof size === 'number' ? { '--size': `${size}px` } : {}), ...style } as CSSProperties;
  const common = {
    className: ['key', className].filter(Boolean).join(' '), 'data-tone': tone,
    'data-size': typeof size === 'string' ? size : undefined, 'data-wide': wide ? '' : undefined, style: css,
  };
  const top = <span className="key__top">{children}</span>;
  if ('href' in rest && rest.href !== undefined) return <a {...common} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>{top}</a>;
  return <button type="button" {...common} {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}>{top}</button>;
}
