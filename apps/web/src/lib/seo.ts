// S-36 / SEO-PLAN §1–§5: canonical URLs, word-safe descriptions, JSON-LD nodes and OG image paths.
// Pages pass their JSON-LD nodes and OG image to Base/BaseBn; Shell.astro writes the head tags.
import { SITE_URL } from '../config/site.ts';

/** Absolute canonical URL: no query, no trailing slash, no `.html` (SEO-PLAN §1). */
export function canonical(pathname: string): string {
  const p = pathname.replace(/\.html$/, '').replace(/\/index$/, '').replace(/\/+$/, '');
  return SITE_URL + (p || '/');
}

/** Shorten text to at most `max` characters at a word boundary (S-36: "truncated at a word ≤ 155"). */
export function clip(text: string, max = 155): string {
  const s = text.replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  const at = cut.lastIndexOf(' ');
  return (at > max * 0.6 ? cut.slice(0, at) : cut).replace(/[\s,;:–—-]+$/, '') + '…';
}

/** S-36 titles are ≤ 60 characters, but the fixed templates overflow for long names ("Message Square Exclamation Point
 *  animated icon — free SVG & React | ArtUI"). Shorten without new words: drop the " — …" middle part, then the
 *  "| ArtUI" / "· ArtUI" suffix, then cut at a word. */
export function fitTitle(title: string, max = 60): string {
  const t = title.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const noMiddle = t.replace(/\s+—\s+[^—|·]+(?=\s+[|·]\s+ArtUI$)/, '');
  if (noMiddle.length <= max) return noMiddle;
  const bare = noMiddle.replace(/\s+[|·]\s+ArtUI$/, '');
  return bare.length <= max ? bare : clip(bare, max);
}

export const ORG = { '@type': 'Organization', name: 'Tarunno', url: 'https://tarunno.tech' } as const;
export const LICENSE = `${SITE_URL}/license`;

export type Crumb = { name: string; path?: string };
/** BreadcrumbList for detail pages (S-36); the last crumb is the page itself and has no `item`. */
export const breadcrumbs = (items: Crumb[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, ...(c.path ? { item: SITE_URL + c.path } : {}) })),
});

/** One JSON-LD document in `@graph` form (SEO-PLAN §3: one script per page). */
export const graph = (nodes: object[]) => ({ '@context': 'https://schema.org', '@graph': nodes });

/** OG image path (S-35.4): `/og/{type}/{slug}.png`. Generic pages use their own path as the slug. */
export const ogImage = (type: 'icon' | 'components' | 'palette' | 'template' | 'page', slug: string) => `/og/${type}/${slug}.png`;
export const pageSlug = (pathname: string) => pathname.replace(/\.html$/, '').replace(/^\/+|\/+$/g, '').replace(/\//g, '--') || 'home';
