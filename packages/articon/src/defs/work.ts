/** Category 5 (dashboards, analytics, productivity) + 6 (content, CMS, media files). */
import { arc, circle, dot, e, hold, icon, k, p, polar, rrect, snd, t, n } from '../author/kit';
import { corner, inner, plain, type Base } from '../author/compose';
import { BOOK, BOOK_SHAPE, CALENDAR, DATABASE, FILE, FOLDER, FOLDER_PATH, IMAGE } from './bases';
import type { Track } from '../core/types';

const pops = (ids: string[], gap = 60, s = 0.82): Track[] => ids.map((id, i) => t(id, i * gap, e(80, { s }), k(420, 14)));

// ── layout ──────────────────────────────────────────────────────────────────
icon('layout-dashboard', {
  family: 'layout',
  parts: [p('a', [7.1, 8.2], { s: rrect(3.4, 3.4, 7.4, 9.6, 1.6) }), p('b', [16.9, 6.2], { s: rrect(13.2, 3.4, 7.4, 5.6, 1.6) }), p('c', [16.9, 16], { s: rrect(13.2, 11.4, 7.4, 9.2, 1.6) }), p('d', [7.1, 18], { s: rrect(3.4, 15.4, 7.4, 5.2, 1.6) })],
  concept: 'Dashboard widgets snap into place one after another, clockwise.',
  tracks: pops(['a', 'b', 'c', 'd']),
  sound: [0, 60, 120, 180].map((at, i) => snd('tick', at, { f: 2000 + i * 300, d: 30, g: 0.18 })),
});
icon('layout-grid', {
  family: 'layout',
  parts: [p('a', [7.1, 7.1], { s: rrect(3.4, 3.4, 7.4, 7.4, 1.6) }), p('b', [16.9, 7.1], { s: rrect(13.2, 3.4, 7.4, 7.4, 1.6) }), p('c', [7.1, 16.9], { s: rrect(3.4, 13.2, 7.4, 7.4, 1.6) }), p('d', [16.9, 16.9], { s: rrect(13.2, 13.2, 7.4, 7.4, 1.6) })],
  concept: 'Grid tiles pop in a diagonal wave from top-left to bottom-right.',
  tracks: [t('a', 0, e(80, { s: 0.82 }), k(420, 14)), t('b', 60, e(80, { s: 0.82 }), k(420, 14)), t('c', 60, e(80, { s: 0.82 }), k(420, 14)), t('d', 120, e(80, { s: 0.82 }), k(420, 14))],
  sound: [snd('tick', 0, { f: 2000, d: 30, g: 0.18 }), snd('tick', 60, { f: 2400, d: 30, g: 0.18 }), snd('tick', 120, { f: 2800, d: 30, g: 0.18 })],
});
icon('layout-list', {
  family: 'layout',
  parts: [
    p('r1', [12, 7.3], { s: rrect(3.4, 4.2, 6.2, 6.2, 1.4), l: ['M13 5.8h7.6', 'M13 9h5'] }),
    p('r2', [12, 16.7], { s: rrect(3.4, 13.6, 6.2, 6.2, 1.4), l: ['M13 15.2h7.6', 'M13 18.4h5'] }),
  ],
  concept: 'List rows slide in from the right, one after the other, and settle.',
  tracks: [t('r1', 0, e(120, { x: 2 }), k(360, 15)), t('r2', 70, e(120, { x: 2 }), k(360, 15))],
  sound: [snd('paper', 0, { d: 90, g: 0.18, f: 3600 })],
});
icon('layout-template', {
  family: 'layout',
  parts: [p('a', [12, 6.8], { s: rrect(3.4, 3.4, 17.2, 6.8, 1.6) }), p('b', [8, 16.6], { s: rrect(3.4, 12.6, 9.2, 8, 1.6) }), p('c', [17.8, 16.6], { s: rrect(15, 12.6, 5.6, 8, 1.6) })],
  concept: 'Template blocks drop into their slots — header first, then the two panels.',
  tracks: [t('a', 0, e(100, { y: -1.4 }), k(420, 14)), t('b', 80, e(100, { y: -1.4 }), k(420, 14)), t('c', 140, e(100, { y: -1.4 }), k(420, 14))],
  sound: [snd('tick', 'a:0', { f: 2000, d: 30, g: 0.18 }), snd('tick', 'b:0', { f: 2400, d: 30, g: 0.18 }), snd('tick', 'c:0', { f: 2800, d: 30, g: 0.18 })],
});
const FR = rrect(3.5, 3.5, 17, 17, 3);
icon('grid-2x2', {
  family: 'layout',
  parts: [p('fr', [12, 12], { s: FR }, [p('x', [12, 12], { d: ['M12 3.5v17', 'M3.5 12h17'] })])],
  concept: 'Grid dividers turn a quarter (90°, symmetric) and lock — the layout realigns.',
  tracks: [{ ...t('x', 0, e(420, { r: 90 }, 'mech')), sym: 90 }],
  sound: [snd('tick', 'x:0-20', { f: 2400, d: 35, g: 0.22 })],
});
icon('grid-3x3', {
  family: 'layout',
  parts: [p('fr', [12, 12], { s: FR }, [p('v', [12, 12], { d: ['M9.2 3.5v17', 'M14.8 3.5v17'] }), p('h', [12, 12], { d: ['M3.5 9.2h17', 'M3.5 14.8h17'] })])],
  concept: 'Columns, then rows, flex outward and snap back to the 3×3 grid.',
  tracks: [t('v', 0, e(110, { sx: 1.25 }), k(380, 14)), t('h', 90, e(110, { sy: 1.25 }), k(380, 14))],
  sound: [snd('tick', 'v:0', { f: 2200, d: 30, g: 0.2 }), snd('tick', 'h:0', { f: 2600, d: 30, g: 0.2 })],
});
icon('columns-2', {
  family: 'layout',
  parts: [p('fr', [12, 12], { s: FR }, [p('div', [12, 12], { d: 'M12 3.5v17' })])],
  concept: 'Column divider slides to rebalance the columns and springs back to centre.',
  tracks: [t('div', 0, e(130, { x: -2 }), k(260, 12))],
  sound: [snd('air', 0, { f: 1400, f2: 900, d: 120, g: 0.14 })],
});
icon('rows-2', {
  family: 'layout',
  parts: [p('fr', [12, 12], { s: FR }, [p('div', [12, 12], { d: 'M3.5 12h17' })])],
  concept: 'Row divider slides to rebalance the rows and springs back to centre.',
  tracks: [t('div', 0, e(130, { y: -2 }), k(260, 12))],
  sound: [snd('air', 0, { f: 1400, f2: 900, d: 120, g: 0.14 })],
});
icon('table', {
  family: 'table',
  parts: [p('fr', [12, 12], { s: rrect(3.4, 3.4, 17.2, 17.2, 2.4) }, [p('hd', [12, 9], { d: 'M3.4 9h17.2' }), p('rows', [12, 12], { d: ['M3.4 14.8h17.2', 'M9.6 9v11.6'] })])],
  concept: 'Header rule draws, then the row and column rules write in beneath it.',
  tracks: [t('hd', 0, e(50, { draw: 0 }, 'in'), e(200, {}, 'out')), t('rows', 140, e(50, { draw: 0 }, 'in'), e(280, {}, 'out'))],
  sound: [snd('tick', 'hd:1', { f: 2200, d: 30, g: 0.2 }), snd('tick', 'rows:1', { f: 2600, d: 30, g: 0.2 })],
});
icon('table-properties', {
  family: 'table',
  parts: [p('fr', [12, 12], { s: rrect(3.4, 3.4, 17.2, 17.2, 2.4) }, [p('hd', [12, 9], { d: ['M3.4 9h17.2', 'M15 3.4v17.2'] }), p('rows', [9, 14.8], { d: 'M3.4 14.8H15' })])],
  concept: 'Properties column draws, then a new row writes in.',
  tracks: [t('hd', 0, e(50, { draw: 0 }, 'in'), e(240, {}, 'out')), t('rows', 160, e(50, { draw: 0 }, 'in'), e(200, {}, 'out'))],
  sound: [snd('tick', 'hd:1', { f: 2200, d: 30, g: 0.2 }), snd('tick', 'rows:1', { f: 2600, d: 30, g: 0.2 })],
});
icon('kanban', {
  family: 'layout',
  parts: [p('a', [5.6, 3.4], { s: rrect(3.2, 3.4, 4.8, 11.6, 1.4) }), p('b', [12, 3.4], { s: rrect(9.6, 3.4, 4.8, 17.2, 1.4) }), p('c', [18.4, 3.4], { s: rrect(16, 3.4, 4.8, 7.8, 1.4) })],
  concept: 'Columns rebalance as a card moves across: one shortens, the next lengthens, and they settle.',
  tracks: [t('a', 0, e(130, { sy: 0.8 }), k(320, 13)), t('c', 80, e(130, { sy: 1.3 }), k(320, 13)), t('b', 40, e(110, { sy: 0.95 }), k(340, 14))],
  sound: [snd('paper', 0, { d: 90, g: 0.2, f: 3200 }), snd('tick', 'c:0', { f: 2400, d: 30, g: 0.18 })],
});
icon('app-window', {
  family: 'window',
  parts: [p('win', [12, 12], { s: rrect(2.6, 4, 18.8, 16, 2.4), d: ['M2.6 8.6h18.8', 'M6 6.3h.01', 'M8.8 6.3h.01'] })],
  concept: 'Window opens: it scales up from slightly smaller and settles.',
  tracks: [t('win', 0, e(70, { s: 0.88 }, 'in'), k(360, 14))],
  sound: [snd('air', 0, { f: 900, f2: 1800, d: 120, g: 0.16 })],
});
icon('app-window-mac', {
  family: 'window',
  parts: [p('win', [12, 12], { s: rrect(2.6, 4, 18.8, 16, 2.4) }, [p('d1', [6, 7.4], { d: dot(6, 7.4) }), p('d2', [8.8, 7.4], { d: dot(8.8, 7.4) }), p('d3', [11.6, 7.4], { d: dot(11.6, 7.4) })])],
  concept: 'Window opens and the three title-bar buttons pop in sequence.',
  tracks: [t('win', 0, e(70, { s: 0.9 }, 'in'), k(360, 14)), ...pops(['d1', 'd2', 'd3'], 50, 1.8).map((tr) => ({ ...tr, at: (tr.at ?? 0) + 120 }))],
  sound: [snd('air', 0, { f: 900, f2: 1800, d: 110, g: 0.14 }), snd('pop', 120, { f: 800, f2: 1100, d: 30, g: 0.14 }), snd('pop', 170, { f: 900, f2: 1240, d: 30, g: 0.14 }), snd('pop', 220, { f: 1000, f2: 1380, d: 30, g: 0.14 })],
});
icon('computer', {
  family: 'device',
  parts: [p('scr', [12, 13.6], { s: rrect(4.4, 3, 15.2, 10.6, 2), l: 'M12 13.6v2.6' }), p('kb', [12, 18.6], { s: rrect(3, 16.6, 18, 4, 1.4), d: ['M6.6 18.6h.01', 'M10.2 18.6h3.6', 'M17.4 18.6h.01'] })],
  concept: 'Keys press twice on the keyboard; the screen answers with a small nod.',
  tracks: [t('kb', 0, e(50, { sy: 0.9 }), k(500, 16)), t('scr', 120, e(90, { sy: 0.97 }), k(380, 14))],
  sound: [snd('click', 0, { f: 2600, g: 0.22 }), snd('click', 70, { f: 2800, g: 0.2 })],
});
icon('laptop', {
  family: 'device',
  parts: [p('base', [12, 18], { s: 'M2.4 18.2l1.6-3.4h16l1.6 3.4a1 1 0 0 1-.9 1.4H3.3a1 1 0 0 1-.9-1.4z' }), p('lid', [12, 14.8], { s: rrect(4.4, 4, 15.2, 10.8, 1.8) })],
  concept: 'Lid tips forward on its hinge and opens back up.',
  tracks: [t('lid', 0, e(140, { sy: 0.78 }), k(300, 13))],
  sound: [snd('click', 'lid:0', { f: 1800, g: 0.25 })],
});
icon('tablet', {
  family: 'device',
  parts: [p('tab', [12, 12], { s: rrect(4.6, 2.6, 14.8, 18.8, 2.4), d: 'M12 18h.01' })],
  concept: 'Tablet tilts in the hand and settles upright.',
  tracks: [t('tab', 0, e(140, { r: -8 }), k(260, 13))],
  sound: [snd('tick', 'tab:0', { f: 2000, d: 30, g: 0.18 })],
});
icon('smartphone', {
  family: 'device',
  parts: [p('ph', [12, 12], { s: rrect(6.4, 2.4, 11.2, 19.2, 2.4), d: 'M10.8 5.4h2.4' })],
  concept: 'Phone buzzes: a short, small sideways vibration, then still.',
  tracks: [t('ph', 0, e(40, { x: -0.5 }), e(40, { x: 0.5 }), e(40, { x: -0.5 }), e(40, { x: 0.4 }), k(500, 20))],
  sound: [snd('engine', 0, { f: 120, f2: 110, d: 170, g: 0.2 })],
});

// ── analytics ───────────────────────────────────────────────────────────────
const AXES = 'M3.6 3.6v14.8a2 2 0 0 0 2 2h14.8';
const grow = (ids: string[], gap = 60) => ids.map((id, i) => t(id, i * gap, e(50, { draw: 0 }, 'in'), e(260, {}, 'out')));
icon('chart-bar', {
  family: 'chart',
  parts: [p('ax', [12, 12], { l: AXES }), p('b1', [7.6, 8], { l: 'M7.6 8h7.6' }), p('b2', [7.6, 12], { l: 'M7.6 12h11' }), p('b3', [7.6, 16], { l: 'M7.6 16h4.4' })],
  concept: 'Bars grow out from the axis one after another; values stay truthful.',
  tracks: grow(['b1', 'b2', 'b3']),
  sound: [0, 60, 120].map((at, i) => snd('tick', at + 200, { f: 1800 + i * 400, d: 30, g: 0.18 })),
});
icon('chart-line', {
  family: 'chart',
  parts: [p('ax', [12, 12], { l: AXES }), p('ln', [12, 12], { l: 'M7.4 15.4l3.6-4.4 3.2 2.6 5.4-6.4' })],
  concept: 'Line draws along its path from first to last data point.',
  tracks: [t('ln', 0, e(50, { draw: 0 }, 'in'), e(480, {}, 'inOut'))],
  sound: [snd('digital', 'ln:1-60', { f: 880, n: [0, 4, 7], d: 50, g: 0.16 })],
});
icon('chart-pie', {
  family: 'chart',
  parts: [p('pie', [11, 13], { s: 'M11 13h8a8 8 0 1 1-8-8z' }), p('slice', [12.2, 11.8], { s: 'M13.2 10.8V3.6a7.2 7.2 0 0 1 7.2 7.2z' })],
  concept: 'The highlighted slice pulls further out from the pie and snaps back.',
  tracks: [t('slice', 0, e(130, { x: 1.2, y: -1.2 }), k(380, 13))],
  sound: [snd('tick', 'slice:0', { f: 2400, d: 35, g: 0.22 })],
});
icon('chart-area', {
  family: 'chart',
  parts: [p('ax', [12, 12], { l: AXES }), p('area', [12, 16.6], { s: 'M7.4 16.6v-4.4l3.6-3.6 3.6 2.6 4.8-4.6v10z' })],
  concept: 'Area rises from the baseline to its values and settles.',
  tracks: [t('area', 0, e(260, { sy: 0.25 }, 'in'), k(260, 14))],
  sound: [snd('air', 0, { f: 500, f2: 1400, d: 260, g: 0.16 })],
});
const COLS = { a: 'M6 20.4V13', b: 'M12 20.4V4.4', c: 'M18 20.4v-8' };
icon('chart-no-axes-column', {
  family: 'chart',
  parts: [p('a', [6, 20.4], { l: COLS.a }), p('b', [12, 20.4], { l: COLS.b }), p('c', [18, 20.4], { l: COLS.c })],
  concept: 'Columns grow up from the baseline one after another.',
  tracks: grow(['a', 'b', 'c']),
  sound: [0, 60, 120].map((at, i) => snd('tick', at + 200, { f: 1800 + i * 400, d: 30, g: 0.18 })),
});
icon('chart-no-axes-combined', {
  family: 'chart',
  parts: [
    p('bars', [12, 20.4], { l: ['M4.6 20.4v-3.2', 'M9.2 20.4v-6', 'M13.8 20.4v-4', 'M18.4 20.4v-7.6'] }),
    p('trend', [12, 8], { l: ['M4 11.4l5.2-4.6 4.4 2.6 6.2-6', 'M16.6 3.4h3.2v3.2'] }),
  ],
  concept: 'Bars grow, then the trend line draws over them with its arrow.',
  tracks: [t('bars', 0, e(50, { draw: 0 }, 'in'), e(260, {}, 'out')), t('trend', 160, e(50, { draw: 0 }, 'in'), e(360, {}, 'inOut'))],
  sound: [snd('digital', 'trend:1-40', { f: 880, n: [0, 4, 7], d: 50, g: 0.16 })],
});
icon('chart-no-axes-gantt', {
  family: 'chart',
  parts: [p('a', [6, 6], { l: 'M6 6h8' }), p('b', [9, 12], { l: 'M9 12h9.4' }), p('c', [4.6, 18], { l: 'M4.6 18h6' })],
  concept: 'Schedule bars extend from their start dates, one task after another.',
  tracks: grow(['a', 'b', 'c'], 80),
  sound: [snd('tick', 200, { f: 2000, d: 30, g: 0.18 }), snd('tick', 280, { f: 2400, d: 30, g: 0.18 }), snd('tick', 360, { f: 2800, d: 30, g: 0.18 })],
});
icon('chart-scatter', {
  family: 'chart',
  parts: [p('ax', [12, 12], { l: AXES }), ...[[8, 15.4], [10.8, 10.6], [14.4, 13.2], [17.6, 7.6], [18, 12.4]].map(([x, y], i) => p('d' + i, [x, y], { f: circle(x, y, 1.1) }))],
  concept: 'Data points pop onto the plot one by one.',
  tracks: pops(['d0', 'd1', 'd2', 'd3', 'd4'], 50, 0.2),
  sound: [0, 1, 2, 3, 4].map((i) => snd('pop', i * 50 + 40, { f: 600 + i * 90, f2: 900 + i * 90, d: 30, g: 0.14 })),
});
icon('chart-network', {
  family: 'chart',
  parts: [
    p('ax', [12, 12], { l: AXES }),
    p('edges', [12, 12], { l: ['M9.6 13.4l3.4-3', 'M15.4 9.6l2.2 4.2'] }),
    p('n1', [8.4, 14.6], { s: circle(8.4, 14.6, 1.6) }),
    p('n2', [14.2, 8.6], { s: circle(14.2, 8.6, 1.6) }),
    p('n3', [18.4, 15.6], { s: circle(18.4, 15.6, 1.6) }),
  ],
  concept: 'Nodes appear and the connections between them draw in.',
  tracks: [...pops(['n1', 'n2', 'n3'], 70, 0.4), t('edges', 120, e(50, { draw: 0 }, 'in'), e(280, {}, 'out'))],
  sound: [snd('pop', 0, { f: 600, f2: 800, d: 30, g: 0.16 }), snd('pop', 70, { f: 700, f2: 930, d: 30, g: 0.16 }), snd('pop', 140, { f: 800, f2: 1060, d: 30, g: 0.16 })],
});
icon('chart-spline', {
  family: 'chart',
  parts: [p('ax', [12, 12], { l: AXES }), p('ln', [12, 12], { l: 'M7.2 16.4c2.4 0 2.8-8 5.6-8s3 4.4 6.6 3.2' })],
  concept: 'Smooth curve draws through its data from left to right.',
  tracks: [t('ln', 0, e(50, { draw: 0 }, 'in'), e(480, {}, 'inOut'))],
  sound: [snd('digital', 'ln:1-60', { f: 880, n: [0, 5, 9], d: 50, g: 0.16 })],
});
icon('trending-up', {
  family: 'trend',
  parts: [p('ln', [12, 12], { l: 'M2.8 17.4l6.4-6.4 4 4 7.8-7.8' }), p('ar', [19, 9], { l: 'M15 7.2h6v6' })],
  concept: 'Trend line climbs as it draws; the arrowhead pushes forward up-right.',
  tracks: [t('ln', 0, e(50, { draw: 0 }, 'in'), e(380, {}, 'inOut')), t('ar', 320, e(90, { x: 1, y: -1 }), k(380, 13))],
  sound: [snd('digital', 'ar:0', { f: 660, n: [0, 4, 7], d: 50, g: 0.18 })],
});
icon('trending-down', {
  family: 'trend',
  parts: [p('ln', [12, 12], { l: 'M2.8 6.6l6.4 6.4 4-4 7.8 7.8' }), p('ar', [19, 15], { l: 'M15 16.8h6v-6' })],
  concept: 'Trend line falls as it draws; the arrowhead pushes forward down-right.',
  tracks: [t('ln', 0, e(50, { draw: 0 }, 'in'), e(380, {}, 'inOut')), t('ar', 320, e(90, { x: 1, y: 1 }), k(380, 13))],
  sound: [snd('digital', 'ar:0', { f: 880, n: [0, -3, -7], d: 50, g: 0.18 })],
});
icon('activity', {
  family: 'trend',
  parts: [p('ln', [12, 12], { l: 'M21.6 12h-3.6l-2.6 7.6L9.6 4.4 7 12H2.4' })],
  concept: 'Pulse trace sweeps across from right to left like a monitor.',
  tracks: [t('ln', 0, e(50, { draw: 0 }, 'in'), e(460, {}, 'inOut'))],
  sound: [snd('digital', 230, { f: 1320, d: 60, g: 0.2 })],
});
icon('gauge', {
  family: 'gauge',
  parts: [p('arc', [12, 14.6], { l: 'M4.6 18.6a8.6 8.6 0 1 1 14.8 0' }), p('needle', [12, 14.6], { l: 'M12 14.6l3.8-3.8' }), p('hub', [12, 14.6], { s: circle(12, 14.6, 1.4) })],
  concept: 'Needle sweeps back to zero, surges past its reading, and settles on it.',
  tracks: [t('needle', 0, e(160, { r: -95 }, 'inOut'), e(220, { r: 10 }), k(240, 11))],
  sound: [snd('tick', 'needle:0', { f: 1800, d: 30, g: 0.2 }), snd('tick', 'needle:1', { f: 2600, d: 30, g: 0.22 })],
});
icon('target', {
  family: 'target',
  parts: [p('o', [12, 12], { l: circle(12, 12, 9) }), p('m', [12, 12], { l: circle(12, 12, 5.6) }), p('c', [12, 12], { s: circle(12, 12, 2.2) })],
  concept: 'Bullseye: the centre takes the hit and the rings ripple outward in turn.',
  tracks: [t('c', 0, e(70, { s: 0.6 }, 'in'), k(420, 12)), t('m', 60, e(80, { s: 1.08 }), k(400, 14)), t('o', 120, e(80, { s: 1.05 }), k(400, 14))],
  sound: [snd('thud', 0, { f: 160, d: 70, g: 0.3 }), snd('wood', 10, { f: 700, d: 30, g: 0.2 })],
});
icon('crosshair', {
  family: 'target',
  parts: [p('ring', [12, 12], { l: circle(12, 12, 8.6) }), p('ticks', [12, 12], { l: ['M12 2v4.4', 'M12 17.6V22', 'M2 12h4.4', 'M17.6 12H22'] })],
  concept: 'Ticks pull inward as the crosshair tightens on its mark, then relax.',
  tracks: [t('ticks', 0, e(110, { s: 0.84 }), k(380, 13)), t('ring', 30, e(110, { s: 0.92 }), k(380, 13))],
  sound: [snd('click', 'ticks:0', { f: 2400, g: 0.22 })],
});
icon('sigma', {
  family: 'math',
  parts: [p('sg', [12, 12], { l: 'M18.4 6.6V4.4H5.6l6.4 7.6-6.4 7.6h12.8v-2.2' })],
  concept: 'Sigma writes itself in one continuous stroke.',
  tracks: [t('sg', 0, e(50, { draw: 0 }, 'in'), e(460, {}, 'inOut'))],
  sound: [snd('scratch', 0, { d: 340, g: 0.2, f: 5000 })],
});
icon('calculator', {
  family: 'math',
  parts: [
    p('calc', [12, 12], { s: rrect(4.6, 2.6, 14.8, 18.8, 2.4), d: rrect(7.6, 5.6, 8.8, 3.4, 0.8) }, [
      p('k1', [8.4, 13], { d: dot(8.4, 13) }), p('k2', [12, 13], { d: dot(12, 13) }), p('k3', [15.6, 13], { d: dot(15.6, 13) }),
      p('k4', [8.4, 17], { d: dot(8.4, 17) }), p('k5', [12, 17], { d: dot(12, 17) }), p('k6', [15.6, 17], { d: dot(15.6, 17) }),
    ]),
  ],
  concept: 'Keys are tapped in a quick sequence; each one presses and springs back.',
  tracks: pops(['k1', 'k5', 'k3', 'k6'], 70, 1.9),
  sound: [0, 70, 140, 210].map((at) => snd('click', at, { f: 2600, g: 0.18 })),
});
plain('database', DATABASE);
corner('database-zap', DATABASE, 'zap');
corner('database-backup', DATABASE, 'refresh', { s: 2.6 });
inner('file-chart-column', FILE, 'bars', { slot: [12, 15.2, 3] });
inner('file-chart-line', FILE, 'trend', { slot: [12, 15, 3] });
inner('file-spreadsheet', FILE, 'grid', { slot: [12, 14.8, 3.2] });
icon('presentation', {
  family: 'present',
  parts: [
    p('board', [12, 15.8], { l: 'M2.4 3.4h19.2', s: 'M3.8 3.4v10.4a2 2 0 0 0 2 2h12.4a2 2 0 0 0 2-2V3.4' }, [p('chart', [12, 9], { d: 'M7.4 11.8l3-3 2.4 2.4 4.2-4.2' })]),
    p('legs', [12, 18.4], { l: ['M12 15.8v2.6', 'M8.4 21l3.6-2.6 3.6 2.6'] }),
  ],
  concept: 'Chart on the board draws in as the presenter reveals the slide.',
  tracks: [t('chart', 0, e(50, { draw: 0 }, 'in'), e(420, {}, 'inOut')), t('board', 0, e(100, { sy: 0.97 }), k(380, 14))],
  sound: [snd('digital', 'chart:1-40', { f: 880, n: [0, 4, 7], d: 50, g: 0.16 })],
});
icon('projector', {
  family: 'present',
  parts: [
    p('body', [12, 13.4], { s: rrect(2.4, 9.4, 19.2, 8, 2.2), d: circle(16, 13.4, 2.4), l: ['M6 17.4l-1 3', 'M18 17.4l1 3'] }),
    p('rays', [16, 9], { l: ['M14.4 6.4l-1-2.4', 'M16 6v-2.6', 'M17.6 6.4l1-2.4'] }),
  ],
  concept: 'Lamp warms up: the beam rays extend from the lens as the fan hums.',
  tracks: [t('rays', 0, e(120, { s: 0.3 }, 'in'), k(320, 12)), t('body', 0, e(50, { y: 0.3 }), e(50, {}), k(500, 18))],
  sound: [snd('engine', 0, { f: 100, f2: 120, d: 280, g: 0.14 }), snd('click', 0, { f: 1800, g: 0.2 })],
});
icon('lectern', {
  family: 'present',
  parts: [
    p('stand', [12, 20.6], { l: ['M12 12.4v8.2', 'M7.6 20.6h8.8'] }),
    p('desk', [12, 12], { s: 'M4.6 10.8L18 6.6a1 1 0 0 1 1.3 1v3.8a1 1 0 0 1-1 1H5.6a1 1 0 0 1-1-1z' }),
  ],
  concept: 'Speaker sets their notes on the slanted desk; it dips and settles on its column.',
  tracks: [t('desk', 0, e(110, { y: 0.8, r: -3 }), k(360, 13))],
  sound: [snd('wood', 'desk:0', { f: 280, d: 70, g: 0.26 })],
});

// ── calendar ────────────────────────────────────────────────────────────────
plain('calendar', CALENDAR);
inner('calendar-check', CALENDAR, 'check');
inner('calendar-plus', CALENDAR, 'plus');
inner('calendar-x', CALENDAR, 'x', { slot: [12, 15.1, 2.8] });
corner('calendar-clock', CALENDAR, 'clock', { s: 3.2 });
icon('calendar-days', {
  family: 'calendar',
  parts: [
    p('cal', [12, 20.8], { s: rrect(3.5, 4.6, 17, 16.2, 2.4), d: 'M3.5 9.6h17' }, [
      p('rings', [12, 4.6], { l: ['M8 2.8v3.6', 'M16 2.8v3.6'] }),
      p('r1', [12, 13.4], { d: [dot(8, 13.4), dot(12, 13.4), dot(16, 13.4)] }),
      p('r2', [12, 17], { d: [dot(8, 17), dot(12, 17), dot(16, 17)] }),
    ]),
  ],
  concept: 'Rings tick as the page turns and the days fill in, row by row.',
  tracks: [t('rings', 0, e(100, { y: -1 }), k(400, 15)), t('r1', 80, e(70, { s: 0.3 }, 'in'), k(420, 13)), t('r2', 150, e(70, { s: 0.3 }, 'in'), k(420, 13))],
  sound: [snd('paper', 0, { d: 90, g: 0.24 }), snd('tick', 'r2:0', { f: 2400, d: 30, g: 0.16 })],
});

// ── lists ───────────────────────────────────────────────────────────────────
icon('list', {
  family: 'list',
  parts: [0, 1, 2].map((i) => p('r' + i, [12, 6 + i * 6], { l: [dot(4, 6 + i * 6), `M8.4 ${6 + i * 6}H20.4`] })),
  concept: 'List rows slide in from the right in a quick cascade.',
  tracks: [0, 1, 2].map((i) => t('r' + i, i * 50, e(110, { x: 1.8 }), k(380, 15))),
  sound: [snd('paper', 0, { d: 110, g: 0.18, f: 3800 })],
});
icon('list-check', {
  family: 'list',
  parts: [
    p('c1', [5.6, 6.4], { l: 'M3.4 6.6l1.6 1.6 3.2-3.2' }),
    p('c2', [5.6, 12.4], { l: 'M3.4 12.6l1.6 1.6 3.2-3.2' }),
    p('lines', [12, 12], { l: ['M11.4 6.6h9.2', 'M11.4 12.6h9.2', 'M3.6 18.4h17'] }),
  ],
  concept: 'Items get checked off one after the other.',
  tracks: [t('c1', 0, e(60, { draw: 0 }, 'in'), e(220, {}, 'out')), t('c2', 160, e(60, { draw: 0 }, 'in'), e(220, {}, 'out'))],
  sound: [snd('glass', 'c1:1-20', { f: 2600, d: 80, g: 0.24 }), snd('glass', 'c2:1-20', { f: 3100, d: 90, g: 0.24 })],
});
icon('list-todo', {
  family: 'list',
  parts: [
    p('b1', [6, 6.6], { s: rrect(3.4, 4, 5.2, 5.2, 1.2) }, [p('ck', [6, 6.6], { d: 'M4.8 6.7l1 1 1.6-1.8' })]),
    p('b2', [6, 17], { s: rrect(3.4, 14.4, 5.2, 5.2, 1.2) }),
    p('lines', [12, 12], { l: ['M12 6.6h8.6', 'M12 17h8.6'] }),
  ],
  concept: 'The first task is ticked; the next empty box pulses, waiting its turn.',
  tracks: [t('ck', 0, e(60, { draw: 0 }, 'in'), e(220, {}, 'out')), t('b2', 220, e(90, { s: 1.12 }), k(380, 13))],
  sound: [snd('glass', 'ck:1-20', { f: 2800, d: 90, g: 0.24 })],
});
icon('list-ordered', {
  family: 'list',
  parts: [
    p('n', [5, 12], { l: ['M4 4.4h1.2v4.2', 'M4 8.6h2.4', 'M4 14a1.3 1.3 0 0 1 2.4.6c0 1-2.4 1.6-2.4 3h2.6'] }),
    p('r1', [15, 6.4], { l: 'M10 6.4h10.4' }),
    p('r2', [15, 12], { l: 'M10 12h10.4' }),
    p('r3', [15, 17.6], { l: 'M10 17.6h10.4' }),
  ],
  concept: 'Ordered rows slide in from the right one by one, in sequence.',
  tracks: [t('r1', 0, e(110, { x: 1.8 }), k(380, 15)), t('r2', 50, e(110, { x: 1.8 }), k(380, 15)), t('r3', 100, e(110, { x: 1.8 }), k(380, 15))],
  sound: [snd('paper', 0, { d: 110, g: 0.18, f: 3800 })],
});
icon('list-plus', {
  family: 'list',
  parts: [p('lines', [3.6, 12], { l: ['M3.6 6h13', 'M3.6 12h13', 'M3.6 18h7.6'] }), p('pl', [18, 18], { l: 'M18 14.6v6.8M14.6 18h6.8' })],
  concept: 'Plus redraws and a new row grows into the list.',
  tracks: [t('pl', 0, e(70, { draw: 0 }, 'in'), e(280, {}, 'out')), t('lines', 60, e(100, { sx: 0.92 }), k(360, 14))],
  sound: [snd('pop', 'pl:1-60', { f: 560, f2: 980, d: 60, g: 0.3 })],
});
icon('workflow', {
  family: 'flow',
  parts: [p('a', [6.9, 6.9], { s: rrect(3.4, 3.4, 7, 7, 1.6) }), p('ln', [10, 15], { l: 'M6.9 10.4v3.4a2 2 0 0 0 2 2h4.7' }), p('b', [17.1, 17.1], { s: rrect(13.6, 13.6, 7, 7, 1.6) })],
  concept: 'First step pulses, the connector draws to the next step, which pops on arrival.',
  tracks: [t('a', 0, e(80, { s: 1.12 }), k(400, 13)), t('ln', 80, e(40, { draw: 0 }, 'in'), e(220, {}, 'out')), t('b', 300, e(80, { s: 1.15 }), k(400, 13))],
  sound: [snd('pop', 0, { f: 500, f2: 700, d: 40, g: 0.2 }), snd('pop', 300, { f: 700, f2: 980, d: 40, g: 0.22 })],
});
const NODE = (x: number, y: number) => circle(x, y, 2.3);
icon('git-branch', {
  family: 'git',
  parts: [p('main', [6, 12], { s: [NODE(6, 5.4), NODE(6, 18.6)], l: 'M6 7.7v8.6' }), p('br', [12, 12], { l: 'M18 8.9c0 4.4-3.2 7-9.6 7.6' }), p('n', [18, 6.6], { s: NODE(18, 6.6) })],
  concept: 'A branch draws out from the main line and its new commit pops.',
  tracks: [t('br', 0, e(40, { draw: 0 }, 'in'), e(300, {}, 'out')), t('n', 280, e(80, { s: 1.25 }), k(400, 13))],
  sound: [snd('pop', 'n:0', { f: 600, f2: 900, d: 50, g: 0.24 })],
});
icon('git-merge', {
  family: 'git',
  parts: [p('main', [6, 12], { s: [NODE(6, 5.4), NODE(6, 18.6)], l: 'M6 7.7v8.6' }), p('mg', [12, 12], { l: 'M6 7.7c0 3.8 4 6.3 9.4 6.3' }), p('n', [18, 14], { s: NODE(18, 14) })],
  concept: 'The merge line sweeps from the main branch into the target, which pulses as they join.',
  tracks: [t('mg', 0, e(40, { draw: 0 }, 'in'), e(300, {}, 'out')), t('n', 280, e(80, { s: 1.22 }), k(400, 13))],
  sound: [snd('digital', 'n:0', { f: 660, n: [0, 7], d: 55, g: 0.18 })],
});
icon('git-pull-request', {
  family: 'git',
  parts: [p('main', [6, 12], { s: [NODE(6, 5.4), NODE(6, 18.6)], l: 'M6 7.7v8.6' }), p('pr', [15, 9], { l: ['M18 16.3V9.2a3 3 0 0 0-3-3h-3.6', 'M13.8 3.6L11.2 6.2l2.6 2.6'] }), p('n', [18, 18.6], { s: NODE(18, 18.6) })],
  concept: 'The request arrow pulls toward the main branch and eases back — changes proposed.',
  tracks: [t('pr', 0, e(130, { x: -1.4 }), k(320, 13)), t('n', 60, e(80, { s: 1.15 }), k(400, 13))],
  sound: [snd('air', 0, { f: 1600, f2: 900, d: 120, g: 0.16 })],
});
icon('git-commit-horizontal', {
  family: 'git',
  parts: [p('ln', [12, 12], { l: ['M2.4 12h6.2', 'M15.4 12h6.2'] }), p('n', [12, 12], { s: circle(12, 12, 3.4) })],
  concept: 'Commit node pops onto the line, which extends out from it both ways.',
  tracks: [t('n', 0, e(80, { s: 0.6 }, 'in'), k(420, 12)), t('ln', 60, e(110, { sx: 0.6 }), k(380, 14))],
  sound: [snd('pop', 'n:0', { f: 520, f2: 800, d: 50, g: 0.26 })],
});

// ── folders ─────────────────────────────────────────────────────────────────
plain('folder', FOLDER);
inner('folder-plus', FOLDER, 'plus');
inner('folder-check', FOLDER, 'check');
inner('folder-git', FOLDER, 'commit', { slot: [12, 13.4, 3.4], tags: ['repository', 'github', 'gitlab'] });
corner('folder-search', FOLDER, 'search');
corner('folder-lock', FOLDER, 'lock', { s: 3.1 });
icon('folder-open', {
  family: 'folder',
  parts: [
    p('back', [12, 19.9], { l: 'M5.6 19.9H5.4A1.9 1.9 0 0 1 3.5 18V6.3a1.9 1.9 0 0 1 1.9-1.9h3.5a1.9 1.9 0 0 1 1.5.8l1.1 1.6h7.1a1.9 1.9 0 0 1 1.9 1.9v1.6' }),
    p('front', [4.4, 19.9], { s: 'M5.8 11.4a1.8 1.8 0 0 1 1.7-1.2h13.4a1.2 1.2 0 0 1 1.1 1.6l-2.4 6.9a1.8 1.8 0 0 1-1.7 1.2H5.4a1 1 0 0 1-1-1.3z' }),
  ],
  concept: 'Front cover swings open a little further and settles — contents revealed.',
  tracks: [t('front', 0, e(130, { sy: 0.82, x: 0.4 }), k(320, 13))],
  sound: [snd('paper', 0, { d: 120, g: 0.26, f: 2400 })],
});

// ── notebooks & books ───────────────────────────────────────────────────────
const NB = rrect(5, 2.8, 14.6, 18.4, 2.2);
const RINGS = ['M3 7h3.6', 'M3 12h3.6', 'M3 17h3.6'];
icon('notebook', {
  family: 'notebook',
  parts: [p('nb', [5, 12], { s: NB, d: 'M15.6 2.8v18.4' }, [p('rings', [4.8, 12], { l: RINGS })])],
  concept: 'Cover lifts on its spiral binding and falls back; the rings rattle.',
  tracks: [t('nb', 0, e(130, { sx: 0.88 }), k(320, 13)), t('rings', 40, e(60, { x: -0.6 }), k(500, 16))],
  sound: [snd('paper', 0, { d: 120, g: 0.26 }), snd('tick', 'rings:0', { f: 3000, d: 25, g: 0.14 })],
});
icon('notebook-tabs', {
  family: 'notebook',
  parts: [p('nb', [5, 12], { s: NB }, [p('rings', [4.8, 12], { l: RINGS })]), p('t1', [20.6, 7], { l: 'M19.6 7h2' }), p('t2', [20.6, 11], { l: 'M19.6 11h2' }), p('t3', [20.6, 15], { l: 'M19.6 15h2' })],
  concept: 'Index tabs flick out one after another and tuck back.',
  tracks: ['t1', 't2', 't3'].map((id, i) => t(id, i * 55, e(80, { x: 0.8 }), k(420, 14))),
  sound: [0, 55, 110].map((at) => snd('paper', at, { d: 40, g: 0.16, f: 3800 })),
});
icon('notebook-pen', {
  family: 'notebook',
  parts: [
    p('nb', [5, 12], { s: 'M13.8 2.8H7.2A2.2 2.2 0 0 0 5 5v14a2.2 2.2 0 0 0 2.2 2.2h10.2A2.2 2.2 0 0 0 19.6 19v-2.4' }, [p('rings', [4.8, 12], { l: RINGS })]),
    p('pen', [14, 14], { s: 'M19.2 3.8a1.9 1.9 0 0 1 2.7 2.7l-6.2 6.2-3.4.9.9-3.4z' }),
  ],
  concept: 'Pen writes a short note on the notebook page and lifts.',
  tracks: [t('pen', 0, e(80, { x: -0.8, y: 0.6 }), e(80, { x: 0.4 }), e(80, { x: -0.5, y: 0.5 }), k(320, 17))],
  sound: [snd('scratch', 'pen:0-40', { d: 230, g: 0.3 })],
});
plain('book', BOOK);
inner('book-plus', BOOK, 'plus');
inner('book-text', BOOK, 'text', { slot: [12.1, 9.8, 3.4] });
corner('book-search', BOOK, 'search', { shift: null });
icon('book-bookmark', {
  family: 'book',
  parts: [p('bk', [4.8, 21.6], { s: BOOK_SHAPE, l: 'M4.8 19.4a2.2 2.2 0 0 0 2.2 2.2h12.2v-4.4' }, [p('rib', [12, 3], { d: 'M10.4 3v7l2.2-1.6 2.2 1.6V3' })])],
  concept: 'Ribbon marker tugs down out of the book and springs back.',
  tracks: [t('rib', 0, e(110, { sy: 1.25 }), k(300, 11)), t('bk', 0, e(100, { r: -3 }), k(320, 14))],
  sound: [snd('paper', 0, { d: 80, g: 0.24, f: 3200 })],
});
const PAGE_L = 'M12 6.6C10.2 5 7.6 4.4 3.4 4.4v13.4c4.2 0 6.8.6 8.6 2.2';
const PAGE_R = 'M12 6.6c1.8-1.6 4.4-2.2 8.6-2.2v13.4c-4.2 0-6.8.6-8.6 2.2';
icon('book-open', {
  family: 'book',
  parts: [p('l', [12, 12], { s: PAGE_L }), p('r', [12, 12], { s: PAGE_R }), p('spine', [12, 12], { l: 'M12 6.6V20' })],
  concept: 'A page turns: the right page sweeps over the spine to the left in one fluid flip.',
  tracks: [{ ...t('r', 0, e(520, { sx: -1 }, 'inOut')), sym: -1 }],
  sound: [snd('paper', 120, { d: 260, g: 0.3, f: 2800, pan: [0.12, -0.12] })],
});
icon('book-open-check', {
  family: 'book',
  parts: [p('l', [12, 12], { s: PAGE_L }), p('r', [12, 12], { s: PAGE_R }, [p('ck', [16, 11], { d: 'M14.2 11.2l1.6 1.6 3-3' })]), p('spine', [12, 12], { l: 'M12 6.6V20' })],
  concept: 'Book opens to the right page and a check marks the chapter complete.',
  tracks: [t('l', 0, e(110, { sx: 0.92 }), k(340, 14)), t('ck', 80, e(60, { draw: 0 }, 'in'), e(260, {}, 'out'))],
  sound: [snd('paper', 0, { d: 100, g: 0.22 }), snd('glass', 'ck:1-30', { f: 2900, d: 100, g: 0.3 })],
});

// ── files ───────────────────────────────────────────────────────────────────
plain('file', FILE);
inner('file-text', FILE, 'text', { slot: [12, 14.6, 3.4] });
inner('file-plus', FILE, 'plus');
inner('file-check', FILE, 'check');
icon('file-minus', {
  family: 'file',
  parts: [p('doc', [12, 21.2], { s: 'M13.8 2.8H7.2A2.2 2.2 0 0 0 5 5v14a2.2 2.2 0 0 0 2.2 2.2h9.6A2.2 2.2 0 0 0 19 19V8z' }, [p('fold', [13.8, 8], { d: 'M13.8 2.8V7a1 1 0 0 0 1 1H19' }), p('g', [12, 14.6], { d: 'M9.2 14.6h5.6' })])],
  concept: 'Minus contracts to its centre and springs back as the page lifts slightly.',
  tracks: [t('doc', 0, e(120, { y: -0.9 }), k(330, 15)), t('g', 80, e(100, { sx: 0.15 }, 'in'), k(340, 17))],
  sound: [snd('paper', 0, { d: 80, g: 0.22 }), snd('pop', 'g:0', { f: 720, f2: 420, d: 60, g: 0.3 })],
});
inner('file-pen', FILE, 'pen', { slot: [12, 14.6, 3] });
inner('file-search', FILE, 'search', { slot: [12, 14.4, 3.2] });
inner('file-image', FILE, 'image', { slot: [12, 14.8, 3.2] });
inner('file-play', FILE, 'play', { slot: [12.4, 14.6, 2.8] });
inner('file-headphone', FILE, 'headphone', { slot: [12, 14.4, 3.2] });
inner('file-code', FILE, 'code', { slot: [12, 14.6, 3] });
inner('file-user', FILE, 'user', { slot: [12, 14.6, 3] });
inner('file-lock', FILE, 'lock', { slot: [12, 14.6, 3] });

// ── content & editing ───────────────────────────────────────────────────────
icon('newspaper', {
  family: 'content',
  parts: [p('np', [12, 20.6], { s: 'M6.6 3.4h11.8a2 2 0 0 1 2 2v13.2a2 2 0 0 1-2 2H4.6a2.2 2.2 0 0 1-2.2-2.2V9.4a1 1 0 0 1 1-1h3.2z', d: [rrect(9.6, 6.6, 7.6, 3.4, 0.6), 'M9.6 13.4h7.6', 'M9.6 16.8h5', 'M6.6 8.4v10'] })],
  concept: 'Newspaper is snapped open — a crisp flick — and settles flat.',
  tracks: [t('np', 0, e(80, { sy: 0.9 }), e(80, { sy: 1.03 }), k(380, 14))],
  sound: [snd('paper', 0, { d: 180, g: 0.32, f: 2600 })],
});
icon('highlighter', {
  family: 'write',
  parts: [
    p('mk', [10, 14], { s: 'M14.6 4.4a1.6 1.6 0 0 1 2.2 0l2.8 2.8a1.6 1.6 0 0 1 0 2.2l-7 7-5-5z', l: 'M7.6 11.4l-2.4 2.4 1.2 2 2 1.2 2.4-2.4' }),
    p('hl', [7, 20.4], { l: 'M3.4 20.4h7.4' }),
  ],
  concept: 'Highlighter swipes along the line, which draws in beneath its tip.',
  tracks: [t('mk', 0, e(90, { x: -1 }), e(200, { x: 1 }, 'inOut'), k(320, 15)), t('hl', 60, e(50, { draw: 0 }, 'in'), e(260, {}, 'inOut'))],
  sound: [snd('scratch', 60, { d: 240, g: 0.22, f: 3000 })],
});
icon('text-align-start', {
  family: 'text',
  parts: [p('a', [3.6, 6], { l: 'M3.6 6h16.8' }), p('b', [3.6, 12], { l: 'M3.6 12h10.4' }), p('c', [3.6, 18], { l: 'M3.6 18h13.6' })],
  concept: 'Lines slide in from the right and align flush to the left edge.',
  tracks: ['a', 'b', 'c'].map((id, i) => t(id, i * 50, e(110, { x: 2.2 }), k(380, 15))),
  sound: [snd('tick', 0, { f: 2400, d: 25, g: 0.16 })],
});
icon('text-cursor', {
  family: 'text',
  parts: [p('ib', [12, 12], { l: ['M12 4.8v14.4', 'M8.8 3.6c1.4 0 2.6.4 3.2 1.2.6-.8 1.8-1.2 3.2-1.2', 'M8.8 20.4c1.4 0 2.6-.4 3.2-1.2.6.8 1.8 1.2 3.2 1.2'] })],
  concept: 'I-beam cursor blinks once — a slow dip, never a rapid flash.',
  tracks: [t('ib', 0, e(120, { o: 0.15 }, 'inOut'), hold(80, { o: 0.15 }), e(160, {}, 'inOut'))],
  sound: [snd('tick', 0, { f: 2800, d: 20, g: 0.14 })],
});
icon('letter-h', {
  family: 'text',
  parts: [p('up', [12, 12], { l: ['M5.6 4.4v15.2', 'M18.4 4.4v15.2'] }), p('bar', [12, 12], { l: 'M5.6 12h12.8' })],
  concept: 'Heading crossbar redraws between the two uprights.',
  tracks: [t('bar', 0, e(60, { draw: 0 }, 'in'), e(260, {}, 'out')), t('up', 0, e(100, { sy: 1.06 }), k(380, 14))],
  sound: [snd('tick', 'bar:1', { f: 2600, d: 30, g: 0.2 })],
});
const QB = (x: number) => rrect(x, 11.6, 6.2, 6.6, 1.6);
const QT = (x: number) => `M${x} 14V13c0-4 1.6-6.6 5.4-8`;
icon('quote', {
  family: 'text',
  parts: [p('a', [6.1, 15], { s: QB(3), l: QT(3) }), p('b', [16.9, 15], { s: QB(13.8), l: QT(13.8) })],
  concept: 'The two quote marks hop in turn, like speech beginning.',
  tracks: [t('a', 0, e(100, { y: -1.4 }), k(420, 14)), t('b', 90, e(100, { y: -1.4 }), k(420, 14))],
  sound: [snd('pop', 0, { f: 500, f2: 700, d: 40, g: 0.2 }), snd('pop', 90, { f: 600, f2: 840, d: 40, g: 0.2 })],
});
icon('text-quote', {
  family: 'text',
  parts: [p('bar', [3.8, 12], { l: 'M3.8 5v14' }), p('lines', [8, 12], { l: ['M8.2 6.4h12.2', 'M8.2 12h12.2', 'M8.2 17.6h8'] })],
  concept: 'Quoted lines write in beside the rule, top to bottom.',
  tracks: [t('lines', 0, e(50, { draw: 0 }, 'in'), e(440, {}, 'lin')), t('bar', 0, e(100, { sy: 0.9 }), k(360, 14))],
  sound: [snd('scratch', 0, { d: 300, g: 0.2, f: 5000 })],
});

// ── images ──────────────────────────────────────────────────────────────────
plain('image', IMAGE);
corner('image-plus', IMAGE, 'plus');
corner('image-minus', IMAGE, 'minus');
corner('image-down', IMAGE, 'arrow-down');
corner('image-up', IMAGE, 'arrow-up');
corner('image-play', IMAGE, 'play', { s: 2.6 });
corner('image-sparkles', IMAGE, 'sparkle', { s: 3 });
icon('images', {
  family: 'image',
  parts: [
    p('back', [14, 10], { l: 'M6.4 4.6V4.4A2 2 0 0 1 8.4 2.4h11.2a2 2 0 0 1 2 2v11.2a2 2 0 0 1-2 2h-.2' }),
    p('front', [10, 14], { s: rrect(2.4, 6.4, 15.2, 15.2, 2.2), d: ['M2.8 18l4.2-4.2a1.6 1.6 0 0 1 2.3 0l5.4 5.4', circle(7.6, 11.2, 1.4)] }),
  ],
  concept: 'Front photo shuffles down-left off the stack and settles back on top.',
  tracks: [t('front', 0, e(140, { x: -1, y: 1, r: -3 }), k(320, 14)), t('back', 40, e(120, { x: 0.6, y: -0.6 }), k(320, 14))],
  sound: [snd('paper', 0, { d: 110, g: 0.26, f: 3000 })],
});
icon('gallery-horizontal', {
  family: 'image',
  parts: [p('sides', [12, 12], { l: ['M2.6 5v14', 'M21.4 5v14'] }), p('card', [12, 12], { s: rrect(6.4, 3.6, 11.2, 16.8, 2) })],
  concept: 'Carousel swipes: the card slides left toward the next item and springs back.',
  tracks: [t('card', 0, e(150, { x: -2.2 }), k(260, 14))],
  sound: [snd('air', 0, { f: 1800, f2: 900, d: 130, g: 0.18, pan: [0.1, -0.1] })],
});
icon('gallery-vertical', {
  family: 'image',
  parts: [p('sides', [12, 12], { l: ['M5 2.6h14', 'M5 21.4h14'] }), p('card', [12, 12], { s: rrect(3.6, 6.4, 16.8, 11.2, 2) })],
  concept: 'Feed scrolls: the card slides up toward the next item and springs back.',
  tracks: [t('card', 0, e(150, { y: -2.2 }), k(260, 14))],
  sound: [snd('air', 0, { f: 1800, f2: 900, d: 130, g: 0.18 })],
});
export const CAMERA: Base = {
  family: 'camera',
  parts: [p('body', [12, 13.4], { s: 'M3 8.6a2 2 0 0 1 2-2h2l1.6-2.4h6.8l1.6 2.4h2a2 2 0 0 1 2 2v9.8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' }, [p('lens', [12, 13.2], { d: circle(12, 13.2, 3.6) })])],
  root: 'body',
  act: {
    concept: 'Shutter fires: the aperture snaps closed and reopens; the body stays stable.',
    tracks: [t('lens', 0, e(60, { s: 0.45 }, 'in'), hold(40, { s: 0.45 }), k(460, 15))],
    sound: [snd('click', 0, { f: 2600, g: 0.4 }), snd('click', 'lens:1', { f: 2000, g: 0.32 })],
  },
  ack: { concept: 'Shutter blinks.', tracks: [t('lens', 0, e(60, { s: 0.6 }, 'in'), k(460, 15))], sound: [] },
};
plain('camera', CAMERA);
icon('clapperboard', {
  family: 'video',
  parts: [
    p('board', [12, 20.6], { s: rrect(3, 10, 18, 10.6, 1.8), d: 'M3 13.6h18' }),
    p('arm', [3.2, 9.4], { s: 'M3.2 9.4l-.6-2.2a1.4 1.4 0 0 1 1-1.7l13.8-3.7a1.4 1.4 0 0 1 1.7 1l.6 2.2z', d: ['M7.6 4.6l2.4 3.2', 'M12.6 3.3L15 6.5'] }),
  ],
  concept: 'Clapper arm lifts on its hinge and snaps shut — action!',
  tracks: [t('arm', 0, e(150, { r: -16 }), hold(50, { r: -16 }), e(80, {}, 'in'), k(600, 24))],
  sound: [snd('wood', 'arm:2', { f: 1100, d: 30, g: 0.45 }), snd('click', 'arm:2', { f: 3000, g: 0.25 })],
});
icon('film', {
  family: 'video',
  parts: [p('strip', [12, 12], { s: rrect(4, 2.6, 16, 18.8, 2), d: ['M8 2.6v18.8', 'M16 2.6v18.8', 'M4 7.4h4', 'M4 12h4', 'M4 16.6h4', 'M16 7.4h4', 'M16 12h4', 'M16 16.6h4', 'M8 12h8'] })],
  concept: 'Film strip advances a frame with a sprocket jolt and settles.',
  tracks: [t('strip', 0, e(80, { y: 1.2 }, 'in'), k(520, 18))],
  sound: [snd('click', 0, { f: 2000, g: 0.25 }), snd('engine', 0, { f: 180, f2: 200, d: 120, g: 0.1 })],
});
icon('videotape', {
  family: 'video',
  parts: [
    p('tape', [12, 12], { s: rrect(2.4, 4.6, 19.2, 14.8, 2.2), d: [rrect(5.4, 7.6, 13.2, 6.6, 1.4), 'M7.2 19.4l1.4-2.6h6.8l1.4 2.6'] }, [
      p('r1', [8.8, 10.9], { d: [circle(8.8, 10.9, 1.6)] }),
      p('r2', [15.2, 10.9], { d: [circle(15.2, 10.9, 1.6)] }),
    ]),
  ],
  concept: 'Cassette reels wind together and the tape body gives a small mechanical shudder.',
  tracks: [t('r1', 0, e(120, { s: 1.25 }), k(400, 13)), t('r2', 40, e(120, { s: 0.8 }), k(400, 13)), t('tape', 0, e(50, { x: 0.3 }), e(50, {}), k(500, 18))],
  sound: [snd('engine', 0, { f: 160, f2: 190, d: 260, g: 0.1 }), snd('click', 0, { f: 1800, g: 0.2 })],
});
