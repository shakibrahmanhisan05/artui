// Names for the 404 suggestions (S-29) and the duplicate hint on /requests (S-24), from the registry at build.
import type { APIRoute } from 'astro';
import { componentPages, icons, palettes } from '../../lib/registry.ts';

const kebab = (n: string) => n.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2').toLowerCase();
export const GET: APIRoute = () => new Response(JSON.stringify({
  icons: icons().map((i) => i.name), components: componentPages().map((c) => kebab(c.name)), palettes: palettes().map((p) => p.slug),
}), { headers: { 'content-type': 'application/json' } });
