// "Try on this site" (S-10) and Shuffle: the site theme re-resolved with one palette, as plain CSS custom properties.
// Same engine and settings as the build-time site theme (theme/site-theme.ts); mode, pack and motion stay the user's.
// The page stores this text in localStorage and the pre-paint script in Base.astro injects it (no engine on the client).
import type { APIRoute } from 'astro';
import { palettes } from '../../../lib/registry.ts';
import { paletteThemeCSS } from '../../../theme/site-theme.ts';

export function getStaticPaths() {
  return palettes().map((p) => ({ params: { slug: p.slug } }));
}
export const GET: APIRoute = ({ params }) =>
  new Response(paletteThemeCSS(params.slug as string), { headers: { 'content-type': 'text/css; charset=utf-8' } });
