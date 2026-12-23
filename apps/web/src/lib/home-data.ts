// Build-time data for the home page (PRESS-IT.md §6.2): the key board's layout and colours, the sample rocket sketch
// and the matches it really gets, and the picks for palettes and templates. Nothing here ships to the browser.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { decodeLibrary, match, prepareQuery, type DrawNames, type Strokes } from 'registry/draw';
import { REGISTRY_OUT, icons } from './registry.ts';

// ---- the board ----
/** Well-loved icons first: phones show the first 31, wide screens all of them. Missing names are skipped. */
export const LOVED = 'bell heart rocket camera coffee gift lock mail moon sun star cloud key search calendar shopping-cart truck palette lightbulb mic headphones plane flame leaf compass trophy clock package hammer map-pin car bus ship flag user users settings trash download upload share link wifi battery bluetooth phone message-circle send bookmark tag fish apple pizza cake wine beer pen pencil brush book graduation-cap briefcase wallet credit-card coins chart-bar chart-line activity zap shield eye globe map thermometer droplet mountain tent thumbs-up gamepad sparkles crown gem ghost skull alarm-clock hourglass timer video film image printer monitor laptop smartphone tablet watch keyboard mouse cpu server database code terminal bug atom dna pill stethoscope syringe hospital ambulance shirt backpack store receipt barcode qr-code ticket headset volume-2 radio'.split(' ');

export type Tone = 'surface' | 'primary' | 'accent' | 'accent2' | 'text';
/** design-reference §3: about 55 % surface, 15 % primary, 12 % accent, 8 % accent2, 10 % text, in drifting diagonal bands. */
const BANDS: Tone[] = ['surface', 'primary', 'surface', 'surface', 'accent', 'surface', 'text', 'surface', 'primary', 'surface', 'accent2', 'surface', 'surface', 'accent', 'primary', 'surface', 'text', 'surface', 'accent', 'surface', 'accent2', 'surface', 'primary', 'surface'];

/** Two grids: phones and tablets (5 columns, "Press me" at row 2, column 2) and wide screens (14 columns, row 2,
 *  column 10). Each key carries its cell in both, so CSS places it without auto-placement. */
export const LAYOUTS = { phone: { cols: 5, rows: 5, big: [1, 1] }, wide: { cols: 14, rows: 9, big: [1, 9] } } as const;
type Layout = (typeof LAYOUTS)[keyof typeof LAYOUTS];

function rng(seed: number) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Where CSS grid's auto-placement puts each key, the big key being placed first (rows and columns from 0). */
function place(l: Layout, n: number): [number, number][] {
  const taken = new Set<string>();
  const [br, bc] = l.big;
  for (const [dr, dc] of [[0, 0], [0, 1], [1, 0], [1, 1]]) taken.add(`${br + dr},${bc + dc}`);
  const out: [number, number][] = [];
  let r = 0, c = 0;
  while (out.length < n) {
    if (!taken.has(`${r},${c}`)) out.push([r, c]);
    if (++c === l.cols) { c = 0; r++; }
  }
  return out;
}

export interface BoardKey {
  name: string; label: string; tone: Tone; tonePhone: Tone; near: '' | 'phone' | 'wide' | 'both';
  /** 1-based grid cells: wide row and column, and the phone ones (none: the key shows on wide screens only). */
  wide: [number, number]; phone?: [number, number];
}

function tones(l: Layout, at: [number, number][], seed: number): Tone[] {
  const r = rng(seed);
  return at.map(([row, col]) => {
    const band = Math.floor((col * 0.8 + row * 1.15 + r() * 0.9) / 1.6);
    return BANDS[((band % BANDS.length) + BANDS.length) % BANDS.length]!;
  });
}

/** The same drifting bands for a plain grid of `cols` columns (the loved keys on /icons). */
export function bandTones(cols: number, n: number, seed: number): Tone[] {
  const at = Array.from({ length: n }, (_, i) => [Math.floor(i / cols), i % cols] as [number, number]);
  return tones(LAYOUTS.phone, at, seed);
}

/** The eight keys nearest the big key's centre, already in colour before anyone presses. */
function nearest(l: Layout, at: [number, number][]): Set<number> {
  const [br, bc] = l.big;
  const d = at.map(([row, col], i) => ({ i, d: Math.hypot(row - (br + 0.5), col - (bc + 0.5)) + col * 1e-3 }));
  return new Set(d.sort((a, b) => a.d - b.d).slice(0, 8).map((x) => x.i));
}

export function board(): BoardKey[] {
  const known = new Map(icons().map((i) => [i.name, i.displayName]));
  const names = LOVED.filter((n) => known.has(n));
  const wideCells = LAYOUTS.wide.cols * LAYOUTS.wide.rows - 4;
  const list = names.slice(0, wideCells);
  const phoneN = LAYOUTS.phone.cols * LAYOUTS.phone.rows - 4;
  const atWide = place(LAYOUTS.wide, list.length);
  const atPhone = place(LAYOUTS.phone, Math.min(phoneN, list.length));
  const tw = tones(LAYOUTS.wide, atWide, 11);
  const tp = tones(LAYOUTS.phone, atPhone, 7);
  const nw = nearest(LAYOUTS.wide, atWide);
  const np = nearest(LAYOUTS.phone, atPhone);
  return list.map((name, i) => ({
    name, label: known.get(name)!, tone: tw[i]!, tonePhone: tp[i] ?? tw[i]!,
    near: nw.has(i) && np.has(i) ? 'both' : nw.has(i) ? 'wide' : np.has(i) ? 'phone' : '',
    wide: [atWide[i]![0] + 1, atWide[i]![1] + 1], phone: atPhone[i] ? [atPhone[i]![0] + 1, atPhone[i]![1] + 1] : undefined,
  }));
}
export const PHONE_KEYS = LAYOUTS.phone.cols * LAYOUTS.phone.rows - 4;

// ---- "Draw something terrible." ----
type P = [number, number];
/** A rocket as a hurried hand draws it, at the angle of the emoji: the same shape as the /draw dare (qa/draw/dare-sketches.ts). */
function rocket(): Strokes {
  const L = (...pts: P[]) => pts;
  const O = (cx: number, cy: number, rr: number): P[] => Array.from({ length: 37 }, (_, i) => {
    const a = ((-100 + (375 * i) / 36) * Math.PI) / 180;
    return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)];
  });
  const shape: P[][] = [L([0.5, 0.08], [0.64, 0.3], [0.64, 0.68], [0.36, 0.68], [0.36, 0.3], [0.5, 0.08]), O(0.5, 0.38, 0.06), L([0.36, 0.52], [0.22, 0.74], [0.36, 0.68]), L([0.64, 0.52], [0.78, 0.74], [0.64, 0.68]), L([0.44, 0.7], [0.5, 0.9], [0.56, 0.7])];
  const a = (45 * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  const r = rng(23);
  // Points every 0.02, then a slow shake: a bad drawing, not a traced one.
  return shape.map((st) => {
    const dense: P[] = [st[0]!];
    for (let i = 1; i < st.length; i++) {
      const [p, q] = [st[i - 1]!, st[i]!];
      const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.02));
      for (let k = 1; k <= n; k++) dense.push([p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n]);
    }
    const f = 3 + r() * 3, ph = r() * 6.3;
    return dense.map(([x, y], i) => {
      const t = i / Math.max(1, dense.length - 1);
      const wx = x + 0.012 * Math.sin(f * t * 6.3 + ph), wy = y + 0.012 * Math.cos(f * t * 5.1 + ph);
      return [0.5 + (wx - 0.5) * c - (wy - 0.5) * s, 0.5 + (wx - 0.5) * s + (wy - 0.5) * c] as P;
    });
  });
}

export interface Sample { paths: string[]; lengths: number[]; matches: { name: string; label: string; pct: number }[] }

/** The sample sketch as SVG paths in a 100 × 100 box, and the twelve matches the real matcher gives it. */
export function sample(): Sample {
  const strokes = rocket();
  const paths = strokes.map((st) => st.map(([x, y], i) => `${i ? 'L' : 'M'}${(x * 100).toFixed(1)} ${(y * 100).toFixed(1)}`).join(''));
  const lengths = strokes.map((st) => Math.round(st.reduce((n, p, i) => (i ? n + Math.hypot(p[0] - st[i - 1]![0], p[1] - st[i - 1]![1]) * 100 : 0), 0)));
  const dir = path.join(REGISTRY_OUT, 'draw');
  const lib = decodeLibrary(new Uint8Array(readFileSync(path.join(dir, 'features.bin'))));
  const cal = JSON.parse(readFileSync(path.join(dir, 'names.json'), 'utf8')) as DrawNames;
  const q = prepareQuery(strokes.map((st) => st.map(([x, y]) => [x * 480, y * 480] as P)));
  const known = new Map(icons().map((i) => [i.name, i.displayName]));
  const matches = (q ? match(q, lib, cal) : []).map((m) => ({ name: cal.names[m.index]!, label: known.get(cal.names[m.index]!) ?? cal.names[m.index]!, pct: m.pct }));
  return { paths, lengths, matches };
}

/** The clean icon's own lines, for the snap. */
export function iconPaths(name: string): string[] {
  const svg = readFileSync(path.join(REGISTRY_OUT, 'svg', `${name}-outline.svg`), 'utf8');
  return [...svg.matchAll(/<(path|circle|rect|line|ellipse|polyline)\b[^>]*\/>/g)].map((m) => m[0].replace(/ data-p="[^"]*"/g, ''));
}

// ---- picks ----
/** "Looks like yours.": the site's own palette first (pressing it goes back), then four that look nothing alike. */
export const PALETTE_KEYS = {
  light: ['cobalt-citrus', 'festival-poster', 'tangerine-teal', 'indigo-raspberry', 'nordic-mist'],
  dark: ['cobalt-citrus', 'obsidian-mint', 'electric-lime-ink', 'magenta-marigold-night', 'ocean-trench-coral'],
} as const;
/** Two templates on phones, three on wide screens (the first one large). Not the dashboard: section 2 already is one. */
export const TEMPLATE_PICKS = ['saas-landing', 'storefront', 'portfolio'] as const;
/** "Every icon has a sound." (PRESS-IT.md §6.2): the drum kit from the film. */
export const SOUND_KEYS = ['package', 'hammer', 'camera', 'bell'] as const;
/** The big logo keys: each plays the sound of one icon. */
export const LOGO_KEYS = [['A', 'rocket'], ['r', 'heart'], ['t', 'coffee'], ['U', 'trophy'], ['I', 'sparkles']] as const;
