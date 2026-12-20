import { phrase, queryWords, tokenize, tokenizeRaw } from './normalize';
import type { SearchIconTuple } from './types';
import { SEARCH_TIEBREAK, SEARCH_WEIGHTS, type SearchSignal } from './weights';

/** An index entry with every string normalised once. */
export interface PreparedIcon {
  name: string;
  /** Name words as typed, joined by spaces (no plural fold): compared with the raw query for the exact-name signal. */
  nameRaw: string;
  /** Name words plural-folded, joined by spaces. */
  namePhrase: string;
  nameWords: string[];
  aliasPhrases: Set<string>;
  tags: string[];
  bn: string[];
  /** Every word of name, aliases, tags and Bangla keywords (plural-folded). */
  words: string[];
  /** Category slug words (and whole slug phrases) for this icon's categories. */
  categoryTerms: Set<string>;
}

export function prepareIcon(t: SearchIconTuple, categorySlugs: string[]): PreparedIcon {
  const [name, aliases, tags, bn, cats] = t;
  const nameTokens = tokenize(name);
  const aliasTokens = aliases.map(tokenize);
  const tagTokens = tags.map(tokenize);
  const bnTokens = bn.map(tokenize);
  const categoryTerms = new Set<string>();
  for (const n of cats) {
    const slug = categorySlugs[n - 1];
    if (!slug) continue;
    const toks = tokenize(slug);
    categoryTerms.add(phrase(toks));
    for (const w of toks) categoryTerms.add(w);
  }
  return {
    name,
    nameRaw: phrase(tokenizeRaw(name)),
    namePhrase: phrase(nameTokens),
    nameWords: nameTokens,
    aliasPhrases: new Set(aliasTokens.map(phrase)),
    tags: tagTokens.map(phrase),
    bn: bnTokens.map(phrase),
    words: [...new Set([...nameTokens, ...aliasTokens.flat(), ...tagTokens.flat(), ...bnTokens.flat()])],
    categoryTerms,
  };
}

export interface PreparedQuery {
  /** Query words without filler words ("the", "icon", ...), plural-folded. */
  tokens: string[];
  phrase: string;
  /** The phrase with every word kept ("sign in"); tried before the filler-free phrase for exact matches. */
  fullPhrase: string;
  /** Same two phrases as typed, without the plural fold (for the exact-name signal). */
  rawPhrase: string;
  fullRawPhrase: string;
}
export const prepareQuery = (query: string): PreparedQuery => {
  const w = queryWords(query);
  return { tokens: w.content, phrase: phrase(w.content), fullPhrase: phrase(w.all), rawPhrase: phrase(w.contentRaw), fullRawPhrase: phrase(w.allRaw) };
};

const MIN_PREFIX = 2;
/** Token-prefix points are capped at three query words so they never reach the alias or exact-name tier. */
const TOKEN_WORDS_MAX = 3;

/**
 * Score one icon for a query (specs S-35.2). The icon's score is its strongest signal, which keeps the order of the
 * tiers exact: exact name (100) > alias exact (80) > name prefix (60) > tag / Bangla keyword exact (40) > token
 * prefix (20 per query word, at most three) > category (10). Anything else that also fires only separates equal
 * scores, by less than 3 points in total (`SEARCH_TIEBREAK`), so no combination of weaker signals can outrank a
 * stronger tier. The exact-name signal compares the query as typed; the singular or plural of a name scores as an
 * alias (80), so `users` finds `users` before `user`. Returns null for no match.
 */
export function scoreIcon(q: PreparedQuery, e: PreparedIcon): { score: number; match: SearchSignal } | null {
  if (!q.phrase) return null;
  const W = SEARCH_WEIGHTS;
  const T = SEARCH_TIEBREAK;
  const hit: Partial<Record<SearchSignal, number>> = {};
  const set = (s: SearchSignal, v: number) => {
    if (v > (hit[s] ?? 0)) hit[s] = v;
  };

  // Exact signals try the full phrase first ("sign in"), then the phrase without filler words ("bell icon" -> "bell").
  const phrases = q.fullPhrase === q.phrase ? [q.phrase] : [q.fullPhrase, q.phrase];
  const raws = q.fullRawPhrase === q.rawPhrase ? [q.rawPhrase] : [q.fullRawPhrase, q.rawPhrase];
  const find = (list: string[]) => {
    for (const p of phrases) {
      const i = list.indexOf(p);
      if (i >= 0) return i;
    }
    return -1;
  };

  if (raws.includes(e.nameRaw)) set('exactName', W.exactName);
  else if (phrases.includes(e.namePhrase)) set('exactName', W.aliasExact);
  else if (q.fullPhrase.length >= MIN_PREFIX && e.namePhrase.startsWith(q.fullPhrase)) set('namePrefix', W.namePrefix);
  if (phrases.some((p) => e.aliasPhrases.has(p))) set('aliasExact', W.aliasExact);

  const orderBonus = (i: number, n: number) => T.listOrder * (1 - i / n);
  const ti = find(e.tags);
  if (ti >= 0) set('tag', W.tag + orderBonus(ti, e.tags.length));
  const bi = find(e.bn);
  if (bi >= 0) set('keywordsBn', W.keywordsBn + orderBonus(bi, e.bn.length));

  let tokenHits = 0;
  let nameHits = 0;
  for (const t of q.tokens) {
    if (t.length < MIN_PREFIX && !e.words.includes(t)) continue;
    if (e.words.some((w) => w.startsWith(t))) {
      tokenHits++;
      if (e.nameWords.some((w) => w.startsWith(t))) nameHits++;
    }
  }
  if (tokenHits) set('tokenPrefix', Math.min(tokenHits, TOKEN_WORDS_MAX) * W.tokenPrefix);

  if (e.categoryTerms.has(q.phrase) || q.tokens.some((t) => e.categoryTerms.has(t))) set('category', W.category);

  const fired = (Object.entries(hit) as [SearchSignal, number][]).sort((a, b) => b[1] - a[1]);
  if (!fired.length) return null;
  const [match, best] = fired[0];
  const support = Math.min(0.9, T.extraSignal * (fired.length - 1));
  const nameWord = Math.min(0.9, T.nameWord * nameHits);
  return { score: best + support + nameWord, match };
}
