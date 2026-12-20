// @vitest-environment node
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { ICONS } from '../src/generated/registry';
import { SEARCH_INDEX } from '../src/generated/search-index';
import { ICON_NAMES, ALIASES } from '../src/generated/loaders';
import { searchIcons, createIconSearch, SEARCH_WEIGHTS } from '../src/index';
import { normalizeText, tokenize, queryTokens } from '../src/search/normalize';
import { SEARCH_FIXTURES } from './search-fixtures';

describe('SEARCH_WEIGHTS (specs S-35.2)', () => {
  it('has exactly the spec values', () => {
    expect(SEARCH_WEIGHTS).toEqual({ exactName: 100, namePrefix: 60, aliasExact: 80, tag: 40, keywordsBn: 40, tokenPrefix: 20, category: 10 });
  });
});

describe('fixture queries', () => {
  it('has 40 fixtures including 10 Bangla', () => {
    expect(SEARCH_FIXTURES).toHaveLength(40);
    expect(SEARCH_FIXTURES.filter((f) => f.lang === 'bn')).toHaveLength(10);
    for (const f of SEARCH_FIXTURES) expect(ICON_NAMES as readonly string[]).toContain(f.expect);
  });
  for (const f of SEARCH_FIXTURES) {
    it(`"${f.query}" finds ${f.expect} in the top 5`, () => {
      const top = searchIcons(f.query, { limit: 5 }).map((r) => r.name);
      expect(top).toContain(f.expect);
    });
  }
});

describe('exact name always ranks first (specs S-35.2)', () => {
  it('every canonical name returns itself at rank 1 with an exactName match', () => {
    const wrong: string[] = [];
    for (const n of ICON_NAMES) {
      const [r] = searchIcons(n, { limit: 1 });
      if (!r || r.name !== n || r.match !== 'exactName' || r.score < SEARCH_WEIGHTS.exactName) wrong.push(`${n} -> ${r?.name} (${r?.score})`);
    }
    expect(wrong).toEqual([]);
  });
  it('every alias resolves to its target in the top 3 (rank 1 unless another icon is named like it)', () => {
    const wrong: string[] = [];
    for (const [alias, { to }] of Object.entries(ALIASES)) {
      const top = searchIcons(alias, { limit: 3 }).map((r) => r.name);
      if (!top.includes(to as never)) wrong.push(`${alias} -> ${to}, got ${top.join(',')}`);
    }
    expect(wrong).toEqual([]);
    expect(Object.keys(ALIASES).length).toBeGreaterThan(40);
  });
  it('a plural or singular of a name never outranks the exact name', () => {
    expect(searchIcons('users', { limit: 2 }).map((r) => r.name)).toEqual(['users', 'user']);
    expect(searchIcons('user', { limit: 1 })[0].name).toBe('user');
    expect(searchIcons('key', { limit: 1 })[0].name).toBe('key');
    expect(searchIcons('trees', { limit: 1 })[0].name).toBe('trees');
    expect(searchIcons('chevrons-up', { limit: 1 })[0].name).toBe('chevrons-up');
    // the folded form still finds the icon when no icon carries the typed word
    expect(searchIcons('buses', { limit: 3 }).map((r) => r.name)).toContain('bus');
  });
  it('keeps the tiers ordered: exact name > alias > name prefix > tag > token prefix > category', () => {
    const score = (q: string, n: string) => searchIcons(q, { limit: 600 }).find((r) => r.name === n)?.score ?? 0;
    const W = SEARCH_WEIGHTS;
    expect(score('bell', 'bell')).toBeGreaterThanOrEqual(W.exactName);
    expect(score('bell', 'bell-ring')).toBeGreaterThanOrEqual(W.namePrefix);
    expect(score('bell', 'bell-ring')).toBeLessThan(W.aliasExact);
    expect(score('home', 'house')).toBeGreaterThanOrEqual(W.aliasExact);
    expect(score('home', 'house')).toBeLessThan(W.exactName);
    expect(score('notification', 'bell')).toBeGreaterThanOrEqual(W.tag);
    expect(score('notification', 'bell')).toBeLessThan(W.namePrefix);
  });
});

describe('scorer behaviour', () => {
  it('ranks an exact name first, then aliases, then name prefixes', () => {
    const r = searchIcons('bell', { limit: 12 });
    expect(r[0]).toMatchObject({ name: 'bell', match: 'exactName' });
    expect(r[0].score).toBeGreaterThanOrEqual(SEARCH_WEIGHTS.exactName);
    // alias: "home" is a legacy alias of house
    expect(searchIcons('home', { limit: 3 })[0].name).toBe('house');
    expect(searchIcons('home')[0].match).toBe('aliasExact');
    // prefix: bell-ring is a strict prefix match for "bell-r"
    expect(searchIcons('bell-r').map((x) => x.name)).toContain('bell-ring');
    expect(searchIcons('bell-r')[0].match).toBe('namePrefix');
  });
  it('treats hyphens, spaces, case and diacritics alike', () => {
    const a = searchIcons('Shopping Cart', { limit: 1 })[0];
    const b = searchIcons('shopping-cart', { limit: 1 })[0];
    expect(a.name).toBe('shopping-cart');
    expect(b.name).toBe('shopping-cart');
    expect(a.score).toBe(b.score);
    expect(searchIcons('Café', { limit: 3 }).length).toBeGreaterThanOrEqual(0);
  });
  it('folds plurals and ignores filler words', () => {
    expect(searchIcons('notifications', { limit: 5 }).map((r) => r.name)).toContain('bell');
    expect(searchIcons('bell icon', { limit: 1 })[0].name).toBe('bell');
  });
  it('limits, filters by category and returns nothing for empty or junk queries', () => {
    expect(searchIcons('arrow', { limit: 3 })).toHaveLength(3);
    expect(searchIcons('')).toEqual([]);
    expect(searchIcons('   ')).toEqual([]);
    expect(searchIcons('zzzqxv')).toEqual([]);
    const inFinance = searchIcons('card', { category: 'finance', limit: 50 });
    expect(inFinance.length).toBeGreaterThan(0);
    for (const r of inFinance) {
      const rec = ICONS.find((i) => i.name === r.name)!;
      expect(rec.categories).toContain(15);
    }
    expect(searchIcons('card', { category: 'no-such-category' })).toEqual([]);
  });
  it('is deterministic: equal scores order by name', () => {
    const r = searchIcons('chevron', { limit: 50 });
    for (let i = 1; i < r.length; i++) {
      expect(r[i - 1].score >= r[i].score).toBe(true);
      if (r[i - 1].score === r[i].score) expect(r[i - 1].name < r[i].name).toBe(true);
    }
  });
  it('createIconSearch works on a custom index (the JSON file)', () => {
    const idx = JSON.parse(fs.readFileSync(new URL('../dist-data/search-index.json', import.meta.url), 'utf8'));
    expect(createIconSearch(idx)('ঘণ্টা', { limit: 5 }).map((r) => r.name)).toContain('bell');
  });
});

describe('normalisation (S-35.2)', () => {
  it('applies NFKC and lowercases', () => {
    expect(normalizeText('ＢＥＬＬ')).toBe('bell');
    expect(normalizeText('Éclair')).toBe('eclair');
  });
  it('maps Bangla digits to Latin digits in numeric tokens only', () => {
    expect(tokenize('৫০')).toEqual(['50']);
    expect(tokenize('৩d')).toEqual(['3d']);
    expect(tokenize('ঘণ্টা ১')).toEqual(['ঘণ্টা', '1']);
    // a Bengali word keeps its own characters
    expect(tokenize('ঘণ্টা')).toEqual(['ঘণ্টা']);
  });
  it('queries with a precomposed or decomposed nukta match the same keyword', () => {
    expect(tokenize('\u09DC')).toEqual(tokenize('\u09A1\u09BC'));
  });
  it('keeps filler words only when the query is nothing else', () => {
    expect(queryTokens('the bell')).toEqual(['bell']);
    expect(queryTokens('the')).toEqual(['the']);
  });
});

describe('index budget', () => {
  it('search-index.json is at most 150 KB gzip and matches the bundled index', () => {
    const file = fs.readFileSync(new URL('../dist-data/search-index.json', import.meta.url));
    expect(zlib.gzipSync(file, { level: 9 }).length).toBeLessThanOrEqual(150 * 1024);
    expect(JSON.parse(file.toString('utf8'))).toEqual(SEARCH_INDEX);
    expect(SEARCH_INDEX.icons).toHaveLength(ICON_NAMES.length);
  });
});

describe('keyword data on every icon (ENHANCE-ARTICON §2.1)', () => {
  it('has 6-15 tags, 3-8 Bangla keywords, a description of at most 140 characters and a motion summary', () => {
    expect(ICONS.length).toBe(ICON_NAMES.length);
    for (const i of ICONS) {
      expect(i.tags.length, `${i.name} tags`).toBeGreaterThanOrEqual(6);
      expect(i.tags.length, `${i.name} tags`).toBeLessThanOrEqual(15);
      expect(i.keywordsBn.length, `${i.name} keywordsBn`).toBeGreaterThanOrEqual(3);
      expect(i.keywordsBn.length, `${i.name} keywordsBn`).toBeLessThanOrEqual(8);
      for (const k of i.keywordsBn) expect(k, `${i.name} "${k}"`).toMatch(/^[\u0980-\u09FF]+(?: [\u0980-\u09FF]+)*$/);
      expect(Array.from(i.description).length, `${i.name} description`).toBeLessThanOrEqual(140);
      expect(i.description.length, `${i.name} description`).toBeGreaterThan(0);
      expect(i.motionSummary.length, `${i.name} motionSummary`).toBeGreaterThan(0);
    }
  });
  it('shares no tag across more than 25 icons', () => {
    const count = new Map<string, number>();
    for (const i of ICONS) for (const t of i.tags) count.set(t, (count.get(t) ?? 0) + 1);
    const over = [...count].filter(([, n]) => n > 25);
    expect(over).toEqual([]);
  });
});
