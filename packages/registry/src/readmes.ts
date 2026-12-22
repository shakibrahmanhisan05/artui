// S-41 / AC-S41-1: install snippets in README files and the /docs pages come from install.ts. A file marks each as
//   <!-- install:KEY -->            (Markdown)      {/* install:KEY */}     (MDX: llms-full.txt strips these)
//   ```lang
//   …
//   ```
//   <!-- /install -->                               {/* /install */}
// `pnpm --filter registry readmes` rewrites the blocks and the generated integration files (integrations.ts);
// `… readmes --check` (and the registry tests) fail on drift, and on an MCP install string written outside a block.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GITHUB_REPO, INSTALL, LOCAL_COMMAND, MCP_URL, PKG, RATE_LIMIT_MESSAGE, cliAdd, cliCreate, npmInstall, shadcnAdd } from './install.ts';
import { GENERATED_FILES } from './integrations.ts';

const sh = (text: string) => ({ lang: 'sh', text });
export const SNIPPETS: Record<string, { lang: string; text: string }> = {
  remoteUrl: { lang: 'text', text: INSTALL.remoteUrl },
  local: sh(INSTALL.local),
  claudeCode: sh(INSTALL.claudeCode),
  claudeCodeLocal: sh(INSTALL.claudeCodeLocal),
  claudePlugin: { lang: 'text', text: INSTALL.claudePlugin.join('\n') },
  cursorJson: { lang: 'json', text: INSTALL.cursorJson },
  codex: sh(INSTALL.codex),
  codexLocal: sh(INSTALL.codexLocal),
  codexToml: { lang: 'toml', text: INSTALL.codexToml },
  otherRemoteJson: { lang: 'json', text: INSTALL.otherRemoteJson },
  otherStdioJson: { lang: 'json', text: INSTALL.otherStdioJson },
  npmArtui: sh(npmInstall(PKG.artui)),
  npmArticon: sh(npmInstall(PKG.articon)),
  npmPalettes: sh(npmInstall(PKG.palettes)),
  npmEach: sh([PKG.artui, PKG.articon, PKG.palettes].map(npmInstall).join('\n')),
  npmArtuiArticon: sh(npmInstall(`${PKG.artui} ${PKG.articon}`)),
  shadcnButton: sh(shadcnAdd('button')),
  cliAddButton: sh(cliAdd('button')),
  cliInit: sh(`npx ${PKG.cli} init`),
  cliCreate: sh(cliCreate('<template>', 'vite')),
  /** /docs/mcp: calling the remote server by hand. */
  curlSearch: sh(
    `curl -s ${MCP_URL} \\\n  -H 'content-type: application/json' \\\n  -H 'accept: application/json, text/event-stream' \\\n` +
      `  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"search_icons","arguments":{"query":"bell","limit":5}}}'`,
  ),
  rateLimitMessage: { lang: 'text', text: RATE_LIMIT_MESSAGE },
};

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
/** Every README that carries install snippets (repo-relative). */
export const README_FILES = [
  'README.md',
  'packages/mcp-stdio/README.md',
  'packages/cli/README.md',
  'integrations/claude-code/README.md',
  'integrations/claude-code/plugins/artui/README.md',
];

/** The /docs pages that carry install snippets (MDX markers). */
export const DOC_FILES = ['mcp', 'getting-started', 'components', 'icons', 'palettes', 'templates', 'cli'].map(
  (d) => `apps/web/src/content/docs/${d}.mdx`,
);

const BLOCK = /(?:<!-- install:([A-Za-z0-9]+) -->|\{\/\* install:([A-Za-z0-9]+) \*\/\})[\s\S]*?(<!-- \/install -->|\{\/\* \/install \*\/\})/g;

export function fillReadme(text: string, file = 'README'): string {
  return text.replace(BLOCK, (_, mdKey: string | undefined, mdxKey: string | undefined, close: string) => {
    const key = (mdKey ?? mdxKey)!;
    const s = SNIPPETS[key];
    if (!s) throw new Error(`${file}: unknown install snippet "${key}"`);
    if (Boolean(mdxKey) !== close.startsWith('{')) throw new Error(`${file}: install:${key} opens and closes with different markers`);
    const [open, end] = mdxKey ? [`{/* install:${key} */}`, '{/* /install */}'] : [`<!-- install:${key} -->`, '<!-- /install -->'];
    return `${open}\n\`\`\`${s.lang}\n${s.text}\n\`\`\`\n${end}`;
  });
}

/** MCP install strings that may appear only inside a generated block (AC-S41-1: one source). */
export const MCP_LITERALS = [MCP_URL, LOCAL_COMMAND, 'claude mcp add', 'codex mcp add', '/plugin marketplace add', GITHUB_REPO, 'mcpServers', 'mcp_servers'];

/** `file: literal` for each MCP install string written by hand in a README or docs page. */
export function strayInstallLiterals(): string[] {
  const found: string[] = [];
  for (const rel of [...README_FILES, ...DOC_FILES]) {
    const file = path.join(ROOT, rel);
    if (!existsSync(file)) continue;
    const outside = readFileSync(file, 'utf8').replace(BLOCK, '');
    for (const lit of MCP_LITERALS) if (outside.includes(lit)) found.push(`${rel}: ${lit}`);
  }
  return found;
}

/** Files whose snippets differ from install.ts (repo-relative paths). */
export function staleReadmes(write = false): string[] {
  const stale: string[] = [];
  for (const rel of [...README_FILES, ...DOC_FILES]) {
    const file = path.join(ROOT, rel);
    if (!existsSync(file)) continue;
    const text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n'); // Windows checkouts may use CRLF
    const next = fillReadme(text, rel);
    if (next === text) continue;
    stale.push(rel);
    if (write) writeFileSync(file, next);
  }
  for (const [rel, content] of Object.entries(GENERATED_FILES)) {
    const file = path.join(ROOT, rel);
    if (existsSync(file) && readFileSync(file, 'utf8').replace(/\r\n/g, '\n') === content) continue;
    stale.push(rel);
    if (write) {
      mkdirSync(path.dirname(file), { recursive: true });
      writeFileSync(file, content);
    }
  }
  return stale;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check');
  const stale = staleReadmes(!check);
  if (check && stale.length) {
    console.error(`Install snippets out of date in: ${stale.join(', ')}. Run: pnpm --filter registry readmes`);
    process.exit(1);
  }
  const stray = strayInstallLiterals();
  if (stray.length) {
    console.error(`MCP install strings written outside an install block (use a marker; see readmes.ts):\n  ${stray.join('\n  ')}`);
    process.exit(1);
  }
  console.log(check ? 'readmes: install snippets match install.ts' : `readmes: updated ${stale.length} file(s)`);
}
