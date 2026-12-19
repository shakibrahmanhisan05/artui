// Icon category slugs (specs.md S-00 route notes, PX-052): kebab-case of the category title, shortened.
// Index i ↔ Articon category number i + 1. `bangladesh` (24) arrives with the Phase 5 BD pack.
export const ICON_CATEGORY_SLUGS = [
  'universal', 'accounts', 'communication', 'ecommerce', 'saas-dashboards', 'content-cms',
  'search-maps', 'education', 'medical', 'food', 'real-estate', 'travel', 'social', 'jobs-hr',
  'finance', 'technology', 'ai-automation', 'creative', 'security', 'events', 'charity', 'gaming',
  'mobile-app', 'bangladesh',
] as const;
export type IconCategorySlug = (typeof ICON_CATEGORY_SLUGS)[number];

export function categorySlugFromNumber(n: number): IconCategorySlug {
  const slug = ICON_CATEGORY_SLUGS[n - 1];
  if (!slug) throw new Error(`Unknown Articon category number ${n}`);
  return slug;
}
