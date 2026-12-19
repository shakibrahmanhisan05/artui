/**
 * Shared bases (objects & containers) reused by modifier families.
 * Grid: 24u, stroke 1.75, live area 2–22, container radius 2–3.2, articulation gap ≈1.25u.
 */
import { circle, e, hold, k, p, rrect, snd, scallop, t, poly, polar } from '../author/kit';
import type { Base } from '../author/compose';

const octagon = () => poly(Array.from({ length: 8 }, (_, i) => polar(12, 12, 9.4, 22.5 + i * 45)), true);

export const CIRCLE: Base = {
  family: 'circle',
  parts: [p('c', [12, 12], { s: circle(12, 12, 9) })],
  root: 'c',
  act: { concept: '', tracks: [], sound: [] },
  slot: [12, 12, 3.6],
};

export const SQUARE: Base = {
  family: 'square',
  parts: [p('sq', [12, 12], { s: rrect(3.5, 3.5, 17, 17, 3.2) })],
  root: 'sq',
  act: { concept: '', tracks: [], sound: [] },
  slot: [12, 12, 3.6],
};

export const SHIELD: Base = {
  family: 'shield',
  parts: [p('sh', [12, 21], { s: 'M12 2.9c2.4 1.5 4.7 2.2 7.1 2.4v6c0 4.7-2.9 8.1-7.1 9.9-4.2-1.8-7.1-5.2-7.1-9.9v-6C7.3 5.1 9.6 4.4 12 2.9z' })],
  root: 'sh',
  act: {
    concept: 'Shield lifts and braces, landing with a firm metallic settle.',
    tracks: [t('sh', 0, e(130, { y: -1.3, s: 1.03 }), k(320, 13))],
    sound: [snd('metal', 'sh:0+40', { f: 520, d: 170, g: 0.26 })],
  },
  ack: {
    concept: 'Shield lifts slightly as if raised.',
    tracks: [t('sh', 0, e(120, { y: -0.9 }), k(320, 14))],
    sound: [snd('metal', 'sh:0', { f: 560, d: 110, g: 0.18 })],
  },
  slot: [12, 11.7, 3.2],
};

export const SEAL: Base = {
  family: 'badge',
  parts: [p('seal', [12, 12], { s: scallop(12, 12, 8.3, 10, 0.62) })],
  root: 'seal',
  act: {
    concept: 'Seal turns one scallop like a stamp being pressed, locking on its symmetry.',
    tracks: [{ ...t('seal', 0, e(120, { s: 0.94, r: 6 }, 'in'), e(340, { r: 36 }, 'mech')), sym: 36 }],
    sound: [snd('tick', 'seal:0', { f: 1900, d: 45, g: 0.35 }), snd('tick', 'seal:1-30', { f: 2300, d: 45, g: 0.3 })],
  },
  ack: {
    concept: 'Seal rotates one scallop and locks.',
    tracks: [{ ...t('seal', 0, e(380, { r: 36 }, 'mech')), sym: 36 }],
    sound: [snd('tick', 'seal:0-40', { f: 2100, d: 40, g: 0.25 })],
  },
  slot: [12, 12, 3.3],
};

export const TRIANGLE: Base = {
  family: 'triangle',
  parts: [p('tri', [12, 20.3], { s: 'M10.2 4.4a2.1 2.1 0 0 1 3.6 0l7.4 12.8a2.1 2.1 0 0 1-1.8 3.1H4.6a2.1 2.1 0 0 1-1.8-3.1z' })],
  root: 'tri',
  act: { concept: '', tracks: [], sound: [] },
  ack: {
    concept: 'Warning sign braces from its base.',
    tracks: [t('tri', 0, e(90, { sy: 0.93 }, 'in'), k(420, 13))],
    sound: [],
  },
  slot: [12, 13.7, 3.6],
};

export const OCTAGON: Base = {
  family: 'octagon',
  parts: [p('oct', [12, 12], { s: octagon() })],
  root: 'oct',
  act: { concept: '', tracks: [], sound: [] },
  ack: { concept: 'Stop sign presses in firmly.', tracks: [t('oct', 0, e(90, { s: 0.93 }, 'in'), k(420, 14))], sound: [] },
  slot: [12, 12, 3.6],
};

const FILE_BODY = 'M13.8 2.8H7.2A2.2 2.2 0 0 0 5 5v14a2.2 2.2 0 0 0 2.2 2.2h9.6A2.2 2.2 0 0 0 19 19V8z';
export const FILE: Base = {
  family: 'file',
  parts: [p('doc', [12, 21.2], { s: FILE_BODY }, [p('fold', [13.8, 8], { d: 'M13.8 2.8V7a1 1 0 0 0 1 1H19' })])],
  root: 'doc',
  act: {
    concept: 'Page lifts off the desk and the corner fold flicks.',
    tracks: [t('doc', 0, e(120, { y: -1.1 }), k(320, 14)), t('fold', 50, e(110, { s: 0.7 }), k(300, 12))],
    sound: [snd('paper', 'doc:0-60', { d: 110, g: 0.35 })],
  },
  ack: {
    concept: 'Page lifts slightly.',
    tracks: [t('doc', 0, e(120, { y: -0.9 }), k(330, 15))],
    sound: [snd('paper', 'doc:0-60', { d: 80, g: 0.22 })],
  },
  slot: [12, 14.6, 3.1],
  badgeShift: 'translate(-1.4 0)',
};
export const FILE_PATH = FILE_BODY;

export const FOLDER_PATH =
  'M3.5 18V6.3a1.9 1.9 0 0 1 1.9-1.9h3.5a1.9 1.9 0 0 1 1.5.8l1.1 1.6h7.1a1.9 1.9 0 0 1 1.9 1.9V18a1.9 1.9 0 0 1-1.9 1.9H5.4A1.9 1.9 0 0 1 3.5 18z';
export const FOLDER: Base = {
  family: 'folder',
  parts: [p('fd', [12, 19.9], { s: FOLDER_PATH })],
  root: 'fd',
  act: {
    concept: 'Folder hops as it receives something and settles on its base.',
    tracks: [t('fd', 0, e(110, { y: -1.2, sy: 1.03 }), e(90, { sy: 0.95 }, 'in'), k(380, 14))],
    sound: [snd('paper', 'fd:0', { d: 90, g: 0.3, f: 2600 }), snd('rubber', 'fd:1', { f: 190, d: 60, g: 0.25 })],
  },
  ack: {
    concept: 'Folder gives a small hop.',
    tracks: [t('fd', 0, e(110, { y: -0.9 }), k(340, 14))],
    sound: [],
  },
  slot: [12, 13.3, 3],
  badgeShift: 'translate(-1.2 -.4)',
};

export const CLIPBOARD: Base = {
  family: 'clipboard',
  parts: [
    p('board', [12, 21.4], { s: 'M15.4 4.4h1.6a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2h1.6' }, [
      p('clip', [12, 6], { s: rrect(8.6, 2.6, 6.8, 3.6, 1.2) }),
    ]),
  ],
  root: 'board',
  act: {
    concept: 'Clip lifts and snaps down onto the board.',
    tracks: [t('clip', 0, e(100, { y: -1.4 }), e(80, {}, 'in'), k(520, 20))],
    sound: [snd('click', 'clip:1', { f: 2600, g: 0.4 })],
  },
  ack: {
    concept: 'Clip snaps once.',
    tracks: [t('clip', 0, e(90, { y: -1 }), e(70, {}, 'in'), k(520, 20))],
    sound: [snd('click', 'clip:1', { f: 2600, g: 0.3 })],
  },
  slot: [12, 13.9, 3],
};

export const CALENDAR: Base = {
  family: 'calendar',
  parts: [
    p('cal', [12, 20.8], { s: rrect(3.5, 4.6, 17, 16.2, 2.4), d: 'M3.5 9.6h17' }, [p('rings', [12, 4.6], { l: ['M8 2.8v3.6', 'M16 2.8v3.6'] })]),
  ],
  root: 'cal',
  act: {
    concept: 'Binding rings lift as a page turns, then the calendar settles.',
    tracks: [t('rings', 0, e(110, { y: -1.2 }), k(380, 14)), t('cal', 60, e(100, { sy: 0.97 }, 'in'), k(400, 15))],
    sound: [snd('paper', 'rings:0', { d: 120, g: 0.32, f: 3000 })],
  },
  ack: {
    concept: 'Binding rings tick up.',
    tracks: [t('rings', 0, e(100, { y: -1 }), k(400, 15))],
    sound: [snd('paper', 'rings:0', { d: 80, g: 0.2 })],
  },
  slot: [12, 15.1, 2.9],
  badgeShift: 'translate(-1 -.4)',
};

export const BOOKMARK: Base = {
  family: 'bookmark',
  parts: [p('bm', [12, 3], { s: 'M6.2 4.6A1.6 1.6 0 0 1 7.8 3h8.4a1.6 1.6 0 0 1 1.6 1.6v15.9a.6.6 0 0 1-1 .5L12 17.2 7.2 21a.6.6 0 0 1-1-.5z' })],
  root: 'bm',
  act: {
    concept: 'Ribbon dips as it is placed between pages and settles.',
    tracks: [t('bm', 0, e(110, { sy: 1.09 }), k(330, 11))],
    sound: [snd('paper', 'bm:0-40', { d: 70, g: 0.3, f: 3600 })],
  },
  ack: { concept: 'Ribbon dips slightly.', tracks: [t('bm', 0, e(110, { sy: 1.06 }), k(330, 12))], sound: [] },
  slot: [12, 9.6, 2.7],
};

export const CLOUD_PATH = 'M17.2 19.2H7.4a4.6 4.6 0 0 1-.9-9.1 6 6 0 0 1 11.6 1.3 3.9 3.9 0 0 1-.9 7.8z';
export const CLOUD: Base = {
  family: 'cloud',
  parts: [p('cl', [12, 14], { s: CLOUD_PATH })],
  root: 'cl',
  act: {
    concept: 'Cloud drifts a short way on the breeze and floats back.',
    tracks: [t('cl', 0, e(280, { x: 1.3, y: -0.3 }, 'inOut'), k(110, 9.5))],
    sound: [snd('air', 0, { f: 500, f2: 900, d: 260, g: 0.22, pan: [-0.05, 0.12] })],
  },
  ack: { concept: 'Cloud bobs gently.', tracks: [t('cl', 0, e(160, { y: -0.8 }, 'inOut'), k(200, 12))], sound: [] },
  slot: [12.3, 14.4, 2.6],
};

export const MSG_CIRCLE_PATH = 'M12 3.5a8.5 8.5 0 1 1-3.9 16.1l-4.4 1.1 1.2-4.2A8.5 8.5 0 0 1 12 3.5z';
export const MSG_CIRCLE: Base = {
  family: 'message',
  parts: [p('mb', [4.2, 20.2], { s: MSG_CIRCLE_PATH })],
  root: 'mb',
  act: {
    concept: 'Speech bubble pops up from its tail and settles.',
    tracks: [t('mb', 0, e(110, { s: 1.07 }), k(330, 11))],
    sound: [snd('pop', 'mb:0-40', { f: 420, f2: 760, d: 70, g: 0.34 })],
  },
  ack: { concept: 'Bubble swells slightly from its tail.', tracks: [t('mb', 0, e(100, { s: 1.04 }), k(340, 13))], sound: [] },
  slot: [12, 12, 3.1],
};
export const MSG_SQUARE_PATH = 'M3.6 6.1a2 2 0 0 1 2-2h12.8a2 2 0 0 1 2 2v9.2a2 2 0 0 1-2 2H9.1l-4 3.3a.9.9 0 0 1-1.5-.7z';
export const MSG_SQUARE: Base = {
  family: 'message',
  parts: [p('mb', [4.4, 20.4], { s: MSG_SQUARE_PATH })],
  root: 'mb',
  act: {
    concept: 'Message card pops from its tail and settles.',
    tracks: [t('mb', 0, e(110, { s: 1.07 }), k(330, 11))],
    sound: [snd('pop', 'mb:0-40', { f: 460, f2: 800, d: 70, g: 0.34 })],
  },
  ack: { concept: 'Message card swells slightly.', tracks: [t('mb', 0, e(100, { s: 1.04 }), k(340, 13))], sound: [] },
  slot: [12, 10.7, 2.8],
};

export const MAIL: Base = {
  family: 'mail',
  parts: [p('env', [12, 19], { s: rrect(2.8, 5, 18.4, 14, 2.4) }, [p('flap', [12, 5.6], { d: 'M3.6 6.8l8.4 6 8.4-6' })])],
  root: 'env',
  act: {
    concept: 'Envelope flap opens upward, holds a beat, and folds closed with a soft paper tap.',
    tracks: [t('flap', 0, e(170, { sy: -0.5 }, 'out'), hold(90, { sy: -0.5 }), e(150, {}, 'in'), k(500, 22)), t('env', 330, e(60, { sy: 0.97 }, 'in'), k(420, 16))],
    sound: [snd('paper', 'flap:0-120', { d: 110, g: 0.3 }), snd('paper', 'flap:2', { d: 60, g: 0.28, f: 2400 })],
  },
  ack: {
    concept: 'Flap lifts slightly and closes.',
    tracks: [t('flap', 0, e(140, { sy: 0.35 }, 'out'), k(420, 18))],
    sound: [snd('paper', 'flap:0', { d: 70, g: 0.2 })],
  },
  slot: [12, 13.4, 2.6],
  badgeShift: 'translate(-1 -1)',
};

export const PACKAGE: Base = {
  family: 'package',
  parts: [
    p('box', [12, 21.4], {
      s: 'M12 2.6l8.2 4.5v9.8L12 21.4l-8.2-4.5V7.1z',
      d: ['M3.9 7.2L12 11.7l8.1-4.5', 'M12 11.7v9.6', 'M7.9 4.8l8.2 4.6'],
    }),
  ],
  root: 'box',
  act: {
    concept: 'Package is lifted and set down with one weighty bounce.',
    tracks: [t('box', 0, e(120, { y: -1.8 }), e(110, {}, 'in'), e(70, { sy: 0.94, sx: 1.03 }), k(420, 15))],
    sound: [snd('thud', 'box:1', { f: 120, d: 110, g: 0.45 })],
  },
  ack: {
    concept: 'Package bumps down once.',
    tracks: [t('box', 0, e(100, { y: -1 }), e(90, {}, 'in'), k(450, 16))],
    sound: [snd('thud', 'box:1', { f: 130, d: 80, g: 0.3 })],
  },
  badgeShift: 'translate(-1.4 -.8)',
};

export const CARD: Base = {
  family: 'credit-card',
  parts: [p('card', [12, 12], { s: rrect(2.6, 5, 18.8, 14, 2.4), d: ['M2.6 9.4h18.8', 'M6.3 15h3.2'] })],
  root: 'card',
  act: {
    concept: 'Card swipes to the right through a reader and slides back.',
    tracks: [t('card', 0, e(170, { x: 1.8 }, 'out'), k(260, 15))],
    sound: [snd('air', 0, { f: 1800, f2: 3200, d: 110, g: 0.25, pan: [-0.1, 0.2] })],
  },
  ack: { concept: 'Card slides a little.', tracks: [t('card', 0, e(140, { x: 1 }), k(300, 16))], sound: [] },
  badgeShift: 'translate(-1.2 -1.2)',
};

export const PIN_PATH = 'M12 21.3c-3.4-3.3-6.6-7-6.6-11a6.6 6.6 0 1 1 13.2 0c0 4-3.2 7.7-6.6 11z';
export const PIN: Base = {
  family: 'map-pin',
  parts: [p('pin', [12, 21.3], { s: PIN_PATH, d: circle(12, 10.3, 2.4) })],
  root: 'pin',
  act: {
    concept: 'Pin lifts, drops a few units onto the map, and settles with a tiny elastic squash.',
    tracks: [t('pin', 0, e(130, { y: -2.6 }), e(120, {}, 'in'), e(60, { sy: 0.9, sx: 1.05 }), k(420, 14))],
    sound: [snd('wood', 'pin:1', { f: 640, d: 55, g: 0.4 })],
  },
  ack: {
    concept: 'Pin bobs down onto its point.',
    tracks: [t('pin', 0, e(110, { y: -1.4 }), e(100, {}, 'in'), k(450, 15))],
    sound: [snd('wood', 'pin:1', { f: 640, d: 45, g: 0.25 })],
  },
  slot: [12, 10.3, 2.5],
  badgeShift: 'translate(-1.6 0)',
};

export const MONITOR: Base = {
  family: 'monitor',
  parts: [p('scr', [12, 20.4], { s: rrect(2.8, 3.6, 18.4, 12.8, 2.2), l: ['M12 16.4v3.8', 'M8.2 20.4h7.6'] })],
  root: 'scr',
  act: {
    concept: 'Display tilts back on its stand and rights itself.',
    tracks: [t('scr', 0, e(140, { sy: 0.95, y: -0.3 }), k(300, 13))],
    sound: [snd('click', 0, { f: 2000, g: 0.25 }), snd('digital', 60, { f: 660, n: [0, 7], d: 60, g: 0.2 })],
  },
  ack: { concept: 'Display gives a small nod.', tracks: [t('scr', 0, e(120, { sy: 0.96 }), k(320, 14))], sound: [] },
  slot: [12, 10, 2.8],
};

export const LENS: Base = {
  family: 'search',
  parts: [p('lens', [10.6, 10.6], { s: circle(10.6, 10.6, 6.8), l: 'M15.6 15.6l4.8 4.8' })],
  root: 'lens',
  act: {
    concept: 'Lens makes one purposeful scanning arc; the handle follows rigidly.',
    tracks: [t('lens', 0, e(160, { x: -1.1, y: -0.6 }, 'inOut'), e(190, { x: 1, y: 0.3 }, 'inOut'), k(240, 15))],
    sound: [snd('glass', 'lens:1', { f: 3200, d: 70, g: 0.28, pan: [-0.1, 0.1] })],
  },
  ack: { concept: 'Lens tilts briefly.', tracks: [t('lens', 0, e(120, { r: -8 }), k(300, 13))], sound: [] },
  slot: [10.6, 10.6, 3],
};

export const IMAGE: Base = {
  family: 'image',
  parts: [
    p('frame', [12, 12], { s: rrect(3, 3.6, 18, 16.8, 2.4), d: 'M3.4 17.8l5.1-5.1a1.6 1.6 0 0 1 2.3 0l4.8 4.8 1.4-1.4a1.6 1.6 0 0 1 2.3 0l1.3 1.3' }, [
      p('sun', [9, 8.8], { d: circle(9, 8.8, 1.6) }),
    ]),
  ],
  root: 'frame',
  act: {
    concept: 'Sun rises over the hills inside the frame and settles in place.',
    tracks: [t('sun', 0, e(110, { y: 1.6 }, 'in'), e(220, { y: -0.7 }), k(240, 14))],
    sound: [snd('glass', 'sun:1-40', { f: 2400, d: 160, g: 0.24 })],
  },
  ack: { concept: 'Sun bobs in the frame.', tracks: [t('sun', 0, e(120, { y: -1 }), k(300, 13))], sound: [] },
  badgeShift: 'translate(-1.2 -1.2)',
};

export const LOCK_BODY = rrect(4.6, 10.4, 14.8, 10.8, 2.4);
export const LOCK: Base = {
  family: 'lock',
  parts: [p('lb', [12, 21], { s: LOCK_BODY, d: 'M12 14.8v2.4' }, [p('shk', [12, 10.4], { l: 'M8 10.4V7.6a4 4 0 0 1 8 0v2.8' })])],
  root: 'lb',
  act: {
    concept: 'Shackle lifts and drops shut; the body stays stable.',
    tracks: [t('shk', 0, e(120, { y: -1.9 }), e(90, {}, 'in'), k(560, 20))],
    sound: [snd('click', 'shk:1', { f: 2300, g: 0.45 }), snd('tick', 'shk:1+8', { f: 1500, d: 40, g: 0.25 })],
  },
  ack: { concept: 'Shackle clicks.', tracks: [t('shk', 0, e(90, { y: -1.2 }), e(80, {}, 'in'), k(560, 20))], sound: [snd('click', 'shk:1', { f: 2300, g: 0.3 })] },
  slot: [12, 15.8, 2.4],
};

export const GLOBE: Base = {
  family: 'globe',
  parts: [p('gl', [12, 12], { s: circle(12, 12, 9), d: 'M3 12h18' }, [p('mer', [12, 12], { d: 'M12 3a13.6 13.6 0 0 1 0 18 13.6 13.6 0 0 1 0-18z' })])],
  root: 'gl',
  act: {
    concept: 'Globe turns: the meridian sweeps edge-on and comes back around.',
    tracks: [t('mer', 0, e(220, { sx: 0.08 }, 'in'), e(300, {}, 'out'), k(300, 18))],
    sound: [snd('air', 0, { f: 500, f2: 1100, d: 300, g: 0.2, pan: [-0.12, 0.12] })],
  },
  ack: { concept: 'Meridian turns a little.', tracks: [t('mer', 0, e(160, { sx: 0.4 }, 'inOut'), k(300, 16))], sound: [] },
  badgeShift: 'translate(-1.4 -1.4)',
};

export const DATABASE: Base = {
  family: 'database',
  parts: [
    p('cyl', [12, 20.8], { s: 'M4.6 6v12c0 1.5 3.3 2.8 7.4 2.8s7.4-1.3 7.4-2.8V6', d: 'M4.6 12c0 1.5 3.3 2.8 7.4 2.8s7.4-1.3 7.4-2.8' }, [
      p('lid', [12, 6], { s: 'M4.6 6a7.4 2.8 0 1 0 14.8 0 7.4 2.8 0 1 0-14.8 0' }),
    ]),
  ],
  root: 'cyl',
  act: {
    concept: 'Top platter lifts and a data layer settles into place.',
    tracks: [t('lid', 0, e(120, { y: -1.8 }), e(100, {}, 'in'), k(480, 17)), t('cyl', 200, e(60, { sy: 0.97 }, 'in'), k(420, 16))],
    sound: [snd('tick', 'lid:1', { f: 1700, d: 50, g: 0.35 }), snd('digital', 'lid:1+20', { f: 520, n: [0, 7], d: 55, g: 0.18 })],
  },
  ack: { concept: 'Top platter lifts once.', tracks: [t('lid', 0, e(110, { y: -1.2 }), e(90, {}, 'in'), k(480, 18))], sound: [snd('tick', 'lid:1', { f: 1700, d: 40, g: 0.25 })] },
  badgeShift: 'translate(-1.6 -.6)',
};

export const SERVER: Base = {
  family: 'server',
  parts: [
    p('rack', [12, 12], { s: rrect(3.2, 13.4, 17.6, 7.4, 2), d: ['M7 17.1h.01', 'M10.4 17.1h.01'] }, [
      p('unit', [12, 7], { s: rrect(3.2, 3.2, 17.6, 7.4, 2), d: ['M7 6.9h.01', 'M10.4 6.9h.01'] }),
    ]),
  ],
  root: 'rack',
  act: {
    concept: 'Top rack unit slides out like a drawer and glides back in.',
    tracks: [t('unit', 0, e(150, { x: 1.6 }), e(120, {}, 'in'), k(520, 20))],
    sound: [snd('air', 0, { f: 1200, f2: 2200, d: 120, g: 0.18 }), snd('click', 'unit:1', { f: 1800, g: 0.35 })],
  },
  ack: { concept: 'Top unit slides a little.', tracks: [t('unit', 0, e(120, { x: 1 }), k(400, 17))], sound: [] },
  badgeShift: 'translate(-1.4 -.8)',
};

export const BOOK_SHAPE = 'M4.8 19.4V5.2A2.2 2.2 0 0 1 7 3h12.2v14.2H7a2.2 2.2 0 0 0-2.2 2.2z';
export const BOOK: Base = {
  family: 'book',
  parts: [p('bk', [4.8, 21.6], { s: BOOK_SHAPE, l: 'M4.8 19.4a2.2 2.2 0 0 0 2.2 2.2h12.2v-4.4' })],
  root: 'bk',
  act: {
    concept: 'Book tips back on its spine as if pulled from a shelf, then settles.',
    tracks: [t('bk', 0, e(140, { r: -7 }), k(260, 13))],
    sound: [snd('paper', 'bk:0-50', { d: 120, g: 0.3, f: 2400 }), snd('wood', 'bk:1-200', { f: 300, d: 50, g: 0.2 })],
  },
  ack: { concept: 'Book tips slightly.', tracks: [t('bk', 0, e(120, { r: -4 }), k(300, 14))], sound: [] },
  slot: [12.1, 10, 2.8],
};

export const TICKET_PATH =
  'M3 8.6V6.8A1.8 1.8 0 0 1 4.8 5h14.4A1.8 1.8 0 0 1 21 6.8v1.8a3.4 3.4 0 0 0 0 6.8v1.8a1.8 1.8 0 0 1-1.8 1.8H4.8A1.8 1.8 0 0 1 3 17.2v-1.8a3.4 3.4 0 0 0 0-6.8z';
export const TICKET: Base = {
  family: 'ticket',
  parts: [p('tk', [12, 12], { s: TICKET_PATH, d: ['M15 5v2', 'M15 11v2', 'M15 17v2'] })],
  root: 'tk',
  act: {
    concept: 'Ticket is fed forward and nudged back, like passing a gate.',
    tracks: [t('tk', 0, e(140, { x: 1.4, r: -4 }), k(280, 13))],
    sound: [snd('paper', 0, { d: 80, g: 0.3, f: 2800 }), snd('click', 'tk:0', { f: 2200, g: 0.25 })],
  },
  ack: { concept: 'Ticket tilts.', tracks: [t('tk', 0, e(120, { r: -5 }), k(300, 13))], sound: [] },
  slot: [9.4, 12, 2.6],
};
