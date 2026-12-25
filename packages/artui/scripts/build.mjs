// Build: tree-shakeable ESM (one file per module), types, stylesheet, and the gallery bundle.
import * as esbuild from 'esbuild'; import fs from 'node:fs'; import path from 'node:path'; import { execSync, execFileSync } from 'node:child_process';
const root = path.resolve(import.meta.dirname, '..');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
export const CSS_ORDER = ['base', 'controls', 'pickers', 'nav', 'surfaces', 'feedback', 'overlays', 'data', 'charts', 'content', 'media', 'domain', 'more', 'marketing', 'press'];
const only = process.argv[2];
if (!only || only === 'lib') {
  fs.rmSync(path.join(root, 'dist'), { recursive: true, force: true });
  const entries = walk(path.join(root, 'src')).filter((f) => /\.(ts|tsx)$/.test(f));
  await esbuild.build({ entryPoints: entries, outdir: path.join(root, 'dist/esm'), outbase: path.join(root, 'src'), format: 'esm', jsx: 'automatic', bundle: false, target: 'es2022', logLevel: 'warning' });
  // Mark top-level component factories pure so bundlers can drop the ones an app never imports. esbuild's own `pure` option
  // does not annotate imported functions such as forwardRef, and an unannotated top-level call keeps its declaration alive:
  // one Textarea import would otherwise ship every forwardRef component in forms.js. See tests/treeshake.test.ts.
  const PURE_FACTORIES = /^((?:export )?(?:const|let|var) [\w$]+ = )(forwardRef|createContext|memo|typed|preset)\(/gm;
  // Rewrite extensionless relative imports to .js so the output runs in Node and bundlers alike.
  for (const f of walk(path.join(root, 'dist/esm'))) {
    const s = fs.readFileSync(f, 'utf8').replace(PURE_FACTORIES, '$1/* @__PURE__ */ $2(').replace(/(from\s+|import\s*\(\s*)(['"])(\.{1,2}\/[^'"]+?)\2/g, (m, a, q, p) => { const abs = path.resolve(path.dirname(f), p); const ext = fs.existsSync(abs + '.js') ? '.js' : fs.existsSync(path.join(abs, 'index.js')) ? '/index.js' : ''; return `${a}${q}${p}${ext}${q}`; });
    fs.writeFileSync(f, s);
  }
  fs.mkdirSync(path.join(root, 'dist/styles'), { recursive: true });
  let all = `/* ArtUI stylesheet — every value comes from --aui-* tokens set by <ThemeRoot>. */\n`;
  for (const n of CSS_ORDER) { const c = fs.readFileSync(path.join(root, `src/styles/${n}.css`), 'utf8'); fs.writeFileSync(path.join(root, `dist/styles/${n}.css`), c); all += c + '\n'; }
  fs.writeFileSync(path.join(root, 'dist/artui.css'), all);
  const min = await esbuild.transform(all, { loader: 'css', minify: true });
  fs.writeFileSync(path.join(root, 'dist/artui.min.css'), min.code);
  execSync('npx tsc -p tsconfig.json', { cwd: root, stdio: 'inherit' });
  fs.mkdirSync(path.join(root, 'dist/registry'), { recursive: true });
  fs.copyFileSync(path.join(root, 'registry/manifest.json'), path.join(root, 'dist/registry/manifest.json'));
  console.log('lib: dist/esm (' + entries.length + ' modules), dist/artui.css (' + (all.length / 1024).toFixed(0) + ' KB, ' + (min.code.length / 1024).toFixed(0) + ' KB min)');
}
if (!only || only === 'gallery') {
  const out = path.join(root, 'gallery/dist');
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  // Argument array, not a shell string: the repo path may contain spaces.
  execFileSync(process.execPath, [path.join(root, 'scripts/fonts.mjs'), out], { cwd: root, stdio: 'inherit' });
  const r = await esbuild.build({ entryPoints: [path.join(root, 'gallery/main.tsx')], bundle: true, outfile: path.join(out, 'app.js'), format: 'esm', jsx: 'automatic', minify: true, define: { 'process.env.NODE_ENV': '"production"' }, target: 'es2022', metafile: true, logLevel: 'warning' });
  const css = CSS_ORDER.map((n) => fs.readFileSync(path.join(root, `src/styles/${n}.css`), 'utf8')).join('\n') + fs.readFileSync(path.join(root, 'gallery/gallery.css'), 'utf8');
  fs.writeFileSync(path.join(out, 'artui.css'), (await esbuild.transform(css, { loader: 'css', minify: true })).code);
  fs.writeFileSync(path.join(out, 'index.html'), `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>ArtUI component gallery</title><meta name="claude:search" content="A browsable gallery of the ArtUI React component library. Search and filter components, switch style packs, palettes and light or dark mode, inspect anatomy and states, and open eight full-page showcase sites built from the same components. Also: design system, UI kit, component library, theme lab."><meta name="description" content="ArtUI: theme-adaptive, accessible, animated React components that work with Articon."><link rel="stylesheet" href="fonts.css"><link rel="stylesheet" href="artui.css"></head><body><div id="root"></div><noscript>The ArtUI gallery needs JavaScript.</noscript><script type="module" src="app.js"></script></body></html>\n`);
  console.log('gallery: app.js ' + (fs.statSync(path.join(out, 'app.js')).size / 1024).toFixed(0) + ' KB');
}
