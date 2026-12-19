/**
 * Modifier glyphs — the shared grammar for add / remove / check / alert / help / info / status …
 * Each glyph is drawn in unit space (-1..1) and placed at (cx, cy) with half-extent s, so the same
 * glyph reads identically inside a circle, on a shield, or as a corner badge.
 */
import type { Props, Seg, SoundEv, Track } from '../core/types';
import { arc, e, gear, hold, k, n, polar, ray, snd, t, type PSpec } from './kit';

/** Transform an absolute unit-space path (M L H V C Q A Z) to (cx, cy, s). */
export function tp(src: string, cx: number, cy: number, s: number): string {
  const tok = src.match(/[MLHVCQAZ]|-?\d*\.?\d+(?:e-?\d+)?/gi)!;
  let out = '';
  let cmd = '';
  let i = 0;
  const X = (v: number) => n(cx + v * s), Y = (v: number) => n(cy + v * s), R = (v: number) => n(v * s);
  while (i < tok.length) {
    if (/^[A-Z]$/i.test(tok[i])) {
      cmd = tok[i++].toUpperCase();
      out += cmd;
      if (cmd === 'Z') continue;
    }
    const num = () => parseFloat(tok[i++]);
    switch (cmd) {
      case 'M': case 'L': out += `${X(num())} ${Y(num())} `; break;
      case 'H': out += `${X(num())} `; break;
      case 'V': out += `${Y(num())} `; break;
      case 'C': for (let j = 0; j < 3; j++) out += `${X(num())} ${Y(num())} `; break;
      case 'Q': for (let j = 0; j < 2; j++) out += `${X(num())} ${Y(num())} `; break;
      case 'A': out += `${R(num())} ${R(num())} ${num()} ${num()} ${num()} ${X(num())} ${Y(num())} `; break;
      default: throw new Error('tp: unsupported ' + cmd);
    }
  }
  return out.trim().replace(/ ([A-Z])/g, '$1');
}

export interface Glyph {
  /** Paths in unit space. `fill` paths are filled marks; `lines` are strokes. */
  lines: string[];
  fill?: string[];
  concept: string;
  /** Motion for the glyph part (id given), starting at `at`. */
  motion: (id: string, at: number) => Track[];
  /** Sound for the glyph, given the glyph track's id (sync refs use it). */
  sound: (id: string, at: number) => SoundEv[];
}

const redraw = (inMs = 90, outMs = 280): Seg[] => [e(inMs, { draw: 0 }, 'in'), e(outMs, {}, 'out')];
const circ = (x: number, y: number, r: number) => `M${x - r} ${y}A${r} ${r} 0 1 0 ${x + r} ${y}A${r} ${r} 0 1 0 ${x - r} ${y}Z`;

export const GLYPHS = {
  check: {
    lines: ['M-1 .02L-.33 .68L1 -.66'],
    concept: 'Check stroke retracts and draws in with a crisp completion.',
    motion: (id, at) => [t(id, at, ...redraw(80, 300))],
    sound: (id) => [snd('glass', `${id}:1-40`, { f: 2900, d: 120, g: 0.4 })],
  },
  'check-check': {
    lines: ['M-1.15 .05L-.6 .6L.35 -.4', 'M-.1 .62L.12 .6L1.15 -.45'],
    concept: 'Both checks redraw in sequence — the second confirms the first.',
    motion: (id, at) => [t(id, at, ...redraw(80, 380))],
    sound: (id) => [snd('glass', `${id}:1-200`, { f: 2600, d: 90, g: 0.3 }), snd('glass', `${id}:1-30`, { f: 3500, d: 120, g: 0.34 })],
  },
  x: {
    lines: ['M-.72 -.72L.72 .72', 'M.72 -.72L-.72 .72'],
    concept: 'Two strokes redraw in sequence and cross — firm, no shake.',
    motion: (id, at) => [t(id, at, ...redraw(80, 300))],
    sound: (id) => [snd('wood', `${id}:1-150`, { f: 380, d: 45, g: 0.35 }), snd('wood', `${id}:1-20`, { f: 330, d: 55, g: 0.38 })],
  },
  plus: {
    lines: ['M0 -.82V.82M-.82 0H.82'],
    concept: 'Plus redraws vertical then horizontal stroke, settling with a soft pop.',
    motion: (id, at) => [t(id, at, ...redraw(80, 300))],
    sound: (id) => [snd('pop', `${id}:1-60`, { f: 560, f2: 980, d: 60, g: 0.4 })],
  },
  minus: {
    lines: ['M-.82 0H.82'],
    concept: 'Minus contracts toward its centre and springs back to width.',
    motion: (id, at) => [t(id, at, e(100, { sx: 0.15 }, 'in'), k(340, 17))],
    sound: (id) => [snd('pop', `${id}:0`, { f: 720, f2: 420, d: 60, g: 0.36 })],
  },
  alert: {
    lines: ['M0 -.9V.2', 'M0 .9h.01'],
    concept: 'Exclamation lifts and drops back with a short firm landing.',
    motion: (id, at) => [t(id, at, e(110, { y: -2 }, 'out'), k(460, 15))],
    sound: (id) => [snd('wood', `${id}:0+60`, { f: 560, d: 55, g: 0.45 })],
  },
  info: {
    lines: ['M0 -.1V.88', 'M0 -.82h.01'],
    concept: 'The "i" stem rises and settles; the dot lands on top.',
    motion: (id, at) => [t(id, at, e(120, { y: -1.6 }, 'out'), k(380, 14))],
    sound: (id) => [snd('digital', `${id}:0+80`, { f: 990, d: 80, g: 0.35 })],
  },
  question: {
    lines: ['M-.72 -.42A.75 .75 0 0 1 .72 -.2C.72 .32 0 .32 0 .32', 'M0 .9h.01'],
    concept: 'Question mark tilts curiously around its dot and rights itself.',
    motion: (id, at) => [t(id, at, e(150, { r: -16 }, 'out'), k(220, 9))],
    sound: (id) => [snd('digital', `${id}:0`, { f: 740, n: [0, 5], d: 70, g: 0.32 })],
  },
  dollar: {
    lines: ['M.62 -.52C.42 -.78 -.66 -.85 -.66 -.28C-.66 .24 .66 .06 .66 .52C.66 1.02 -.44 .98 -.7 .62', 'M0 -1.08V1.1'],
    concept: 'Currency sign flips edge-on like a coin and lands face up.',
    motion: (id, at) => [t(id, at, e(130, { sx: 0.1 }, 'in'), k(300, 12))],
    sound: (id) => [snd('tick', `${id}:0+40`, { f: 3300, d: 70, g: 0.4 })],
  },
  percent: {
    lines: ['M.78 -.85L-.78 .85', circ(-.52, -.52, .27), circ(.52, .52, .27)],
    concept: 'Percent sign turns a half revolution and locks (point-symmetric).',
    motion: (id, at) => [{ ...t(id, at, e(460, { r: 180 }, 'mech')), sym: 180 }],
    sound: (id) => [snd('tick', `${id}:0-20`, { f: 2600, d: 50, g: 0.4 })],
  },
  heart: {
    lines: ['M0 .88C-.33 .6 -1 .18 -1 -.29C-1 -.64 -.73 -.89 -.49 -.89C-.29 -.89 -.11 -.78 0 -.58C.11 -.78 .29 -.89 .49 -.89C.73 -.89 1 -.64 1 -.29C1 .18 .33 .6 0 .88Z'],
    concept: 'Heart gives one restrained beat and returns to exactly 1×.',
    motion: (id, at) => [t(id, at, e(110, { s: 1.22 }, 'out'), k(320, 11))],
    sound: (id) => [snd('rubber', `${id}:0-30`, { f: 150, d: 90, g: 0.5 })],
  },
  pulse: {
    lines: ['M-1 .05H-.48L-.22 -.7L.2 .78L.46 .05H1'],
    concept: 'Pulse trace sweeps in from left to right.',
    motion: (id, at) => [t(id, at, e(70, { draw: 0 }, 'in'), e(420, {}, 'inOut'))],
    sound: (id) => [snd('digital', `${id}:0+230`, { f: 1320, d: 60, g: 0.3 })],
  },
  dot: {
    lines: [],
    fill: [circ(0, 0, 0.42)],
    concept: 'Status dot pops in from small and settles.',
    motion: (id, at) => [t(id, at, e(80, { s: 0.35 }, 'in'), k(420, 12))],
    sound: (id) => [snd('pop', `${id}:0+20`, { f: 820, f2: 1300, d: 50, g: 0.35 })],
  },
  search: {
    lines: [circ(-.18, -.18, .62), 'M.3 .3L.95 .95'],
    concept: 'Small lens makes one scanning loop; handle follows rigidly.',
    motion: (id, at) => [t(id, at, e(150, { x: -0.9, y: -0.5 }, 'inOut'), e(170, { x: 0.8, y: 0.3 }, 'inOut'), k(260, 15))],
    sound: (id) => [snd('glass', `${id}:1`, { f: 3400, d: 60, g: 0.25 })],
  },
  cog: {
    lines: [circ(0, 0, 0.5), ...[30, 90, 150, 210, 270, 330].map((a) => ray(0, 0, 0.5, 1, a))],
    concept: 'Cog turns one tooth with mechanical easing and locks.',
    motion: (id, at) => [{ ...t(id, at, e(480, { r: 60 }, 'mech')), sym: 60 }],
    sound: (id) => [snd('tick', `${id}:0-60`, { f: 2200, d: 40, g: 0.4 }), snd('tick', `${id}:0`, { f: 1900, d: 50, g: 0.35 })],
  },
  clock: {
    lines: [circ(0, 0, 0.95), 'M0 -.5V0L.36 .22'],
    concept: 'Clock hand sweeps a full readable hour and stops.',
    motion: (id, at) => [],
    sound: (id) => [snd('tick', at0(id), { f: 2800, d: 35, g: 0.3 })],
  },
  pen: {
    lines: ['M.5 -.95L.95 -.5L-.35 .8L-.95 .95L-.8 .35Z'],
    concept: 'Pen makes three short writing strokes and lifts.',
    motion: (id, at) => [t(id, at, e(80, { x: -0.6, y: 0.5 }), e(80, { x: 0.3, y: 0 }), e(80, { x: -0.3, y: 0.45 }), k(320, 18))],
    sound: (id) => [snd('scratch', `${id}:0-40`, { d: 220, g: 0.35 })],
  },
  lock: {
    lines: ['M-.8 .02H.8V1H-.8Z', 'M-.45 .02V-.42A.45 .45 0 0 1 .45 -.42V.02'],
    concept: 'Padlock presses down once — secured.',
    motion: (id, at) => [t(id, at, e(90, { y: 0.9 }, 'in'), k(420, 14))],
    sound: (id) => [snd('click', `${id}:0`, { f: 2600, g: 0.4 })],
  },
  'arrow-up': {
    lines: ['M0 .95V-.95', 'M-.72 -.25L0 -.95L.72 -.25'],
    concept: 'Arrow dips, then rises with a soft lift and settles.',
    motion: (id, at) => [t(id, at, e(100, { y: 1 }, 'in'), e(170, { y: -1.4 }, 'out'), k(300, 15))],
    sound: (id) => [snd('air', `${id}:0`, { f: 600, f2: 2000, d: 200, g: 0.35 })],
  },
  'arrow-down': {
    lines: ['M0 -.95V.95', 'M-.72 .25L0 .95L.72 .25'],
    concept: 'Arrow lifts, then travels down and lands with a small impact.',
    motion: (id, at) => [t(id, at, e(100, { y: -1 }, 'in'), e(170, { y: 1.3 }, 'in'), k(420, 14))],
    sound: (id) => [snd('air', `${id}:0`, { f: 1800, f2: 600, d: 160, g: 0.3 }), snd('rubber', `${id}:1`, { f: 180, d: 70, g: 0.35 })],
  },
  star: {
    lines: ['M0 -1L.29 -.4L.95 -.31L.47 .15L.59 .81L0 .5L-.59 .81L-.47 .15L-.95 -.31L-.29 -.4Z'],
    concept: 'Star turns one point (72°) with a little lift and settles.',
    motion: (id, at) => [{ ...t(id, at, e(220, { r: 40, s: 1.12 }, 'out'), k(240, 13, { r: 72 })), sym: 72 }],
    sound: (id) => [snd('glass', `${id}:0`, { f: 3600, d: 160, g: 0.3 })],
  },
  house: {
    lines: ['M-.9 -.05L0 -.9L.9 -.05', 'M-.68 -.25V.9H.68V-.25', 'M-.2 .9V.35H.2V.9'],
    concept: 'Tiny house nudges up and lands.',
    motion: (id, at) => [t(id, at, e(110, { y: -1.2 }, 'out'), k(400, 14))],
    sound: (id) => [snd('wood', `${id}:0+60`, { f: 480, d: 60, g: 0.4 })],
  },
  user: {
    lines: [circ(0, -.45, .42), 'M-.85 .98A.85 .8 0 0 1 .85 .98'],
    concept: 'Small figure gives a quick nod.',
    motion: (id, at) => [t(id, at, e(110, { y: 0.8, s: 0.94 }), k(360, 13))],
    sound: (id) => [snd('pop', `${id}:0`, { f: 480, f2: 720, d: 60, g: 0.3 })],
  },
  zap: {
    lines: ['M.2 -1L-.7 .15H0L-.2 1L.7 -.15H0Z'],
    concept: 'Bolt drops a short distance with a sharp, quick settle.',
    motion: (id, at) => [t(id, at, e(80, { y: -1.4, s: 0.9 }, 'out'), k(520, 16))],
    sound: (id) => [snd('spark', `${id}:0+30`, { d: 70, g: 0.35 })],
  },
  share: {
    lines: ['M.95 -.2L.25 -.85V-.5C-.55 -.45 -.95 .15 -.95 .85C-.6 .3 -.2 .12 .25 .12V.45Z'],
    concept: 'Share arrow swings forward and springs back.',
    motion: (id, at) => [t(id, at, e(130, { x: 0.9, r: 8 }, 'out'), k(300, 12))],
    sound: (id) => [snd('air', `${id}:0`, { f: 900, f2: 2200, d: 140, g: 0.3, pan: [-0.1, 0.15] })],
  },
  reply: {
    lines: ['M-.95 -.2L-.25 -.85V-.5C.55 -.45 .95 .15 .95 .85C.6 .3 .2 .12 -.25 .12V.45Z'],
    concept: 'Reply arrow swings back toward the sender and settles.',
    motion: (id, at) => [t(id, at, e(130, { x: -0.9, r: -8 }, 'out'), k(300, 12))],
    sound: (id) => [snd('air', `${id}:0`, { f: 2000, f2: 900, d: 140, g: 0.3, pan: [0.15, -0.1] })],
  },
  text: {
    lines: ['M-.9 -.6H.9', 'M-.9 0H.9', 'M-.9 .6H.3'],
    concept: 'Text lines write in, top to bottom.',
    motion: (id, at) => [t(id, at, e(60, { draw: 0 }, 'in'), e(420, {}, 'lin'))],
    sound: (id) => [snd('scratch', `${id}:0`, { d: 300, g: 0.25, f: 5200 })],
  },
  ban: {
    lines: [circ(0, 0, 0.95), 'M-.67 -.67L.67 .67'],
    concept: 'Prohibition slash draws across.',
    motion: (id, at) => [t(id, at, ...redraw(80, 280))],
    sound: (id) => [snd('thud', `${id}:1`, { f: 130, d: 80, g: 0.4 })],
  },
  slash: {
    lines: ['M-.75 .75L.75 -.75'],
    concept: 'Slash draws across.',
    motion: (id, at) => [t(id, at, ...redraw(80, 260))],
    sound: (id) => [snd('click', `${id}:1`, { f: 1800, g: 0.3 })],
  },
  cross: {
    lines: ['M-.3 -.9H.3V-.3H.9V.3H.3V.9H-.3V.3H-.9V-.3H-.3Z'],
    concept: 'Medical cross gives a single calm pulse.',
    motion: (id, at) => [t(id, at, e(120, { s: 1.15 }, 'out'), k(300, 13))],
    sound: (id) => [snd('digital', `${id}:0`, { f: 880, n: [0, 7], d: 70, g: 0.28 })],
  },
  rupee: {
    lines: ['M-.7 -.9H.7', 'M-.7 -.35H.7', 'M-.5 -.9C.55 -.9 .55 .2 -.5 .2H-.7L.45 1'],
    concept: 'Rupee sign flips edge-on like a coin and lands face up.',
    motion: (id, at) => [t(id, at, e(130, { sx: 0.1 }, 'in'), k(300, 12))],
    sound: (id) => [snd('tick', `${id}:0+40`, { f: 3300, d: 70, g: 0.4 })],
  },
  play: {
    lines: ['M-.55 -.85L.85 0L-.55 .85Z'],
    concept: 'Play triangle nudges forward and settles.',
    motion: (id, at) => [t(id, at, e(110, { x: 1 }, 'out'), k(360, 13))],
    sound: (id) => [snd('click', `${id}:0`, { f: 2400, g: 0.35 })],
  },
  sun: {
    lines: [circ(0, 0, 0.42), ...[0, 45, 90, 135, 180, 225, 270, 315].map((a) => ray(0, 0, 0.7, 0.98, a))],
    concept: 'Sun rays turn one step (45°) and lock as the light comes up.',
    motion: (id, at) => [{ ...t(id, at, e(160, { s: 1.12 }), k(260, 13, { r: 45 })), sym: 45 }],
    sound: (id) => [snd('glass', `${id}:0`, { f: 2200, d: 200, g: 0.24 })],
  },
  code: {
    lines: ['M-.4 -.75L-1 0L-.4 .75', 'M.4 -.75L1 0L.4 .75'],
    concept: 'Brackets part and close like a cursor typing between them.',
    motion: (id, at) => [t(id, at, e(100, { sx: 1.25 }), k(380, 13))],
    sound: (id) => [snd('click', `${id}:0`, { f: 2600, g: 0.25 }), snd('click', `${id}:0+70`, { f: 2900, g: 0.2 })],
  },
  grid: {
    lines: ['M-1 -.9H1V.9H-1Z', 'M-1 0H1', 'M-.1 -.9V.9'],
    concept: 'Spreadsheet grid lines draw in, rows then column.',
    motion: (id, at) => [t(id, at, e(60, { draw: 0 }, 'in'), e(340, {}, 'out'))],
    sound: (id) => [snd('tick', `${id}:1-200`, { f: 2400, d: 30, g: 0.2 }), snd('tick', `${id}:1-40`, { f: 2800, d: 30, g: 0.2 })],
  },
  bars: {
    lines: ['M-.8 1V.3', 'M0 1V-.7', 'M.8 1V-.1'],
    concept: 'Column bars grow up from the baseline in turn.',
    motion: (id, at) => [t(id, at, e(60, { draw: 0 }, 'in'), e(320, {}, 'out'))],
    sound: (id) => [snd('digital', `${id}:1-40`, { f: 880, n: [0, 4, 7], d: 45, g: 0.16 })],
  },
  trend: {
    lines: ['M-1 .8L-.3 -.1L.2 .35L1 -.7'],
    concept: 'Trend line draws from left to right.',
    motion: (id, at) => [t(id, at, e(60, { draw: 0 }, 'in'), e(360, {}, 'inOut'))],
    sound: (id) => [snd('digital', `${id}:1-60`, { f: 880, n: [0, 4, 7], d: 45, g: 0.16 })],
  },
  image: {
    lines: ['M-1 .75L-.3 .05L.25 .55L.5 .3L1 .75', 'M.45 -.55h.01'],
    concept: 'A tiny landscape: the sun bobs over the hills.',
    motion: (id, at) => [t(id, at, e(110, { y: -1 }), k(320, 13))],
    sound: (id) => [snd('glass', `${id}:0`, { f: 2400, d: 120, g: 0.2 })],
  },
  headphone: {
    lines: ['M-.9 .6V.1A.9 .9 0 0 1 .9 .1V.6', 'M-.9 .4H-.5V1H-.9Z', 'M.9 .4H.5V1H.9Z'],
    concept: 'Headphones pulse to a beat.',
    motion: (id, at) => [t(id, at, e(80, { s: 1.15 }), k(420, 13))],
    sound: (id) => [snd('pluck', `${id}:0`, { f: 196, d: 160, g: 0.26 })],
  },
  refresh: {
    lines: [arc(0, 0, 0.82, 60, 360), 'M-.42 -1.1L0 -.82L-.32 -.4'],
    concept: 'Backup arrow turns one full cycle — synced.',
    motion: (id, at) => [{ ...t(id, at, e(620, { r: 360 }, 'inOut')), sym: 360 }],
    sound: (id) => [snd('air', `${id}:0-500`, { f: 700, f2: 1500, d: 380, g: 0.14 }), snd('tick', `${id}:0`, { f: 2400, d: 30, g: 0.2 })],
  },
  commit: {
    lines: [circ(0, 0, 0.42), 'M-1 0H-.42', 'M.42 0H1'],
    concept: 'Commit node pops on its line.',
    motion: (id, at) => [t(id, at, e(90, { s: 1.25 }), k(400, 13))],
    sound: (id) => [snd('pop', `${id}:0`, { f: 520, f2: 780, d: 50, g: 0.24 })],
  },
  sparkle: {
    lines: ['M0 -1C.1 -.35 .35 -.1 1 0C.35 .1 .1 .35 0 1C-.1 .35 -.35 .1 -1 0C-.35 -.1 -.1 -.35 0 -1Z'],
    concept: 'Sparkle twinkles: a quick quarter-turn glint.',
    motion: (id, at) => [{ ...t(id, at, e(180, { r: 45, s: 1.25 }, 'out'), k(260, 14, { r: 90 })), sym: 90 }],
    sound: (id) => [snd('glass', `${id}:0`, { f: 4200, d: 180, g: 0.25 })],
  },
} satisfies Record<string, Glyph>;

// clock is special: needs a hand sub-part; handled in compose via clockGlyph().
function at0(id: string) {
  return `${id}h:0-40`;
}
export type GlyphName = keyof typeof GLYPHS;

/** Spec for a glyph placed at (cx, cy) with half-size s, as role `d` (inside a shape) or `l` (free). */
export function glyphSpec(name: GlyphName, cx: number, cy: number, s: number, inner: boolean): PSpec {
  const g = GLYPHS[name] as Glyph;
  const lines = g.lines.map((d) => tp(d, cx, cy, s));
  const fills = (g.fill ?? []).map((d) => tp(d, cx, cy, s));
  return inner ? { d: lines, f: fills } : { l: lines, f: fills };
}

export const holdFor = hold; // re-export convenience
export type { Props };
