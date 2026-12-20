// Node registry sources (the stdio server, tests and the CLI). Kept out of the main entry so the Worker never
// imports node:fs. `fsSource` reads a registry directory; files it lacks (the 37 MB of component sources under r/,
// which the npm package leaves out) come from `fallbackUrl` (the site) when one is given.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { sitePath, type RegistrySource } from './data.ts';

const fetchText = async (url: string): Promise<string | null> => {
  const res = await fetch(url, { headers: { accept: 'application/json' } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GET ${url} → ${res.status}`);
  return res.text();
};

export function fsSource(dir: string, fallbackUrl?: string): RegistrySource {
  return {
    async read(rel) {
      try {
        return await readFile(path.join(dir, ...rel.split('/')), 'utf8');
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e;
        return fallbackUrl && rel.startsWith('r/') ? fetchText(fallbackUrl.replace(/\/$/, '') + sitePath(rel)) : null;
      }
    },
  };
}

/** A deployed site (or any host serving the same paths), e.g. --registry https://artui.tarunno.tech */
export function urlSource(base: string): RegistrySource {
  const root = base.replace(/\/$/, '');
  return { read: (rel) => fetchText(root + sitePath(rel)) };
}
