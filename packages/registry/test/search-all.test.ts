// AC-S35-2: 60 fixture queries (Articon's 40 icon queries + 20 for components and palettes), each with its expected
// result in the top 5 of its group; and the size budget of search/all.json (S-35.2: ≤ 120 KB gzip).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { SEARCH_FIXTURES } from '../../articon/tests/search-fixtures.ts';
import { createSearch, type SearchAll, type SearchKind } from '../src/search-all.ts';

const FILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../out/search/all.json');
const raw = readFileSync(FILE);
const index = JSON.parse(raw.toString('utf8')) as SearchAll;
const search = createSearch(index);
const ids = (q: string, kind: SearchKind, n = 5) => (search(q, n).find((g) => g.kind === kind)?.docs ?? []).map((d) => d.id);

const MORE: [query: string, kind: SearchKind, expect: string][] = [
  ['button', 'c', 'button'], ['modal', 'c', 'dialog'], ['date picker', 'c', 'date-picker'], ['tabs', 'c', 'tabs'], ['toast', 'c', 'toast'],
  ['command palette', 'c', 'command-palette'], ['pricing', 'c', 'pricing-card'], ['accordion', 'c', 'accordion'], ['site header', 'c', 'site-header'],
  ['data table', 'c', 'data-table'], ['tooltip', 'c', 'tooltip'], ['bottom sheet', 'c', 'bottom-sheet'], ['file upload', 'c', 'file-dropzone'],
  ['cloud dancer', 'p', 'cloud-dancer-persimmon'], ['rickshaw', 'p', 'dhaka-rickshaw-art'], ['monsoon', 'p', 'monsoon-teal-marigold'],
  ['plum', 'p', 'plum-noir-wasabi'], ['agency', 'p', 'cloud-dancer-persimmon'], ['wasabi', 'p', 'plum-noir-wasabi'], ['marigold', 'p', 'monsoon-teal-marigold'],
];

describe('search/all.json (S-35.2)', () => {
  it.each(SEARCH_FIXTURES)('icons: "$query" → $expect', ({ query, expect: name }) => { expect(ids(query, 'i')).toContain(name); });
  it.each(MORE)('"%s" → %s:%s', (q, kind, name) => { expect(ids(q, kind)).toContain(name); });
  it('has 60 fixture queries', () => { expect(SEARCH_FIXTURES.length + MORE.length).toBe(60); });
  it('is at most 120 KB gzip', () => { expect(gzipSync(raw).length).toBeLessThanOrEqual(120_000); });

  it('puts the exact icon first (AC-S01-2)', () => {
    const [first] = search('bell');
    expect(first?.kind).toBe('i');
    expect(first?.docs[0]?.id).toBe('bell');
    expect(first!.docs.length).toBeLessThanOrEqual(8);
    expect(first!.total).toBeGreaterThanOrEqual(first!.docs.length);
  });
  it('puts a page above weaker matches when its title is what was typed', () => {
    const withPage = createSearch({ v: 1, docs: [...index.docs, { t: 'g', id: '/theme-lab', n: 'Theme Lab' }] });
    expect(withPage('theme lab')[0]).toMatchObject({ kind: 'g', docs: [{ id: '/theme-lab' }] });
  });
  it('returns nothing for an empty query or nonsense', () => {
    expect(search('  ')).toEqual([]);
    expect(search('qqzzxx')).toEqual([]);
  });
});
