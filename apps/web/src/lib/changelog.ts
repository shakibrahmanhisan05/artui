// S-26: one timeline from the packages' CHANGELOG.md files (Changesets) and the site's own apps/web/CHANGELOG.md.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { REPO_URL } from '../config/site.ts';

export interface Change { pkg: string; version?: string; date: string; items: string[]; more: number; href?: string }
const MAX_ITEMS = 5;

/** The first sentence-sized text of each top-level bullet, without Changesets' commit hash. Markdown stays as written. */
function bullets(body: string): string[] {
  const out: string[] = [];
  let skip = false; // inside "Updated dependencies", whose nested bullets are package names
  for (const line of body.split('\n')) {
    if (/^- /.test(line)) skip = /^- Updated dependencies/.test(line);
    if (skip) continue;
    const top = /^- (?:(?:[0-9a-f]{7,40}: )?)(.+)$/.exec(line);
    const nested = /^ {2,}(?:- )?(\S.*)$/.exec(line);
    if (top) out.push(top[1]!);
    else if (nested && out.length && !/^ {2,}- /.test(line)) out[out.length - 1] += ` ${nested[1]}`;
    else if (nested && out.length) out.push(nested[1]!);
  }
  return out;
}

export function parseChangelog(text: string, pkg: string, release?: (version: string) => string): Change[] {
  return text.replace(/\r\n/g, '\n').split(/^## /m).slice(1).flatMap((part) => {
    const [head = '', ...rest] = part.split('\n');
    const body = rest.join('\n');
    // Packages: "## 1.0.0" + "_2026-12-26_" (scripts/date-changelogs.mjs). The site: "## 2026-12-21".
    const day = /^\d{4}-\d{2}-\d{2}$/.exec(head.trim())?.[0];
    const version = day ? undefined : head.trim();
    const date = day ?? /^_(\d{4}-\d{2}-\d{2})_$/m.exec(body)?.[1];
    if (!date) throw new Error(`${pkg} ${head.trim()}: no release date under the heading (run scripts/date-changelogs.mjs)`);
    const items = bullets(body);
    if (!items.length) return []; // a version that only follows its dependencies
    return [{ pkg, version, date, items: items.slice(0, MAX_ITEMS), more: Math.max(0, items.length - MAX_ITEMS), ...(version && release && { href: release(version) }) }];
  });
}

/** Newest first; the packages of one day in their folder order, the site last. */
export function changes(site: string): Change[] {
  const root = path.resolve('../../packages');
  const all = readdirSync(root).filter((d) => existsSync(path.join(root, d, 'CHANGELOG.md'))).flatMap((d) => {
    const { name } = JSON.parse(readFileSync(path.join(root, d, 'package.json'), 'utf8')) as { name: string };
    if (!name.startsWith('@tarunno/')) return [];
    return parseChangelog(readFileSync(path.join(root, d, 'CHANGELOG.md'), 'utf8'), name, (v) => `${REPO_URL}/releases/tag/${encodeURIComponent(`${name}@${v}`)}`);
  });
  all.push(...parseChangelog(readFileSync(path.resolve('CHANGELOG.md'), 'utf8'), site));
  return all.sort((a, b) => b.date.localeCompare(a.date));
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
/** The inline Markdown changelogs use: `code`, **bold** and links. Everything else is text. */
export const inline = (s: string) => esc(s)
  .replace(/`([^`]+)`/g, '<code>$1</code>')
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+|\/[^)\s]*)\)/g, '<a href="$2">$1</a>');
