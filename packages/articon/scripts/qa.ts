/**
 * Automated QA: SVG well-formedness, path syntax, ids, viewBox, registry coverage, motion/sound metadata,
 * rest-pose integrity, infinite-animation guard, solid-variant visibility, icon-only control labels.
 * Writes qa/qa-results.json and exits non-zero on any error.
 */
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import '../src/defs/index';
import { registry } from '../src/author/kit';
import { compileIcon } from '../src/author/compile';
import { renderSVG } from '../src/core/render';
import { sampleTrack, REST, findPart } from '../src/core/motion';
import { VARIANTS, type IconDef, type PartDef } from '../src/core/types';
import { ALIASES, ICON_NAMES, resolveName } from '../src/generated/loaders';
import { ICONS } from '../src/generated/registry';
import { VOICE_NAMES } from '../src/core/audio';

const ROOT = path.resolve(import.meta.dirname, '..');
const errors: string[] = [];
const warnings: string[] = [];
const err = (m: string) => errors.push(m);
const warn = (m: string) => warnings.push(m);
const parser = new new JSDOM('').window.DOMParser();

// Path grammar: command → argument count
const ARGS: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
function checkPath(d: string): string | null {
  const tok = d.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g);
  if (!tok || !/^[Mm]$/.test(tok[0])) return 'must start with M';
  const leftover = d.replace(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?|[\s,]/g, '');
  if (leftover) return `stray characters "${leftover}"`;
  let i = 0;
  while (i < tok.length) {
    const c = tok[i++];
    if (!/[a-zA-Z]/.test(c)) return `number without command at ${i}`;
    const n = ARGS[c.toUpperCase()];
    if (n == null) return `unknown command ${c}`;
    if (n === 0) continue;
    let groups = 0;
    while (i < tok.length && !/[a-zA-Z]/.test(tok[i])) {
      const g = tok.slice(i, i + n);
      if (g.length < n || g.some((x) => /[a-zA-Z]/.test(x))) return `command ${c} expects ${n} args`;
      if (c.toUpperCase() === 'A' && (!/^[01]$/.test(g[3]) || !/^[01]$/.test(g[4]))) return 'arc flags must be 0/1';
      if (g.some((x) => !Number.isFinite(+x))) return 'non-finite number';
      i += n;
      groups++;
    }
    if (!groups) return `command ${c} without args`;
  }
  return null;
}

const allParts = (ps: PartDef[], chain: PartDef[] = []): { p: PartDef; chain: PartDef[] }[] =>
  ps.flatMap((p) => [{ p, chain }, ...(p.kids ? allParts(p.kids, [...chain, p]) : [])]);

const defs: IconDef[] = [...registry().values()].map((a) => compileIcon(a));
const stats = { icons: defs.length, svgChecked: 0, pathsChecked: 0, tracks: 0, soundEvents: 0, durations: [] as number[] };

for (const d of defs) {
  // Geometry
  for (const { p, chain } of allParts(d.parts)) {
    for (const el of p.els) {
      stats.pathsChecked++;
      const e = checkPath(el.d);
      if (e) err(`${d.name}/${p.id}: invalid path (${e}): ${el.d.slice(0, 60)}`);
      if (el.r === 'd' && ![...chain, p].some((q) => q.els.some((x) => x.r === 's')))
        err(`${d.name}/${p.id}: detail has no filled ancestor shape — would vanish in solid/tonal`);
    }
  }
  if (d.cut) for (const [cd] of d.cut.els) { const e = checkPath(cd); if (e) err(`${d.name}: invalid cut path (${e})`); }

  // Rendered SVG per variant
  for (const v of VARIANTS) {
    const s = renderSVG(d, { variant: v, uid: 'qa' });
    stats.svgChecked++;
    const doc = parser.parseFromString(s, 'image/svg+xml');
    if (doc.getElementsByTagName('parsererror').length) { err(`${d.name}/${v}: malformed SVG`); continue; }
    const root = doc.documentElement;
    if (root.getAttribute('viewBox') !== '0 0 24 24') err(`${d.name}/${v}: missing/incorrect viewBox`);
    const ids = [...doc.querySelectorAll('[id]')].map((n) => n.getAttribute('id')!);
    if (new Set(ids).size !== ids.length) err(`${d.name}/${v}: duplicate ids within one icon`);
    for (const ref of s.matchAll(/url\(#([^)]+)\)/g)) if (!ids.includes(ref[1])) err(`${d.name}/${v}: dangling reference #${ref[1]}`);
    if (/#[0-9a-f]{3,6}"/i.test(s.replace(/fill="#(fff|000)"|stroke="#000"/g, ''))) err(`${d.name}/${v}: hard-coded colour in artwork`);
    // Two instances on one page must not collide
    const s2 = renderSVG(d, { variant: v, uid: 'qb' });
    const ids2 = [...s2.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
    if (ids2.some((x) => ids.includes(x))) err(`${d.name}/${v}: ids not instance-scoped`);
  }

  // Motion
  const m = d.motion;
  if (!m.concept || m.concept.length < 12) err(`${d.name}: missing motion concept`);
  if (!m.tracks.length && !m.still) err(`${d.name}: no motion and no documented static reason`);
  for (const tr of m.tracks) {
    stats.tracks++;
    if (!findPart(d.parts, tr.p)) err(`${d.name}: track targets unknown part "${tr.p}"`);
    const s = sampleTrack(tr);
    const last = s.samples[s.samples.length - 1].v;
    for (const k of Object.keys(REST) as (keyof typeof REST)[]) {
      let target = REST[k];
      if (k === 'r' && tr.sym && tr.sym > 0) target = Math.round(last.r / tr.sym) * tr.sym;
      if (k === 'sx' && tr.sym === -1) target = Math.abs(last.sx);
      const val = k === 'sx' && tr.sym === -1 ? Math.abs(last.sx) : last[k];
      if (Math.abs(val - target) > 1e-6) err(`${d.name}/${tr.p}: does not settle to rest (${k}=${last[k]})`);
    }
    if (tr.sym === -1 && Math.abs(Math.abs(last.sx) - 1) > 1e-6) err(`${d.name}/${tr.p}: mirror end must be sx = ±1`);
    for (const sm of s.samples) if (Math.abs(sm.v.x) > 3.5 || Math.abs(sm.v.y) > 3.5) { warn(`${d.name}/${tr.p}: translation exceeds 3.5u`); break; }
    for (const sm of s.samples) if (sm.v.s * Math.max(Math.abs(sm.v.sx), Math.abs(sm.v.sy)) > 1.9) { warn(`${d.name}/${tr.p}: scale exceeds 1.9×`); break; }
  }
  const dur = m.dur ?? 0;
  if (m.tracks.length) {
    stats.durations.push(dur);
    if (dur < 250 || dur > 1300) err(`${d.name}: duration ${dur} ms outside 250–1300`);
    else if (dur < 350 || dur > 950) warn(`${d.name}: duration ${dur} ms outside the 350–950 budget`);
  }

  // Sound
  if (!d.sound.length) err(`${d.name}: no sound profile`);
  for (const ev of d.sound) {
    stats.soundEvents++;
    if (!VOICE_NAMES.includes(ev.v)) err(`${d.name}: unknown voice ${ev.v}`);
    if (typeof ev.at !== 'number' || ev.at < 0 || ev.at > dur + 250) err(`${d.name}: sound at ${ev.at} ms not synced within motion`);
    if ((ev.g ?? 0.5) > 0.6) err(`${d.name}: gain ${ev.g} too hot`);
    const pans = Array.isArray(ev.pan) ? ev.pan : [ev.pan ?? 0];
    if (pans.some((x) => Math.abs(x) > 0.35)) err(`${d.name}: pan beyond ±0.35`);
    if ((ev.d ?? 0) > 600) err(`${d.name}: sound longer than 600 ms`);
  }
}

// Registry / catalogue coverage
const cat = JSON.parse(fs.readFileSync(path.join(ROOT, 'catalogue/parsed.json'), 'utf8'));
for (const r of cat.rows) if (!resolveName(r.name)) err(`catalogue name ${r.name} does not resolve`);
for (const [a, v] of Object.entries(ALIASES)) if (!ICON_NAMES.includes((v as any).to)) err(`alias ${a} → missing ${(v as any).to}`);
const regNames = new Set(ICONS.map((i) => i.name));
for (const d of defs) if (!regNames.has(d.name as any)) err(`${d.name}: missing registry record`);
if (regNames.size !== defs.length) err(`registry has ${regNames.size} records for ${defs.length} icons`);

// Infinite-animation guard (source + generated)
const scan = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? scan(path.join(dir, e.name)) : [path.join(dir, e.name)]));
for (const f of [...scan(path.join(ROOT, 'src/core')), ...scan(path.join(ROOT, 'src/react')), ...scan(path.join(ROOT, 'dist')).filter((x) => x.endsWith('.js'))]) {
  const s = fs.readFileSync(f, 'utf8');
  if (/iterations:\s*Infinity|animation-iteration-count:\s*infinite|\binfinite\b/.test(s)) err(`${path.relative(ROOT, f)}: possible infinite animation`);
}

// Icon-only controls must have an accessible name (integration examples)
const exDir = path.join(ROOT, 'examples');
if (fs.existsSync(exDir))
  for (const f of scan(exDir).filter((x) => /\.(tsx|html)$/.test(x))) {
    const s = fs.readFileSync(f, 'utf8');
    for (const m of s.matchAll(/<(button|a)\b([^>]*)>\s*<([A-Z][\w]*|articon-icon)\b[^>]*\/?>\s*(?:<\/\3>\s*)?<\/\1>/g))
      if (!/aria-label=|aria-labelledby=/.test(m[2])) err(`${path.relative(ROOT, f)}: icon-only <${m[1]}> without aria-label`);
  }

const sorted = stats.durations.sort((a, b) => a - b);
const result = {
  ok: errors.length === 0,
  errors,
  warnings,
  stats: { ...stats, durations: undefined, durationMs: { min: sorted[0], median: sorted[sorted.length >> 1], max: sorted[sorted.length - 1] } },
};
fs.mkdirSync(path.join(ROOT, 'qa'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'qa/qa-results.json'), JSON.stringify(result, null, 1));
console.log(`QA: ${errors.length} errors, ${warnings.length} warnings · ${stats.svgChecked} SVGs · ${stats.pathsChecked} paths · ${stats.tracks} tracks · ${stats.soundEvents} sound events · duration ${result.stats.durationMs.min}–${result.stats.durationMs.max} ms (median ${result.stats.durationMs.median})`);
if (errors.length) { console.log(errors.slice(0, 40).join('\n')); process.exit(1); }
if (warnings.length) console.log('warnings:\n' + warnings.slice(0, 60).join('\n'));
