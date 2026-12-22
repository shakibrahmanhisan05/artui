// S-36 sitemaps: an index plus eight section sitemaps of real, indexable URLs only. No aliases (they 301), no template
// previews, no noindex pages (admin, errors, offline, empty categories), no hash routes. lastmod = the day the item's
// record last changed (packages/registry/lastmod.json); categories take their newest member; docs take git; plain pages none.
import { SITE_URL } from '../config/site.ts';
import { docHref, docPages } from './docs.ts';
import { gitDate } from './git-date.ts';
import { allIconCategories } from './icon-catalog.ts';
import { componentCategories, componentPages, icons, lastmods, paletteGroups, palettes, templates } from './registry.ts';
import { SHELVES } from './shelves.ts';

export type SitemapUrl = { loc: string; lastmod?: string };
export const SECTIONS = ['pages', 'icons', 'icon-categories', 'components', 'component-categories', 'palettes', 'templates', 'docs'] as const;
export type Section = (typeof SECTIONS)[number];

/** Pages that are indexable after launch (SEO-PLAN §1). `/benchmark` is left out while C-05 hides it. */
const PAGES = ['/', '/icons', '/draw', '/components', '/palettes', '/templates', '/theme-lab', '/agents', '/support', '/hire', '/changelog', '/requests', '/supporters', '/privacy', '/license', '/about', '/bn', '/bn/support', '/bn/guide', '/bn/privacy'];

const newest = (dates: (string | undefined)[]) => dates.filter((d): d is string => !!d).sort().at(-1);

export async function sitemapUrls(section: Section): Promise<SitemapUrl[]> {
  const lm = lastmods();
  const u = (path: string, lastmod?: string): SitemapUrl => ({ loc: SITE_URL + (path === '/' ? '/' : path), ...(lastmod ? { lastmod } : {}) });
  switch (section) {
    case 'pages':
      return PAGES.map((p) => u(p));
    case 'icons':
      return icons().map((i) => u(`/icons/${i.name}`, lm[`icon:${i.name}`]));
    case 'icon-categories': {
      const all = icons();
      return allIconCategories().flatMap((c) => {
        const members = all.filter((i) => (i.categories as string[]).includes(c.slug));
        return members.length ? [u(`/icons/category/${c.slug}`, newest(members.map((i) => lm[`icon:${i.name}`])))] : [];
      });
    }
    case 'components':
      return componentPages().map((c) => u(`/components/${c.slug}`, lm[`component:${c.name}`]));
    case 'component-categories': {
      // The 18 categories, the eight shelf pages (PRESS-IT.md §6.4) and the A to Z list.
      const pages = componentPages();
      const of = (cats: string[]) => newest(pages.filter((p) => cats.includes(p.categorySlug)).map((p) => lm[`component:${p.name}`]));
      return [
        ...SHELVES.map((s) => u(`/components/group/${s.slug}`, of(s.categories))),
        ...componentCategories().map((c) => u(`/components/category/${c.slug}`, of([c.slug]))),
        u('/components/all', newest(pages.map((p) => lm[`component:${p.name}`]))),
      ];
    }
    case 'palettes': {
      const all = palettes();
      return [
        ...paletteGroups().map((g) => u(`/palettes/group/${g.slug}`, newest(all.filter((p) => p.group === g.slug).map((p) => lm[`palette:${p.slug}`])))),
        ...all.map((p) => u(`/palettes/${p.slug}`, lm[`palette:${p.slug}`])),
      ];
    }
    case 'templates':
      return templates().map((t) => u(`/templates/${t.slug}`, lm[`template:${t.slug}`]));
    case 'docs': {
      const docs = await docPages();
      const dates = docs.map((d) => (d.filePath ? gitDate(d.filePath) : undefined));
      return [u('/docs', newest(dates)), ...docs.map((d, i) => u(docHref(d.id), dates[i]))];
    }
  }
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const urlsetXml = (urls: SitemapUrl[]) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((x) => `<url><loc>${esc(x.loc)}</loc>${x.lastmod ? `<lastmod>${x.lastmod}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`;
export const indexXml = (items: SitemapUrl[]) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items
    .map((x) => `<sitemap><loc>${esc(x.loc)}</loc>${x.lastmod ? `<lastmod>${x.lastmod}</lastmod>` : ''}</sitemap>`).join('\n')}\n</sitemapindex>\n`;
