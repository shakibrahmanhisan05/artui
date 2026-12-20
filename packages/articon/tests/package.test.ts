// @vitest-environment node
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execSync } from 'node:child_process';
import * as esbuild from 'esbuild';

const ROOT = path.resolve(import.meta.dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const built = fs.existsSync(path.join(ROOT, 'dist/index.js'));
// CI builds before it tests; a bare `vitest` run on a fresh clone has no dist/ and skips these checks.
const d = built ? describe : describe.skip;

describe('package.json (ENHANCE-ARTICON §7)', () => {
  it('is the scoped package with release metadata', () => {
    expect(pkg.name).toBe('@tarunno/articon');
    expect(pkg.license).toBe('MIT');
    expect(pkg.publishConfig).toEqual({ access: 'public', provenance: true });
    expect(pkg.repository?.url).toMatch(/github\.com/);
    expect(pkg.homepage).toMatch(/^https:\/\/artui\.tarunno\.tech/);
    expect(pkg.bugs?.url).toMatch(/issues$/);
    expect(pkg.author?.name).toBeTruthy();
    for (const k of ['icons', 'animated-icons', 'react-icons', 'svg-icons', 'lucide', 'motion', 'web-audio', 'bangla']) expect(pkg.keywords).toContain(k);
  });
  it('whitelists only dist, dist-data, svg, README and LICENSE', () => {
    expect([...pkg.files].sort()).toEqual(['LICENSE', 'README.md', 'dist', 'dist-data', 'svg']);
  });
});

d('exports map', () => {
  const targets: string[] = [];
  const visit = (v: unknown) => {
    if (typeof v === 'string') targets.push(v);
    else if (v && typeof v === 'object') Object.values(v).forEach(visit);
  };
  visit(pkg.exports);
  it('every target exists (wildcards need at least one match)', () => {
    expect(targets.length).toBeGreaterThan(10);
    for (const t of targets) {
      if (t.includes('*')) {
        const dir = path.join(ROOT, path.dirname(t));
        const ext = path.extname(t);
        expect(fs.existsSync(dir), `${t}: ${dir} missing`).toBe(true);
        const hit = fs.readdirSync(dir).some((f) => f.endsWith(ext === '' ? '' : ext));
        expect(hit, `${t}: no matching file`).toBe(true);
      } else {
        expect(fs.existsSync(path.join(ROOT, t)), `${t} missing`).toBe(true);
      }
    }
  });
  it('exposes search from the entry and as a subpath', async () => {
    const entry = await import(path.join(ROOT, 'dist/index.js'));
    expect(typeof entry.searchIcons).toBe('function');
    expect(entry.SEARCH_WEIGHTS.exactName).toBe(100);
    const sub = await import(path.join(ROOT, 'dist/search/index.js'));
    expect(sub.searchIcons('bell')[0].name).toBe('bell');
    for (const fn of ['scoreIcon', 'prepareIcon', 'prepareQuery', 'createIconSearch']) expect(typeof sub[fn], fn).toBe('function');
    expect(pkg.exports['./search-index.json']).toBe('./dist-data/search-index.json');
  });
});

d('size budget (ENHANCE-ARTICON §7)', () => {
  it('no single icon module exceeds 6 KB gzip', async () => {
    const dir = path.join(ROOT, 'dist/generated/icons');
    const over: string[] = [];
    let count = 0;
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.js') && x !== 'index.js')) {
      const { code } = await esbuild.transform(fs.readFileSync(path.join(dir, f), 'utf8'), { minify: true, format: 'esm', loader: 'js' });
      const gz = zlib.gzipSync(code, { level: 9 }).length;
      count++;
      if (gz > 6 * 1024) over.push(`${f} ${gz}`);
    }
    expect(count).toBeGreaterThan(500);
    expect(over).toEqual([]);
  });
});

d('npm pack --dry-run', () => {
  it('ships only what `files` allows: no qa, gallery, catalogue, scripts, tests, src, examples or docs', () => {
    const out = execSync('npm pack --dry-run --json --ignore-scripts', { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
    const [info] = JSON.parse(out) as { files: { path: string }[]; size: number; unpackedSize: number; entryCount: number }[];
    const paths = info.files.map((f) => f.path);
    const allowed = /^(dist\/|dist-data\/|svg\/|README\.md$|LICENSE$|package\.json$)/;
    expect(paths.filter((p) => !allowed.test(p))).toEqual([]);
    expect(paths.filter((p) => /(^|\/)(qa|gallery|catalogue|scripts|tests?|src|examples|docs)\//.test(p) || /\.test\.[jt]sx?$/.test(p))).toEqual([]);
    for (const must of ['package.json', 'README.md', 'LICENSE', 'dist/index.js', 'dist/index.d.ts', 'dist-data/search-index.json', 'dist-data/registry.json', 'dist-data/manifest.json', 'dist-data/aliases.json', 'svg/outline/bell.svg']) {
      expect(paths, must).toContain(must);
    }
  }, 120000);
});
