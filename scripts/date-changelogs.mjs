// Changesets writes "## 1.0.0" without a date. This runs right after `changeset version` and puts the release day under
// each new version, so /changelog (S-26) can group by date. The version heading itself must stay bare: the release
// action looks it up by exact text.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const addDates = (text, day) => text.replace(/^(## \d+\.\d+\.\d+\S*)\n+(?!\n|_\d{4}-\d{2}-\d{2}_)/gm, `$1\n\n_${day}_\n\n`);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date()); // YYYY-MM-DD
  for (const dir of readdirSync(path.join(root, 'packages'))) {
    const file = path.join(root, 'packages', dir, 'CHANGELOG.md');
    if (existsSync(file)) writeFileSync(file, addDates(readFileSync(file, 'utf8').replace(/\r\n/g, '\n'), day));
  }
}
