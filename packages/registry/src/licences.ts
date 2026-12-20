// Licence notices for the npm packages bundled into one file (@tarunno/artui-mcp, @tarunno/artui-cli): every
// node_modules package in an esbuild metafile, with the full text of its own licence file. Ours (@tarunno/*) are MIT
// under the root LICENSE. A bundled package without a licence file fails the build, so nobody ships unknown terms.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

export function thirdPartyLicences(metafile: { inputs: Record<string, unknown> }, product: string): { packages: string[]; text: string } {
  const roots = new Map<string, string>();
  for (const input of Object.keys(metafile.inputs)) {
    const norm = input.replace(/\\/g, '/');
    const at = norm.lastIndexOf('node_modules/');
    if (at < 0) continue;
    const rest = norm.slice(at + 'node_modules/'.length).split('/');
    const name = rest[0]!.startsWith('@') ? `${rest[0]}/${rest[1]}` : rest[0]!;
    if (name.startsWith('@tarunno/')) continue;
    roots.set(name, path.resolve(norm.slice(0, at + 'node_modules/'.length) + name));
  }
  const sections: string[] = [];
  const packages = [...roots.keys()].sort((a, b) => a.localeCompare(b));
  for (const name of packages) {
    const dir = roots.get(name)!;
    const meta = JSON.parse(readFileSync(path.join(dir, 'package.json'), 'utf8')) as { version: string; license?: string };
    const file = readdirSync(dir).find((f) => /^(licen[cs]e|copying)(\.|$)/i.test(f));
    if (!file) throw new Error(`${name} has no licence file; check its terms before bundling it.`);
    sections.push(`${name}@${meta.version} (${meta.license ?? 'see text'})\n\n${readFileSync(path.join(dir, file), 'utf8').trim()}`);
  }
  const body = sections.length ? sections.join(`\n\n${'-'.repeat(72)}\n\n`) : 'None: every bundled module is ArtUI\'s own (MIT, see LICENSE).';
  return { packages, text: `Third-party software bundled in ${product}\n\n${body}\n` };
}
