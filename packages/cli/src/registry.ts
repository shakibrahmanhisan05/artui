// The registry the CLI reads (S-33): the deployed site's /data/registry/* and /r/* by default, a URL or a folder
// with --registry. Every file read from the network is kept in ~/.cache/artui/<registryVersion>/, so a project that
// worked once keeps working offline.
import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Registry, SITE, sitePath, type RegistrySource } from 'mcp-core/data';
import { fsSource } from 'mcp-core/node';
import type { RegistryMeta } from 'registry/types';
import { CliError, type Context } from './context.ts';

const TIMEOUT_MS = 15_000;

/** S-33 offline message (exact for the default site; names the host of a custom --registry URL). */
export const offlineMessage = (host = new URL(SITE).host) =>
  `Can't reach ${host} and there's no cached registry yet. Connect once, then it works offline.`;

export interface OpenRegistry {
  reg: Registry;
  /** "network", "cache" (offline) or "folder" (--registry <path>). */
  from: 'network' | 'cache' | 'folder';
}

async function get(ctx: Context, url: string): Promise<string | null> {
  const res = await ctx.fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), headers: { accept: 'application/json' } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GET ${url} → ${res.status}`);
  return res.text();
}

const cachePath = (dir: string, rel: string) => {
  if (rel.split('/').some((p) => p === '..' || p === '')) throw new Error(`bad registry path: ${rel}`);
  return path.join(dir, ...rel.split('/'));
};
async function readCached(dir: string, rel: string): Promise<string | null> {
  try {
    return await readFile(cachePath(dir, rel), 'utf8');
  } catch {
    return null;
  }
}
async function writeCached(dir: string, rel: string, text: string) {
  try {
    const file = cachePath(dir, rel);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, text);
  } catch {
    // The cache is a convenience: a read-only home folder must not break the command.
  }
}

/** The cached registry with the newest meta.json, if any. */
async function newestCache(cacheDir: string): Promise<string | null> {
  let best: { dir: string; t: number } | null = null;
  let names: string[] = [];
  try {
    names = await readdir(cacheDir);
  } catch {
    return null;
  }
  for (const name of names) {
    const dir = path.join(cacheDir, name);
    try {
      const t = (await stat(path.join(dir, 'meta.json'))).mtimeMs;
      if (!best || t > best.t) best = { dir, t };
    } catch {
      // not a registry folder
    }
  }
  return best?.dir ?? null;
}

export async function openRegistry(ctx: Context, registry?: string): Promise<OpenRegistry> {
  if (registry && !/^https?:\/\//i.test(registry)) {
    const dir = path.resolve(ctx.cwd, registry);
    const source = fsSource(dir);
    const text = await source.read('meta.json').catch(() => null);
    if (text === null) throw new CliError(`No registry in ${dir} (meta.json is missing).`);
    return { reg: new Registry(JSON.parse(text) as RegistryMeta, source), from: 'folder' };
  }

  const base = (registry ?? SITE).replace(/\/$/, '');
  const metaText = await get(ctx, base + sitePath('meta.json')).catch(() => null);
  if (metaText) {
    const meta = JSON.parse(metaText) as RegistryMeta;
    const dir = path.join(ctx.cacheDir, meta.registryVersion);
    await writeCached(dir, 'meta.json', metaText);
    const source: RegistrySource = {
      async read(rel) {
        const cached = await readCached(dir, rel);
        if (cached !== null) return cached;
        const text = await get(ctx, base + sitePath(rel));
        if (text !== null) await writeCached(dir, rel, text);
        return text;
      },
    };
    return { reg: new Registry(meta, source), from: 'network' };
  }

  const dir = await newestCache(ctx.cacheDir);
  if (!dir) throw new CliError(offlineMessage(new URL(base).host));
  const meta = JSON.parse(await readFile(path.join(dir, 'meta.json'), 'utf8')) as RegistryMeta;
  const source: RegistrySource = {
    async read(rel) {
      const cached = await readCached(dir, rel);
      if (cached !== null) return cached;
      throw new CliError(`You're offline and "${rel}" isn't in the cache yet. Connect once, then it works offline.`);
    },
  };
  return { reg: new Registry(meta, source), from: 'cache' };
}
