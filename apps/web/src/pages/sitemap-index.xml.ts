// S-36: /sitemap-index.xml → the eight section sitemaps, each with its newest lastmod.
import type { APIRoute } from 'astro';
import { SITE_URL } from '../config/site.ts';
import { SECTIONS, indexXml, sitemapUrls } from '../lib/sitemap.ts';

export const GET: APIRoute = async () => {
  const items = await Promise.all(SECTIONS.map(async (s) => {
    const last = (await sitemapUrls(s)).map((x) => x.lastmod).filter(Boolean).sort().at(-1);
    return { loc: `${SITE_URL}/sitemap-${s}.xml`, ...(last ? { lastmod: last } : {}) };
  }));
  return new Response(indexXml(items), { headers: { 'content-type': 'application/xml; charset=utf-8' } });
};
