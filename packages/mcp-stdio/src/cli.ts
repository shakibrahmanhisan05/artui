// @tarunno/artui-mcp: the ArtUI MCP server over stdio (S-32 "Local"). The same ten tools as the remote server at
// https://artui.tarunno.tech/mcp, over the registry snapshot bundled with this version (dist/registry). Component
// source files (r/) are left out of the package and read from the site when asked for. stdout carries MCP messages
// only; anything for people goes to stderr.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createServer, Registry, SITE, type RegistrySource } from 'mcp-core';
import { fsSource, urlSource } from 'mcp-core/node';
import { LOCAL_COMMAND } from 'registry/install';
import type { RegistryMeta } from 'registry/types';
import { parseArgs } from './args.ts';

declare const __PKG_VERSION__: string;

const HELP = `artui-mcp: the ArtUI MCP server over stdio

Usage: ${LOCAL_COMMAND} [--registry <url|path>]

Options:
  --registry <url|path>  Use another registry: a site URL (like ${SITE}) or a folder with meta.json
  --version              Print the package and registry versions
  --help                 Show this help
`;

function sourceFor(registry: string | undefined): { source: RegistrySource; where: string } {
  if (!registry) {
    const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'registry');
    return { source: fsSource(dir, SITE), where: 'the bundled snapshot' };
  }
  if (/^https?:\/\//i.test(registry)) return { source: urlSource(registry), where: registry };
  return { source: fsSource(path.resolve(registry), SITE), where: path.resolve(registry) };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.error) {
    process.stderr.write(`${args.error}\n\n${HELP}`);
    return 1;
  }
  if (args.help) {
    process.stdout.write(HELP);
    return 0;
  }
  const { source, where } = sourceFor(args.registry);
  let meta: RegistryMeta;
  try {
    const text = await source.read('meta.json');
    if (text === null) throw new Error('meta.json not found');
    meta = JSON.parse(text) as RegistryMeta;
  } catch (e) {
    process.stderr.write(`Can't read a registry from ${where}: ${(e as Error).message}\n`);
    return 1;
  }
  if (args.version) {
    process.stdout.write(`@tarunno/artui-mcp ${__PKG_VERSION__} (registry ${meta.registryVersion})\n`);
    return 0;
  }
  const server = createServer(new Registry(meta, source));
  await server.connect(new StdioServerTransport());
  process.stderr.write(`ArtUI MCP server ${__PKG_VERSION__} on stdio (registry ${meta.registryVersion} from ${where})\n`);
  return undefined; // keep running until the client closes stdin
}

main().then(
  (code) => { if (code !== undefined) process.exitCode = code; },
  (e: unknown) => {
    process.stderr.write(`artui-mcp: ${(e as Error)?.message ?? String(e)}\n`);
    process.exitCode = 1;
  },
);
