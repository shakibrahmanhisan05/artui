// S-36 robots.txt, from INDEXING: before launch everything is disallowed (and every page carries noindex);
// from Phase 14 (INDEXING=on) the exact text of S-36.
import type { APIRoute } from 'astro';
import { SITE_URL } from '../config/site.ts';
import { INDEXING } from '../lib/indexing.ts';

export const GET: APIRoute = () =>
  new Response(
    INDEXING
      ? `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /mcp\nSitemap: ${SITE_URL}/sitemap-index.xml\n`
      : 'User-agent: *\nDisallow: /\n',
    { headers: { 'content-type': 'text/plain; charset=utf-8' } },
  );
