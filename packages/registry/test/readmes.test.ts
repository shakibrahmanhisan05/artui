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
  it('a client tab is shown only with a non-failing PROGRESS.md §5 verification row; VS Code and Claude Desktop stay hidden', async () => {
    const { readFileSync } = await import('node:fs');
    const { AGENT_CLIENTS } = await import('../src/install.ts');
    const progress = readFileSync(new URL('../../../PROGRESS.md', import.meta.url), 'utf8');
    for (const c of AGENT_CLIENTS) {
      if (!c.shown || !c.verifiedAs) continue;
      const row = progress.split('\n').find((l) => l.includes(`| ${c.verifiedAs}`));
      expect(row, c.id).toBeDefined();
      expect(row, c.id).toMatch(/✅|PARTIAL/);
    }
    expect(AGENT_CLIENTS.filter((c) => !c.shown).map((c) => c.id)).toEqual(['vscode', 'desktop']);
  });
});
