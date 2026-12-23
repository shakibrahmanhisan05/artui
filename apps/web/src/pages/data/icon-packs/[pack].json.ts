// The animated icons of /icons and its category pages, in lazy packs (PRESS-IT.md §6.6): one JSON file per index section
// (the loved keys, then each category's own icons) instead of one file per icon. A key fetches its pack on the first
// hover or press; the static sprite shows until then. Built from Articon's own definitions, so nothing is redrawn.
import type { APIRoute } from 'astro';
import * as all from '@tarunno/articon/icons';
import type { IconDef } from '@tarunno/articon';
import { indexSections } from '../../../lib/icon-catalog.ts';

const defs = new Map((Object.values(all) as IconDef[]).map((d) => [d.name, d] as const));

export function getStaticPaths() {
  return indexSections().map((s) => ({ params: { pack: s.id }, props: { names: s.icons.map((r) => r.name) } }));
}

export const GET: APIRoute = ({ props }) => {
  const names = (props as { names: string[] }).names;
  const missing = names.filter((n) => !defs.has(n));
  if (missing.length) throw new Error(`icon pack: no Articon definition for ${missing.join(', ')}`);
  return new Response(JSON.stringify(Object.fromEntries(names.map((n) => [n, defs.get(n)]))), { headers: { 'content-type': 'application/json' } });
};
