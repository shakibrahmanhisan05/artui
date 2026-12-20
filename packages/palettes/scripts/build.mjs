// Writes dist/{css,tailwind,shadcn,tokens,themeconfig}/{slug}.* plus dist/all.* and dist/exports.json from palettes.json.
import path from 'node:path';
import { loadPalettes, writeAll, root } from './lib.mjs';

const palettes = loadPalettes();
const n = writeAll(palettes, path.join(root, 'dist'));
console.log(`palettes: ${palettes.length} palettes, ${n} files in dist/`);
