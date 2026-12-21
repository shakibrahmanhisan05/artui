// S-34 search/all.json as the site serves it: the registry's documents plus the site's own pages. The build copies the
// rest of the registry next to it (astro.config.mjs), except this file.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { APIRoute } from 'astro';
import type { SearchAll } from 'registry/search-all';
import { REGISTRY_OUT } from '../../../../lib/registry.ts';
import { pageDocs } from '../../../../lib/site-pages.ts';

export const GET: APIRoute = async () => {
  const all = JSON.parse(readFileSync(path.join(REGISTRY_OUT, 'search/all.json'), 'utf8')) as SearchAll;
  return new Response(JSON.stringify({ v: 1, docs: [...all.docs, ...(await pageDocs())] } satisfies SearchAll), { headers: { 'content-type': 'application/json' } });
};
