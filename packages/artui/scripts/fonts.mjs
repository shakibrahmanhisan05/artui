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
// Bengali faces for the Bangla demos (ENHANCE-ARTUI §3). `unicode-range` keeps them from being used (or downloaded) for Latin text.
const BN_RANGE = 'U+0951-0952,U+0964-0965,U+0980-09FE,U+1CF7,U+200C-200D,U+20B9,U+25CC';
const LATIN_RANGE = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
for (const [pkg, fam, weights, subsets] of [['hind-siliguri', 'Hind Siliguri', [400, 500, 600, 700], ['bengali', 'latin']], ['noto-serif-bengali', 'Noto Serif Bengali', [400, 600, 700], ['bengali']]]) {
  for (const w of weights) for (const sub of subsets) {
    const f = `${pkg}-${sub}-${w}-normal.woff2`; const dir = `node_modules/@fontsource/${pkg}/files`;
    if (!fs.existsSync(path.join(dir, f))) continue;
    fs.copyFileSync(path.join(dir, f), path.join(out, 'fonts', f));
    css += `@font-face{font-family:'${fam}';font-style:normal;font-weight:${w};font-display:swap;src:url(fonts/${f}) format('woff2');unicode-range:${sub === 'bengali' ? BN_RANGE : LATIN_RANGE}}\n`;
  }
}
fs.writeFileSync(path.join(out, 'fonts.css'), css);
console.log('fonts:', fs.readdirSync(path.join(out, 'fonts')).length, 'files');
