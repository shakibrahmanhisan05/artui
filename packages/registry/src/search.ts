// The one shared scorer (ADR-05). Used by the site, the MCP servers and the CLI so results match.
// Icon ranking is Articon's own `searchIcons` (S-35.2 weights, ENHANCE-ARTICON §2); this adapter maps its
// `{ name, score }` hits back to registry records. Components, palettes and templates join the cross-type
// index later with the same `SEARCH_WEIGHTS`.
import { searchIcons as articonSearch } from '@tarunno/articon/search';
import type { IconRecord } from './types.ts';

export { SEARCH_WEIGHTS } from '@tarunno/articon/search';

export interface ScoredIcon { record: IconRecord; score: number }

export function searchIcons(
  query: string,
  icons: readonly IconRecord[],
  opts: { limit?: number; category?: string } = {},
): ScoredIcon[] {
  const limit = Math.max(1, Math.min(opts.limit ?? 12, 50));
  const byName = new Map(icons.map((r) => [r.name, r] as const));
  const out: ScoredIcon[] = [];
  for (const hit of articonSearch(query, { limit: byName.size, category: opts.category })) {
    const record = byName.get(hit.name);
    if (!record) continue;
    out.push({ record, score: hit.score });
    if (out.length === limit) break;
  }
  return out;
}
