import type { IconName } from '../generated/loaders';
import type { SearchSignal } from './weights';

/** One icon in the search index: [name, aliases, tags, keywordsBn, category numbers]. */
export type SearchIconTuple = [name: string, aliases: string[], tags: string[], keywordsBn: string[], categories: number[]];

/** Shape of `dist-data/search-index.json` (and of the bundled default index). */
export interface SearchIndexData {
  /** Format version. */
  v: 1;
  /** Category slugs; category number n is `categories[n - 1]`. */
  categories: string[];
  icons: SearchIconTuple[];
}

export interface IconSearchResult {
  name: IconName;
  /** Sum of the matched weights (plus the sub-1 list-order refinement). 0 never appears. */
  score: number;
  /** The strongest signal that matched. */
  match: SearchSignal;
}

export interface SearchOptions {
  /** Maximum results (default 12, at least 1). */
  limit?: number;
  /** Only icons in this category (number 1-based or slug). */
  category?: number | string;
}
