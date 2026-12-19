/** Category 1 — navigation & common actions. */
import { arc, circle, e, gear, hold, icon, k, p, polar, poly, rrect, seg, snd, t, n } from '../author/kit';
import { inner, plain, type Base } from '../author/compose';
import { CLIPBOARD } from './bases';
import type { Track } from '../core/types';

const F = 'nav';
const tick = (at: number | string, f = 2400, g = 0.25) => snd('tick', at, { f, d: 35, g });

// ── menu & panels ────────────────────────────────────────────────────────────
icon('menu', {
  family: F,
  parts: [p('a', [12, 6.5], { l: 'M4 6.5h16' }), p('b', [12, 12], { l: 'M4 12h16' }), p('c', [12, 17.5], { l: 'M4 17.5h16' })],
  concept: 'The three lines slide right in a staggered cascade, like a list sliding open, and settle.',
  tracks: [t('a', 0, e(110, { x: 1.8 }), k(360, 15)), t('b', 50, e(110, { x: 1.8 }), k(360, 15)), t('c', 100, e(110, { x: 1.8 }), k(360, 15))],
  sound: [snd('paper', 0, { d: 120, g: 0.2, f: 3800 })],
});
icon('square-menu', {
  family: F,
  parts: [
    p('sq', [12, 12], { s: rrect(3.5, 3.5, 17, 17, 3.2) }, [
      p('a', [12, 8.2], { d: 'M7.6 8.2h8.8' }),
      p('b', [12, 12], { d: 'M7.6 12h8.8' }),
      p('c', [12, 15.8], { d: 'M7.6 15.8h8.8' }),
    ]),
  ],
  concept: 'Inner lines cascade right inside the square and settle.',
  tracks: [t('a', 0, e(110, { x: 1.2 }), k(380, 15)), t('b', 50, e(110, { x: 1.2 }), k(380, 15)), t('c', 100, e(110, { x: 1.2 }), k(380, 15))],
  sound: [snd('paper', 0, { d: 110, g: 0.18, f: 3800 })],
});

const FRAME = rrect(3.2, 3.6, 17.6, 16.8, 2.6);
const panel = (name: string, d: string, mv: { x?: number; y?: number }, extra?: { chev?: string; cmv?: { x?: number } }, concept?: string) =>
  icon(name, {
    family: 'panel',
    parts: [p('fr', [12, 12], { s: FRAME }, [p('div', [12, 12], { d }), ...(extra?.chev ? [p('chev', [12, 12], { d: extra.chev })] : [])])],
    concept: concept ?? 'The panel divider slides as if the panel is being resized, then springs back into place.',
    tracks: [t('div', 0, e(150, mv), k(300, 14)), ...(extra?.chev ? [t('chev', 60, e(130, extra.cmv ?? {}), k(320, 14))] : [])],
    sound: [snd('air', 0, { f: 900, f2: 1600, d: 130, g: 0.16 }), tick('div:0', 2200, 0.2)],
  });
panel('panel-left', 'M9.4 3.6v16.8', { x: 1.6 });
panel('panel-right', 'M14.6 3.6v16.8', { x: -1.6 });
panel('panel-top', 'M3.2 9.4h17.6', { y: 1.6 });
panel('panel-bottom', 'M3.2 14.6h17.6', { y: -1.6 });
panel('panel-left-open', 'M9.4 3.6v16.8', { x: 1.6 }, { chev: 'M13.4 9.6l2.4 2.4-2.4 2.4', cmv: { x: 1.4 } }, 'Sidebar edge slides open and the chevron points the way, then both settle.');
panel('panel-left-close', 'M9.4 3.6v16.8', { x: -1.4 }, { chev: 'M15.8 9.6L13.4 12l2.4 2.4', cmv: { x: -1.4 } }, 'Sidebar edge slides closed and the chevron points back, then both settle.');
icon('panels-top-left', {
  family: 'panel',
  parts: [p('fr', [12, 12], { s: FRAME }, [p('top', [12, 9.2], { d: 'M3.2 9.2h17.6' }), p('left', [9.4, 14.8], { d: 'M9.4 9.2v11.2' })])],
  concept: 'Header divider settles down, then the sidebar divider settles right — the layout assembles.',
  tracks: [t('top', 0, e(130, { y: -1.4 }), k(320, 15)), t('left', 110, e(130, { x: -1.4 }), k(320, 15))],
  sound: [tick('top:0', 2200, 0.2), tick('left:0', 2600, 0.2)],
});

// ── chevrons & arrows ────────────────────────────────────────────────────────
type Dir = 'up' | 'down' | 'left' | 'right';
const V: Record<Dir, { x?: number; y?: number }> = { up: { y: -1 }, down: { y: 1 }, left: { x: -1 }, right: { x: 1 } };
const scale = (o: { x?: number; y?: number }, s: number) => ({ ...(o.x ? { x: o.x * s } : {}), ...(o.y ? { y: o.y * s } : {}) });
const PAN: Record<Dir, number> = { up: 0, down: 0, left: -0.15, right: 0.15 };
const chevD: Record<Dir, string> = {
  down: 'M6.4 9.2l5.6 5.6 5.6-5.6',
  up: 'M6.4 14.8L12 9.2l5.6 5.6',
  left: 'M14.8 6.4L9.2 12l5.6 5.6',
  right: 'M9.2 6.4l5.6 5.6-5.6 5.6',
};
for (const d of ['down', 'up', 'left', 'right'] as Dir[]) {
  icon(`chevron-${d}`, {
    family: 'chevron',
    parts: [p('ch', [12, 12], { l: chevD[d] })],
    concept: `Chevron nudges ${d} — the direction it points — and springs back with a small overshoot.`,
    tracks: [t('ch', 0, e(110, scale(V[d], 1.9)), k(360, 13))],
    sound: [tick('ch:0', 2600, 0.22)],
  });
}
const chevsD: Record<Dir, [string, string]> = {
  down: ['M7 5.6l5 5 5-5', 'M7 12.4l5 5 5-5'],
  up: ['M7 18.4l5-5 5 5', 'M7 11.6l5-5 5 5'],
  left: ['M18.4 7l-5 5 5 5', 'M11.6 7l-5 5 5 5'],
  right: ['M5.6 7l5 5-5 5', 'M12.4 7l5 5-5 5'],
};
for (const d of ['down', 'up', 'left', 'right'] as Dir[]) {
  icon(`chevrons-${d}`, {
    family: 'chevron',
    parts: [p('a', [12, 12], { l: chevsD[d][0] }), p('b', [12, 12], { l: chevsD[d][1] })],
    concept: `Trailing chevron pushes the leading one ${d}; both spring back in a short relay.`,
    tracks: [t('a', 0, e(110, scale(V[d], 1.4)), k(360, 14)), t('b', 70, e(110, scale(V[d], 1.9)), k(360, 13))],
    sound: [tick('a:0', 2200, 0.2), tick('b:0', 2800, 0.22)],
  });
}
const arrowD: Record<Dir, [string, string]> = {
  right: ['M4.4 12h14.8', 'M13.2 6l6 6-6 6'],
  left: ['M19.6 12H4.8', 'M10.8 6l-6 6 6 6'],
  up: ['M12 19.6V4.8', 'M6 10.8l6-6 6 6'],
  down: ['M12 4.4v14.8', 'M6 13.2l6 6 6-6'],
};
for (const d of ['left', 'right', 'up', 'down'] as Dir[]) {
  icon(`arrow-${d}`, {
    family: 'arrow',
    parts: [p('ar', [12, 12], { l: arrowD[d] })],
    concept: `Arrow draws back slightly, then travels ${d} a short distance and springs home.`,
    tracks: [t('ar', 0, e(90, scale(V[d], -0.7), 'in'), e(150, scale(V[d], 2.2)), k(320, 14))],
    sound: [snd('air', 'ar:0', { f: 700, f2: 1900, d: 150, g: 0.22, pan: [-PAN[d] / 2, PAN[d]] })],
  });
}
const diag = (name: string, l: string[], dx: number, dy: number, concept: string) =>
  icon(name, {
    family: 'arrow',
    parts: [p('ar', [12, 12], { l })],
    concept,
    tracks: [t('ar', 0, e(90, { x: -dx * 0.5, y: -dy * 0.5 }, 'in'), e(150, { x: dx * 1.6, y: dy * 1.6 }), k(320, 14))],
    sound: [snd('air', 'ar:0', { f: 700, f2: 2000, d: 150, g: 0.22, pan: [0, dx * 0.12] })],
  });
diag('arrow-up-right', ['M7 17L17 7', 'M8.4 7H17v8.6'], 1, -1, 'Arrow draws back, then shoots up-right and springs home.');
diag('arrow-down-left', ['M17 7L7 17', 'M15.6 17H7V8.4'], -1, 1, 'Arrow draws back, then drops down-left and springs home.');
diag('move-up-right', ['M5 19L19 5', 'M11.2 5H19v7.8'], 1, -1, 'Long arrow launches up-right along its shaft and eases back.');
icon('arrow-left-right', {
  family: 'arrow',
  parts: [p('top', [12, 7.6], { l: ['M19.8 7.6H5', 'M8.6 4L5 7.6l3.6 3.6'] }), p('bot', [12, 16.4], { l: ['M4.2 16.4H19', 'M15.4 12.8l3.6 3.6-3.6 3.6'] })],
  concept: 'The two arrows slide past each other in opposite directions — an exchange — and settle.',
  tracks: [t('top', 0, e(150, { x: -1.8 }), k(300, 14)), t('bot', 40, e(150, { x: 1.8 }), k(300, 14))],
  sound: [snd('air', 0, { f: 1600, f2: 900, d: 130, g: 0.16, pan: [0.12, -0.12] }), snd('air', 40, { f: 900, f2: 1600, d: 130, g: 0.16, pan: [-0.12, 0.12] })],
});
icon('external-link', {
  family: 'arrow',
  parts: [
    p('box', [12, 12], { l: 'M18.6 13.4v4.4a2.4 2.4 0 0 1-2.4 2.4H6.2a2.4 2.4 0 0 1-2.4-2.4V7.8a2.4 2.4 0 0 1 2.4-2.4h4.4' }),
    p('ar', [17, 7], { l: ['M14.6 3.8h5.6v5.6', 'M20.2 3.8l-8.6 8.6'] }),
  ],
  concept: 'Arrow leaps out of the window frame toward the top-right, then returns; the frame stays put.',
  tracks: [t('ar', 0, e(80, { x: -0.6, y: 0.6 }, 'in'), e(150, { x: 1.4, y: -1.4 }), k(320, 14))],
  sound: [snd('air', 'ar:0', { f: 900, f2: 2400, d: 140, g: 0.22, pan: [0, 0.15] })],
});
const swing = (name: string, l: string[], o: [number, number], r: number, concept: string, f: number, f2: number) =>
  icon(name, {
    family: 'arrow',
    parts: [p('ar', o, { l })],
    concept,
    tracks: [t('ar', 0, e(170, { r }), k(240, 12))],
    sound: [snd('air', 0, { f, f2, d: 160, g: 0.2, pan: [r < 0 ? 0.1 : -0.1, r < 0 ? -0.1 : 0.1] })],
  });
swing('undo-2', ['M9.2 14.2L4.6 9.6 9.2 5', 'M4.6 9.6h10.2a4.8 4.8 0 0 1 0 9.6h-3.4'], [14.8, 14.4], -16, 'Arrow rewinds — swings counter-clockwise around its curve — and springs back.', 1800, 700);
swing('redo-2', ['M14.8 14.2l4.6-4.6L14.8 5', 'M19.4 9.6H9.2a4.8 4.8 0 0 0 0 9.6h3.4'], [9.2, 14.4], 16, 'Arrow winds forward — swings clockwise around its curve — and springs back.', 700, 1800);
icon('log-in', {
  family: 'arrow',
  parts: [p('door', [18, 12], { l: 'M14.6 4H18a2.6 2.6 0 0 1 2.6 2.6v10.8A2.6 2.6 0 0 1 18 20h-3.4' }), p('ar', [10, 12], { l: ['M3.6 12h11', 'M10.6 8l4 4-4 4'] })],
  concept: 'Arrow steps in through the doorway, the frame gives a small latch nudge, and the arrow eases back.',
  tracks: [t('ar', 0, e(160, { x: 2 }), k(300, 14)), t('door', 140, e(60, { x: 0.5 }, 'in'), k(480, 18))],
  sound: [snd('click', 'door:0', { f: 1800, g: 0.35, pan: 0.1 })],
});
icon('log-out', {
  family: 'arrow',
  parts: [p('door', [6, 12], { l: 'M9.4 20H6a2.6 2.6 0 0 1-2.6-2.6V6.6A2.6 2.6 0 0 1 6 4h3.4' }), p('ar', [14, 12], { l: ['M9 12h11.4', 'M16.4 8l4 4-4 4'] })],
  concept: 'Arrow slides out of the doorway to the right and drifts back; the frame stays.',
  tracks: [t('ar', 0, e(80, { x: -0.5 }, 'in'), e(160, { x: 2 }), k(280, 14))],
  sound: [snd('air', 'ar:0', { f: 800, f2: 1900, d: 150, g: 0.2, pan: [0, 0.18] })],
});

// ── basic actions ────────────────────────────────────────────────────────────
icon('plus', {
  family: 'math',
  parts: [p('pl', [12, 12], { l: 'M12 4.8v14.4M4.8 12h14.4' })],
  concept: 'Plus retracts and redraws — vertical stroke first, then horizontal — and settles with a soft pop.',
  tracks: [t('pl', 0, e(80, { draw: 0 }, 'in'), e(330, {}, 'out'))],
  sound: [snd('pop', 'pl:1-80', { f: 560, f2: 980, d: 60, g: 0.38 })],
});
icon('minus', {
  family: 'math',
  parts: [p('mi', [12, 12], { l: 'M4.8 12h14.4' })],
  concept: 'Minus contracts toward its centre — something removed — and springs back to full width.',
  tracks: [t('mi', 0, e(110, { sx: 0.2 }, 'in'), k(340, 17))],
  sound: [snd('pop', 'mi:0', { f: 720, f2: 420, d: 60, g: 0.34 })],
});
icon('x', {
  family: 'math',
  parts: [p('x', [12, 12], { l: 'M6.2 6.2l11.6 11.6M17.8 6.2L6.2 17.8' })],
  concept: 'The two strokes redraw in sequence and cross — decisive, with no aggressive shake.',
  tracks: [t('x', 0, e(80, { draw: 0 }, 'in'), e(320, {}, 'out'))],
  sound: [snd('wood', 'x:1-160', { f: 380, d: 45, g: 0.3 }), snd('wood', 'x:1-20', { f: 330, d: 55, g: 0.34 })],
});
icon('check', {
  family: 'math',
  parts: [p('ck', [12, 12], { l: 'M4.8 12.4l4.8 4.8 9.6-9.8' })],
  concept: 'Check stroke retracts and draws in with a crisp completion.',
  tracks: [t('ck', 0, e(80, { draw: 0 }, 'in'), e(300, {}, 'out'))],
  sound: [snd('glass', 'ck:1-40', { f: 2900, d: 120, g: 0.38 })],
});
icon('check-check', {
  family: 'math',
  parts: [p('a', [9, 13], { l: 'M2.6 12.6l4.4 4.4 8.2-8.4' }), p('b', [15, 13], { l: 'M13.2 15.4l1.6 1.6 8.2-8.4' })],
  concept: 'First check draws in, then the second follows — delivered, then read.',
  tracks: [t('a', 0, e(70, { draw: 0 }, 'in'), e(250, {}, 'out')), t('b', 180, e(60, { draw: 0 }, 'in'), e(240, {}, 'out'))],
  sound: [snd('glass', 'a:1-30', { f: 2600, d: 90, g: 0.3 }), snd('glass', 'b:1-30', { f: 3500, d: 120, g: 0.34 })],
});

// ── filtering & settings ─────────────────────────────────────────────────────
icon('funnel', {
  family: 'filter',
  parts: [p('fn', [12, 4.6], { s: 'M3.9 4.6h16.2a.6.6 0 0 1 .5 1l-6.3 7.3v6.5a.6.6 0 0 1-.3.5l-3 1.6a.6.6 0 0 1-.9-.5v-8.1L3.4 5.6a.6.6 0 0 1 .5-1z' })],
  concept: 'Funnel sifts: it narrows and stretches as if something passes through, then springs back.',
  tracks: [t('fn', 0, e(130, { sx: 0.9, sy: 1.06 }), k(320, 12))],
  sound: [snd('air', 0, { f: 2400, f2: 900, d: 160, g: 0.2 })],
});
icon('list-filter', {
  family: 'filter',
  parts: [p('a', [12, 6.5], { l: 'M3.5 6.5h17' }), p('b', [12, 12], { l: 'M6.5 12h11' }), p('c', [12, 17.5], { l: 'M9.5 17.5h5' })],
  concept: 'Lines narrow toward the centre one after another — results being filtered — and spring back.',
  tracks: [t('a', 0, e(110, { sx: 0.7 }), k(360, 15)), t('b', 60, e(110, { sx: 0.6 }), k(360, 15)), t('c', 120, e(110, { sx: 0.4 }), k(360, 15))],
  sound: [tick('a:0', 2000, 0.18), tick('b:0', 2400, 0.18), tick('c:0', 2800, 0.18)],
});
icon('sliders-horizontal', {
  family: 'filter',
  parts: [
    p('tracks', [12, 12], { l: ['M3.5 6.5h17', 'M3.5 12h17', 'M3.5 17.5h17'] }),
    p('k1', [15, 6.5], { l: 'M15 4.2v4.6' }),
    p('k2', [8, 12], { l: 'M8 9.7v4.6' }),
    p('k3', [13, 17.5], { l: 'M13 15.2v4.6' }),
  ],
  concept: 'Each slider knob slides along its track to a new value and springs back, staggered top to bottom.',
  tracks: [t('k1', 0, e(150, { x: -3 }), k(260, 14)), t('k2', 60, e(150, { x: 3 }), k(260, 14)), t('k3', 120, e(150, { x: -2.4 }), k(260, 14))],
  sound: [tick('k1:0', 2100, 0.2), tick('k2:0', 2500, 0.2), tick('k3:0', 2900, 0.2)],
});
icon('settings', {
  family: 'settings',
  parts: [p('gear', [12, 12], { s: gear(12, 12, 6.9, 9.3, 8, 0.46), d: circle(12, 12, 2.8) })],
  concept: 'Gear turns exactly one tooth (45°) with mechanical easing and locks into place.',
  tracks: [{ ...t('gear', 0, e(520, { r: 45 }, 'mech')), sym: 45 }],
  sound: [snd('tick', 60, { f: 1900, d: 40, g: 0.32 }), snd('tick', 'gear:0-30', { f: 1600, d: 55, g: 0.38 })],
});
icon('settings-2', {
  family: 'settings',
  parts: [
    p('l1', [12, 7.5], { l: 'M3.6 7.5h9.6' }),
    p('k1', [16.8, 7.5], { s: circle(16.8, 7.5, 2.7) }),
    p('l2', [12, 16.5], { l: 'M20.4 16.5h-9.6' }),
    p('k2', [7.2, 16.5], { s: circle(7.2, 16.5, 2.7) }),
  ],
  concept: 'Both toggle knobs slide inward along their rails like switches being adjusted, then snap back.',
  tracks: [t('k1', 0, e(140, { x: -2.6 }), k(380, 16)), t('k2', 70, e(140, { x: 2.6 }), k(380, 16))],
  sound: [snd('click', 'k1:0', { f: 2200, g: 0.25, pan: 0.1 }), snd('click', 'k2:0', { f: 2600, g: 0.25, pan: -0.1 })],
});
icon('ellipsis', {
  family: 'more',
  parts: [p('a', [5.5, 12], { f: circle(5.5, 12, 1.1) }), p('b', [12, 12], { f: circle(12, 12, 1.1) }), p('c', [18.5, 12], { f: circle(18.5, 12, 1.1) })],
  concept: 'Dots hop in a quick left-to-right wave, as if more is waiting.',
  tracks: [t('a', 0, e(100, { y: -2 }), k(420, 14)), t('b', 60, e(100, { y: -2 }), k(420, 14)), t('c', 120, e(100, { y: -2 }), k(420, 14))],
  sound: [snd('pop', 'a:0', { f: 700, f2: 900, d: 30, g: 0.16 }), snd('pop', 'b:0', { f: 820, f2: 1040, d: 30, g: 0.16 }), snd('pop', 'c:0', { f: 940, f2: 1180, d: 30, g: 0.16 })],
});
icon('ellipsis-vertical', {
  family: 'more',
  parts: [p('a', [12, 5.5], { f: circle(12, 5.5, 1.1) }), p('b', [12, 12], { f: circle(12, 12, 1.1) }), p('c', [12, 18.5], { f: circle(12, 18.5, 1.1) })],
  concept: 'Dots swell in a quick top-to-bottom ripple, hinting at a menu below.',
  tracks: [t('a', 0, e(90, { s: 1.6 }), k(420, 14)), t('b', 60, e(90, { s: 1.6 }), k(420, 14)), t('c', 120, e(90, { s: 1.6 }), k(420, 14))],
  sound: [snd('pop', 'a:0', { f: 940, f2: 1180, d: 30, g: 0.16 }), snd('pop', 'b:0', { f: 820, f2: 1040, d: 30, g: 0.16 }), snd('pop', 'c:0', { f: 700, f2: 900, d: 30, g: 0.16 })],
});

// ── rotation & refresh ──────────────────────────────────────────────────────
const headAt = (cx: number, cy: number, r: number, a: number, cw: boolean, len = 3.6) => {
  // arrowhead at clock angle a on circle r, pointing along travel direction
  const [x, y] = polar(cx, cy, r, a);
  const dirA = a + (cw ? 90 : -90); // tangent direction (clock angle)
  const back = dirA + 180;
  const [x1, y1] = polar(x, y, len, back - 40);
  const [x2, y2] = polar(x, y, len, back + 40);
  return `M${n(x1)} ${n(y1)}L${n(x)} ${n(y)}L${n(x2)} ${n(y2)}`;
};
icon('refresh-cw', {
  family: 'rotate',
  parts: [p('rf', [12, 12], { l: [arc(12, 12, 8, 290, 70), headAt(12, 12, 8, 70, true), arc(12, 12, 8, 110, 250), headAt(12, 12, 8, 250, true)] })],
  concept: 'Both arrows travel half a turn clockwise with mechanical easing and lock on their symmetry.',
  tracks: [{ ...t('rf', 0, e(620, { r: 180 }, 'inOut')), sym: 180 }],
  sound: [snd('air', 0, { f: 700, f2: 1500, d: 420, g: 0.18 }), snd('tick', 'rf:0-20', { f: 2400, d: 35, g: 0.22 })],
});
icon('rotate-cw', {
  family: 'rotate',
  parts: [p('rt', [12, 12], { l: [arc(12, 12, 8, 60, 360), headAt(12, 12, 8, 0, true)] })],
  concept: 'Arrow nudges clockwise around its arc and springs back — showing direction, not spinning.',
  tracks: [t('rt', 0, e(170, { r: 40 }), k(220, 12))],
  sound: [snd('air', 0, { f: 800, f2: 1700, d: 170, g: 0.2, pan: [-0.08, 0.1] })],
});
icon('rotate-ccw', {
  family: 'rotate',
  parts: [p('rt', [12, 12], { l: [arc(12, 12, 8, 0, 300), headAt(12, 12, 8, 0, false)] })],
  concept: 'Arrow nudges counter-clockwise around its arc and springs back.',
  tracks: [t('rt', 0, e(170, { r: -40 }), k(220, 12))],
  sound: [snd('air', 0, { f: 1700, f2: 800, d: 170, g: 0.2, pan: [0.08, -0.1] })],
});

// ── window sizing ────────────────────────────────────────────────────────────
const corners = (name: string, ds: [string, string, string, string], out: number, concept: string, stagger = 0) =>
  icon(name, {
    family: 'resize',
    parts: ds.map((d, i) => p('c' + i, [12, 12], { l: d })),
    concept,
    tracks: ds.map((_, i) => {
      const sx = i === 0 || i === 3 ? -1 : 1, sy = i < 2 ? -1 : 1;
      return t('c' + i, i * stagger, e(130, { x: sx * out, y: sy * out }), k(340, 14));
    }),
    sound: [snd('air', 0, { f: out > 0 ? 700 : 1800, f2: out > 0 ? 1800 : 700, d: 140, g: 0.18 }), tick(`c0:0`, out > 0 ? 2800 : 2000, 0.2)],
  });
corners('maximize', ['M8.2 3.8H5.8a2 2 0 0 0-2 2v2.4', 'M15.8 3.8h2.4a2 2 0 0 1 2 2v2.4', 'M20.2 15.8v2.4a2 2 0 0 1-2 2h-2.4', 'M3.8 15.8v2.4a2 2 0 0 0 2 2h2.4'], 1.2, 'All four corners push outward together — the window grows — and spring back.');
corners('minimize', ['M8.2 3.8v2.4a2 2 0 0 1-2 2H3.8', 'M15.8 3.8v2.4a2 2 0 0 0 2 2h2.4', 'M20.2 15.8h-2.4a2 2 0 0 0-2 2v2.4', 'M3.8 15.8h2.4a2 2 0 0 1 2 2v2.4'], -1, 'All four corners pull inward together — the window shrinks — and spring back.');
corners('expand', ['M3.8 9.4V3.8h5.6M3.8 3.8l6 6', 'M14.6 3.8h5.6v5.6M20.2 3.8l-6 6', 'M20.2 14.6v5.6h-5.6M20.2 20.2l-6-6', 'M9.4 20.2H3.8v-5.6M3.8 20.2l6-6'], 1.1, 'Four arrows push out toward the corners and spring back.');
corners('shrink', ['M9.8 4.2v5.6H4.2M9.8 9.8L3.8 3.8', 'M19.8 9.8h-5.6V4.2M14.2 9.8l6-6', 'M14.2 19.8v-5.6h5.6M14.2 14.2l6 6', 'M4.2 14.2h5.6v5.6M9.8 14.2l-6 6'], -0.9, 'Four arrows pull in toward the centre and spring back.');
corners('scan', ['M3.6 8V6a2.4 2.4 0 0 1 2.4-2.4h2', 'M16 3.6h2A2.4 2.4 0 0 1 20.4 6v2', 'M20.4 16v2a2.4 2.4 0 0 1-2.4 2.4h-2', 'M8 20.4H6A2.4 2.4 0 0 1 3.6 18v-2'], -0.8, 'Viewfinder corners lock on one after another, clockwise, then relax.', 45);

// ── clipboard & copy ─────────────────────────────────────────────────────────
icon('copy', {
  family: 'copy',
  parts: [
    p('back', [12, 12], { l: 'M15.6 8.4V6A2.4 2.4 0 0 0 13.2 3.6H6A2.4 2.4 0 0 0 3.6 6v7.2A2.4 2.4 0 0 0 6 15.6h2.4' }),
    p('front', [14.4, 14.4], { s: rrect(8.4, 8.4, 12, 12, 2.4) }),
  ],
  concept: 'Front sheet peels away down-right — a duplicate made — and slides back into register.',
  tracks: [t('front', 0, e(150, { x: 1.4, y: 1.4 }), k(320, 15)), t('back', 40, e(120, { x: -0.6, y: -0.6 }), k(320, 15))],
  sound: [snd('paper', 0, { d: 110, g: 0.3, f: 3000 })],
});
plain('clipboard', CLIPBOARD);
inner('clipboard-check', CLIPBOARD, 'check');
inner('clipboard-plus', CLIPBOARD, 'plus');
inner('clipboard-pulse', CLIPBOARD, 'pulse', { tags: ['medical', 'vitals', 'extension'] });
icon('clipboard-list', {
  family: 'clipboard',
  parts: [
    p('board', [12, 21.4], { s: 'M15.4 4.4h1.6a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2h1.6' }, [
      p('clip', [12, 6], { s: rrect(8.6, 2.6, 6.8, 3.6, 1.2) }),
      p('items', [12, 14], { d: ['M8.6 11.4h.01', 'M11.4 11.4h4.2', 'M8.6 15.6h.01', 'M11.4 15.6h4.2'] }),
    ]),
  ],
  concept: 'Clip snaps; the list items write in from top to bottom.',
  tracks: [t('clip', 0, e(90, { y: -1 }), e(70, {}, 'in'), k(520, 20)), t('items', 120, e(60, { draw: 0 }, 'in'), e(380, {}, 'lin'))],
  sound: [snd('click', 'clip:1', { f: 2600, g: 0.3 }), snd('scratch', 'items:0', { d: 260, g: 0.22, f: 5200 })],
});
icon('clipboard-pen', {
  family: 'clipboard',
  parts: [
    p('board', [12, 21.4], { s: 'M15.4 4.4h1.6a2 2 0 0 1 2 2v4.2M8.6 21.4H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2h1.6' }, [p('clip', [12, 6], { s: rrect(8.6, 2.6, 6.8, 3.6, 1.2) })]),
    p('pen', [14, 17], { s: 'M19.3 12.4a1.7 1.7 0 0 1 2.4 2.4l-6.4 6.4-3.3.8.8-3.3z' }),
  ],
  concept: 'Pen signs with three short strokes over the board and lifts; the clip stays clamped.',
  tracks: [t('pen', 0, e(80, { x: -0.8, y: 0.6 }), e(80, { x: 0.4 }), e(80, { x: -0.5, y: 0.5 }), k(320, 17))],
  sound: [snd('scratch', 'pen:0-40', { d: 220, g: 0.3 })],
});
icon('clipboard-copy', {
  family: 'clipboard',
  parts: [
    p('board', [12, 21.4], { s: 'M15.4 4.4h1.6a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2h1.6' }, [
      p('clip', [12, 6], { s: rrect(8.6, 2.6, 6.8, 3.6, 1.2) }),
      p('ar', [12, 14], { d: ['M15.4 14H8.8', 'M11.4 11.4L8.8 14l2.6 2.6'] }),
    ]),
  ],
  concept: 'Arrow pulls the clipboard contents leftward — copied out — and returns.',
  tracks: [t('ar', 0, e(90, { x: 0.6 }, 'in'), e(150, { x: -1.4 }), k(320, 14))],
  sound: [snd('paper', 'ar:0', { d: 90, g: 0.28 })],
});

// ── writing tools ────────────────────────────────────────────────────────────
const PENCIL = 'M15.4 4.4a2.1 2.1 0 0 1 3 0l1.2 1.2a2.1 2.1 0 0 1 0 3L9.1 19.1l-4.8 1.1 1.1-4.8z';
const write = (id: string): Track => t(id, 0, e(80, { x: -0.8, y: 0.7 }), e(80, { x: 0.5, y: 0 }), e(80, { x: -0.6, y: 0.6 }), k(320, 17));
icon('pencil', {
  family: 'write',
  parts: [p('pc', [6, 18], { s: PENCIL, d: 'M13.6 6.2l4.2 4.2' })],
  concept: 'Pencil writes three short zig-zag strokes with its tip and lifts.',
  tracks: [write('pc')],
  sound: [snd('scratch', 'pc:0-40', { d: 230, g: 0.32, f: 4200 })],
});
icon('pencil-line', {
  family: 'write',
  parts: [p('pc', [6, 18], { s: 'M14.4 4.4a2.1 2.1 0 0 1 3 0l1.2 1.2a2.1 2.1 0 0 1 0 3L8.1 19.1l-4.8 1.1 1.1-4.8z', d: 'M12.6 6.2l4.2 4.2' }), p('ln', [16, 20.2], { l: 'M12.6 20.2h8' })],
  concept: 'Pencil writes as the guide line underneath draws in from left to right.',
  tracks: [write('pc'), t('ln', 60, e(60, { draw: 0 }, 'in'), e(300, {}, 'out'))],
  sound: [snd('scratch', 'pc:0-40', { d: 260, g: 0.3, f: 4200 })],
});
icon('square-pen', {
  family: 'write',
  parts: [
    p('sq', [12, 12], { l: 'M12 3.8H6.2a2.4 2.4 0 0 0-2.4 2.4v11.6a2.4 2.4 0 0 0 2.4 2.4h11.6a2.4 2.4 0 0 0 2.4-2.4V12' }),
    p('pen', [10, 14], { s: 'M18 3.6a1.9 1.9 0 0 1 2.7 2.7l-8.2 8.2-3.6.9.9-3.6z' }),
  ],
  concept: 'Pen makes a short signature stroke over the page and lifts.',
  tracks: [write('pen')],
  sound: [snd('scratch', 'pen:0-40', { d: 230, g: 0.3 })],
});
const PEN = 'M17.4 4a2.2 2.2 0 0 1 3.1 3.1L8 19.6l-4.4 1.1L4.7 16.3z';
icon('pen', {
  family: 'write',
  parts: [p('pen', [4, 20], { s: PEN })],
  concept: 'Pen glides through a short handwritten stroke and lifts.',
  tracks: [write('pen')],
  sound: [snd('scratch', 'pen:0-40', { d: 230, g: 0.3, f: 4800 })],
});
icon('pen-line', {
  family: 'write',
  parts: [p('pen', [4, 20], { s: 'M16.4 4a2.2 2.2 0 0 1 3.1 3.1L7 19.6l-4.4 1.1L3.7 16.3z' }), p('ln', [16, 20.4], { l: 'M12.4 20.4h8' })],
  concept: 'Pen writes while the baseline draws in beneath it.',
  tracks: [write('pen'), t('ln', 60, e(60, { draw: 0 }, 'in'), e(300, {}, 'out'))],
  sound: [snd('scratch', 'pen:0-40', { d: 260, g: 0.3, f: 4800 })],
});

// ── trash, save, transfer ────────────────────────────────────────────────────
icon('trash', {
  family: 'trash',
  parts: [
    p('can', [12, 20.6], { s: 'M5.8 7.6l1 11.4a2 2 0 0 0 2 1.8h6.4a2 2 0 0 0 2-1.8l1-11.4', d: ['M10 11.2v5.6', 'M14 11.2v5.6'] }),
    p('lid', [20.2, 6], { l: ['M3.8 6h16.4', 'M9 6V4.7a1.3 1.3 0 0 1 1.3-1.3h3.4A1.3 1.3 0 0 1 15 4.7V6'] }),
  ],
  concept: 'Lid pivots open on its right hinge, holds, and drops shut; the can stays anchored.',
  tracks: [t('lid', 0, e(160, { r: -24 }), hold(70, { r: -24 }), e(110, {}, 'in'), k(560, 22))],
  sound: [snd('tick', 'lid:0-100', { f: 1300, d: 40, g: 0.2 }), snd('metal', 'lid:2', { f: 680, d: 140, g: 0.3 })],
});
icon('save', {
  family: 'save',
  parts: [
    p('disk', [12, 20.2], { s: 'M15.6 3.8H6.2a2.4 2.4 0 0 0-2.4 2.4v11.6a2.4 2.4 0 0 0 2.4 2.4h11.6a2.4 2.4 0 0 0 2.4-2.4V8.4z', d: 'M7.6 20.2v-5.2a1 1 0 0 1 1-1h6.8a1 1 0 0 1 1 1v5.2' }, [
      p('sh', [10.8, 5.8], { d: 'M7.6 3.8v2.8a1 1 0 0 0 1 1h5' }),
    ]),
  ],
  concept: 'Disk presses down as it writes; the shutter slides aside and back.',
  tracks: [t('disk', 0, e(90, { sy: 0.95 }, 'in'), k(420, 15)), t('sh', 40, e(130, { x: 1.4 }), k(380, 17))],
  sound: [snd('click', 'disk:0', { f: 2000, g: 0.35 }), snd('digital', 'sh:0+40', { f: 880, n: [0, 4], d: 50, g: 0.18 })],
});
const TRAY = 'M3.8 15.2v2.4a2.4 2.4 0 0 0 2.4 2.4h11.6a2.4 2.4 0 0 0 2.4-2.4v-2.4';
icon('download', {
  family: 'transfer',
  parts: [p('tray', [12, 20], { l: TRAY }), p('ar', [12, 10], { l: ['M12 3.6v11', 'M7.6 10.4l4.4 4.4 4.4-4.4'] })],
  concept: 'Arrow lifts, then travels down into the tray, which gives a subtle impact squash.',
  tracks: [t('ar', 0, e(100, { y: -1 }, 'out'), e(150, { y: 2.2 }, 'in'), k(420, 15)), t('tray', 240, e(60, { sy: 0.88 }, 'out'), k(460, 15))],
  sound: [snd('air', 'ar:0', { f: 1800, f2: 600, d: 150, g: 0.22 }), snd('rubber', 'ar:1', { f: 180, d: 70, g: 0.32 })],
});
icon('upload', {
  family: 'transfer',
  parts: [p('tray', [12, 20], { l: TRAY }), p('ar', [12, 10], { l: ['M12 14.8V3.8', 'M7.6 8.2L12 3.8l4.4 4.4'] })],
  concept: 'Arrow dips into the tray, then rises with a soft lift and settles.',
  tracks: [t('ar', 0, e(100, { y: 1 }, 'in'), e(170, { y: -1.8 }), k(300, 15)), t('tray', 70, e(60, { sy: 0.9 }), k(460, 15))],
  sound: [snd('air', 'ar:0', { f: 600, f2: 2000, d: 190, g: 0.24 })],
});
icon('share', {
  family: 'share',
  parts: [p('box', [12, 20], { l: 'M8 10.2H6.4a1.6 1.6 0 0 0-1.6 1.6v7.2a1.6 1.6 0 0 0 1.6 1.6h11.2a1.6 1.6 0 0 0 1.6-1.6v-7.2a1.6 1.6 0 0 0-1.6-1.6H16' }), p('ar', [12, 9], { l: ['M12 14.6V3.4', 'M8.2 7.2L12 3.4l3.8 3.8'] })],
  concept: 'Arrow lifts up and out of the box — sent onward — and eases back in.',
  tracks: [t('ar', 0, e(90, { y: 0.8 }, 'in'), e(160, { y: -1.8 }), k(300, 14))],
  sound: [snd('air', 'ar:0', { f: 700, f2: 2100, d: 170, g: 0.22 })],
});
icon('share-2', {
  family: 'share',
  parts: [
    p('links', [12, 12], { l: ['M8.4 10.7l7.2-3.9', 'M8.4 13.3l7.2 3.9'] }),
    p('src', [6, 12], { s: circle(6, 12, 2.7) }),
    p('n1', [18, 5.6], { s: circle(18, 5.6, 2.7) }),
    p('n2', [18, 18.4], { s: circle(18, 18.4, 2.7) }),
  ],
  concept: 'Source node pulses; the signal travels along both links and each recipient node pops in turn.',
  tracks: [t('src', 0, e(90, { s: 1.2 }), k(380, 13)), t('n1', 140, e(90, { s: 1.22 }), k(380, 13)), t('n2', 200, e(90, { s: 1.22 }), k(380, 13))],
  sound: [snd('pop', 'src:0', { f: 520, f2: 700, d: 50, g: 0.26, pan: -0.15 }), snd('pop', 'n1:0', { f: 700, f2: 980, d: 50, g: 0.24, pan: 0.15 }), snd('pop', 'n2:0', { f: 640, f2: 900, d: 50, g: 0.24, pan: 0.15 })],
});
icon('send', {
  family: 'send',
  parts: [p('pl', [12, 12], { s: 'M20.6 3.4L3.8 10.2a.5.5 0 0 0 0 .9l7 3.1 3.1 7a.5.5 0 0 0 .9 0z', d: 'M20.6 3.4l-9.8 10.8' })],
  concept: 'Paper plane glides forward along its heading (up-right), then drifts back to rest.',
  tracks: [t('pl', 0, e(80, { x: -0.6, y: 0.6 }, 'in'), e(190, { x: 2, y: -2 }), k(220, 14))],
  sound: [snd('air', 'pl:0', { f: 800, f2: 2600, d: 200, g: 0.26, pan: [-0.1, 0.2] })],
});
icon('send-horizontal', {
  family: 'send',
  parts: [p('pl', [12, 12], { s: 'M4.1 4.3l16.4 7.2a.5.5 0 0 1 0 .9L4.1 19.7a.5.5 0 0 1-.7-.6L6 12 3.4 4.9a.5.5 0 0 1 .7-.6z', d: 'M6 12h7.6' })],
  concept: 'Paper plane glides forward to the right and drifts back to rest.',
  tracks: [t('pl', 0, e(80, { x: -0.8 }, 'in'), e(190, { x: 2.6 }), k(220, 14))],
  sound: [snd('air', 'pl:0', { f: 800, f2: 2600, d: 200, g: 0.26, pan: [-0.1, 0.22] })],
});
icon('printer', {
  family: 'print',
  parts: [
    p('top', [12, 6], { l: 'M7 8.6V4.4a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v4.2' }),
    p('body', [12, 13], { s: 'M7 17H5.2A2.2 2.2 0 0 1 3 14.8v-4A2.2 2.2 0 0 1 5.2 8.6h13.6A2.2 2.2 0 0 1 21 10.8v4a2.2 2.2 0 0 1-2.2 2.2H17', d: 'M17.4 12h.01' }),
    p('paper', [12, 17], { s: 'M7 13.8h10v6.4a.8.8 0 0 1-.8.8H7.8a.8.8 0 0 1-.8-.8z' }),
  ],
  concept: 'Body hums as a sheet feeds out of the slot and settles.',
  tracks: [t('body', 0, e(60, { sy: 0.97 }), e(60, {}), e(60, { sy: 0.97 }), k(400, 16)), t('paper', 60, e(220, { y: 1.5 }), k(260, 16))],
  sound: [snd('engine', 0, { f: 70, f2: 90, d: 240, g: 0.22 }), snd('paper', 'paper:0-40', { d: 100, g: 0.25 })],
});

// ── codes & links ────────────────────────────────────────────────────────────
const finder = (x: number, y: number) => rrect(x, y, 6.2, 6.2, 1.3);
icon('qr-code', {
  family: 'code-scan',
  parts: [
    p('f1', [6.6, 6.6], { s: finder(3.5, 3.5) }),
    p('f2', [17.4, 6.6], { s: finder(14.3, 3.5) }),
    p('f3', [6.6, 17.4], { s: finder(3.5, 14.3) }),
    p('data', [17, 17], { l: ['M14.3 14.3h2.4v2.4', 'M20.5 14.3v.01', 'M14.3 20.5h.01', 'M17.6 20.5h2.9v-3'] }),
  ],
  concept: 'The three finder squares lock in one after another, then the data modules settle.',
  tracks: [t('f1', 0, e(80, { s: 0.82 }), k(420, 14)), t('f2', 70, e(80, { s: 0.82 }), k(420, 14)), t('f3', 140, e(80, { s: 0.82 }), k(420, 14)), t('data', 220, e(80, { s: 0.85 }), k(420, 14))],
  sound: [snd('digital', 'data:0', { f: 1760, d: 60, g: 0.2 })],
});
const CORNERS = ['M3.6 7.6V6a2.4 2.4 0 0 1 2.4-2.4h1.6', 'M16.4 3.6H18A2.4 2.4 0 0 1 20.4 6v1.6', 'M20.4 16.4V18a2.4 2.4 0 0 1-2.4 2.4h-1.6', 'M7.6 20.4H6A2.4 2.4 0 0 1 3.6 18v-1.6'];
icon('scan-qr-code', {
  family: 'code-scan',
  parts: [p('fr', [12, 12], { l: CORNERS }), p('q', [12, 12], { l: [rrect(7.4, 7.4, 3.6, 3.6, 0.8), rrect(13, 7.4, 3.6, 3.6, 0.8), rrect(7.4, 13, 3.6, 3.6, 0.8), 'M13.2 13.2h1.2v1.2', 'M16.6 16.6h.01'] })],
  concept: 'Viewfinder pinches in to lock focus on the code; the code gives a confirming pulse.',
  tracks: [t('fr', 0, e(120, { s: 0.9 }), k(380, 14)), t('q', 140, e(80, { s: 1.1 }), k(400, 14))],
  sound: [snd('digital', 'q:0', { f: 1980, d: 70, g: 0.2 })],
});
icon('scan-barcode', {
  family: 'code-scan',
  parts: [p('fr', [12, 12], { l: CORNERS }), p('bars', [12, 12], { l: ['M8 8v8', 'M11 8v8', 'M13 8v8', 'M16 8v8'] })],
  concept: 'Viewfinder locks on; a pass of the scanner makes each bar dip in sequence.',
  tracks: [t('fr', 0, e(120, { s: 0.9 }), k(380, 14)), t('bars', 120, e(120, { sy: 0.75 }), k(380, 15))],
  sound: [snd('digital', 'bars:0', { f: 2090, d: 90, g: 0.2 })],
});
icon('barcode', {
  family: 'code-scan',
  parts: [
    p('b1', [4, 12], { l: 'M4 5v14' }),
    p('b2', [7.2, 12], { s: rrect(6.8, 5, 0.8, 14, 0.2) }),
    p('b3', [10.4, 12], { l: 'M10.4 5v14' }),
    p('b4', [13, 12], { l: 'M13 5v14' }),
    p('b5', [16.2, 12], { s: rrect(15.8, 5, 0.8, 14, 0.2) }),
    p('b6', [19.8, 12], { l: 'M19.8 5v14' }),
  ],
  concept: 'A scanner pass travels across: each bar dips in turn, ending in a short beep.',
  tracks: [0, 1, 2, 3, 4, 5].map((i) => t('b' + (i + 1), i * 45, e(80, { sy: 0.7 }), k(420, 16))),
  sound: [snd('digital', 'b6:0+40', { f: 2090, d: 90, g: 0.22 })],
});
icon('link', {
  family: 'link',
  parts: [
    p('a', [12, 12], { l: 'M10.2 13.8a3.8 3.8 0 0 0 5.4 0l3.1-3.1a3.8 3.8 0 0 0-5.4-5.4l-1 1' }),
    p('b', [12, 12], { l: 'M13.8 10.2a3.8 3.8 0 0 0-5.4 0l-3.1 3.1a3.8 3.8 0 0 0 5.4 5.4l1-1' }),
  ],
  concept: 'The two links pull apart along their diagonal and snap back together with a small clink.',
  tracks: [t('a', 0, e(120, { x: 1, y: -1 }), k(460, 15)), t('b', 0, e(120, { x: -1, y: 1 }), k(460, 15))],
  sound: [snd('tick', 'a:0+40', { f: 3100, d: 50, g: 0.3 })],
});
icon('link-horizontal', {
  family: 'link',
  parts: [p('a', [7, 12], { l: 'M9 7H7.4a5 5 0 0 0 0 10H9' }), p('b', [17, 12], { l: 'M15 7h1.6a5 5 0 0 1 0 10H15' }), p('bar', [12, 12], { l: 'M8.4 12h7.2' })],
  concept: 'Link halves pull apart sideways and snap back onto the bar.',
  tracks: [t('a', 0, e(120, { x: -1.4 }), k(460, 15)), t('b', 0, e(120, { x: 1.4 }), k(460, 15))],
  sound: [snd('tick', 'a:0+40', { f: 3100, d: 50, g: 0.3 })],
});
