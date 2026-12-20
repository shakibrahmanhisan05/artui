/**
 * Icon search: a tiny scorer over name, aliases, tags, Bangla keywords and categories (ENHANCE-ARTICON §2.3,
 * specs S-35.2). No dependency. The same weights drive the site's cross-type index through `SEARCH_WEIGHTS`.
 *
 *   import { searchIcons } from '@tarunno/articon';
 *   searchIcons('টাকা');          // Bangla works
 *   searchIcons('notification', { limit: 5 });
 *
 * To avoid bundling the index, fetch `@tarunno/articon/search-index.json` and pass it to `createIconSearch`.
 */
import type { IconName } from '../generated/loaders';
import { SEARCH_INDEX } from '../generated/search-index';
import { categoryNumber } from './categories';
import { prepareIcon, prepareQuery, scoreIcon, type PreparedIcon } from './score';
import type { IconSearchResult, SearchIndexData, SearchOptions } from './types';

export { SEARCH_WEIGHTS, SEARCH_TIEBREAK, type SearchWeights, type SearchSignal } from './weights';
export { CATEGORY_SLUGS, categorySlug, categoryNumber, type CategorySlug } from './categories';
export { normalizeText, tokenize, tokenizeRaw, queryTokens, queryWords, phrase } from './normalize';
// Scoring entry points, so the site's cross-type index can reuse the exact semantics.
export { scoreIcon, prepareIcon, prepareQuery, type PreparedIcon, type PreparedQuery } from './score';
export type { IconSearchResult, SearchIndexData, SearchIconTuple, SearchOptions } from './types';

export type IconSearch = (query: string, options?: SearchOptions) => IconSearchResult[];

/** Build a search function over any index (for example the JSON file fetched lazily by a website). */
export function createIconSearch(index: SearchIndexData): IconSearch {
  const prepared: { icon: PreparedIcon; cats: number[] }[] = index.icons.map((t) => ({ icon: prepareIcon(t, index.categories), cats: t[4] }));
  return (query, options = {}) => {
    const limit = Math.max(1, Math.floor(options.limit ?? 12));
    let cat: number | undefined;
    if (options.category != null) {
      cat = typeof options.category === 'number' ? options.category : categoryNumber(options.category);
      if (cat == null) return [];
    }
    const q = prepareQuery(query);
    if (!q.phrase) return [];
    const out: IconSearchResult[] = [];
    for (const { icon, cats } of prepared) {
      if (cat != null && !cats.includes(cat)) continue;
      const r = scoreIcon(q, icon);
      if (r) out.push({ name: icon.name as IconName, score: r.score, match: r.match });
    }
    // Highest score first; ties by name (code-unit order, so results are identical in every runtime).
    out.sort((a, b) => b.score - a.score || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    return out.slice(0, limit);
  };
}

let bundled: IconSearch | undefined;

/** Search the bundled index. Returns `[]` for an empty query. */
export function searchIcons(query: string, options?: SearchOptions): IconSearchResult[] {
  return (bundled ??= createIconSearch(SEARCH_INDEX))(query, options);
}
