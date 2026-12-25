// Starter project files for one template and one framework. Pure: returns { path, content }[]; the caller writes them.
// The CLI writes artui.theme.json and src/styles/artui-theme.css again after copying these (`artui create --palette`),
// so the defaults here only need to be correct for the template's first recommended palette.
import fs from 'node:fs';
import path from 'node:path';
import { exportTheme, resolveTheme, themeToCSS, withPalette, type ThemeConfig } from '../../src/index';
import type { TemplateMeta } from '../../src/templates/types';

export const TARGETS = ['vite', 'next', 'astro'] as const;
export type Target = (typeof TARGETS)[number];
export interface StarterFile { path: string; content: string }

/** Framework versions the starters are tested with (npm view, 21 Dec 2026). Astro stays on 6 like the site (⟦ASK: astro_major⟧). */
export const STARTER_VERSIONS = {
  vite: '^8.4.4', '@vitejs/plugin-react': '^6.3.1', next: '^16.5.3', astro: '^6.4.8', '@astrojs/react': '^5.0.7',
  typescript: '~5.9.3', '@types/react': '^19.3.4', '@types/react-dom': '^19.3.0',
} as const;

/** Font families the style packs use → @fontsource package and weights. */
const FONTS: Record<string, { pkg: string; weights: number[]; variable?: true }> = {
  'Mona Sans Variable': { pkg: 'mona-sans', weights: [], variable: true },
  'Bricolage Grotesque Variable': { pkg: 'bricolage-grotesque', weights: [], variable: true },
  'Martian Mono Variable': { pkg: 'martian-mono', weights: [], variable: true },
  'Fraunces Variable': { pkg: 'fraunces', weights: [], variable: true },
  'Instrument Sans Variable': { pkg: 'instrument-sans', weights: [], variable: true },
  'Instrument Sans': { pkg: 'instrument-sans', weights: [400, 500, 600, 700] },
  Fraunces: { pkg: 'fraunces', weights: [400, 600, 700] },
  Literata: { pkg: 'literata', weights: [400, 600] },
  Archivo: { pkg: 'archivo', weights: [400, 500, 600, 800] },
  Nunito: { pkg: 'nunito', weights: [400, 600, 700, 800] },
  'DM Serif Display': { pkg: 'dm-serif-display', weights: [400] },
  Syne: { pkg: 'syne', weights: [500, 600, 700, 800] },
  'IBM Plex Mono': { pkg: 'ibm-plex-mono', weights: [400, 500, 600] },
  Silkscreen: { pkg: 'silkscreen', weights: [400, 700] },
  'Atkinson Hyperlegible': { pkg: 'atkinson-hyperlegible', weights: [400, 700] },
};
/** One file with every weight for a variable family, one file per weight for the others. */
const fontPkg = (f: { pkg: string; variable?: true }) => `@fontsource${f.variable ? '-variable' : ''}/${f.pkg}`;
const BN_FONTS: (typeof FONTS)[string][] = [{ pkg: 'hind-siliguri', weights: [400, 500, 600, 700] }, { pkg: 'noto-serif-bengali', weights: [400, 600, 700] }];

export function templateTheme(meta: TemplateMeta, palette = meta.recommendedPalettes[0]!): ThemeConfig {
  return withPalette({ name: `${meta.slug}-${palette}`, style: meta.stylePack, motion: { personality: 'calm' }, ...meta.theme }, palette);
}

/** @fontsource packages for the families the resolved theme names first in each font stack. */
export function fontsFor(meta: TemplateMeta, theme: ThemeConfig) {
  const r = resolveTheme(theme);
  const stacks = Object.entries(r.shared).filter(([k]) => k.startsWith('--aui-font-')).map(([, v]) => String(v));
  const fams = new Set(stacks.map((s) => /^"([^"]+)"/.exec(s)?.[1]).filter((f): f is string => !!f && !!FONTS[f]));
  const list = [...fams].map((f) => FONTS[f]!);
  if (meta.lang === 'bn' || meta.theme?.typography?.script === 'auto' || meta.theme?.typography?.script === 'bengali') list.push(...BN_FONTS);
  return list;
}

const titleCase = (slug: string) => slug.split('-').map((w) => w[0]!.toUpperCase() + w.slice(1)).join('');
const json = (v: unknown) => JSON.stringify(v, null, 2) + '\n';

export function starterFiles({ meta, page, kit, target, root }: { meta: TemplateMeta; page: string; kit: string; target: Target; root: string }): StarterFile[] {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')) as { version: string; devDependencies: Record<string, string> };
  const articonPkg = JSON.parse(fs.readFileSync(path.join(root, '../articon/package.json'), 'utf8')) as { version: string };
  const theme = templateTheme(meta);
  const fonts = fontsFor(meta, theme);
  const Page = titleCase(meta.slug);
  const deps: Record<string, string> = {
    '@tarunno/artui': `^${pkg.version}`,
    '@tarunno/articon': `^${articonPkg.version}`,
    react: pkg.devDependencies.react!, 'react-dom': pkg.devDependencies['react-dom']!,
    ...Object.fromEntries(fonts.map((f) => [fontPkg(f), pkg.devDependencies[fontPkg(f)] ?? '^5.3.1'])),
  };
  const dev: Record<string, string> = { typescript: STARTER_VERSIONS.typescript, '@types/react': STARTER_VERSIONS['@types/react'], '@types/react-dom': STARTER_VERSIONS['@types/react-dom'] };
  const fontImports = fonts.flatMap((f) => (f.variable ? [`import '${fontPkg(f)}';`] : f.weights.map((w) => `import '${fontPkg(f)}/${w}.css';`))).join('\n');
  const themeOverrides = meta.theme ? JSON.stringify(meta.theme) : '{}';
  const files: StarterFile[] = [];
  const add = (p: string, content: string) => files.push({ path: p, content });

  add('src/Page.tsx', page);
  add('src/kit.tsx', kit);
  add('src/App.tsx', `${target === 'next' ? "'use client';\n" : ''}// Wraps the page in ArtUI's ThemeRoot. Change the look with \`npx @tarunno/artui-cli theme --palette <slug>\`
// (it rewrites artui.theme.json) or edit artui.theme.json by hand.
import { ThemeRoot, type ThemeConfig } from '@tarunno/artui';
import themeFile from '../artui.theme.json';
import ${Page} from './Page';

/** Settings this template needs on top of the theme file (e.g. Bengali typography). */
const TEMPLATE_THEME: Partial<ThemeConfig> = ${themeOverrides};

export default function App() {
  const base = themeFile as unknown as ThemeConfig;
  const t: ThemeConfig = { ...base, ...TEMPLATE_THEME, typography: { ...base.typography, ...TEMPLATE_THEME.typography } };
  return <ThemeRoot theme={t} lang="${meta.lang}" style={{ ${meta.layout === 'page' ? "minHeight" : "height"}: '100dvh' }}><${Page} /></ThemeRoot>;
}
`);
  add('src/styles/global.css', `/* Page basics. Component styles come from @tarunno/artui/styles.css; colours from <ThemeRoot> (artui.theme.json). */
html { -webkit-text-size-adjust: 100%; }
body { margin: 0; background: var(--aui-c-canvas); color: var(--aui-c-text); }
`);
  add('src/styles/artui-theme.css', `/* ArtUI theme tokens for ${theme.paletteId} · ${meta.stylePack}, on :root so the page background matches.\n   \`artui create\` and \`artui theme\` rewrite this file. */\n${themeToCSS(resolveTheme(theme))}`);
  add('artui.theme.json', exportTheme(theme) + '\n');
  add('.gitignore', 'node_modules\ndist\n.next\n.astro\nnext-env.d.ts\n');
  add('README.md', `# ${meta.name}

${meta.description}

Built from the ArtUI \`${meta.slug}\` template (${target === 'next' ? 'Next.js' : target === 'astro' ? 'Astro' : 'Vite'}). ${meta.lang === 'bn' ? 'The copy is in Bangla. ' : ''}All names, prices and images are demo content: replace them before you publish.

\`\`\`bash
npm install
npm run dev
\`\`\`

- Page: \`src/Page.tsx\` (sections: ${meta.sections.join(', ')}).
- Theme: \`artui.theme.json\` (palette \`${theme.paletteId}\`, style pack \`${meta.stylePack}\`). Recommended palettes: ${meta.recommendedPalettes.map((p) => `\`${p}\``).join(', ')}.
- Change the palette: \`npx @tarunno/artui-cli theme --palette <slug>\`.
- Docs: https://artui.tarunno.tech/templates/${meta.slug}

Code: MIT. Fonts: SIL Open Font License (via @fontsource).
`);

  const tsBase = { target: 'ES2022', lib: ['ES2022', 'DOM', 'DOM.Iterable'], jsx: 'react-jsx', module: 'ESNext', moduleResolution: 'Bundler', resolveJsonModule: true, strict: true, skipLibCheck: true, noEmit: true, isolatedModules: true, esModuleInterop: true };
  const stylesImports = `import '@tarunno/artui/styles.css';\nimport './styles/artui-theme.css';\nimport './styles/global.css';\n${fontImports}\n`;

  if (target === 'vite') {
    add('package.json', json({ name: meta.slug, private: true, version: '0.0.0', type: 'module', scripts: { dev: 'vite', build: 'tsc --noEmit && vite build', preview: 'vite preview' }, dependencies: deps, devDependencies: { ...dev, vite: STARTER_VERSIONS.vite, '@vitejs/plugin-react': STARTER_VERSIONS['@vitejs/plugin-react'] } }));
    add('vite.config.ts', `import { defineConfig } from 'vite';\nimport react from '@vitejs/plugin-react';\n\nexport default defineConfig({ plugins: [react()] });\n`);
    add('tsconfig.json', json({ compilerOptions: { ...tsBase, types: ['vite/client'] }, include: ['src', 'vite.config.ts'] }));
    add('index.html', `<!doctype html>
<html lang="${meta.lang}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${meta.name}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`);
    add('src/main.tsx', `import { StrictMode } from 'react';\nimport { createRoot } from 'react-dom/client';\n${stylesImports}import App from './App';\n\ncreateRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);\n`);
  } else if (target === 'next') {
    add('package.json', json({ name: meta.slug, private: true, version: '0.0.0', scripts: { dev: 'next dev', build: 'next build', start: 'next start' }, dependencies: { ...deps, next: STARTER_VERSIONS.next }, devDependencies: { ...dev, '@types/node': '^24.0.0' } }));
    add('next.config.mjs', `/** @type {import('next').NextConfig} */\nexport default { reactStrictMode: true };\n`);
    add('tsconfig.json', json({ compilerOptions: { ...tsBase, allowJs: false, incremental: true, plugins: [{ name: 'next' }], paths: {} }, include: ['next-env.d.ts', '**/*.ts', '**/*.tsx', '.next/types/**/*.ts'], exclude: ['node_modules'] }));
    add('app/layout.tsx', `import type { Metadata } from 'next';\nimport type { ReactNode } from 'react';\n${stylesImports.replaceAll("'./styles/", "'../src/styles/")}
export const metadata: Metadata = { title: ${JSON.stringify(meta.name)}, description: ${JSON.stringify(meta.description)} };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="${meta.lang}"><body>{children}</body></html>;
}
`);
    add('app/page.tsx', `import App from '../src/App';\n\nexport default function Home() {\n  return <App />;\n}\n`);
  } else {
    add('package.json', json({ name: meta.slug, private: true, version: '0.0.0', type: 'module', scripts: { dev: 'astro dev', build: 'astro build', preview: 'astro preview' }, dependencies: { ...deps, astro: STARTER_VERSIONS.astro, '@astrojs/react': STARTER_VERSIONS['@astrojs/react'] }, devDependencies: dev }));
    add('astro.config.mjs', `import { defineConfig } from 'astro/config';\nimport react from '@astrojs/react';\n\nexport default defineConfig({ integrations: [react()] });\n`);
    add('tsconfig.json', json({ extends: 'astro/tsconfigs/strict', compilerOptions: { jsx: 'react-jsx', jsxImportSource: 'react', resolveJsonModule: true }, include: ['.astro/types.d.ts', '**/*'], exclude: ['dist'] }));
    add('src/pages/index.astro', `---
${stylesImports.replaceAll("'./styles/", "'../styles/")}import App from '../App';
---
<html lang="${meta.lang}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${meta.name}</title>
  </head>
  <body>
    <App client:load />
  </body>
</html>
`);
  }
  return files.sort((a, b) => a.path.localeCompare(b.path));
}
