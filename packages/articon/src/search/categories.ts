/**
 * Category slugs, index i ↔ Articon category number i + 1 (same list as `packages/registry/src/categories.ts`, S-04).
 * Slug 24 `bangladesh` arrives with the Phase 5 pack; until then no icon carries category 24.
 */
export const CATEGORY_SLUGS = [
  'universal', 'accounts', 'communication', 'ecommerce', 'saas-dashboards', 'content-cms',
  'search-maps', 'education', 'medical', 'food', 'real-estate', 'travel', 'social', 'jobs-hr',
  'finance', 'technology', 'ai-automation', 'creative', 'security', 'events', 'charity', 'gaming',
  'mobile-app', 'bangladesh',
] as const;
export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

/** Slug for category number `n` (1-based), or undefined when unknown. */
export const categorySlug = (n: number): CategorySlug | undefined => CATEGORY_SLUGS[n - 1];
/** Category number for a slug, or undefined. */
export const categoryNumber = (slug: string): number | undefined => {
  const i = (CATEGORY_SLUGS as readonly string[]).indexOf(slug);
  return i < 0 ? undefined : i + 1;
};
