// S-26: dates under Changesets' headings, and the entries /changelog and /changelog.xml show.
import test from 'node:test';
import assert from 'node:assert/strict';
import { addDates } from './date-changelogs.mjs';
import { inline, parseChangelog } from '../apps/web/src/lib/changelog.ts';

const RAW = `# @tarunno/artui

## 1.1.0

### Minor Changes

- 1a2b3c4: Bangla support:
  - **Script:** picks \`bengali\`
    fonts.
- Second.

### Patch Changes

- Updated dependencies [1a2b3c4]
  - @tarunno/articon@1.1.0

## 1.0.0

_2026-12-26_

### Major Changes

- 9f8e7d6: First release.
`;

test('a new version gets the release day, a dated one keeps its own, and running twice changes nothing', () => {
  const once = addDates(RAW, '2027-01-05');
  assert.match(once, /^## 1\.1\.0\n\n_2027-01-05_\n\n### Minor Changes/m);
  assert.match(once, /^## 1\.0\.0\n\n_2026-12-26_\n\n### Major Changes/m);
  assert.equal(addDates(once, '2027-02-01'), once);
});

test('entries: version, date, bullets without commit hashes or dependency lines, and a release link', () => {
  const [a, b] = parseChangelog(addDates(RAW, '2027-01-05'), '@tarunno/artui', (v) => `https://x/${v}`);
  assert.deepEqual([a.version, a.date, a.href, a.more], ['1.1.0', '2027-01-05', 'https://x/1.1.0', 0]);
  assert.deepEqual(a.items, ['Bangla support:', '**Script:** picks `bengali` fonts.', 'Second.']);
  assert.deepEqual([b.version, b.date, b.items], ['1.0.0', '2026-12-26', ['First release.']]);
});

test('site entries are dated headings; at most five bullets are shown', () => {
  const [day] = parseChangelog(`# Site\n\n## 2026-12-21\n\n${Array.from({ length: 7 }, (_, i) => `- n${i}`).join('\n')}\n`, 'Site');
  assert.deepEqual([day.date, day.version, day.items.length, day.more], ['2026-12-21', undefined, 5, 2]);
  assert.throws(() => parseChangelog('## 2.0.0\n\n- x\n', 'p'), /no release date/);
});

test('inline Markdown is escaped, and only safe links become links', () => {
  assert.equal(inline('<b> `a<b` **c** [d](/icons) [e](javascript:x)'), '&lt;b&gt; <code>a&lt;b</code> <strong>c</strong> <a href="/icons">d</a> [e](javascript:x)');
});
