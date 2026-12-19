// The one tiny shared scorer (ADR-05). Used by the site, the MCP servers and the CLI so results match.
// Phase 1 ranks by name, aliases, display name, tags, Bangla keywords and categories (roadmap O1);
// at M1 it delegates icon ranking to Articon v1.1's `searchIcons` (ENHANCE-ARTICON §2).
import type { IconRecord } from './types.ts';

export interface ScoredIcon { record: IconRecord; score: number }

const norm = (s: string) => s.normalize('NFKC').toLowerCase().trim();
const words = (s: string) => norm(s).split(/[\s\-_/]+/).filter(Boolean);

/** Score one icon for a query; 0 = no match. Higher is better. Deterministic. */
export function scoreIcon(query: string, r: IconRecord): number {
  const q = norm(query).replace(/\s+/g, '-');
  if (!q) return 0;
  const qWords = words(query);
  let best = 0;
  const take = (s: number) => { if (s > best) best = s; };

  if (r.name === q) take(100);
  for (const a of r.aliases) if (norm(a) === q) take(95);
  if (norm(r.displayName) === norm(query)) take(98);
  if (r.name.startsWith(q)) take(80 - Math.min(20, r.name.length - q.length));
  if (r.name.includes(q)) take(60 - Math.min(20, r.name.length - q.length));
  for (const a of r.aliases) if (norm(a).includes(q)) take(55);
  for (const t of [...r.tags, ...r.keywordsBn]) {
    const nt = norm(t);
    if (nt === norm(query)) take(70);
    else if (nt.includes(norm(query))) take(45);
  }
  for (const c of r.categories) if (c === q) take(30);

  // Every query word appears in the name/display name/tags → partial credit.
  if (best === 0 && qWords.length > 1) {
    const hay = [r.name, norm(r.displayName), ...r.aliases, ...r.tags.map(norm)].join(' ');
    if (qWords.every((w) => hay.includes(w))) take(40);
  }
  return best;
}

export function searchIcons(
  query: string,
  icons: readonly IconRecord[],
  opts: { limit?: number; category?: string } = {},
): ScoredIcon[] {
  const limit = Math.max(1, Math.min(opts.limit ?? 12, 50));
  const out: ScoredIcon[] = [];
  for (const record of icons) {
    if (opts.category && !record.categories.includes(opts.category as IconRecord['categories'][number])) continue;
    const score = scoreIcon(query, record);
    if (score > 0) out.push({ record, score });
  }
  out.sort((a, b) => b.score - a.score || a.record.name.localeCompare(b.record.name));
  return out.slice(0, limit);
}
