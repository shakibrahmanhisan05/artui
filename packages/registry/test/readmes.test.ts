import { describe, expect, it } from 'vitest';
import { INSTALL } from '../src/install.ts';
import { fillReadme, staleReadmes } from '../src/readmes.ts';

describe('README install snippets (AC-S41-1)', () => {
  it('every README matches install.ts', () => {
    expect(staleReadmes()).toEqual([]);
  });
  it('fills a block from install.ts and rejects unknown keys', () => {
    expect(fillReadme('a\n<!-- install:local -->\nold\n<!-- /install -->\nb')).toBe(`a\n<!-- install:local -->\n\`\`\`sh\n${INSTALL.local}\n\`\`\`\n<!-- /install -->\nb`);
    expect(() => fillReadme('<!-- install:nope --><!-- /install -->')).toThrow(/unknown install snippet "nope"/);
  });
  it('the Cursor deeplink decodes to the exact S-41 JSON (AC-S41-3)', () => {
    const config = new URL(INSTALL.cursorDeeplink).searchParams.get('config')!;
    expect(JSON.parse(atob(config))).toEqual({ url: 'https://artui.tarunno.tech/mcp' });
  });
});

describe('/agents tabs (AC-S17-2)', () => {
  // A PROGRESS.md §5 row whose check cell is `name` or starts with `name \``, and its result cell.
  const verification = async (name: string) => {
    const { readFileSync } = await import('node:fs');
    const progress = readFileSync(new URL('../../../PROGRESS.md', import.meta.url), 'utf8');
    const cells = progress.split(/\r?\n/).map((l) => l.split(' | ')).find((c) => c[1] === name || c[1]?.startsWith(`${name} \``));
    return cells?.[2];
  };
  it('a client tab is shown only with a ✅ PROGRESS.md §5 verification row; VS Code and Claude Desktop stay hidden', async () => {
    const { AGENT_CLIENTS } = await import('../src/install.ts');
    for (const c of AGENT_CLIENTS) {
      if (!c.shown || !c.verifiedAs) continue;
      expect(await verification(c.verifiedAs), c.id).toMatch(/^✅/);
    }
    expect(AGENT_CLIENTS.filter((c) => !c.shown).map((c) => c.id)).toEqual(['vscode', 'desktop']);
  });
  it('the "Add to Cursor" button shows only once the deeplink is click-tested (✅ row)', async () => {
    const { CURSOR_DEEPLINK_SHOWN } = await import('../src/install.ts');
    const row = await verification('S-41 Cursor deeplink');
    expect(row).toBeDefined();
    if (CURSOR_DEEPLINK_SHOWN) expect(row).toMatch(/^✅/);
  });
});

describe('MCP install strings have one source (AC-S41-1)', () => {
  it('README files and /docs pages write them only inside generated install blocks', async () => {
    const { strayInstallLiterals } = await import('../src/readmes.ts');
    expect(strayInstallLiterals()).toEqual([]);
  });
});
