// S-36: one sitemap per section (pages, icons, icon-categories, components, component-categories, palettes, templates, docs).
import type { APIRoute } from 'astro';
import { SECTIONS, sitemapUrls, urlsetXml, type Section } from '../lib/sitemap.ts';

export const getStaticPaths = () => SECTIONS.map((section) => ({ params: { section } }));

export const GET: APIRoute = async ({ params }) =>
  new Response(urlsetXml(await sitemapUrls(params.section as Section)), { headers: { 'content-type': 'application/xml; charset=utf-8' } });
