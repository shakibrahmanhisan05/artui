// S-41 install strings — the ONE source for /agents, the docs, llms.txt, README files, the Claude Code plugin, the MCP
// servers' messages and the CLI (AC-S41-1). Formats verified 20 Dec 2026 (PROGRESS.md §5); unverified clients stay
// hidden on /agents (S-17, AC-S17-2).

export const SITE = 'https://artui.tarunno.tech';
export const MCP_URL = `${SITE}/mcp`;
/** GitHub owner/repo ⟦ASK: github_repo⟧ — interim: Hisan's repo. The plugin marketplace needs it public (Phase 14). */
export const GITHUB_REPO = 'shakibrahmanhisan05/artui';
export const REPO_URL = `https://github.com/${GITHUB_REPO}`;

export const PKG = {
  articon: '@tarunno/articon',
  artui: '@tarunno/artui',
  palettes: '@tarunno/artui-palettes',
  cli: '@tarunno/artui-cli',
  mcp: '@tarunno/artui-mcp',
} as const;

/** S-32 / PX-011: remote MCP calls per minute per IP. The Worker's limiter and the /agents copy use this (AC-S17-3). */
export const MCP_RATE_PER_MIN = 60;

const json = (v: unknown) => JSON.stringify(v, null, 2);
/** btoa in browsers, Workers and Node ≥ 16. */
const base64 = (s: string) => btoa(unescape(encodeURIComponent(s)));

export const LOCAL_COMMAND = `npx -y ${PKG.mcp}`;

/** Every client format (S-41). Arrays are steps shown in order. */
export const INSTALL = {
  remoteUrl: MCP_URL,
  local: LOCAL_COMMAND,
  claudeCode: `claude mcp add --transport http artui ${MCP_URL}`,
  claudeCodeLocal: `claude mcp add artui -- ${LOCAL_COMMAND}`,
  /** Claude Code plugin + skill: the marketplace file sits at the repo root (PROGRESS §5, S-41 PARTIAL). */
  claudePlugin: [`/plugin marketplace add ${GITHUB_REPO}`, '/plugin install artui@artui'],
  /** Cursor deeplink: the base64 config is URL-encoded too (it can contain + / =; PROGRESS §5). AC-S41-3. */
  cursorConfig: { url: MCP_URL },
  cursorDeeplink: `cursor://anysphere.cursor-deeplink/mcp/install?name=artui&config=${encodeURIComponent(base64(JSON.stringify({ url: MCP_URL })))}`,
  cursorJson: json({ mcpServers: { artui: { url: MCP_URL } } }),
  codex: `codex mcp add artui --url ${MCP_URL}`,
  codexToml: `[mcp_servers.artui]\nurl = "${MCP_URL}"`,
  codexLocal: `codex mcp add artui -- ${LOCAL_COMMAND}`,
  /** VS Code: `.vscode/mcp.json` — hidden on /agents until click-tested (S-17). */
  vscodeJson: json({ servers: { artui: { type: 'http', url: MCP_URL } } }),
  /** Claude Desktop local config (`claude_desktop_config.json`) — hidden on /agents until verified (S-17). */
  claudeDesktopJson: json({ mcpServers: { artui: { command: 'npx', args: ['-y', PKG.mcp] } } }),
  otherRemoteJson: json({ mcpServers: { artui: { url: MCP_URL } } }),
  otherStdioJson: json({ mcpServers: { artui: { command: 'npx', args: ['-y', PKG.mcp] } } }),
} as const;

export const shadcnAdd = (slug: string) => `npx shadcn@latest add ${SITE}/r/${slug}.json`;
export const cliAdd = (slug: string) => `npx ${PKG.cli} add ${slug}`;
export const cliCreate = (slug: string, target: string) => `npx ${PKG.cli} create ${slug} --target ${target}`;
export const npmInstall = (pkg: string) => `npm i ${pkg}`;

/** S-32 rate-limit message (exact). */
export const RATE_LIMIT_MESSAGE = `Rate limit reached (${MCP_RATE_PER_MIN} calls/min). Wait a minute, or run the local server: ${LOCAL_COMMAND}`;

/** /agents client tabs in S-17 order. `id` is the S-39 `install:{client}:install_copy` label. A tab is shown only
 *  when PROGRESS.md §5 has a verification row for it (AC-S17-2; tested): VS Code (deeplink wrapper unverified) and
 *  Claude Desktop (no S-41 format) stay hidden, and their users follow "Other clients" (C-11). */
export const AGENT_CLIENTS = [
  { id: 'claude-code', tab: 'claudecode', shown: true, verifiedAs: 'S-41 Claude Code' },
  { id: 'cursor', tab: 'cursor', shown: true, verifiedAs: 'S-41 Cursor mcp.json' },
  { id: 'codex', tab: 'codex', shown: true, verifiedAs: 'S-41 Codex' },
  { id: 'vscode', tab: 'vscode', shown: false, verifiedAs: 'S-41 VS Code' },
  { id: 'desktop', tab: 'desktop', shown: false, verifiedAs: 'S-41 Claude Desktop' },
  { id: 'generic', tab: 'other', shown: true, verifiedAs: null },
  { id: 'local', tab: 'local', shown: true, verifiedAs: null },
] as const;
export type AgentClientId = (typeof AGENT_CLIENTS)[number]['id'];

/** The "Add to Cursor" deeplink button (S-17) shows only once PROGRESS.md §5's "S-41 Cursor deeplink" row is ✅ (a
 *  click-test in real Cursor; tested). Until then the Cursor tab shows the verified mcp.json entry. */
export const CURSOR_DEEPLINK_SHOWN = false;
