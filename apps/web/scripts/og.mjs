// S-35.4 / SEO-PLAN §5 OG images, after `astro build`: every image a built page names in og:image, and nothing else.
// 1200×630 PNG, < 150 KB, text never under 28 px. Types: icon (glyph 360 px on the palette bg), components (C-06: one
// per category, with card pictures), palette (5 swatches + name), template (screenshot), page (title + wordmark;
// Bangla pages in Hind Siliguri). Only registry data and page titles go on a card: no copy is written here.
// Rendered with resvg (ADR-11). resvg's text layout mis-places Bangla pre-base vowel signs and conjuncts (checked with
// Hind Siliguri and with Windows' Nirmala UI), so Bangla titles are set by sharp's text renderer (Pango + HarfBuzz,
// the browsers' shaping stack) and composited onto the card.
// Cache: .og-cache/{sha256(layout version + data)}.png, kept between CI runs (actions/cache in ci.yml, deploy.yml).
// Run from apps/web after `astro build`: node scripts/og.mjs   (OG_ONLY=<regex> renders only matching paths)
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';

const WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(WEB, 'dist');
const REG = path.resolve(WEB, '../../packages/registry/out');
const CACHE = path.join(WEB, '.og-cache');
const FONTS = path.join(CACHE, 'fonts');
const VERSION = 'og-7'; // bump when a layout below changes
const W = 1200, H = 630, PAD = 72, MAX_BYTES = 150 * 1024;
const t0 = performance.now();

// ---- fonts. @fontsource ships WOFF 1.0 split by script (a Bengali file and a Latin file under one family name).
// resvg and Pango read TTF, so each file is unpacked once with its own family name ("OG <file>"); a line is drawn
// in runs, each from the first file of its group that has the character.
function nameTable(family) {
  const recs = [[1, family], [2, 'Regular'], [4, family], [6, family.replace(/[^A-Za-z0-9-]/g, '')]];
  const strs = recs.map(([, s]) => Buffer.from(s, 'utf16le').swap16());
  const head = Buffer.alloc(6 + recs.length * 12);
  head.writeUInt16BE(recs.length, 2); head.writeUInt16BE(head.length, 4);
  let off = 0;
  recs.forEach(([id], i) => {
    const r = 6 + i * 12;
    head.writeUInt16BE(3, r); head.writeUInt16BE(1, r + 2); head.writeUInt16BE(0x409, r + 4); head.writeUInt16BE(id, r + 6);
    head.writeUInt16BE(strs[i].length, r + 8); head.writeUInt16BE(off, r + 10); off += strs[i].length;
  });
  return Buffer.concat([head, ...strs]);
}
function woffToTtf(buf, family) {
  if (buf.toString('ascii', 0, 4) !== 'wOFF') throw new Error('not WOFF');
  const n = buf.readUInt16BE(12);
  const tables = [];
  for (let i = 0; i < n; i++) {
    const o = 44 + i * 20;
    const tag = buf.toString('ascii', o, o + 4), off = buf.readUInt32BE(o + 4), comp = buf.readUInt32BE(o + 8), orig = buf.readUInt32BE(o + 12), sum = buf.readUInt32BE(o + 16);
    const raw = buf.subarray(off, off + comp);
    tables.push({ tag, sum, data: tag === 'name' ? nameTable(family) : comp < orig ? zlib.inflateSync(raw) : raw });
  }
  tables.sort((a, b) => (a.tag < b.tag ? -1 : 1));
  const es = Math.floor(Math.log2(n)), sr = 2 ** es * 16;
  const head = Buffer.alloc(12 + n * 16);
  head.writeUInt32BE(buf.readUInt32BE(4), 0); head.writeUInt16BE(n, 4); head.writeUInt16BE(sr, 6); head.writeUInt16BE(es, 8); head.writeUInt16BE(n * 16 - sr, 10);
  let off = head.length; const parts = [head];
  tables.forEach((t, i) => {
    const r = 12 + i * 16;
    head.write(t.tag, r, 'ascii'); head.writeUInt32BE(t.sum, r + 4); head.writeUInt32BE(off, r + 8); head.writeUInt32BE(t.data.length, r + 12);
    const pad = (4 - (t.data.length % 4)) % 4;
    parts.push(t.data, Buffer.alloc(pad)); off += t.data.length + pad;
  });
  return Buffer.concat(parts);
}
/** Advance widths per code point (cmap format 4 + hmtx), in ems: for wrapping and for picking the file per run. */
function coverage(file) {
  const b = readFileSync(file);
  const n = b.readUInt16BE(4), dir = {};
  for (let i = 0; i < n; i++) { const r = 12 + i * 16; dir[b.toString('ascii', r, r + 4)] = b.readUInt32BE(r + 8); }
  const upm = b.readUInt16BE(dir.head + 18), nh = b.readUInt16BE(dir.hhea + 34);
  const adv = (g) => b.readUInt16BE(dir.hmtx + 4 * Math.min(g, nh - 1));
  const cm = dir.cmap, map = new Map();
  for (let i = 0, nt = b.readUInt16BE(cm + 2); i < nt; i++) {
    const pid = b.readUInt16BE(cm + 4 + i * 8), eid = b.readUInt16BE(cm + 6 + i * 8), so = cm + b.readUInt32BE(cm + 8 + i * 8);
    if (pid !== 3 || eid !== 1 || b.readUInt16BE(so) !== 4) continue;
    const segX2 = b.readUInt16BE(so + 6), ends = so + 14, starts = ends + segX2 + 2, deltas = starts + segX2, ro = deltas + segX2;
    for (let s = 0; s < segX2 / 2; s++) {
      const end = b.readUInt16BE(ends + 2 * s), start = b.readUInt16BE(starts + 2 * s), delta = b.readInt16BE(deltas + 2 * s), rOff = b.readUInt16BE(ro + 2 * s);
      for (let c = start; c <= end && c !== 0xffff; c++) {
        let g = rOff === 0 ? (c + delta) & 0xffff : b.readUInt16BE(ro + 2 * s + rOff + 2 * (c - start));
        if (rOff !== 0 && g !== 0) g = (g + delta) & 0xffff;
        if (g) map.set(c, adv(g) / upm);
      }
    }
  }
  return map;
}
const FS = path.join(WEB, 'node_modules/@fontsource');
const GROUPS = {
  display: ['fraunces/files/fraunces-latin-600-normal.woff'],
  ui: ['instrument-sans/files/instrument-sans-latin-400-normal.woff'],
  bn: ['hind-siliguri/files/hind-siliguri-bengali-600-normal.woff', 'hind-siliguri/files/hind-siliguri-latin-600-normal.woff'],
};
mkdirSync(FONTS, { recursive: true });
const fontFiles = [];
const fontPath = (face) => face.file;
const faces = Object.fromEntries(Object.entries(GROUPS).map(([k, files]) => [k, files.map((f) => {
  const base = path.basename(f, '.woff');
  const out = path.join(FONTS, `${base}.og.ttf`);
  if (!existsSync(out)) writeFileSync(out, woffToTtf(readFileSync(path.join(FS, f)), `OG ${base}`));
  fontFiles.push(out);
  return { family: `OG ${base}`, file: out, map: coverage(out) };
})]));

/** Split a line into runs, each drawn from the first file of the group that has the character. */
function runs(text, font) {
  const list = faces[font], out = [];
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    let i = list.findIndex((f) => f.map.has(cp));
    // Spaces and joiners stay with the run they are in, so a Bangla phrase is shaped in one piece.
    if ((cp === 0x20 || cp === 0x200c || cp === 0x200d) && out.length && list[out.at(-1).i].map.has(cp)) i = out.at(-1).i;
    if (i < 0) i = list.length - 1;
    if (out.length && out.at(-1).i === i) out.at(-1).text += ch; else out.push({ i, text: ch });
  }
  return out.map((r) => ({ family: list[r.i].family, text: r.text, em: [...r.text].reduce((w, ch) => w + (list[r.i].map.get(ch.codePointAt(0)) ?? 0.6), 0) }));
}
const textWidth = (s, font, size) => runs(s, font).reduce((w, r) => w + r.em * size, 0);
function wrap(text, font, size, max, lines) {
  const words = text.replace(/\s+/g, ' ').trim().split(' ');
  const out = []; let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (textWidth(next, font, size) <= max || !cur) cur = next; else { out.push(cur); cur = w; }
  }
  if (cur) out.push(cur);
  if (out.length > lines) { out.length = lines; let last = out[lines - 1]; while (last && textWidth(`${last}…`, font, size) > max) last = last.replace(/\s*\S+$/, ''); out[lines - 1] = `${last}…`; }
  return out;
}
/** A heading that steps down in size until it fits `lines` lines (never under 40 px). */
function fitHeading(text, font, max, lines, sizes = [72, 64, 56, 48, 40]) {
  for (const size of sizes) { const l = wrap(text, font, size, max, 99); if (l.length <= lines) return { size, lines: l }; }
  const size = sizes.at(-1); return { size, lines: wrap(text, font, size, max, lines) };
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const textBlock = (lines, { x, y, size, font, fill, lh = 1.18 }) =>
  lines.map((l, i) => `<text x="${x}" y="${y + i * size * lh}" font-size="${size}" fill="${fill}" xml:space="preserve">${runs(l, font).map((r) => `<tspan font-family="${r.family}">${esc(r.text)}</tspan>`).join('')}</text>`).join('');

// ---- colours: the site's palettes (design-reference §1) unless the card is about a palette.
const pal = (slug) => JSON.parse(readFileSync(path.join(REG, 'palettes', `${slug}.json`), 'utf8')).colors;
const SITE = pal('cloud-dancer-persimmon'), SITE_BN = pal('dhaka-rickshaw-art');
const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`;
const wordmark = (c) => textBlock(['ArtUI'], { x: PAD, y: PAD + 30, size: 40, font: 'display', fill: c.primary });
const domain = (c) => textBlock(['artui.tarunno.tech'], { x: PAD, y: H - PAD + 8, size: 28, font: 'ui', fill: c.muted });
const frame = (c, inner) => svg(`<rect width="${W}" height="${H}" fill="${c.bg}"/>${wordmark(c)}${inner}${domain(c)}`);
async function pictureUri(file, width, height) {
  const png = await sharp(file).resize(width, height, { fit: 'cover', position: 'top' }).png().toBuffer();
  return `data:image/png;base64,${png.toString('base64')}`;
}

// ---- the five layouts
// Register the Latin half of Hind Siliguri with fontconfig once; each Bangla call then loads the Bengali half.
let pangoReady;
async function bnTitle(title, fill) {
  pangoReady ??= sharp({ text: { text: 'a', font: `${faces.bn[1].family} 10`, fontfile: fontPath(faces.bn[1]) } }).png().toBuffer();
  await pangoReady;
  const family = faces.bn.map((f) => f.family).join(', ');
  for (const size of [72, 64, 56, 48, 40]) {
    const out = await sharp({ text: { text: `<span foreground="${fill}">${esc(title)}</span>`, font: `${family} ${size}`, fontfile: fontPath(faces.bn[0]), width: W - 2 * PAD, rgba: true, dpi: 72, wrap: 'word', spacing: Math.round(size * 0.12) } })
      .png().toBuffer({ resolveWithObject: true });
    if (out.info.height <= 330 || size === 40) return out;
  }
}
async function pageCard({ title, bn }) {
  if (bn) {
    const { data, info } = await bnTitle(title, SITE_BN.text);
    return { svg: frame(SITE_BN, ''), overlays: [{ input: data, left: PAD, top: Math.round(318 - info.height / 2) }] };
  }
  const h = fitHeading(title, 'display', W - 2 * PAD, 3);
  const y0 = 300 - ((h.lines.length - 1) * h.size * 1.15) / 2 + h.size / 3; // optical middle between wordmark and domain
  return frame(SITE, textBlock(h.lines, { x: PAD, y: y0, size: h.size, font: 'display', fill: SITE.text, lh: 1.15 }));
}

function iconCard({ displayName, description, glyph }) {
  const c = SITE, max = 620;
  const art = glyph.replace(/currentColor/g, c.primary)
    .replace(/<svg\b[^>]*>/, (open) => open.replace(/\s(width|height|class|data-[a-z-]+|focusable|aria-hidden)="[^"]*"/g, '').replace('<svg', '<svg x="768" y="135" width="360" height="360"'));
  const h = fitHeading(displayName, 'display', max, 2);
  const sub = description ? wrap(description, 'ui', 30, max, 4) : [];
  const y0 = 230, ySub = y0 + (h.lines.length - 1) * h.size * 1.15 + 64;
  return frame(c, `<rect x="740" y="107" width="416" height="416" rx="32" fill="${c.surface}" stroke="${c.border}" stroke-width="2"/>${art}`
    + textBlock(h.lines, { x: PAD, y: y0, size: h.size, font: 'display', fill: c.text, lh: 1.15 })
    + textBlock(sub, { x: PAD, y: ySub, size: 30, font: 'ui', fill: c.muted, lh: 1.35 }));
}

function paletteCard({ name, vibe, colors: c }) {
  const keys = ['bg', 'surface', 'primary', 'accent', 'text'];
  const bw = (W - 2 * PAD - 4 * 20) / 5;
  const bars = keys.map((k, i) => `<rect x="${PAD + i * (bw + 20)}" y="320" width="${bw}" height="180" rx="20" fill="${c[k]}" stroke="${c.border_strong ?? c.border}" stroke-width="2"/>`).join('');
  const h = fitHeading(name, 'display', W - 2 * PAD, 1, [72, 64, 56, 48, 40]);
  return frame(c, textBlock(h.lines, { x: PAD, y: 205, size: h.size, font: 'display', fill: c.text })
    + textBlock(wrap(vibe, 'ui', 30, W - 2 * PAD, 1), { x: PAD, y: 264, size: 30, font: 'ui', fill: c.muted }) + bars);
}

function templateCard({ name, shot }) {
  const c = SITE;
  const h = fitHeading(name, 'display', W - 2 * PAD - 220, 1, [56, 48, 40]);
  return svg(`<rect width="${W}" height="${H}" fill="${c.bg}"/>
<image x="0" y="0" width="${W}" height="460" preserveAspectRatio="none" xlink:href="${shot}"/>
<rect x="0" y="460" width="${W}" height="2" fill="${c.border}"/>
${textBlock(h.lines, { x: PAD, y: 566, size: h.size, font: 'display', fill: c.text })}
${textBlock(['ArtUI'], { x: W - PAD - 108, y: 562, size: 40, font: 'display', fill: c.primary })}`);
}

function componentsCard({ title, pictures }) {
  const c = SITE;
  const h = fitHeading(title, 'display', W - 2 * PAD, 2, [56, 48, 40]);
  const y0 = 190 - ((h.lines.length - 1) * h.size * 1.15) / 2 + 16;
  const gap = 24, pw = (W - 2 * PAD - 2 * gap) / 3, ph = 190, py = 300;
  const pics = pictures.slice(0, 3).map((uri, i) => {
    const x = PAD + i * (pw + gap);
    return `<clipPath id="p${i}"><rect x="${x}" y="${py}" width="${pw}" height="${ph}" rx="16"/></clipPath>`
      + `<rect x="${x}" y="${py}" width="${pw}" height="${ph}" rx="16" fill="${c.surface}"/>`
      + `<image x="${x}" y="${py}" width="${pw}" height="${ph}" preserveAspectRatio="xMidYMid slice" clip-path="url(#p${i})" xlink:href="${uri}"/>`
      + `<rect x="${x}" y="${py}" width="${pw}" height="${ph}" rx="16" fill="none" stroke="${c.border}" stroke-width="2"/>`;
  }).join('');
  return frame(c, textBlock(h.lines, { x: PAD, y: y0, size: h.size, font: 'display', fill: c.text, lh: 1.15 }) + pics);
}

// ---- which images do the built pages name?
function htmlFiles(dir) {
  const out = [];
  for (const f of readdirSync(dir)) {
    const p = path.join(dir, f);
    if (statSync(p).isDirectory()) { if (!['_astro', 'og', 'frame', 'shots'].includes(f)) out.push(...htmlFiles(p)); } else if (f.endsWith('.html')) out.push(p);
  }
  return out;
}
const meta = (html, prop) => html.match(new RegExp(`<meta (?:property|name)="${prop}" content="([^"]*)"`))?.[1];
const unesc = (s = '') => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const wanted = new Map();
for (const f of htmlFiles(DIST)) {
  const html = readFileSync(f, 'utf8');
  const img = meta(html, 'og:image');
  if (!img) continue;
  const rel = new URL(img).pathname;
  if (!wanted.has(rel)) wanted.set(rel, { alt: unesc(meta(html, 'og:image:alt')), title: unesc(meta(html, 'og:title')), bn: /<html[^>]*\slang="bn"/.test(html) });
}

const reg = (rel) => JSON.parse(readFileSync(path.join(REG, rel), 'utf8'));
const compPages = reg('components/index.json'), compCats = reg('components/categories.json'), tpls = reg('templates/index.json');
const sha = (buf) => createHash('sha256').update(buf).digest('hex');
let built = 0, cached = 0, biggest = 0;
const tooBig = [];
const ONLY = process.env.OG_ONLY ? new RegExp(process.env.OG_ONLY) : null; // e.g. OG_ONLY='page/bn' to check a few cards
for (const [rel, page] of wanted) {
  if (ONLY && !ONLY.test(rel)) continue;
  const m = rel.match(/^\/og\/(icon|components|palette|template|page)\/([^/]+)\.png$/);
  if (!m) { console.error(`og: unknown image path ${rel}`); process.exitCode = 1; continue; }
  const [, type, slug] = m;
  let data, render;
  if (type === 'icon') {
    const r = reg(`icons/${slug}.json`);
    data = { displayName: r.displayName, description: r.description, glyph: readFileSync(path.join(REG, 'svg', `${slug}-outline.svg`), 'utf8') };
    render = () => iconCard(data);
  } else if (type === 'palette') {
    const p = reg(`palettes/${slug}.json`);
    data = { name: p.name, vibe: p.vibe, colors: p.colors };
    render = () => paletteCard(data);
  } else if (type === 'template') {
    const file = path.join(REG, 'shots', `${slug}-desktop.png`);
    const tpl = tpls.find((x) => x.slug === slug);
    data = { name: tpl.name, shot: sha(readFileSync(file)) };
    render = async () => templateCard({ name: tpl.name, shot: await pictureUri(file, 1200, 460) });
  } else if (type === 'components') {
    const cat = compCats.find((x) => x.slug === slug);
    const files = compPages.filter((x) => x.categorySlug === slug && x.catalogue !== false)
      .map((x) => path.join(WEB, 'public/shots/components', `${x.slug}.webp`)).filter(existsSync).slice(0, 3);
    data = { title: cat.title, pics: files.map((f) => sha(readFileSync(f))) };
    render = async () => componentsCard({ title: cat.title, pictures: await Promise.all(files.map((f) => pictureUri(f, 680, 380))) });
  } else {
    // og:image:alt is the page's H1 (SEO-PLAN §5); pages without one fall back to the title minus "| ArtUI".
    const title = (page.alt || page.title).replace(/\s*[|·]\s*ArtUI$/, '') || 'ArtUI';
    data = { title, bn: page.bn };
    render = () => pageCard(data);
  }
  const key = sha(`${VERSION}\0${type}\0${JSON.stringify(data)}`);
  const hit = path.join(CACHE, `${key}.png`);
  if (existsSync(hit)) cached++;
  else {
    const card = await render();
    const { svg: art, overlays = [] } = typeof card === 'string' ? { svg: card } : card;
    let png = new Resvg(art, { fitTo: { mode: 'width', value: W }, font: { fontFiles, loadSystemFonts: false, defaultFontFamily: faces.ui[0].family } }).render().asPng();
    if (overlays.length) png = await sharp(png).composite(overlays).png().toBuffer();
    // A palette-quantised PNG keeps screenshot cards well under 150 KB; keep whichever is smaller.
    const small = await sharp(png).png({ palette: true, quality: 90, effort: 8, compressionLevel: 9 }).toBuffer();
    writeFileSync(hit, small.length < png.length ? small : png);
    built++;
  }
  const out = path.join(DIST, rel);
  mkdirSync(path.dirname(out), { recursive: true });
  copyFileSync(hit, out);
  const size = statSync(out).size;
  biggest = Math.max(biggest, size);
  if (size > MAX_BYTES) tooBig.push(`${rel} ${(size / 1024).toFixed(0)} KB`);
}
const secs = ((performance.now() - t0) / 1000).toFixed(1);
console.log(`og: ${wanted.size} images (${built} rendered, ${cached} from cache) in ${secs} s; largest ${(biggest / 1024).toFixed(0)} KB`);
if (tooBig.length) { console.error(`og: over 150 KB:\n  ${tooBig.join('\n  ')}`); process.exitCode = 1; }
