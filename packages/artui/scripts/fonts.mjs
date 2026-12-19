// Generates a woff2-only, latin-subset @font-face sheet for the gallery and copies the files.
import fs from 'node:fs'; import path from 'node:path';
const out = process.argv[2] ?? 'gallery/dist';
const fams = [
  ['instrument-sans', 'Instrument Sans', [400, 500, 600, 700], true],
  ['fraunces', 'Fraunces', [400, 600, 700], true],
  ['literata', 'Literata', [400, 600], true],
  ['archivo', 'Archivo', [400, 500, 600, 800], false],
  ['nunito', 'Nunito', [400, 600, 700, 800], false],
  ['dm-serif-display', 'DM Serif Display', [400], true],
  ['syne', 'Syne', [500, 600, 700, 800], false],
  ['ibm-plex-mono', 'IBM Plex Mono', [400, 500, 600], false],
  ['silkscreen', 'Silkscreen', [400, 700], false],
  ['atkinson-hyperlegible', 'Atkinson Hyperlegible', [400, 700], false],
];
fs.mkdirSync(path.join(out, 'fonts'), { recursive: true });
let css = '';
for (const [pkg, fam, weights, italic] of fams) {
  const dir = `node_modules/@fontsource/${pkg}/files`;
  for (const w of weights) for (const st of italic && w === 400 ? ['normal', 'italic'] : ['normal']) {
    const f = `${pkg}-latin-${w}-${st}.woff2`;
    if (!fs.existsSync(path.join(dir, f))) continue;
    fs.copyFileSync(path.join(dir, f), path.join(out, 'fonts', f));
    css += `@font-face{font-family:'${fam}';font-style:${st};font-weight:${w};font-display:swap;src:url(fonts/${f}) format('woff2')}\n`;
  }
}
fs.writeFileSync(path.join(out, 'fonts.css'), css);
console.log('fonts:', fs.readdirSync(path.join(out, 'fonts')).length, 'files');
