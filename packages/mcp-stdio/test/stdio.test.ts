// The S-32 contract over the built stdio binary (dist/cli.js; CI runs `pnpm build` first): once on the bundled
// snapshot (no r/ source files) and once with --registry pointing at the full registry output.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { contract, OUT } from 'mcp-core/contract';
import { describe, expect, it } from 'vitest';
import { parseArgs } from '../src/args.ts';

const CLI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist/cli.js');
if (!existsSync(CLI)) throw new Error('dist/cli.js is missing: run `pnpm --filter @tarunno/artui-mcp build` first.');
const meta = JSON.parse(readFileSync(path.join(OUT, 'meta.json'), 'utf8')) as { registryVersion: string };
const pkg = JSON.parse(readFileSync(path.resolve(path.dirname(CLI), '../package.json'), 'utf8')) as { version: string };

const connect = (args: string[] = []) => async () => {
  const client = new Client({ name: 'test', version: '0' });
  await client.connect(new StdioClientTransport({ command: process.execPath, args: [CLI, ...args], stderr: 'ignore' }));
  return client;
};

contract('stdio, bundled snapshot', connect(), { source: false });
contract('stdio, --registry <path>', connect(['--registry', OUT]));

describe('artui-mcp flags', () => {
  it('--version prints the package and registry versions', () => {
    expect(execFileSync(process.execPath, [CLI, '--version'], { encoding: 'utf8' })).toBe(`@tarunno/artui-mcp ${pkg.version} (registry ${meta.registryVersion})\n`);
  });
  it('unknown options and missing registries exit 1 with a message on stderr', () => {
    const bad = spawnSync(process.execPath, [CLI, '--nope'], { encoding: 'utf8' });
    expect(bad.status).toBe(1);
    expect(bad.stderr).toContain('Unknown option: --nope');
    const missing = spawnSync(process.execPath, [CLI, '--registry', path.join(OUT, 'nowhere'), '--version'], { encoding: 'utf8' });
    expect(missing.status).toBe(1);
    expect(missing.stderr).toContain("Can't read a registry from");
  });
  it('parses --registry in both spellings', () => {
    expect(parseArgs(['--registry', 'https://x.test'])).toEqual({ registry: 'https://x.test' });
    expect(parseArgs(['--registry=./out'])).toEqual({ registry: './out' });
    expect(parseArgs(['--registry']).error).toMatch(/needs a URL/);
  });
});
