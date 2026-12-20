// The S-33 commands. Each returns an exit code; failures with a message for the person throw CliError.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { Registry, ShadcnItem } from 'mcp-core/data';
import { PKG, SITE, npmInstall } from 'registry/install';
import { searchComponents, searchIcons, suggest } from 'registry/search';
import { buildTheme } from 'registry/theme';
import { DEFAULTS as LAB_DEFAULTS, PACKS, PERSONALITIES, type LabState } from 'registry/theme-state';
import { CliError, EXIT, notFoundMessage, type Context } from './context.ts';
import {
  CONFIG_FILE, DEFAULT_COMPONENTS_DIR, DEFAULT_PACK, DEFAULT_PALETTE, FRAMEWORKS, PMS, THEME_CSS, THEME_JSON,
  detectFramework, detectPm, installArgs, readConfig, safeJoin, writeConfig, type ArtuiConfig, type Framework, type PM,
} from './project.ts';

type Flags = Record<string, string | boolean | undefined>;
const str = (v: unknown) => (typeof v === 'string' ? v : undefined);

function oneOf<T extends string>(value: string | undefined, allowed: readonly T[], flag: string): T | undefined {
  if (value === undefined) return undefined;
  if (!(allowed as readonly string[]).includes(value)) throw new CliError(`--${flag} must be one of: ${allowed.join(', ')}`);
  return value as T;
}

async function paletteOrThrow(reg: Registry, slug: string) {
  const list = await reg.palettes();
  const p = list.find((x) => x.slug === slug);
  if (!p) throw new CliError(notFoundMessage(slug, suggest(slug, list.map((x) => x.slug))), EXIT.notFound);
  return p;
}

// ── artui init ──────────────────────────────────────────────────────────────
export async function init(ctx: Context, reg: Registry, flags: Flags): Promise<number> {
  const framework = detectFramework(ctx.cwd);
  if (!framework) throw new CliError('No Astro, Next.js or Vite config here. Run artui init in your project folder.');
  const pm = oneOf(str(flags.pm), PMS, 'pm') ?? detectPm(ctx.cwd, ctx.env);
  const palette = (await paletteOrThrow(reg, str(flags.palette) ?? DEFAULT_PALETTE)).slug;
  const existing = readConfig(ctx.cwd);
  writeConfig(ctx.cwd, {
    registryVersion: reg.version,
    componentsDir: existing?.componentsDir ?? DEFAULT_COMPONENTS_DIR,
    palette,
    stylePack: existing?.stylePack ?? DEFAULT_PACK,
  });
  ctx.out(`Found ${framework === 'next' ? 'Next.js' : framework === 'astro' ? 'Astro' : 'Vite'}. Wrote ${CONFIG_FILE} (registry ${reg.version}).`);

  const pkgs = [PKG.artui, PKG.articon];
  if (!flags.yes) {
    const answer = await ctx.ask(`Install 2 packages with ${pm}? (Y/n) `);
    if (answer === null || /^n/i.test(answer.trim())) {
      ctx.out(`Skipped the install. When you're ready: ${pm} ${installArgs(pm, pkgs).join(' ')}`);
      return EXIT.cancelled;
    }
  }
  const code = await ctx.exec(pm, installArgs(pm, pkgs), ctx.cwd);
  if (code !== 0) throw new CliError(`${pm} exited with code ${code}. Run it yourself: ${pm} ${installArgs(pm, pkgs).join(' ')}`);
  ctx.out(`Done. Add components with: npx ${PKG.cli} add button`);
  return EXIT.ok;
}

// ── artui add ───────────────────────────────────────────────────────────────
const slugOf = (dep: string) => dep.replace(/^.*\//, '').replace(/\.json$/, '');
const EXPORT_RE = (name: string) => new RegExp(`export\\s+(?:const|function|class)\\s+${name}\\b|export\\s*\\{[^}]*\\b${name}\\b`);
const IMPORT_RE = /(?:from|import)\s+'([^'.][^']*)'/g;

export async function add(ctx: Context, reg: Registry, names: string[], flags: Flags): Promise<number> {
  if (!names.length) throw new CliError('Name at least one component, like: artui add button');
  const config = readConfig(ctx.cwd);
  const dir = str(flags.dir) ?? config?.componentsDir ?? DEFAULT_COMPONENTS_DIR;
  const dryRun = flags['dry-run'] === true;

  // 1. Resolve every name first, so a typo writes nothing.
  const records = [];
  const missing: string[] = [];
  for (const name of names) {
    const rec = await reg.componentRecord(name);
    if (rec) records.push(rec);
    else {
      const [list, aliases] = await Promise.all([reg.components(), reg.aliases()]);
      ctx.err(notFoundMessage(name, suggest(name, list.map((r) => r.slug), searchComponents(name, list, aliases, { limit: 5 }).map((h) => h.record.slug))));
      missing.push(name);
    }
  }
  if (missing.length) return EXIT.notFound;

  // 2. The items and their registry dependencies (breadth-first, each once).
  const items = new Map<string, ShadcnItem>();
  const queue = records.map((r) => r.slug);
  while (queue.length) {
    const slug = queue.shift()!;
    if (items.has(slug)) continue;
    const item = await reg.shadcnItem(slug);
    if (!item) throw new CliError(`The registry has no source for "${slug}". Try again later or report it at ${SITE}.`);
    items.set(slug, item);
    for (const dep of item.registryDependencies ?? []) queue.push(slugOf(dep));
  }

  // 3. Write (or show) the files. Files you changed are kept unless --overwrite.
  let kept = 0;
  const npmDeps = new Set<string>();
  const css: string[] = [];
  for (const item of items.values()) {
    for (const f of item.files) {
      const rel = f.path.replace(/^artui\//, '');
      const shown = `${dir}/${rel}`;
      const dest = safeJoin(path.resolve(ctx.cwd, dir), rel);
      for (const m of f.content.matchAll(IMPORT_RE)) if (!/^react(-dom)?(\/|$)/.test(m[1]!)) npmDeps.add(m[1]!.startsWith('@') ? m[1]!.split('/').slice(0, 2).join('/') : m[1]!.split('/')[0]!);
      if (rel.endsWith('.css')) css.push(rel);
      const current = existsSync(dest) ? readFileSync(dest, 'utf8') : null;
      if (current === f.content) { ctx.out(`= ${shown} (unchanged)`); continue; }
      if (current !== null && !flags.overwrite) { ctx.out(`! ${shown} is yours now: kept it (use --overwrite to replace)`); kept++; continue; }
      ctx.out(`${dryRun ? '~' : '+'} ${shown}${dryRun ? ' (dry run)' : ''}`);
      if (!dryRun) {
        mkdirSync(path.dirname(dest), { recursive: true });
        writeFileSync(dest, f.content);
      }
    }
  }

  // 4. How to use them.
  const fromSrc = dir.replace(/\\/g, '/').startsWith('src/');
  const base = `./${fromSrc ? dir.replace(/\\/g, '/').slice(4) : dir.replace(/\\/g, '/')}`;
  ctx.out('');
  ctx.out(`Import (paths from ${fromSrc ? 'src/' : 'the project root'}):`);
  for (const rec of records) {
    const files = items.get(rec.slug)!.files;
    const file = files.find((f) => EXPORT_RE(rec.name).test(f.content)) ?? files.find((f) => /\.tsx?$/.test(f.path));
    if (file) ctx.out(`  import { ${rec.name} } from '${base}/${file.path.replace(/^artui\//, '').replace(/\.tsx?$/, '')}';`);
  }
  if (css.length) {
    ctx.out('Add the styles once, in your app entry:');
    for (const rel of [...new Set(css)]) ctx.out(`  import '${base}/${rel}';`);
  }
  if (npmDeps.size) ctx.out(`These files also need: ${[...npmDeps].map((d) => npmInstall(d)).join(' · ')}`);
  if (kept) ctx.out(`${kept} file(s) kept as they were.`);
  if (config && !dryRun && config.registryVersion !== reg.version) writeConfig(ctx.cwd, { ...config, registryVersion: reg.version });
  return EXIT.ok;
}

// ── artui theme ─────────────────────────────────────────────────────────────
export interface ThemeChoice { palette: string; pack: string; motion: string; mode?: 'light' | 'dark'; tailwind: boolean }

/** Writes artui.theme.json and src/styles/artui-theme.css (+ the Tailwind @theme block). Returns contrast warnings. */
export async function writeTheme(reg: Registry, root: string, choice: ThemeChoice) {
  const p = await paletteOrThrow(reg, choice.palette);
  const state: LabState = {
    ...LAB_DEFAULTS,
    palette: p.slug,
    mode: choice.mode ?? p.mode,
    pack: choice.pack as LabState['pack'],
    personality: choice.motion as LabState['personality'],
  };
  const t = buildTheme(state, SITE);
  writeFileSync(path.join(root, THEME_JSON), `${JSON.stringify(t.themeConfig, null, 2)}\n`);
  const cssFile = path.join(root, ...THEME_CSS.split('/'));
  mkdirSync(path.dirname(cssFile), { recursive: true });
  const header = `/* ArtUI theme: ${p.slug} · ${state.pack} · ${state.personality} · ${state.mode}. Edit it in the Theme Lab: ${t.url} */\n`;
  writeFileSync(cssFile, header + t.css + (choice.tailwind ? `\n\n/* Tailwind v4 */\n${t.tailwind}` : '') + '\n');
  return t;
}

export async function theme(ctx: Context, reg: Registry, flags: Flags): Promise<number> {
  const config = readConfig(ctx.cwd);
  const choice: ThemeChoice = {
    palette: str(flags.palette) ?? config?.palette ?? DEFAULT_PALETTE,
    pack: oneOf(str(flags.pack), PACKS, 'pack') ?? config?.stylePack ?? DEFAULT_PACK,
    motion: oneOf(str(flags.motion), PERSONALITIES, 'motion') ?? 'calm',
    mode: oneOf(str(flags.mode), ['light', 'dark'] as const, 'mode'),
    tailwind: flags.tailwind === true,
  };
  const t = await writeTheme(reg, ctx.cwd, choice);
  ctx.out(`+ ${THEME_JSON}`);
  ctx.out(`+ ${THEME_CSS}${choice.tailwind ? ' (with the Tailwind @theme block)' : ''}`);
  for (const w of t.contrastWarnings) ctx.out(`Contrast: ${w.pair} is ${w.ratio}:1 in ${w.mode} mode (needs ${w.target}:1).`);
  ctx.out(`Import ${THEME_CSS} once, in your app entry. Tweak it in the Theme Lab: ${t.url}`);
  if (config) writeConfig(ctx.cwd, { ...config, registryVersion: reg.version, palette: choice.palette, stylePack: choice.pack });
  return EXIT.ok;
}

// ── artui create ────────────────────────────────────────────────────────────
export async function create(ctx: Context, reg: Registry, slug: string | undefined, flags: Flags): Promise<number> {
  if (!slug) throw new CliError('Name a template, like: artui create saas-landing --target vite');
  const list = await reg.templates();
  const tpl = list.find((t) => t.slug === slug);
  if (!tpl) {
    ctx.err(notFoundMessage(slug, suggest(slug, list.map((t) => t.slug))));
    return EXIT.notFound;
  }
  let target = oneOf(str(flags.target), FRAMEWORKS, 'target');
  if (!target) {
    const answer = await ctx.ask(`Which framework: ${FRAMEWORKS.join(', ')}? `);
    if (answer === null) throw new CliError(`Choose a framework with --target ${FRAMEWORKS.join('|')}.`);
    target = oneOf(answer.trim().toLowerCase(), FRAMEWORKS, 'target') as Framework;
  }
  const dir = str(flags.dir) ?? tpl.slug;
  const root = path.resolve(ctx.cwd, dir);
  if (existsSync(root) && readdirSync(root).length > 0) throw new CliError(`Folder "${dir}" isn't empty. Choose another name with --dir.`, EXIT.notEmpty);

  const exported = await reg.templateFiles(tpl.slug, target);
  if (!exported) throw new CliError(`The ${tpl.slug} template has no ${target} version yet. Try --target ${FRAMEWORKS.filter((f) => f !== target).join(' or ')}.`);
  const files = exported.files;
  for (const f of files) {
    const dest = safeJoin(root, f.path);
    mkdirSync(path.dirname(dest), { recursive: true });
    writeFileSync(dest, f.content);
  }
  const palette = str(flags.palette) ?? tpl.recommendedPalettes[0] ?? DEFAULT_PALETTE;
  await writeTheme(reg, root, { palette, pack: tpl.stylePack, motion: 'calm', tailwind: false });
  const config: ArtuiConfig = { registryVersion: reg.version, componentsDir: DEFAULT_COMPONENTS_DIR, palette, stylePack: tpl.stylePack };
  writeConfig(root, config);

  const pm: PM = oneOf(str(flags.pm), PMS, 'pm') ?? detectPm(root, ctx.env);
  if (flags['no-install'] !== true) {
    const code = await ctx.exec(pm, ['install'], root);
    if (code !== 0) throw new CliError(`Created ${dir}, but ${pm} install exited with code ${code}. Run it yourself:\n  cd ${dir}\n  ${pm} install`);
  }
  ctx.out(`Created ${dir} with the ${tpl.slug} template.\n  cd ${dir}\n  ${pm} run dev`);
  return EXIT.ok;
}

// ── artui search ────────────────────────────────────────────────────────────
export async function search(ctx: Context, reg: Registry, query: string, flags: Flags): Promise<number> {
  if (!query.trim()) throw new CliError('Say what to look for, like: artui search bell');
  const both = !flags.icons && !flags.components;
  const icons = both || flags.icons ? searchIcons(query, await reg.icons(), { limit: 10 }) : [];
  const [list, aliases] = both || flags.components ? await Promise.all([reg.components(), reg.aliases()]) : [[], {}];
  const comps = both || flags.components ? searchComponents(query, list, aliases, { limit: 10 }) : [];
  const result = {
    registryVersion: reg.version,
    icons: icons.map((h) => ({ name: h.record.name, url: `${SITE}/icons/${h.record.name}` })),
    components: comps.map((h) => ({ name: h.record.name, kind: h.record.kind, url: `${SITE}/components/${h.record.slug}` })),
  };
  if (flags.json) {
    ctx.out(JSON.stringify(result, null, 2));
    return EXIT.ok;
  }
  const pad = (s: string) => s.padEnd(28);
  if (both || flags.icons) {
    ctx.out(`Icons${result.icons.length ? '' : ': none found'}`);
    for (const i of result.icons) ctx.out(`  ${pad(i.name)} ${i.url}`);
  }
  if (both || flags.components) {
    ctx.out(`Components${result.components.length ? '' : ': none found'}`);
    for (const c of result.components) ctx.out(`  ${pad(c.name + (c.kind === 'preset' ? ' (preset)' : ''))} ${c.url}`);
  }
  return EXIT.ok;
}
