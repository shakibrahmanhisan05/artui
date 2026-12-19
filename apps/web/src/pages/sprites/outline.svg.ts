// One cached sprite of every outline icon, so the /icons grid HTML stays small (S-03 tiles use <use>).
import type { APIRoute } from 'astro';
import { icons, icon } from '../../lib/registry.ts';

export const GET: APIRoute = () => {
  const symbols = icons().map(({ name }) => {
    const svg = icon(name).svg.outline;
    const open = svg.slice(0, svg.indexOf('>') + 1);
    const inner = svg.slice(open.length, svg.lastIndexOf('</svg>'));
    const attr = (a: string) => open.match(new RegExp(`\\s${a}="([^"]*)"`))?.[1];
    const keep = ['viewBox', 'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin']
      .map((a) => (attr(a) ? ` ${a}="${attr(a)}"` : '')).join('');
    return `<symbol id="${name}"${keep}>${inner}</symbol>`;
  });
  return new Response(`<svg xmlns="http://www.w3.org/2000/svg">${symbols.join('')}</svg>`, {
    headers: { 'content-type': 'image/svg+xml' },
  });
};
