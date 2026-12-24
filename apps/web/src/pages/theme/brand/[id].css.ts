// One brand's CSS (BRAND.md §3), like /theme/palette/{slug}.css: fetched when its turn comes, kept in localStorage by
// lib/brand.ts and put on by the head script of the next page. The default brand is the site theme, so it has no file.
import type { APIRoute } from 'astro';
import { BRAND_DEFAULT, BRAND_ORDER } from '../../../config/brand.ts';
import { brandThemeCSS, type StyledBrand } from '../../../theme/brands.ts';

export function getStaticPaths() {
  return BRAND_ORDER.filter((id) => id !== BRAND_DEFAULT).map((id) => ({ params: { id } }));
}
export const GET: APIRoute = ({ params }) =>
  new Response(brandThemeCSS(params.id as StyledBrand), { headers: { 'content-type': 'text/css; charset=utf-8' } });
