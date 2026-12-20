/**
 * Search scorer weights, shared with the site's cross-type index (specs S-35.2, ADR-05).
 * `packages/registry` imports these so icons, components, palettes and templates rank on the same numbers.
 */
export const SEARCH_WEIGHTS = {
  /** Query equals the icon name (kebab-case compared as words). */
  exactName: 100,
  /** Query is a strict prefix of the icon name. */
  namePrefix: 60,
  /** Query equals one of the icon's aliases. */
  aliasExact: 80,
  /** Query equals one of the icon's English tags. */
  tag: 40,
  /** Query equals one of the icon's Bangla keywords. */
  keywordsBn: 40,
  /** Per query word that starts any word of the name, aliases, tags or Bangla keywords. */
  tokenPrefix: 20,
  /** Query word equals a word of one of the icon's category slugs. */
  category: 10,
} as const;
export type SearchWeights = typeof SEARCH_WEIGHTS;
export type SearchSignal = keyof SearchWeights;

/**
 * Refinements that only separate otherwise-equal scores. Each is below 1 in total, so no refinement can ever outrank a
 * whole weight step. Tags and Bangla keywords are written most-defining-first; an earlier match scores a little
 * higher than a later one.
 */
export const SEARCH_TIEBREAK = {
  /** Maximum extra points for a tag or Bangla keyword at position 0 (falls linearly to 0 at the end of the list). */
  listOrder: 0.9,
  /** Extra points per query word that starts a word of the icon's own name (so `dashboard` ranks `layout-dashboard` first). Capped at 0.9. */
  nameWord: 0.4,
} as const;
