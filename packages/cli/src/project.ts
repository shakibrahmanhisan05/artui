// The project the CLI works in: framework, package manager and artui.json (S-33).
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

export const FRAMEWORKS = ['astro', 'next', 'vite'] as const;
export type Framework = (typeof FRAMEWORKS)[number];
export const PMS = ['npm', 'pnpm', 'yarn', 'bun'] as const;
export type PM = (typeof PMS)[number];

export const CONFIG_FILE = 'artui.json';
export const DEFAULT_COMPONENTS_DIR = 'src/components/artui';
export const DEFAULT_PALETTE = 'cloud-dancer-persimmon';
// New projects get the Press it look (Hisan, 25 Dec 2026); an existing artui.json keeps its own pack.
export const DEFAULT_PACK = 'press-it';
export const THEME_JSON = 'artui.theme.json';
export const THEME_CSS = 'src/styles/artui-theme.css';

export interface ArtuiConfig {
  registryVersion: string;
  componentsDir: string;
  palette: string;
  stylePack: string;
}

const CONFIGS: [Framework, RegExp][] = [
  ['astro', /^astro\.config\.(m?[jt]s|cjs)$/],
  ['next', /^next\.config\.(m?[jt]s|cjs)$/],
  ['vite', /^vite\.config\.(m?[jt]s|cjs)$/],
];

/** By config file (S-33). Astro and Next win over Vite, since both use Vite or ship their own config. */
export function detectFramework(dir: string): Framework | null {
  let names: string[];
  try {
    names = readdirSync(dir);
  } catch {
    return null;
  }
  for (const [fw, re] of CONFIGS) if (names.some((n) => re.test(n))) return fw;
  return null;
}

/** Lockfile first, then the package manager that started the CLI, then npm. */
export function detectPm(dir: string, env: Record<string, string | undefined>): PM {
  const has = (f: string) => existsSync(path.join(dir, f));
  if (has('pnpm-lock.yaml')) return 'pnpm';
  if (has('yarn.lock')) return 'yarn';
  if (has('bun.lock') || has('bun.lockb')) return 'bun';
  if (has('package-lock.json')) return 'npm';
  const agent = env.npm_config_user_agent ?? '';
  for (const pm of ['pnpm', 'yarn', 'bun'] as const) if (agent.startsWith(`${pm}/`)) return pm;
  return 'npm';
}

export const installArgs = (pm: PM, pkgs: string[]) => (pm === 'npm' ? ['install', ...pkgs] : ['add', ...pkgs]);

export function readConfig(dir: string): ArtuiConfig | null {
  try {
    return JSON.parse(readFileSync(path.join(dir, CONFIG_FILE), 'utf8')) as ArtuiConfig;
  } catch {
    return null;
  }
}
export function writeConfig(dir: string, config: ArtuiConfig) {
  writeFileSync(path.join(dir, CONFIG_FILE), `${JSON.stringify(config, null, 2)}\n`);
}

/** A path from a registry file that is safe to write under `root` (relative, no "..", no drive letters). */
export function safeJoin(root: string, rel: string): string {
  const parts = rel.replace(/\\/g, '/').split('/');
  if (!rel || path.isAbsolute(rel) || /^[A-Za-z]:/.test(rel) || parts.some((p) => p === '..' || p === '')) {
    throw new Error(`Refusing to write outside the project: ${rel}`);
  }
  return path.join(root, ...parts);
}
