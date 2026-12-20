// S-41 / AC-S41-1: install snippets in README files come from install.ts. A README marks each snippet as
//   <!-- install:KEY -->
//   ```lang
//   …
//   ```
//   <!-- /install -->
// `pnpm --filter registry readmes` rewrites the blocks and the generated integration files (integrations.ts);
// `… readmes --check` (and the registry tests) fail on drift.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { INSTALL, PKG, cliAdd, cliCreate, npmInstall, shadcnAdd } from './install.ts';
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
  shadcnButton: sh(shadcnAdd('button')),
  cliAddButton: sh(cliAdd('button')),
  cliCreate: sh(cliCreate('<template>', 'vite')),
};

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
/** Every README that carries install snippets (repo-relative). */
export const README_FILES = [
  'packages/mcp-stdio/README.md',
  'packages/cli/README.md',
  'integrations/claude-code/README.md',
  'integrations/claude-code/plugins/artui/README.md',
];

const BLOCK = /<!-- install:([A-Za-z0-9]+) -->[\s\S]*?<!-- \/install -->/g;

export function fillReadme(text: string, file = 'README'): string {
  return text.replace(BLOCK, (_, key: string) => {
    const s = SNIPPETS[key];
    if (!s) throw new Error(`${file}: unknown install snippet "${key}"`);
    return `<!-- install:${key} -->\n\`\`\`${s.lang}\n${s.text}\n\`\`\`\n<!-- /install -->`;
  });
}

/** Files whose snippets differ from install.ts (repo-relative paths). */
export function staleReadmes(write = false): string[] {
  const stale: string[] = [];
  for (const rel of README_FILES) {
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
  console.log(check ? 'readmes: install snippets match install.ts' : `readmes: updated ${stale.length} file(s)`);
}
