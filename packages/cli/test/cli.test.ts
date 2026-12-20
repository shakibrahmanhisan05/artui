// S-33 against temp projects, in-process: the registry comes from packages/registry/out (as a folder, or behind a
// fake network that serves it at the site's paths), installs are recorded instead of run.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { searchIcons } from 'registry/search';
import { run } from '../src/run.ts';
import type { Context } from '../src/context.ts';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, '../../registry/out');
const meta = JSON.parse(readFileSync(path.join(OUT, 'meta.json'), 'utf8')) as { registryVersion: string };
const temps: string[] = [];
const temp = (prefix: string) => { const d = mkdtempSync(path.join(os.tmpdir(), `artui-cli-${prefix}-`)); temps.push(d); return d; };
afterAll(() => { for (const d of temps) rmSync(d, { recursive: true, force: true }); });

/** Serves OUT the way the site does: /data/registry/* and /r/*. `online: false` = no network. */
function fakeSite(opts: { online?: boolean; hits?: string[] } = {}): typeof fetch {
  return (async (input: string | URL | Request) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url);
    opts.hits?.push(url.pathname);
    if (opts.online === false) throw new TypeError('fetch failed');
    const rel = url.pathname.startsWith('/data/registry/') ? url.pathname.slice(15) : url.pathname.startsWith('/r/') ? url.pathname.slice(1) : null;
    const file = rel ? path.join(OUT, ...rel.split('/')) : '';
    return rel && existsSync(file) ? new Response(readFileSync(file)) : new Response('not found', { status: 404 });
  }) as typeof fetch;
}

interface Run { code: number; out: string; err: string; execs: { cmd: string; args: string[]; cwd: string }[] }
async function cli(argv: string[], o: { cwd: string; answers?: (string | null)[]; fetch?: typeof fetch; cacheDir?: string; env?: Record<string, string> }): Promise<Run> {
  const out: string[] = [];
  const err: string[] = [];
  const execs: Run['execs'] = [];
  const answers = [...(o.answers ?? [])];
  const ctx: Context = {
    cwd: o.cwd,
    env: o.env ?? {},
    out: (l) => out.push(l),
    err: (l) => err.push(l),
    fetch: o.fetch ?? fakeSite({ online: false }),
    ask: async () => (answers.length ? answers.shift()! : null),
    exec: async (cmd, args, cwd) => { execs.push({ cmd, args, cwd }); return 0; },
    cacheDir: o.cacheDir ?? temp('cache'),
  };
  const code = await run(argv, ctx);
  return { code, out: out.join('\n'), err: err.join('\n'), execs };
}
const local = (argv: string[], o: Parameters<typeof cli>[1]) => cli([...argv, '--registry', OUT], o);

describe('artui --version / search', () => {
  it('prints the CLI and registry versions (AC-S33-3: the registry the site serves)', async () => {
    const r = await cli(['--version'], { cwd: temp('v'), fetch: fakeSite() });
    expect(r.code).toBe(0);
    expect(r.out).toBe(`@tarunno/artui-cli 0.0.0-dev (registry ${meta.registryVersion})`);
  });

  it('search prints icons and components with URLs; --json is the same data', async () => {
    const r = await local(['search', 'bell'], { cwd: temp('s') });
    expect(r.code).toBe(0);
    expect(r.out).toMatch(/^Icons\n {2}bell +https:\/\/artui\.tarunno\.tech\/icons\/bell\n/);
    const j = JSON.parse((await local(['search', 'bell', '--icons', '--json'], { cwd: temp('s') })).out);
    expect(j.icons.map((i: { name: string }) => i.name)).toEqual(searchIcons('bell', JSON.parse(readFileSync(path.join(OUT, 'icons/index.json'), 'utf8')), { limit: 10 }).map((h) => h.record.name));
    expect(j.components).toEqual([]);
  });

  it('unknown commands and flags exit 1 with usage', async () => {
    expect((await cli(['frob'], { cwd: temp('u') })).code).toBe(1);
    const r = await local(['add', 'button', '--force'], { cwd: temp('u') });
    expect(r.code).toBe(1);
    expect(r.err).toContain('Usage: artui add');
  });
});

describe('offline cache (~/.cache/artui/<registryVersion>/)', () => {
  it('works offline after one online run; without a cache, prints the exact S-33 message', async () => {
    const cacheDir = temp('cache');
    const hits: string[] = [];
    const online = await cli(['search', 'bell'], { cwd: temp('o'), cacheDir, fetch: fakeSite({ hits }) });
    expect(online.code).toBe(0);
    expect(existsSync(path.join(cacheDir, meta.registryVersion, 'icons/index.json'))).toBe(true);
    const offline = await cli(['search', 'bell'], { cwd: temp('o'), cacheDir, fetch: fakeSite({ online: false }) });
    expect(offline.out).toBe(online.out);
    const none = await cli(['search', 'bell'], { cwd: temp('o'), fetch: fakeSite({ online: false }) });
    expect(none.code).toBe(1);
    expect(none.err).toBe("Can't reach artui.tarunno.tech and there's no cached registry yet. Connect once, then it works offline.");
    expect((await cli(['--version'], { cwd: temp('o'), cacheDir, fetch: fakeSite({ online: false }) })).out).toContain(`registry ${meta.registryVersion}, cached`);
  });
});

describe('artui add', () => {
  it('copies a component with its registry dependencies and prints imports; reruns are idempotent', async () => {
    const cwd = temp('add');
    const r = await local(['add', 'button'], { cwd });
    expect(r.code).toBe(0);
    expect(existsSync(path.join(cwd, 'src/components/artui/components/buttons.tsx'))).toBe(true);
    expect(existsSync(path.join(cwd, 'src/components/artui/core/theme/color.ts'))).toBe(true);
    expect(r.out).toContain("import { Button } from './components/artui/components/buttons';");
    expect(r.out).toContain("import './components/artui/styles/base.css';");
    const again = await local(['add', 'button'], { cwd });
    expect(again.out).not.toMatch(/^\+ /m);
    expect(again.out).toMatch(/^= src\/components\/artui\/components\/buttons\.tsx \(unchanged\)$/m);
  });

  it('keeps files you changed unless --overwrite; --dry-run writes nothing; --dir and aliases work', async () => {
    const cwd = temp('add');
    await local(['add', 'button'], { cwd });
    const file = path.join(cwd, 'src/components/artui/components/buttons.tsx');
    writeFileSync(file, '// mine\n');
    expect((await local(['add', 'button'], { cwd })).out).toContain('is yours now: kept it');
    expect(readFileSync(file, 'utf8')).toBe('// mine\n');
    await local(['add', 'button', '--overwrite'], { cwd });
    expect(readFileSync(file, 'utf8')).not.toBe('// mine\n');
    const dry = temp('dry');
    expect((await local(['add', 'button', '--dry-run'], { cwd: dry })).out).toContain('(dry run)');
    expect(existsSync(path.join(dry, 'src'))).toBe(false);
    const aliases = JSON.parse(readFileSync(path.join(OUT, 'components/aliases.json'), 'utf8')) as Record<string, string>;
    const [alias, target] = Object.entries(aliases)[0]!;
    const other = temp('alias');
    const viaAlias = await local(['add', alias, '--dir', 'ui/artui'], { cwd: other });
    expect(viaAlias.code).toBe(0);
    expect(viaAlias.out).toContain(`import { ${target} } from './ui/artui/`);
  });

  it('unknown names exit 3 with suggestions and write nothing', async () => {
    const cwd = temp('nf');
    const r = await local(['add', 'button', 'buton'], { cwd });
    expect(r.code).toBe(3);
    expect(r.err).toMatch(/^No item named "buton"\. Did you mean: button/);
    expect(existsSync(path.join(cwd, 'src'))).toBe(false);
  });
});

describe('artui init', () => {
  const project = (files: Record<string, string>) => {
    const cwd = temp('init');
    for (const [f, c] of Object.entries(files)) writeFileSync(path.join(cwd, f), c);
    return cwd;
  };

  it('detects the framework and package manager, writes artui.json and installs after a yes', async () => {
    const cwd = project({ 'vite.config.ts': '', 'pnpm-lock.yaml': '' });
    const r = await local(['init'], { cwd, answers: [''] });
    expect(r.code).toBe(0);
    expect(r.out).toContain('Found Vite.');
    expect(JSON.parse(readFileSync(path.join(cwd, 'artui.json'), 'utf8'))).toEqual({
      registryVersion: meta.registryVersion, componentsDir: 'src/components/artui', palette: 'cloud-dancer-persimmon', stylePack: 'clean-minimal',
    });
    expect(r.execs).toEqual([{ cmd: 'pnpm', args: ['add', '@tarunno/artui', '@tarunno/articon'], cwd }]);
  });

  it('--yes skips the question; --pm and --palette are honoured', async () => {
    const cwd = project({ 'astro.config.mjs': '' });
    const r = await local(['init', '--yes', '--pm', 'bun', '--palette', 'monsoon-teal-marigold'], { cwd });
    expect(r.code).toBe(0);
    expect(r.execs[0]).toMatchObject({ cmd: 'bun', args: ['add', '@tarunno/artui', '@tarunno/articon'] });
    expect(JSON.parse(readFileSync(path.join(cwd, 'artui.json'), 'utf8')).palette).toBe('monsoon-teal-marigold');
  });

  it('"n" or no answer cancels the install (exit 2); no framework config is an error (exit 1)', async () => {
    const no = await local(['init'], { cwd: project({ 'next.config.js': '' }), answers: ['n'] });
    expect(no.code).toBe(2);
    expect(no.execs).toEqual([]);
    expect((await local(['init'], { cwd: project({ 'vite.config.js': '' }), answers: [null] })).code).toBe(2);
    const none = await local(['init', '--yes'], { cwd: project({ 'package.json': '{}' }) });
    expect(none.code).toBe(1);
    expect(none.err).toContain('No Astro, Next.js or Vite config here');
  });
});

describe('artui theme', () => {
  it('writes artui.theme.json and the theme CSS (+ Tailwind with --tailwind)', async () => {
    const cwd = temp('theme');
    const r = await local(['theme', '--palette', 'dhaka-rickshaw-art', '--pack', 'editorial', '--motion', 'precise', '--tailwind'], { cwd });
    expect(r.code).toBe(0);
    expect(JSON.parse(readFileSync(path.join(cwd, 'artui.theme.json'), 'utf8'))).toMatchObject({ style: 'editorial' });
    const css = readFileSync(path.join(cwd, 'src/styles/artui-theme.css'), 'utf8');
    expect(css).toContain('--aui-');
    expect(css).toContain('@theme');
  });

  it('unknown palette exits 3; a bad --pack exits 1 with the allowed values', async () => {
    const r = await local(['theme', '--palette', 'dhaka-rickshaw'], { cwd: temp('theme') });
    expect(r.code).toBe(3);
    expect(r.err).toMatch(/^No item named "dhaka-rickshaw"\. Did you mean: dhaka-rickshaw-art/);
    const bad = await local(['theme', '--pack', 'glossy'], { cwd: temp('theme') });
    expect(bad.code).toBe(1);
    expect(bad.err).toContain('--pack must be one of: clean-minimal');
  });
});

describe('artui create', () => {
  /** A registry folder with one exported template (the shape Phase 9's export writes). */
  function registryWithTemplate() {
    const dir = temp('reg');
    for (const f of ['meta.json', 'palettes']) cpSync(path.join(OUT, f), path.join(dir, f), { recursive: true });
    mkdirSync(path.join(dir, 'templates/demo'), { recursive: true });
    writeFileSync(path.join(dir, 'templates/index.json'), JSON.stringify([{
      slug: 'demo', name: 'Demo', description: 'A demo', tags: [], recommendedPalettes: ['monsoon-teal-marigold'], stylePack: 'editorial',
      sections: ['hero'], componentsUsed: ['Button'], iconsUsed: ['bell'], screenshots: { desktop: '', phone: '' }, qa: 'pass',
    }]));
    writeFileSync(path.join(dir, 'templates/demo/vite.json'), JSON.stringify({ files: [{ path: 'package.json', content: '{"name":"demo"}' }, { path: 'src/main.tsx', content: 'export {};' }] }));
    return dir;
  }

  it('creates the folder, writes the theme and artui.json, installs, and prints the exact next steps', async () => {
    const reg = registryWithTemplate();
    const cwd = temp('create');
    const r = await cli(['create', 'demo', '--target', 'vite', '--registry', reg], { cwd, env: { npm_config_user_agent: 'pnpm/10.0.0 node/v24' } });
    expect(r.code).toBe(0);
    expect(r.out).toBe('Created demo with the demo template.\n  cd demo\n  pnpm run dev');
    expect(readFileSync(path.join(cwd, 'demo/src/main.tsx'), 'utf8')).toBe('export {};');
    expect(JSON.parse(readFileSync(path.join(cwd, 'demo/artui.json'), 'utf8'))).toMatchObject({ palette: 'monsoon-teal-marigold', stylePack: 'editorial' });
    expect(existsSync(path.join(cwd, 'demo/src/styles/artui-theme.css'))).toBe(true);
    expect(r.execs).toEqual([{ cmd: 'pnpm', args: ['install'], cwd: path.join(cwd, 'demo') }]);
  });

  it('exit 4 for a folder that is not empty, 3 for an unknown template, 1 without a target when not interactive', async () => {
    const reg = registryWithTemplate();
    const cwd = temp('create');
    mkdirSync(path.join(cwd, 'taken'));
    writeFileSync(path.join(cwd, 'taken/x'), '');
    const busy = await cli(['create', 'demo', '--target', 'vite', '--dir', 'taken', '--registry', reg], { cwd });
    expect(busy.code).toBe(4);
    expect(busy.err).toBe('Folder "taken" isn\'t empty. Choose another name with --dir.');
    const nf = await cli(['create', 'dem', '--target', 'vite', '--registry', reg], { cwd });
    expect(nf.code).toBe(3);
    expect(nf.err).toBe('No item named "dem". Did you mean: demo?');
    expect((await cli(['create', 'demo', '--registry', reg], { cwd })).code).toBe(1);
    expect((await cli(['create', 'demo', '--registry', reg, '--no-install'], { cwd, answers: ['vite'] })).code).toBe(0);
  });

  it('refuses template files that would land outside the new folder', async () => {
    const reg = registryWithTemplate();
    writeFileSync(path.join(reg, 'templates/demo/vite.json'), JSON.stringify({ files: [{ path: '../escape.txt', content: 'x' }] }));
    const cwd = temp('create');
    const r = await cli(['create', 'demo', '--target', 'vite', '--no-install', '--registry', reg], { cwd });
    expect(r.code).toBe(1);
    expect(existsSync(path.join(cwd, 'escape.txt'))).toBe(false);
  });
});
