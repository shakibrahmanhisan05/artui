// One cached sprite per variant (S-03 tiles use <use>, so the /icons HTML stays small). The root stroke width
// becomes `var(--ac-sw, <authored>)`, so the Stroke slider works through one CSS custom property on the grid.
import type { APIRoute, GetStaticPaths } from 'astro';
import { icons, icon } from '../../lib/registry.ts';

const VARIANTS = ['outline', 'solid', 'duotone', 'tonal', 'glass'] as const;
export const getStaticPaths: GetStaticPaths = () => VARIANTS.map((variant) => ({ params: { variant } }));

export const GET: APIRoute = ({ params }) => {
  const variant = params.variant as (typeof VARIANTS)[number];
  const symbols = icons().map(({ name }) => {
    const svg = icon(name).svg[variant];
    const open = svg.slice(0, svg.indexOf('>') + 1);
    const inner = svg.slice(open.length, svg.lastIndexOf('</svg>'));
    const attr = (a: string) => open.match(new RegExp(`\\s${a}="([^"]*)"`))?.[1];
    const keep = ['viewBox', 'fill', 'stroke', 'stroke-linecap', 'stroke-linejoin']
      .map((a) => (attr(a) ? ` ${a}="${attr(a)}"` : '')).join('');
    return `<symbol id="${name}"${keep} style="stroke-width:var(--ac-sw,${attr('stroke-width') ?? '1.75'})">${inner}</symbol>`;
  });
  return new Response(`<svg xmlns="http://www.w3.org/2000/svg">${symbols.join('')}</svg>`, {
    headers: { 'content-type': 'image/svg+xml' },
  });
};
