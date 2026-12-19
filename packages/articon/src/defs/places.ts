/** Category 4 (delivery), 7 (search & maps), transport + buildings used by 11/12. */
import { arc, circle, dot, e, hold, icon, k, mMirrorX, mMove, mRotate, mScale, mul, p, ray, rrect, snd, t, xf } from '../author/kit';
import { corner, inner, off, plain, type Base } from '../author/compose';
import { GLOBE, LENS, PIN, PIN_PATH } from './bases';

// ── search ──────────────────────────────────────────────────────────────────
plain('search', LENS);
inner('search-check', LENS, 'check', { slot: [10.6, 10.6, 3.1] });
inner('search-x', LENS, 'x', { slot: [10.6, 10.6, 3.3] });
inner('scan-search', {
  family: 'search',
  parts: [p('vf', [12, 12], { l: ['M3.6 7.6V6a2.4 2.4 0 0 1 2.4-2.4h1.6', 'M16.4 3.6H18A2.4 2.4 0 0 1 20.4 6v1.6', 'M20.4 16.4V18a2.4 2.4 0 0 1-2.4 2.4h-1.6', 'M7.6 20.4H6A2.4 2.4 0 0 1 3.6 18v-1.6'] })],
  root: 'vf',
  act: { concept: '', tracks: [], sound: [] },
  ack: { concept: 'Viewfinder locks on.', tracks: [t('vf', 0, e(120, { s: 0.9 }), k(380, 14))], sound: [] },
}, 'search', { slot: [12, 12, 4.6], concept: 'Viewfinder locks on while the lens inside makes a scanning loop.' });

// ── map pins ────────────────────────────────────────────────────────────────
plain('map-pin', PIN);
corner('map-pin-check', PIN, 'check');
corner('map-pin-plus', PIN, 'plus');
corner('map-pin-search', PIN, 'search');
corner('map-pin-house', PIN, 'house', { s: 3.1 });
off('map-pin-off', PIN);
icon('map-pinned', {
  family: 'map-pin',
  parts: [
    p('base', [12, 20], { l: 'M6.4 15.6l-2.8 4.8h16.8l-2.8-4.8' }),
    p('pin', [12, 17], { s: 'M12 17.4c-2.6-2.5-5-5.4-5-8.4a5 5 0 1 1 10 0c0 3-2.4 5.9-5 8.4z', d: circle(12, 9, 1.8) }),
  ],
  concept: 'Pin lifts and drops onto the map below with a small elastic squash.',
  tracks: [t('pin', 0, e(130, { y: -2.2 }), e(120, {}, 'in'), e(60, { sy: 0.9, sx: 1.05 }), k(420, 14)), t('base', 250, e(60, { sy: 0.85 }), k(420, 14))],
  sound: [snd('wood', 'pin:1', { f: 640, d: 55, g: 0.38 })],
});
const pinAt = (cx: number, tip: number, r = 4.2, tail = 7.4) =>
  `M${cx} ${tip}c-2.4-2.3-${r} -4.8-${r} -${tail}a${r} ${r} 0 1 1 ${2 * r} 0c0 2.6-1.8 5.1-${r} ${tail}z`;
icon('map-pins', {
  family: 'map-pin',
  tags: ['locations', 'extension'],
  parts: [
    p('front', [7.4, 21], { s: pinAt(7.4, 21), d: circle(7.4, 13.6, 1.5) }),
    p('back', [16.6, 16.6], { s: pinAt(16.6, 16.6), d: circle(16.6, 9.2, 1.5) }),
  ],
  concept: 'One pin drops onto the map, then the second lands a beat later.',
  tracks: [t('front', 0, e(120, { y: -2 }), e(110, {}, 'in'), k(420, 14)), t('back', 120, e(120, { y: -1.8 }), e(110, {}, 'in'), k(420, 14))],
  sound: [snd('wood', 'front:1', { f: 640, d: 50, g: 0.34, pan: -0.1 }), snd('wood', 'back:1', { f: 760, d: 45, g: 0.28, pan: 0.12 })],
});

// ── maps ────────────────────────────────────────────────────────────────────
export const MAP: Base = {
  family: 'map',
  parts: [p('map', [12, 12], { s: 'M3.4 6.4l5.4-2.6 6.4 2.6 5.4-2.6v13.8l-5.4 2.6-6.4-2.6-5.4 2.6z', d: ['M8.8 3.8v13.8', 'M15.2 6.4v13.8'] })],
  root: 'map',
  act: {
    concept: 'Map folds in slightly and opens back out flat, panel by panel.',
    tracks: [t('map', 0, e(140, { sx: 0.82 }, 'inOut'), k(300, 13))],
    sound: [snd('paper', 0, { d: 180, g: 0.3, f: 2600 })],
  },
  ack: { concept: 'Map flexes on its folds.', tracks: [t('map', 0, e(120, { sx: 0.9 }), k(320, 14))], sound: [snd('paper', 0, { d: 100, g: 0.2 })] },
  badgeShift: 'translate(-1 -1)',
};
plain('map', MAP);
corner('map-plus', MAP, 'plus');
corner('map-minus', MAP, 'minus');
icon('navigation', {
  family: 'navigation',
  parts: [p('nav', [12, 12], { s: 'M3.6 11.2l16.8-7.6-7.6 16.8-1.8-7.4z' })],
  concept: 'Pointer swings to re-acquire its heading and settles on course.',
  tracks: [t('nav', 0, e(160, { r: -24 }), k(220, 11))],
  sound: [snd('tick', 0, { f: 2200, d: 30, g: 0.2 }), snd('air', 40, { f: 900, f2: 1500, d: 120, g: 0.14 })],
});
icon('navigation-vertical', {
  family: 'navigation',
  parts: [p('nav', [12, 12], { s: 'M12 3l7 17-7-4-7 4z' })],
  concept: 'Pointer pushes forward along its heading and eases back.',
  tracks: [t('nav', 0, e(90, { y: 0.8 }, 'in'), e(150, { y: -1.8 }), k(320, 14))],
  sound: [snd('air', 'nav:0', { f: 700, f2: 1800, d: 140, g: 0.2 })],
});
icon('compass', {
  family: 'navigation',
  parts: [p('c', [12, 12], { s: circle(12, 12, 9) }, [p('needle', [12, 12], { d: 'M15.6 8.4l-2 5.2-5.2 2 2-5.2z' })])],
  concept: 'Needle swings past north, oscillates, and settles — finding its bearing.',
  tracks: [t('needle', 0, e(160, { r: -50 }), k(140, 6.5))],
  sound: [snd('tick', 0, { f: 2400, d: 30, g: 0.2 }), snd('tick', 'needle:0', { f: 2000, d: 30, g: 0.18 })],
});
const LOC_TICKS = ['M12 2.4V5', 'M12 19v2.6', 'M2.4 12H5', 'M19 12h2.6'];
const LOCATE: Base = {
  family: 'locate',
  parts: [p('ring', [12, 12], { l: circle(12, 12, 7) }), p('ticks', [12, 12], { l: LOC_TICKS })],
  root: 'ring',
  act: {
    concept: 'Ring contracts to lock the position while the crosshair ticks press inward.',
    tracks: [t('ring', 0, e(120, { s: 0.86 }), k(360, 13)), t('ticks', 30, e(110, { s: 0.9 }), k(380, 13))],
    sound: [snd('digital', 'ring:0', { f: 1320, d: 60, g: 0.2 })],
  },
  ack: { concept: 'Ring contracts.', tracks: [t('ring', 0, e(110, { s: 0.9 }), k(380, 14))], sound: [] },
};
plain('locate', LOCATE);
off('locate-off', LOCATE);
icon('locate-fixed', {
  family: 'locate',
  parts: [p('ring', [12, 12], { l: circle(12, 12, 7) }, [p('dot', [12, 12], { f: circle(12, 12, 1.9) })]), p('ticks', [12, 12], { l: LOC_TICKS })],
  concept: 'Crosshair locks and the centre dot pops — position fixed.',
  tracks: [t('ring', 0, e(120, { s: 0.88 }), k(360, 13)), t('dot', 120, e(80, { s: 0.3 }, 'in'), k(420, 12))],
  sound: [snd('digital', 'dot:0', { f: 1568, n: [0, 5], d: 55, g: 0.2 })],
});
const ROUTE: Base = {
  family: 'route',
  parts: [
    p('a', [6, 19], { s: circle(6, 19, 2.2) }),
    p('path', [12, 12], { l: 'M8.4 19H15.6a3.2 3.2 0 0 0 0-6.4H8.4a3.2 3.2 0 0 1 0-6.4h7.2' }),
    p('b', [18, 5], { s: circle(18, 5, 2.2) }),
  ],
  root: 'path',
  act: {
    concept: 'Route draws itself from the start point to the destination, which pops on arrival.',
    tracks: [t('path', 0, e(60, { draw: 0 }, 'in'), e(460, {}, 'inOut')), t('b', 440, e(80, { s: 1.35 }), k(380, 12))],
    sound: [snd('air', 0, { f: 600, f2: 1300, d: 420, g: 0.12 }), snd('pop', 'b:0', { f: 660, f2: 990, d: 50, g: 0.26 })],
  },
  ack: { concept: 'Start point pulses.', tracks: [t('a', 0, e(90, { s: 1.3 }), k(380, 13))], sound: [] },
};
plain('route', ROUTE);
off('route-off', ROUTE, { flip: true });
icon('waypoints', {
  family: 'route',
  parts: [
    p('n1', [5, 6.2], { s: circle(5, 6.2, 2.2) }),
    p('l1', [8.5, 12], { l: 'M6.1 8.2l4.6 7.8' }),
    p('n2', [12, 17.8], { s: circle(12, 17.8, 2.2) }),
    p('l2', [15.5, 12], { l: 'M13.1 16l4.8-7.8' }),
    p('n3', [19, 6.2], { s: circle(19, 6.2, 2.2) }),
  ],
  concept: 'Waypoints light up one by one as each leg of the journey draws in.',
  tracks: [t('n1', 0, e(70, { s: 1.3 }), k(400, 13)), t('l1', 60, e(40, { draw: 0 }, 'in'), e(160, {}, 'out')), t('n2', 220, e(70, { s: 1.3 }), k(400, 13)), t('l2', 280, e(40, { draw: 0 }, 'in'), e(160, {}, 'out')), t('n3', 440, e(70, { s: 1.3 }), k(400, 13))],
  sound: [snd('pop', 0, { f: 600, f2: 800, d: 40, g: 0.2, pan: -0.15 }), snd('pop', 220, { f: 700, f2: 930, d: 40, g: 0.2 }), snd('pop', 440, { f: 800, f2: 1060, d: 40, g: 0.2, pan: 0.15 })],
});
const EARTH: Base = {
  family: 'globe',
  parts: [
    p('e', [12, 12], { s: circle(12, 12, 9) }, [
      p('land', [12, 12], { d: ['M3.6 8.8c2 .2 3 1.4 2.8 3.2-.2 1.6 1.2 2.4 2.6 2.4 1.2 0 1.6 1.4 1.2 2.8-.4 1.4.2 2.8 1.2 3.6', 'M15.2 3.6c-.6 1.4-.2 2.6 1 3 1.6.6 1.8 2.2 1 3.4-.6 1 0 2.2 1.4 2.4h2.4'] }),
    ]),
  ],
  root: 'e',
  act: {
    concept: 'Earth turns: the continents drift east across the face and ease back.',
    tracks: [t('land', 0, e(300, { x: 1.4 }, 'inOut'), k(160, 12))],
    sound: [snd('air', 0, { f: 400, f2: 900, d: 320, g: 0.18, pan: [-0.1, 0.12] })],
  },
  ack: { concept: 'Continents drift.', tracks: [t('land', 0, e(220, { x: 0.9 }, 'inOut'), k(200, 13))], sound: [] },
  badgeShift: 'translate(-1.4 -1.4)',
};
plain('earth', EARTH);
corner('earth-lock', EARTH, 'lock', { tags: ['vpn', 'secure network'] });
corner('globe-lock', GLOBE, 'lock', { tags: ['vpn', 'secure network'] });

// ── delivery ────────────────────────────────────────────────────────────────
const truckParts = (extra: any[] = []) => [
  p('truck', [12, 16], { s: [rrect(2.4, 5.2, 11.2, 9.2, 1.6), 'M13.6 8.4h3.6a1.4 1.4 0 0 1 1.1.6l2.6 3.4a1.4 1.4 0 0 1 .3.8v.2a1 1 0 0 1-1 1h-6.6z'], ...extra.reduce((a, b) => ({ ...a, ...b }), {}) }, [
    p('w1', [7, 18.2], { s: circle(7, 18.2, 1.8) }),
    p('w2', [17, 18.2], { s: circle(17, 18.2, 1.8) }),
  ]),
];
icon('truck', {
  family: 'vehicle',
  parts: truckParts(),
  concept: 'Truck rolls forward a short distance, then its suspension settles as it stops; the wheels bob.',
  tracks: [t('truck', 0, e(200, { x: 1.6 }, 'inOut'), e(80, { x: 1.6, y: 0.5, r: 1.5 }), k(320, 13)), t('w1', 180, e(60, { y: -0.4 }), k(500, 16)), t('w2', 200, e(60, { y: -0.4 }), k(500, 16))],
  sound: [snd('engine', 0, { f: 55, f2: 70, d: 300, g: 0.24 }), snd('rubber', 'truck:1', { f: 160, d: 60, g: 0.2 })],
});
icon('truck-electric', {
  family: 'vehicle',
  parts: [
    ...truckParts(),
    p('bolt', [8, 9.8], { l: 'M8.8 6.8l-2.4 3.4h3.2l-2.4 3.4' }),
  ],
  concept: 'Bolt charges with a quick pulse, then the truck glides forward silently and settles.',
  tracks: [t('bolt', 0, e(80, { s: 1.3 }), k(420, 13)), t('truck', 80, e(200, { x: 1.4 }, 'inOut'), k(300, 14))],
  sound: [snd('spark', 0, { d: 60, g: 0.22 }), snd('air', 80, { f: 1400, f2: 2600, d: 220, g: 0.14 })],
});
icon('warehouse', {
  family: 'building',
  parts: [
    p('wh', [12, 21], { s: 'M2.8 20.8V9.2a1.6 1.6 0 0 1 .9-1.5l7.6-3.8a1.6 1.6 0 0 1 1.4 0l7.6 3.8a1.6 1.6 0 0 1 .9 1.5v11.6' }, [
      p('door', [12, 13], { d: ['M6.8 20.8v-7.6h10.4v7.6', 'M6.8 16.6h10.4'] }),
    ]),
  ],
  concept: 'Roller door lifts a little and rolls back down.',
  tracks: [t('door', 0, e(160, { sy: 0.8 }), hold(60, { sy: 0.8 }), k(360, 16))],
  sound: [snd('engine', 0, { f: 90, f2: 110, d: 220, g: 0.16 }), snd('thud', 'door:2', { f: 120, d: 60, g: 0.2 })],
});
icon('container', {
  family: 'package',
  parts: [p('box', [12, 20.6], { s: 'M2.8 7.8l9.2-4.6 9.2 4.6v8.4L12 20.8l-9.2-4.6z', d: ['M2.8 7.8l9.2 4.6 9.2-4.6', 'M12 12.4v8.4', 'M6.4 9.6v8.2', 'M17.6 9.6v8.2'] })],
  concept: 'Container is hoisted slightly and set down with a heavy, damped landing.',
  tracks: [t('box', 0, e(160, { y: -1.6 }), e(140, {}, 'in'), e(60, { sy: 0.96 }), k(480, 18))],
  sound: [snd('thud', 'box:1', { f: 90, d: 130, g: 0.42 }), snd('metal', 'box:1', { f: 300, d: 120, g: 0.12 })],
});

// ── buildings ───────────────────────────────────────────────────────────────
const winRow = (y: number, xs: number[]) => xs.map((x) => dot(x, y));
icon('building', {
  family: 'building',
  parts: [
    p('b', [12, 21.2], { s: rrect(4.8, 2.8, 14.4, 18.4, 1.8), d: 'M10 21.2v-3.4h4v3.4' }, [
      p('w1', [12, 7], { d: winRow(7, [8.6, 12, 15.4]) }),
      p('w2', [12, 10.6], { d: winRow(10.6, [8.6, 12, 15.4]) }),
      p('w3', [12, 14.2], { d: winRow(14.2, [8.6, 12, 15.4]) }),
    ]),
  ],
  concept: 'Window rows light up floor by floor, from the ground up.',
  tracks: [t('w3', 0, e(70, { s: 1.25 }), k(400, 13)), t('w2', 80, e(70, { s: 1.25 }), k(400, 13)), t('w1', 160, e(70, { s: 1.25 }), k(400, 13))],
  sound: [snd('click', 0, { f: 2200, g: 0.16 }), snd('click', 80, { f: 2500, g: 0.16 }), snd('click', 160, { f: 2800, g: 0.16 })],
});
icon('building-complex', {
  family: 'building',
  parts: [
    p('b', [12, 21.2], { s: rrect(3.4, 2.8, 10.6, 18.4, 1.6), l: 'M14 9h4.6a1.6 1.6 0 0 1 1.6 1.6v10.6', d: 'M7.4 21.2v-3.2h2.6v3.2' }, [
      p('w1', [8.7, 7], { d: winRow(7, [7, 10.4]) }),
      p('w2', [8.7, 10.6], { d: winRow(10.6, [7, 10.4]) }),
      p('w3', [8.7, 14.2], { l: [...winRow(13.4, [17.2]), ...winRow(17, [17.2])], d: winRow(14.2, [7, 10.4]) }),
    ]),
  ],
  concept: 'Windows across both buildings light up floor by floor.',
  tracks: [t('w3', 0, e(70, { s: 1.2 }), k(400, 13)), t('w2', 80, e(70, { s: 1.2 }), k(400, 13)), t('w1', 160, e(70, { s: 1.2 }), k(400, 13))],
  sound: [snd('click', 0, { f: 2200, g: 0.16 }), snd('click', 80, { f: 2500, g: 0.16 }), snd('click', 160, { f: 2800, g: 0.16 })],
});
icon('landmark', {
  family: 'building',
  parts: [
    p('base', [12, 20.6], { l: ['M3 20.6h18', 'M4.6 17.6h14.8', 'M6.2 11v6.6', 'M10.1 11v6.6', 'M13.9 11v6.6', 'M17.8 11v6.6'] }),
    p('roof', [12, 8.6], { s: 'M3.6 8.2L12 3.4l8.4 4.8a.4.4 0 0 1-.2.8H3.8a.4.4 0 0 1-.2-.8z' }),
  ],
  concept: 'Pediment is set onto the columns with a heavy stone settle.',
  tracks: [t('roof', 0, e(120, { y: -1.4 }), e(100, {}, 'in'), k(520, 19)), t('base', 220, e(60, { sy: 0.97 }), k(480, 18))],
  sound: [snd('thud', 'roof:1', { f: 100, d: 110, g: 0.36 })],
});
const SIGN_R = 'M4.8 4.2h11.4l3.2 3.1-3.2 3.1H4.8a1 1 0 0 1-1-1V5.2a1 1 0 0 1 1-1z';
icon('signpost', {
  family: 'sign',
  parts: [p('post', [12, 21], { l: ['M12 10.4v10.8', 'M12 2.4v1.8', 'M8.6 21.2h6.8'] }), p('board', [12, 4.2], { s: SIGN_R })],
  concept: 'Sign board swings on its post in the wind and settles.',
  tracks: [t('board', 0, e(160, { r: 7 }), k(170, 8.5))],
  sound: [snd('wood', 0, { f: 260, d: 80, g: 0.24 }), snd('wood', 'board:0', { f: 230, d: 70, g: 0.16 })],
});
icon('signpost-big', {
  family: 'sign',
  parts: [
    p('post', [12, 21], { l: ['M12 15.6v5.6', 'M12 2.4v1.4', 'M12 9.6v.8', 'M8.6 21.2h6.8'] }),
    p('b1', [12, 3.8], { s: 'M5.6 3.8h10.8l2.8 2.9-2.8 2.9H5.6a1 1 0 0 1-1-1V4.8a1 1 0 0 1 1-1z' }),
    p('b2', [12, 10.4], { s: xf('M5.6 10.4h10.8l2.8 2.6-2.8 2.6H5.6a1 1 0 0 1-1-1v-3.2a1 1 0 0 1 1-1z', mMirrorX(12)) }),
  ],
  concept: 'Both boards swing on the post in opposite directions — two ways to go — and settle.',
  tracks: [t('b1', 0, e(150, { r: 6 }), k(180, 9)), t('b2', 60, e(150, { r: -6 }), k(180, 9))],
  sound: [snd('wood', 0, { f: 260, d: 80, g: 0.22, pan: 0.1 }), snd('wood', 60, { f: 220, d: 80, g: 0.2, pan: -0.1 })],
});

// ── transport ───────────────────────────────────────────────────────────────
const PLANE = 'M21 12c0-.9-.8-1.6-1.8-1.6h-4.4L10.6 3.6H8.4l2.2 6.8H6.4L4.6 8.2H3l1.2 3.8L3 15.8h1.6l1.8-2.2h4.2l-2.2 6.8h2.2l4.2-6.8h4.4c1 0 1.8-.7 1.8-1.6z';
icon('plane', {
  family: 'vehicle',
  parts: [p('pl', [12, 12], { s: xf(PLANE, mRotate(-45)) })],
  concept: 'Aircraft glides forward along its heading and eases back — no spinning of the silhouette.',
  tracks: [t('pl', 0, e(90, { x: -0.6, y: 0.6 }, 'in'), e(220, { x: 1.8, y: -1.8 }, 'inOut'), k(180, 13))],
  sound: [snd('air', 0, { f: 500, f2: 1600, d: 320, g: 0.24, pan: [-0.12, 0.16] }), snd('engine', 0, { f: 80, f2: 110, d: 300, g: 0.1 })],
});
icon('plane-takeoff', {
  family: 'vehicle',
  parts: [p('rw', [12, 20.6], { l: 'M3 20.6h18' }), p('pl', [12, 10], { s: xf(PLANE, mul(mMove(0, -2.4), mul(mRotate(-22), mScale(0.9)))) })],
  concept: 'Aircraft climbs away from the runway along its pitch, then eases back.',
  tracks: [t('pl', 0, e(240, { x: 1.4, y: -1.2 }, 'inOut'), k(180, 13))],
  sound: [snd('engine', 0, { f: 70, f2: 130, d: 360, g: 0.16 }), snd('air', 60, { f: 500, f2: 1800, d: 300, g: 0.2, pan: [-0.1, 0.15] })],
});
icon('plane-landing', {
  family: 'vehicle',
  parts: [p('rw', [12, 20.6], { l: 'M3 20.6h18' }), p('pl', [12, 10], { s: xf(PLANE, mul(mMove(0, -1.6), mul(mRotate(16), mScale(0.9)))) })],
  concept: 'Aircraft descends toward the runway, flares, and settles.',
  tracks: [t('pl', 0, e(220, { x: 1, y: 1.4 }, 'inOut'), e(60, { x: 1, y: 1.1 }), k(220, 14))],
  sound: [snd('air', 0, { f: 1600, f2: 500, d: 300, g: 0.2, pan: [-0.12, 0.12] }), snd('rubber', 'pl:0', { f: 160, d: 60, g: 0.2 })],
});
const carMotion = (id: string) => [t(id, 0, e(180, { x: 1.4 }, 'inOut'), e(70, { x: 1.4, r: 1.5 }), k(320, 13))];
icon('car', {
  family: 'vehicle',
  parts: [
    p('car', [12, 16], { l: ['M4.6 16.4H3.6a1 1 0 0 1-1-1v-2.6a2 2 0 0 1 1.2-1.8l2.6-1.2 1.8-3a2 2 0 0 1 1.7-1h5a2 2 0 0 1 1.6.8l2.2 3.2 2.6.9a2 2 0 0 1 1.3 1.9v2.8a1 1 0 0 1-1 1h-1', 'M9.6 16.4h4.8', 'M6.6 10.6h11'] }, [
      p('w1', [7.2, 16.6], { s: circle(7.2, 16.6, 2.2) }),
      p('w2', [16.8, 16.6], { s: circle(16.8, 16.6, 2.2) }),
    ]),
  ],
  concept: 'Car rolls forward, rocks back on its suspension as it stops, and settles.',
  tracks: [...carMotion('car'), t('w1', 160, e(60, { y: -0.4 }), k(500, 16)), t('w2', 190, e(60, { y: -0.4 }), k(500, 16))],
  sound: [snd('engine', 0, { f: 65, f2: 90, d: 260, g: 0.2 })],
});
icon('car-front', {
  family: 'vehicle',
  parts: [
    p('car', [12, 20], { s: rrect(3.2, 11.8, 17.6, 6.4, 2), l: ['M4.6 11.8l1.5-4.4a2 2 0 0 1 1.9-1.4h8a2 2 0 0 1 1.9 1.4l1.5 4.4', 'M5.6 18.2v2.2', 'M18.4 18.2v2.2'], d: ['M7.2 15h.01', 'M16.8 15h.01', 'M10.4 15h3.2'] }),
  ],
  concept: 'Car dips on its front suspension and bounces back level.',
  tracks: [t('car', 0, e(100, { y: 0.8, sy: 0.97 }), k(300, 10))],
  sound: [snd('engine', 0, { f: 60, f2: 75, d: 200, g: 0.18 }), snd('rubber', 'car:0', { f: 130, d: 70, g: 0.18 })],
});
icon('person-cycling', {
  family: 'vehicle',
  parts: [
    p('bike', [12, 16], { l: [circle(5.4, 16.6, 3.4), circle(18.6, 16.6, 3.4), 'M5.4 16.6l3.6-6.4h5.8l3.8 6.4', 'M9 10.2l3.4 6.4h-7', 'M14.8 10.2l-1-2.4h-2'] }, [
      p('rider', [13, 6], { l: 'M11.4 5.4l2.8-1.6 1.8 2.4' }, [p('head', [16.6, 3.4], { s: circle(16.6, 3.4, 1.4) })]),
    ]),
  ],
  concept: 'Bike rolls forward as the rider pedals — a small bob on each stroke — and coasts to rest.',
  tracks: [t('bike', 0, e(220, { x: 1.4 }, 'inOut'), k(260, 14)), t('rider', 0, e(80, { y: 0.6 }), e(80, {}), e(80, { y: 0.6 }), k(400, 15))],
  sound: [snd('tick', 0, { f: 3200, d: 20, g: 0.14 }), snd('tick', 80, { f: 3400, d: 20, g: 0.12 }), snd('tick', 160, { f: 3200, d: 20, g: 0.12 })],
});
icon('bus', {
  family: 'vehicle',
  parts: [p('bus', [12, 20], { s: rrect(4, 3, 16, 15.6, 2.6), d: ['M4 10.4h16', 'M4 14.4h16', 'M8 16.6h.01', 'M16 16.6h.01'], l: ['M7 18.6v2', 'M17 18.6v2', 'M2.6 6.6v2.8', 'M21.4 6.6v2.8'] })],
  concept: 'Bus pulls in: it dips forward on its brakes and rocks back level.',
  tracks: [t('bus', 0, e(110, { y: 0.6, r: 2 }), k(260, 11))],
  sound: [snd('engine', 0, { f: 55, f2: 45, d: 200, g: 0.18 }), snd('air', 'bus:0', { f: 3000, f2: 1800, d: 120, g: 0.16 })],
});
icon('tram-front', {
  family: 'vehicle',
  parts: [
    p('tram', [12, 18], { s: rrect(5, 4.6, 14, 13.6, 2.6), d: ['M5 10.6h14', 'M8.6 15h.01', 'M15.4 15h.01'], l: ['M9 4.6l3-2 3 2', 'M7.6 21.2l1.6-3', 'M16.4 21.2l-1.6-3'] }),
  ],
  concept: 'Tram sways gently on its rails while the bell rings once.',
  tracks: [t('tram', 0, e(120, { r: -3 }), e(120, { r: 2 }), k(260, 13))],
  sound: [snd('metal', 0, { f: 1760, d: 260, g: 0.22 })],
});
icon('train-front', {
  family: 'vehicle',
  parts: [
    p('tr', [12, 18], { s: 'M5 8A4.8 4.8 0 0 1 9.8 3.2h4.4A4.8 4.8 0 0 1 19 8v7.6a2.6 2.6 0 0 1-2.6 2.6H7.6A2.6 2.6 0 0 1 5 15.6z', d: ['M5 11.2h14', 'M8.6 14.8h.01', 'M15.4 14.8h.01', 'M12 3.2v8'], l: ['M7.6 21.2l1.6-3', 'M16.4 21.2l-1.6-3'] }),
  ],
  concept: 'Train approaches: a short surge toward the viewer and settle, with a two-tone horn.',
  tracks: [t('tr', 0, e(140, { s: 1.06 }), k(300, 13))],
  sound: [snd('digital', 0, { f: 311, n: [0, 4], d: 120, g: 0.2 })],
});
icon('ship', {
  family: 'vehicle',
  parts: [
    p('ship', [12, 18], { s: 'M3 14.4h18l-1.9 5.2a1.4 1.4 0 0 1-1.3.9H6.2a1.4 1.4 0 0 1-1.3-.9z', l: ['M6.4 14.4V9.6a1 1 0 0 1 1-1h9.2a1 1 0 0 1 1 1v4.8', 'M12 8.6V3.6'] }),
  ],
  concept: 'Ship rocks on a swell, bow and stern rising in turn, and settles.',
  tracks: [t('ship', 0, e(180, { r: -4, y: -0.4 }, 'inOut'), e(200, { r: 3 }, 'inOut'), k(160, 11))],
  sound: [snd('engine', 0, { f: 82, f2: 78, d: 360, g: 0.18 })],
});
icon('ship-wheel', {
  family: 'vehicle',
  parts: [p('wh', [12, 12], { s: circle(12, 12, 6.2), d: circle(12, 12, 1.8), l: [0, 45, 90, 135, 180, 225, 270, 315].map((a) => ray(12, 12, 1.8, 9.4, a)) })],
  concept: 'Helm turns one spoke (45°) with a heavy wooden momentum and locks.',
  tracks: [{ ...t('wh', 0, e(560, { r: 45 }, 'mech')), sym: 45 }],
  sound: [snd('wood', 40, { f: 220, d: 90, g: 0.24 }), snd('wood', 'wh:0-20', { f: 260, d: 70, g: 0.26 })],
});
const PRINT = 'M6.4 13.2c-1.6 0-2.6-1.6-2.6-4.2 0-2.6 1.2-5 2.8-5s2.6 1.8 2.6 4.4c0 2.4-1 4.8-2.8 4.8z';
const HEEL = 'M4.6 16h3.6v1.6a1.8 1.8 0 0 1-3.6 0z';
icon('footprints', {
  family: 'people',
  parts: [
    p('l', [6.4, 12], { s: [PRINT, HEEL] }),
    p('r', [17.6, 9], { s: [xf(PRINT, mul(mMove(11.2, -3), mMirrorX(6.4))), xf(HEEL, mul(mMove(11.2, -3), mMirrorX(6.4)))] }),
  ],
  concept: 'Footprints step one after the other — left, then right — each pressing in and lifting.',
  tracks: [t('l', 0, e(100, { y: -1 }), k(420, 15)), t('r', 150, e(100, { y: -1 }), k(420, 15))],
  sound: [snd('thud', 'l:0', { f: 150, d: 60, g: 0.2, pan: -0.1 }), snd('thud', 'r:0', { f: 160, d: 60, g: 0.2, pan: 0.1 })],
});
