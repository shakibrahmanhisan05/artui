/** Categories 9 (medical), 10 (food), 11 (property) + education buildings and nature. */
import { arc, circle, dot, e, heart, hold, icon, k, mMirrorX, mMove, mRotate, mul, p, polar, ray, rrect, snd, t, xf, n } from '../author/kit';
import { corner, inner, plain, type Base } from '../author/compose';
import { HEART_PATH } from './commerce';
import type { Track } from '../core/types';

const R45 = (d: string, deg = 45, cx = 12, cy = 12) => xf(d, mRotate(deg, cx, cy));
const sway = (id: string, at = 0, deg = 6): Track => t(id, at, e(180, { r: deg }, 'inOut'), k(150, 8.5));

// ── medical ─────────────────────────────────────────────────────────────────
icon('heart-pulse', {
  family: 'heart',
  parts: [p('h', [12, 13], { s: HEART_PATH }, [p('pulse', [12, 12], { d: 'M3.6 12.4h4.2l1.6-2.8 3 5.4 1.8-3.6h6.2' })])],
  concept: 'Heart beats once as the pulse trace sweeps across it.',
  tracks: [t('h', 0, e(100, { s: 1.08 }), k(340, 14)), t('pulse', 40, e(50, { draw: 0 }, 'in'), e(420, {}, 'inOut'))],
  sound: [snd('rubber', 'h:0-30', { f: 140, d: 80, g: 0.38 }), snd('digital', 260, { f: 1320, d: 50, g: 0.16 })],
});
icon('stethoscope', {
  family: 'medical',
  parts: [
    p('ears', [9.6, 3.4], { l: ['M5 3.4v4.4a4.6 4.6 0 0 0 9.2 0V3.4', 'M4 3.4h2', 'M13.2 3.4h2'] }, [
      p('tube', [9.6, 12.4], { l: 'M9.6 12.4v2.6a5 5 0 0 0 10 0v-2.2' }, [p('chest', [19.6, 10.8], { s: circle(19.6, 10.8, 2) })]),
    ]),
  ],
  concept: 'The flexible tube swings like a pendulum and the chestpiece follows, staying connected.',
  tracks: [t('tube', 0, e(170, { r: -10 }), k(160, 7.5)), t('chest', 60, e(150, { r: 8 }), k(200, 9))],
  sound: [snd('rubber', 0, { f: 200, d: 60, g: 0.2 })],
});
icon('hospital', {
  family: 'medical',
  parts: [p('bld', [12, 21], { s: rrect(4, 6.8, 16, 14.2, 1.6), l: 'M2.6 21h18.8', d: 'M10 21v-3.4h4V21' }, [p('cross', [12, 12], { d: ['M12 9.6v4.8', 'M9.6 12h4.8'] })])],
  concept: 'The cross on the building pulses once, calm and steady.',
  tracks: [t('cross', 0, e(110, { s: 1.3 }), k(320, 13))],
  sound: [snd('digital', 0, { f: 880, n: [0, 7], d: 70, g: 0.18 })],
});
icon('ambulance', {
  family: 'medical',
  parts: [
    p('van', [12, 16], { s: ['M2.6 15.8V8.2a1.6 1.6 0 0 1 1.6-1.6h9.6v9.2z', 'M13.8 9.4h3.6l3.4 3.4a1 1 0 0 1 .3.7v1.6a.8.8 0 0 1-.8.8h-6.5z'], d: ['M8 8.8v4.4', 'M5.8 11h4.4'] }, [
      p('w1', [7, 18.2], { s: circle(7, 18.2, 1.8) }),
      p('w2', [17, 18.2], { s: circle(17, 18.2, 1.8) }),
      p('siren', [8, 5], { l: 'M7 4.2h2' }),
    ]),
  ],
  concept: 'Ambulance pulls forward as the siren light pops; it stops and the suspension settles.',
  tracks: [t('van', 0, e(200, { x: 1.4 }, 'inOut'), k(300, 13)), t('siren', 0, e(80, { s: 1.6, y: -0.6 }), k(420, 12))],
  sound: [snd('digital', 0, { f: 880, n: [0, 5, 0], d: 110, g: 0.16 })],
});
const SYRINGE_V = { barrel: rrect(9.6, 6, 4.8, 10.4, 1), marks: ['M9.6 9h1.8', 'M9.6 12h1.8'], plunger: ['M12 6V2.8', 'M10 2.8h4'], needle: ['M12 16.4v5', 'M10.6 16.4h2.8'] };
const ROT = mRotate(45, 12, 12);
icon('syringe', {
  family: 'medical',
  parts: [p('body', [12, 12], { s: xf(SYRINGE_V.barrel, ROT), d: SYRINGE_V.marks.map((d) => xf(d, ROT)), l: SYRINGE_V.needle.map((d) => xf(d, ROT)) }), p('pl', [12, 12], { l: SYRINGE_V.plunger.map((d) => xf(d, ROT)) })],
  concept: 'Plunger presses in along the barrel and eases back.',
  tracks: [t('pl', 0, e(170, { x: -1.2, y: 1.2 }, 'inOut'), k(300, 15))],
  sound: [snd('air', 0, { f: 2400, f2: 1600, d: 140, g: 0.14 })],
});
icon('pill', {
  family: 'medical',
  parts: [p('pill', [12, 12], { s: R45(rrect(8.2, 2.8, 7.6, 18.4, 3.8)), d: R45('M8.2 12h7.6') })],
  concept: 'Capsule tumbles half a turn (symmetric) and lands.',
  tracks: [{ ...t('pill', 0, e(220, { r: 90, y: -1 }, 'out'), e(220, { r: 180 }, 'in'), k(520, 20, { r: 180 })), sym: 180 }],
  sound: [snd('wood', 'pill:0', { f: 900, d: 25, g: 0.22 })],
});
icon('pill-bottle', {
  family: 'medical',
  parts: [p('btl', [12, 21], { s: 'M7 7h10v12.4a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z', d: ['M12 11.8v4.4', 'M9.8 14h4.4'] }), p('cap', [12, 4.6], { s: rrect(6, 2.6, 12, 4, 1.2) })],
  concept: 'Bottle rattles with a quick shake while the cap twists a quarter turn and back.',
  tracks: [t('btl', 0, e(50, { r: -4 }), e(60, { r: 4 }), e(60, { r: -3 }), k(420, 16)), t('cap', 0, e(120, { sx: 0.88 }), k(380, 14))],
  sound: [snd('wood', 0, { f: 1200, d: 20, g: 0.2 }), snd('wood', 55, { f: 1350, d: 20, g: 0.18 }), snd('wood', 110, { f: 1100, d: 20, g: 0.18 })],
});
icon('tablets', {
  family: 'medical',
  parts: [p('a', [8.4, 9.2], { s: circle(8.4, 9.2, 5), d: 'M4.9 12.7l7-7' }), p('b', [16.6, 16.2], { s: circle(16.6, 16.2, 4.6) })],
  concept: 'Tablets roll a little and bump against each other.',
  tracks: [t('a', 0, e(150, { x: 0.8, r: 40 }), k(300, 13)), t('b', 80, e(120, { x: 0.5 }), k(400, 15))],
  sound: [snd('wood', 'b:0', { f: 1300, d: 25, g: 0.22 })],
});
icon('bandage', {
  family: 'medical',
  parts: [p('b', [12, 12], { s: R45(rrect(2.4, 7.2, 19.2, 9.6, 4.8), -45), d: [R45('M9 7.2v9.6', -45), R45('M15 7.2v9.6', -45), ...[[11, 10.6], [13, 10.6], [11, 13.4], [13, 13.4]].map(([x, y]) => R45(dot(x, y), -45))] })],
  concept: 'Bandage stretches along its length and snaps back into place.',
  tracks: [t('b', 0, e(120, { sx: 1.08, sy: 0.95 }), k(380, 12))],
  sound: [snd('rubber', 'b:0', { f: 260, d: 60, g: 0.22 })],
});
export const BRIEFCASE: Base = {
  family: 'briefcase',
  parts: [p('bc', [12, 20.4], { s: rrect(2.6, 7, 18.8, 13.4, 2.2) }, [p('handle', [12, 7], { l: 'M8.6 7V5.2a1.6 1.6 0 0 1 1.6-1.6h3.6a1.6 1.6 0 0 1 1.6 1.6V7' })])],
  root: 'bc',
  act: {
    concept: 'Briefcase is picked up by its handle — the body lifts, sways, and sets down.',
    tracks: [t('bc', 0, e(130, { y: -1.2, r: 3 }), k(280, 12)), t('handle', 0, e(90, { sy: 1.15 }), k(380, 13))],
    sound: [snd('click', 0, { f: 1800, g: 0.22 }), snd('thud', 'bc:0+120', { f: 150, d: 60, g: 0.18 })],
  },
  ack: { concept: 'Briefcase lifts slightly.', tracks: [t('bc', 0, e(120, { y: -0.8 }), k(320, 14))], sound: [] },
  slot: [12, 13.6, 3],
};
inner('briefcase-medical', BRIEFCASE, 'cross', { slot: [12, 13.6, 3.2] });
icon('cross', {
  family: 'medical',
  parts: [p('cr', [12, 12], { s: 'M9.6 3.4h4.8v6.2h6.2v4.8h-6.2v6.2H9.6v-6.2H3.4V9.6h6.2z' })],
  concept: 'Medical cross gives one calm pulse.',
  tracks: [t('cr', 0, e(120, { s: 1.1 }), k(300, 13))],
  sound: [snd('digital', 0, { f: 880, n: [0, 7], d: 70, g: 0.18 })],
});
const THERMO = 'M14.4 14.2V4.8a2.4 2.4 0 0 0-4.8 0v9.4a4.2 4.2 0 1 0 4.8 0z';
const thermo = (name: string, dx: number, extra: any[], tracks: Track[], concept: string, sound: any[]) =>
  icon(name, {
    family: 'thermometer',
    parts: [p('th', [12 + dx, 17.6], { s: xf(THERMO, mMove(dx, 0)) }, [p('hg', [12 + dx, 17.6], { d: xf('M12 17.6V9.4', mMove(dx, 0)) })]), ...extra],
    concept,
    tracks: [t('hg', 0, e(220, { sy: 1.25 }, 'inOut'), k(240, 13)), ...tracks],
    sound,
  });
thermo('thermometer', 0, [], [], 'Mercury rises in the tube and settles at its reading.', [snd('digital', 0, { f: 660, n: [0, 2, 4], d: 50, g: 0.14 })]);
thermo('thermometer-sun', -3.4, [p('sun', [17.6, 6.4], { l: [circle(17.6, 6.4, 2), ...[0, 60, 120, 180, 240, 300].map((a) => ray(17.6, 6.4, 3.4, 4.4, a))] })], [{ ...t('sun', 0, e(160, { s: 1.12 }), k(240, 13, { r: 60 })), sym: 60 }], 'Sun rays turn as the mercury climbs — heat.', [snd('glass', 0, { f: 2100, d: 180, g: 0.18 })]);
const FLAKE = [0, 60, 120].map((a) => { const [x0, y0] = polar(17.6, 7, 3.6, a); const [x1, y1] = polar(17.6, 7, 3.6, a + 180); return `M${n(x0)} ${n(y0)}L${n(x1)} ${n(y1)}`; });
thermo('thermometer-snowflake', -3.4, [p('flake', [17.6, 7], { l: FLAKE })], [{ ...t('flake', 0, e(420, { r: 60 }, 'inOut')), sym: 60 }], 'Snowflake turns a sixth and the mercury contracts — cold.', [snd('glass', 0, { f: 3600, d: 160, g: 0.16 })]);
const BONE_H = 'M7.46 10.6H16.54A2.4 2.4 0 1 1 19.76 12A2.4 2.4 0 1 1 16.54 13.4H7.46A2.4 2.4 0 1 1 4.24 12A2.4 2.4 0 1 1 7.46 10.6Z';
icon('bone', {
  family: 'medical',
  parts: [p('bone', [12, 12], { s: R45(BONE_H, -45) })],
  concept: 'Bone is tossed: a half turn in the air (symmetric) and it lands.',
  tracks: [{ ...t('bone', 0, e(220, { r: 90, y: -1.2 }, 'out'), e(220, { r: 180 }, 'in'), k(520, 20, { r: 180 })), sym: 180 }],
  sound: [snd('wood', 'bone:0', { f: 520, d: 50, g: 0.26 })],
});
icon('virus', {
  family: 'medical',
  parts: [p('v', [12, 12], { s: circle(12, 12, 5.2), l: [0, 45, 90, 135, 180, 225, 270, 315].map((a) => ray(12, 12, 5.2, 8, a)), f: [0, 45, 90, 135, 180, 225, 270, 315].map((a) => circle(...polar(12, 12, 9, a), 0.9)), d: [dot(10.4, 10.6), dot(13.6, 13.2)] })],
  concept: 'Virus turns one spike (45°) and pulses as it drifts.',
  tracks: [{ ...t('v', 0, e(200, { s: 1.06, r: 20 }), k(200, 12, { r: 45 })), sym: 45 }],
  sound: [snd('pop', 0, { f: 260, f2: 200, d: 90, g: 0.2 })],
});
icon('germ', {
  family: 'medical',
  parts: [p('g', [12, 12], { s: 'M12 6.8c2.8 0 5.2 2.2 5.2 5.2S14.8 17.4 12 17.2 6.8 15 6.8 12 9.2 6.8 12 6.8z', d: [dot(10.4, 11), dot(13.4, 13.4), dot(13.2, 10)], l: ['M12 6.8c0-1.4.8-2.4 0-3.8', 'M17.2 12c1.4 0 2.4.8 3.8 0', 'M12 17.2c0 1.4-.8 2.4 0 3.8', 'M6.8 12c-1.4 0-2.4-.8-3.8 0'] })],
  concept: 'Germ squirms — a soft squash and stretch — and settles.',
  tracks: [t('g', 0, e(90, { sx: 1.1, sy: 0.92 }), e(90, { sx: 0.94, sy: 1.06 }), k(360, 12))],
  sound: [snd('pop', 0, { f: 300, f2: 220, d: 70, g: 0.2 })],
});
icon('scan-heart', {
  family: 'medical',
  parts: [p('vf', [12, 12], { l: ['M3.6 7.6V6a2.4 2.4 0 0 1 2.4-2.4h1.6', 'M16.4 3.6H18A2.4 2.4 0 0 1 20.4 6v1.6', 'M20.4 16.4V18a2.4 2.4 0 0 1-2.4 2.4h-1.6', 'M7.6 20.4H6A2.4 2.4 0 0 1 3.6 18v-1.6'] }), p('h', [12, 12.6], { l: heart(12, 12.2, 4.6) })],
  concept: 'Scanner locks on and the heart inside beats once.',
  tracks: [t('vf', 0, e(120, { s: 0.9 }), k(380, 14)), t('h', 120, e(100, { s: 1.15 }), k(340, 13))],
  sound: [snd('rubber', 'h:0', { f: 140, d: 80, g: 0.32 })],
});
icon('bed', {
  family: 'furniture',
  parts: [p('frame', [12, 17.4], { l: ['M2.6 5v15.4', 'M2.6 17.4h18.8v3'], s: 'M2.6 12.4h16.6a2.2 2.2 0 0 1 2.2 2.2v2.8H2.6z' }), p('pillow', [7.2, 10.6], { s: rrect(5, 9, 4.4, 3.2, 1.4) })],
  concept: 'Pillow fluffs up and settles; the mattress gives under it.',
  tracks: [t('pillow', 0, e(110, { s: 1.18, y: -0.4 }), k(300, 11)), t('frame', 60, e(80, { sy: 0.97 }), k(380, 14))],
  sound: [snd('rubber', 0, { f: 140, d: 90, g: 0.2 })],
});
icon('bed-double', {
  family: 'furniture',
  parts: [
    p('frame', [12, 17], { l: ['M3.4 11V5.6a2 2 0 0 1 2-2h13.2a2 2 0 0 1 2 2V11', 'M3.4 17v3', 'M20.6 17v3'], s: rrect(2.6, 11, 18.8, 6, 1.6) }),
    p('p1', [8.2, 9.3], { s: rrect(5.6, 7.6, 5.2, 3.4, 1.2) }),
    p('p2', [15.8, 9.3], { s: rrect(13.2, 7.6, 5.2, 3.4, 1.2) }),
  ],
  concept: 'Both pillows fluff up one after the other and settle.',
  tracks: [t('p1', 0, e(100, { s: 1.15, y: -0.4 }), k(300, 11)), t('p2', 90, e(100, { s: 1.15, y: -0.4 }), k(300, 11))],
  sound: [snd('rubber', 0, { f: 140, d: 80, g: 0.18 }), snd('rubber', 90, { f: 150, d: 80, g: 0.16 })],
});
icon('person-wheelchair-mobility', {
  family: 'people',
  parts: [
    p('chair', [11, 16], { l: ['M9.6 7.2v6.2h5.4l2.4 5.4h2', 'M9.6 10.2h4.4', 'M6.6 11.4a5.2 5.2 0 1 0 7.2 6.4'] }, [p('head', [10, 4], { s: circle(10, 4, 1.8) })]),
  ],
  concept: 'Wheelchair rolls forward a short way and settles; the rider leans in.',
  tracks: [t('chair', 0, e(200, { x: 1.4 }, 'inOut'), k(280, 14)), t('head', 0, e(110, { x: 0.5 }), k(360, 14))],
  sound: [snd('rubber', 0, { f: 200, d: 80, g: 0.16 })],
});
icon('microscope', {
  family: 'science',
  parts: [
    p('stand', [12, 20.6], { l: ['M3.4 20.6h16.4', 'M14.6 20.6a5.8 5.8 0 0 0-2.4-10.6', 'M6.4 17.4h6.4'] }),
    p('tube', [10, 6], { s: 'M7.2 4.6l3.4-1.9 3.8 6.6-3.4 1.9z', l: 'M9.2 12.2l1.4-.8' }),
  ],
  concept: 'Tube racks down a little to focus, then settles.',
  tracks: [t('tube', 0, e(160, { x: -0.5, y: 1 }), k(320, 15))],
  sound: [snd('tick', 0, { f: 2200, d: 25, g: 0.18 }), snd('tick', 80, { f: 2400, d: 25, g: 0.16 })],
});
const TT = mRotate(30, 12, 12);
icon('test-tube', {
  family: 'science',
  parts: [p('tt', [12, 12], { s: xf('M9.6 2.8v14.6a2.4 2.4 0 0 0 4.8 0V2.8', TT), l: xf('M8.2 2.8h7.6', TT) }, [p('liq', [12, 12], { d: xf('M9.6 11.6h4.8', TT) })])],
  concept: 'Liquid sloshes inside the tube as it is tilted and set back.',
  tracks: [t('tt', 0, e(140, { r: -10 }), k(260, 12)), t('liq', 60, e(140, { r: 14 }), k(220, 9))],
  sound: [snd('glass', 0, { f: 3000, d: 120, g: 0.18 }), snd('drop', 120, { f: 900, d: 50, g: 0.14 })],
});
icon('flask-conical', {
  family: 'science',
  parts: [p('fl', [12, 21], { s: 'M10.2 2.8v6.4L4.6 18.6a1.8 1.8 0 0 0 1.6 2.6h11.6a1.8 1.8 0 0 0 1.6-2.6l-5.6-9.4V2.8', l: 'M9 2.8h6' }, [p('liq', [12, 15.2], { d: 'M6.6 15.2h10.8' })])],
  concept: 'Flask swirls gently and the liquid inside sloshes, bubbling twice.',
  tracks: [t('fl', 0, e(140, { r: -5 }), e(140, { r: 4 }), k(280, 13)), t('liq', 60, e(140, { r: 8 }), k(220, 9))],
  sound: [snd('drop', 80, { f: 800, d: 50, g: 0.16 }), snd('drop', 190, { f: 1100, d: 45, g: 0.14 })],
});

// ── food ────────────────────────────────────────────────────────────────────
const FORK = ['M5 3v5.4a2.6 2.6 0 0 0 5.2 0V3', 'M7.6 3v18'];
const KNIFE = ['M18.8 15V3a4.6 4.6 0 0 0-3.4 4.4v5.4a2.2 2.2 0 0 0 2.2 2.2z', 'M18.8 15v6'];
icon('utensils', {
  family: 'food',
  parts: [p('fork', [7.6, 21], { l: FORK }), p('knife', [18.8, 21], { l: KNIFE })],
  concept: 'Fork and knife tilt toward each other — a small, opposing, controlled clink — and settle.',
  tracks: [t('fork', 0, e(120, { r: 7 }), k(320, 13)), t('knife', 0, e(120, { r: -7 }), k(320, 13))],
  sound: [snd('metal', 'fork:0', { f: 3200, d: 140, g: 0.16 })],
});
const FX = mRotate(-40, 12, 12), KX = mRotate(40, 12, 12);
icon('utensils-crossed', {
  family: 'food',
  parts: [p('fork', [12, 12], { l: FORK.map((d) => xf(xf(d, mMove(4.4, 0)), FX)) }), p('knife', [12, 12], { l: KNIFE.map((d) => xf(xf(d, mMove(-6.8, 0)), KX)) })],
  concept: 'Crossed fork and knife open apart and cross back with a clink.',
  tracks: [t('fork', 0, e(120, { r: -9 }), k(340, 13)), t('knife', 0, e(120, { r: 9 }), k(340, 13))],
  sound: [snd('metal', 'fork:0', { f: 3000, d: 140, g: 0.16 })],
});
icon('chef-hat', {
  family: 'food',
  parts: [p('hat', [12, 20.6], { s: 'M7 13.8a4 4 0 0 1-.8-7.8 5.8 5.8 0 0 1 11.6 0 4 4 0 0 1-.8 7.8v5.4a1.4 1.4 0 0 1-1.4 1.4H8.4A1.4 1.4 0 0 1 7 19.2z', d: 'M7 16.6h10' })],
  concept: 'Chef hat puffs up proudly and settles.',
  tracks: [t('hat', 0, e(120, { sy: 1.08, sx: 1.03 }), k(300, 11))],
  sound: [snd('pop', 0, { f: 400, f2: 600, d: 60, g: 0.2 })],
});
icon('cooking-pot', {
  family: 'food',
  parts: [p('pot', [12, 20], { s: 'M3.6 11.4h16.8v6.2a3 3 0 0 1-3 3H6.6a3 3 0 0 1-3-3z', l: ['M2 13.2h1.6', 'M20.4 13.2H22'] }), p('lid', [12, 9], { l: ['M3 9.4h18', 'M10.6 9.4V7.8a1.4 1.4 0 0 1 2.8 0v1.6'] })],
  concept: 'Lid rattles twice on the steam, then rests.',
  tracks: [t('lid', 0, e(60, { y: -0.9, r: -3 }), e(60, {}, 'in'), e(60, { y: -0.6, r: 2 }), e(60, {}, 'in'), k(520, 20))],
  sound: [snd('metal', 'lid:1', { f: 1100, d: 60, g: 0.18 }), snd('metal', 'lid:3', { f: 1150, d: 60, g: 0.15 })],
});
const STEAM = (x: number) => `M${x} 3.4c-.8 1 .8 2 0 3`;
icon('soup', {
  family: 'food',
  parts: [p('bowl', [12, 20], { s: 'M3.2 11.4h17.6a8.8 8.6 0 0 1-17.6 0z', l: 'M8.6 20.6h6.8' }), p('steam', [12, 6], { l: [STEAM(8.6), STEAM(12), STEAM(15.4)] })],
  concept: 'Steam curls rise from the bowl and draw upward.',
  tracks: [t('steam', 0, e(50, { draw: 0 }, 'in'), e(380, { y: -0.6 }, 'out'), k(260, 14))],
  sound: [snd('air', 0, { f: 3000, f2: 3600, d: 300, g: 0.1 })],
});
icon('pizza', {
  family: 'food',
  parts: [p('slice', [12, 21], { s: 'M12 21.2L3.4 6.4a14.6 14.6 0 0 1 17.2 0z', d: ['M5 9.2a11.8 11.8 0 0 1 14 0', dot(9.6, 11.8), dot(13.8, 12.2), dot(12, 15.4)] })],
  concept: 'Slice lifts away with a cheesy stretch and settles back.',
  tracks: [t('slice', 0, e(140, { y: -1.2, sy: 1.06 }), k(280, 12))],
  sound: [snd('rubber', 0, { f: 240, d: 80, g: 0.16 })],
});
icon('sandwich', {
  family: 'food',
  parts: [
    p('bottom', [12, 17.4], { s: rrect(3.4, 15.2, 17.2, 4.6, 1.6) }),
    p('fill', [12, 12.6], { l: 'M3 12.6c1.6 1 3.2 1 4.8 0s3.2-1 4.8 0 3.2 1 4.8 0 2.6-.8 3.6-.4' }),
    p('top', [12, 9], { s: 'M3.6 10a8.4 5.4 0 0 1 16.8 0z' }),
  ],
  concept: 'Top slice presses down on the filling and springs back up.',
  tracks: [t('top', 0, e(100, { y: 1.2 }), k(380, 12)), t('fill', 60, e(80, { sy: 0.8 }), k(380, 12))],
  sound: [snd('rubber', 'top:0', { f: 200, d: 70, g: 0.18 })],
});
icon('beef', {
  family: 'food',
  parts: [p('steak', [12, 12], { s: 'M15.4 5c3 1 5.2 3.8 5.2 6.8 0 4.4-4.4 7.4-9.6 7.4-3 0-5.4-1-6.6-2.4-1.2-1.4-1.4-3.4.2-4.6 1.4-1 3-.6 4-2 1.2-1.8 1.4-4.2 3.6-5 1-.4 2.2-.4 3.2-.2z', d: [circle(15.6, 9.6, 1.3), 'M7.6 15.2c2.2-.2 4-1.4 5-3.4', 'M11.6 17c2-.4 3.6-1.6 4.4-3.4'] })],
  concept: 'Steak sizzles — tiny, quick jitters on the hot pan — then rests.',
  tracks: [t('steak', 0, e(40, { y: -0.4 }), e(40, {}), e(40, { y: -0.3 }), e(40, {}), k(500, 18))],
  sound: [snd('crackle', 0, { d: 220, g: 0.24, f: 3200 })],
});
icon('fish', {
  family: 'food',
  parts: [p('body', [14, 12], { s: 'M8.4 12c1.8-3.2 4.4-5 7.4-5 3 0 5 1.8 6 5-1 3.2-3 5-6 5-3 0-5.6-1.8-7.4-5z', d: dot(17.6, 11) }, [p('tail', [8.4, 12], { s: 'M8.4 12L3 8.2v7.6z' })])],
  concept: 'Fish swims forward with a swish of its tail and glides back.',
  tracks: [t('body', 0, e(200, { x: 1.2 }, 'inOut'), k(220, 13)), t('tail', 0, e(70, { r: 14 }), e(80, { r: -12 }), k(320, 11))],
  sound: [snd('drop', 0, { f: 700, d: 60, g: 0.18 })],
});
icon('salad', {
  family: 'food',
  parts: [p('bowl', [12, 20], { s: 'M3 11.6h18a9 9 0 0 1-18 0z' }), p('leaves', [12, 11.6], { l: ['M7.6 11.6a3.4 3.4 0 0 1 5-3.6', 'M12.6 11.6a3.6 3.6 0 0 1 6.4-2.8', 'M10.4 8c0-2.4 1.4-4 3.4-4.4'] })],
  concept: 'Leaves are tossed up out of the bowl and fall back in.',
  tracks: [t('leaves', 0, e(120, { y: -1.6, r: -5 }), e(120, {}, 'in'), k(420, 15))],
  sound: [snd('paper', 0, { d: 140, g: 0.22, f: 2600 })],
});
icon('apple', {
  family: 'food',
  parts: [p('ap', [12, 21], { s: 'M12 7.6c-1.4-1-3-1.4-4.6-1-2.8.6-4.4 3.2-4.4 6.4 0 4.6 3 8.4 5.6 8.4 1.2 0 2-.6 3.4-.6s2.2.6 3.4.6c2.6 0 5.6-3.8 5.6-8.4 0-3.2-1.6-5.8-4.4-6.4-1.6-.4-3.2 0-4.6 1z', l: 'M12 7.6c0-2 .8-3.4 2.4-4.4' })],
  concept: 'Apple drops a little and bounces once on landing.',
  tracks: [t('ap', 0, e(120, { y: -1.8 }), e(110, {}, 'in'), e(60, { sy: 0.92, sx: 1.04 }), k(420, 13))],
  sound: [snd('thud', 'ap:1', { f: 180, d: 70, g: 0.3 })],
});
icon('carrot', {
  family: 'food',
  parts: [p('root', [12, 12], { s: 'M3 21l10.4-6.2a3.4 3.4 0 0 0 .8-5.2l-.4-.4a3.4 3.4 0 0 0-5.2.8z', d: ['M8.4 13.6l1.6 1.6', 'M6.4 17.2l1 1'] }, [p('greens', [14.6, 9.4], { l: ['M14.8 9.2l4.8-4.8', 'M13.8 6.6l1.4-3.4', 'M17.4 10.2l3.4-1.4'] })])],
  concept: 'Carrot is pulled up out of the soil and its greens wave.',
  tracks: [t('root', 0, e(130, { x: 1, y: -1 }), k(320, 13)), t('greens', 40, e(110, { r: 12 }), k(220, 9))],
  sound: [snd('pop', 'root:0', { f: 300, f2: 500, d: 60, g: 0.22 })],
});
icon('milk', {
  family: 'food',
  parts: [p('ct', [12, 21], { s: 'M8.4 2.8h7.2v2.4L18 9v10.2a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9l2.4-3.8z', d: ['M6 12.4h12', 'M8.4 5.2h7.2'] })],
  concept: 'Carton tips to pour and rights itself.',
  tracks: [t('ct', 0, e(180, { r: 14 }, 'inOut'), k(240, 13))],
  sound: [snd('drop', 120, { f: 700, d: 50, g: 0.14 }), snd('drop', 190, { f: 900, d: 50, g: 0.12 })],
});
icon('coffee', {
  family: 'food',
  parts: [p('mug', [12, 19.6], { s: 'M4.6 8.6h11.6v6.6a4.4 4.4 0 0 1-4.4 4.4H9a4.4 4.4 0 0 1-4.4-4.4z', l: 'M16.2 9.8h1.4a2.6 2.6 0 0 1 0 5.2h-1.4' }), p('steam', [10.4, 4], { l: ['M8.4 2.6c-.6.8.6 1.6 0 2.6', 'M12.2 2.6c-.6.8.6 1.6 0 2.6'] })],
  concept: 'Steam curls up from the mug as it warms your hands.',
  tracks: [t('steam', 0, e(50, { draw: 0 }, 'in'), e(360, { y: -0.6 }, 'out'), k(260, 14)), t('mug', 0, e(100, { sy: 0.97 }), k(380, 14))],
  sound: [snd('air', 0, { f: 3000, f2: 3500, d: 260, g: 0.1 })],
});
icon('cup-soda', {
  family: 'food',
  parts: [p('cup', [12, 20], { s: 'M5.6 8.6h12.8l-1.4 11.6a1.6 1.6 0 0 1-1.6 1.4H8.6A1.6 1.6 0 0 1 7 20.2z', l: 'M4.4 8.6h15.2' }), p('straw', [12, 8.6], { l: 'M12 8.6l1.4-5.6 3.2-.6' })],
  concept: 'Straw bobs with a sip; the cup squeezes slightly.',
  tracks: [t('straw', 0, e(90, { y: 0.8 }), k(360, 12)), t('cup', 40, e(90, { sx: 0.95 }), k(380, 13))],
  sound: [snd('pop', 0, { f: 600, f2: 400, d: 50, g: 0.18 })],
});
icon('wine', {
  family: 'food',
  parts: [p('glass', [12, 20.6], { s: 'M7.4 2.8h9.2l.4 4.4a5 5 0 0 1-10 0z', l: ['M12 12.2v8.4', 'M8.4 20.6h7.2'] }, [p('wine', [12, 6.6], { d: 'M7.2 6.6h9.6' })])],
  concept: 'Glass swirls on its base and the wine sloshes inside.',
  tracks: [t('glass', 0, e(140, { r: -6 }), k(240, 11)), t('wine', 40, e(140, { r: 10 }), k(200, 9))],
  sound: [snd('glass', 0, { f: 3200, d: 260, g: 0.22 })],
});
icon('beer', {
  family: 'food',
  parts: [p('mug', [11, 21], { s: 'M5.4 7h10.4v12.4a1.6 1.6 0 0 1-1.6 1.6H7a1.6 1.6 0 0 1-1.6-1.6z', l: 'M15.8 9.8h1.8a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-1.8', d: ['M9 10.4v6.6', 'M12.2 10.4v6.6'] }), p('foam', [10.6, 5], { l: 'M5 7a2.4 2.4 0 0 1 2.6-3.4 2.8 2.8 0 0 1 4.6 0 2.4 2.4 0 0 1 4 3.4' })],
  concept: 'Mug raises in a toast; the foam bubbles up and settles.',
  tracks: [t('mug', 0, e(140, { r: -8, y: -0.6 }), k(260, 12)), t('foam', 60, e(100, { sy: 1.2 }), k(320, 11))],
  sound: [snd('glass', 'mug:0', { f: 1900, d: 180, g: 0.2 })],
});
icon('glass-water', {
  family: 'food',
  parts: [p('gl', [12, 21], { s: 'M5.6 3.4h12.8l-1.6 16.2a1.6 1.6 0 0 1-1.6 1.4H8.8a1.6 1.6 0 0 1-1.6-1.4z' }, [p('water', [12, 10.2], { d: 'M6.6 10.2c1.8-1 3.6-1 5.4 0s3.6 1 5.4 0' })])],
  concept: 'Water sloshes side to side in the glass and calms.',
  tracks: [t('water', 0, e(120, { r: 8 }), e(120, { r: -6 }), k(220, 9))],
  sound: [snd('drop', 0, { f: 800, d: 60, g: 0.16 })],
});
icon('cake', {
  family: 'food',
  parts: [p('cake', [12, 20.6], { s: [rrect(3.4, 13.4, 17.2, 7.2, 1.6), rrect(6.4, 9, 11.2, 4.4, 1.4)], l: 'M12 9V6.2' }, [p('flame', [12, 5.4], { s: 'M12 2.8c.9.8.9 1.9 0 2.6-.9-.7-.9-1.8 0-2.6z' })])],
  concept: 'Candle flame flickers in the breath of a wish, then burns steady.',
  tracks: [t('flame', 0, e(70, { sx: 0.7, r: -12 }), e(70, { sx: 1.2, r: 8 }), e(70, { r: -4 }), k(400, 14))],
  sound: [snd('crackle', 0, { d: 160, g: 0.14, f: 2200 })],
});
icon('ice-cream-cone', {
  family: 'food',
  parts: [p('cone', [12, 21], { s: 'M6.6 11.2L12 21.6l5.4-10.4z', d: 'M8.8 14l5.6 3.6' }), p('scoop', [12, 11.2], { s: 'M6 11.2a6 6 0 1 1 12 0z' })],
  concept: 'Scoop wobbles on top of the cone and settles.',
  tracks: [t('scoop', 0, e(90, { r: -8 }), e(90, { r: 6 }), k(300, 10))],
  sound: [snd('pop', 0, { f: 380, f2: 520, d: 60, g: 0.18 })],
});
icon('cookie', {
  family: 'food',
  parts: [p('ck', [12, 12], { s: 'M20.8 12.2A8.8 8.8 0 1 1 11.8 3.2a3 3 0 0 0 4 3.6 3 3 0 0 0 3.6 4 3 3 0 0 0 1.4 1.4z', d: [dot(8.4, 9.4), dot(12.6, 12.2), dot(9.2, 15.4), dot(15.6, 15.8)] })],
  concept: 'Cookie gives a crunchy bounce as a bite is taken.',
  tracks: [t('ck', 0, e(70, { s: 0.94, r: -4 }), k(420, 13))],
  sound: [snd('crackle', 0, { d: 120, g: 0.24, f: 2000 })],
});

// ── property & home ─────────────────────────────────────────────────────────
const HOUSE = 'M3.4 10.2L12 3.2l8.6 7v9.4a1.6 1.6 0 0 1-1.6 1.6H5a1.6 1.6 0 0 1-1.6-1.6z';
const DOOR = 'M9.6 21.2v-5.6a1 1 0 0 1 1-1h2.8a1 1 0 0 1 1 1v5.6';
icon('house', {
  family: 'house',
  parts: [p('h', [12, 12], { s: HOUSE }, [p('door', [9.6, 18], { d: DOOR })])],
  concept: 'The door swings open a small amount on its hinge and closes; the house stays put.',
  tracks: [t('door', 0, e(160, { sx: 0.35 }), hold(60, { sx: 0.35 }), e(120, {}, 'in'), k(520, 20))],
  sound: [snd('wood', 0, { f: 200, d: 120, g: 0.18 }), snd('click', 'door:2', { f: 1600, g: 0.24 })],
});
icon('houses', {
  family: 'house',
  parts: [
    p('back', [16, 12], { l: 'M12.6 5.2l2.6-2.2a1.4 1.4 0 0 1 1.8 0l4.4 3.6v12.6a1.4 1.4 0 0 1-1.4 1.4h-2' }),
    p('h', [9, 14], { s: 'M2.6 12.6l6.4-5.4 6.4 5.4v7.2a1.4 1.4 0 0 1-1.4 1.4H4a1.4 1.4 0 0 1-1.4-1.4z' }, [p('door', [7.6, 18], { d: 'M7.6 21.2v-3.6a.8.8 0 0 1 .8-.8h1.2a.8.8 0 0 1 .8.8v3.6' })]),
  ],
  concept: 'Front door opens and closes; the house behind gives a neighbourly nod.',
  tracks: [t('door', 0, e(150, { sx: 0.35 }), hold(50, { sx: 0.35 }), e(110, {}, 'in'), k(520, 20)), t('back', 80, e(100, { y: -0.6 }), k(380, 14))],
  sound: [snd('click', 'door:2', { f: 1600, g: 0.22 })],
});
icon('hotel', {
  family: 'building',
  parts: [p('bld', [12, 21.2], { s: rrect(4.4, 2.8, 15.2, 18.4, 1.6), d: 'M10 21.2v-3.4h4v3.4' }, [p('sign', [12, 10.4], { d: ['M9.4 7.6v5.6', 'M14.6 7.6v5.6', 'M9.4 10.4h5.2'] })])],
  concept: 'The H sign glows with a pulse as the front-desk bell rings.',
  tracks: [t('sign', 0, e(100, { s: 1.15 }), k(340, 13))],
  sound: [snd('metal', 0, { f: 2900, d: 300, g: 0.18 })],
});
icon('school', {
  family: 'building',
  parts: [
    p('bld', [12, 21.2], { l: ['M2.6 21.2h18.8', 'M3.6 21.2V13a1.4 1.4 0 0 1 1.4-1.4h3.6', 'M20.4 21.2V13a1.4 1.4 0 0 0-1.4-1.4h-3.6'], s: 'M8.6 21.2V9.4l3.4-3 3.4 3v11.8', d: 'M10.6 21.2v-3.2h2.8v3.2' }),
    p('flag', [12, 2.4], { l: ['M12 6.4V2.4', 'M12 2.4h3.4l-1 1.2 1 1.2H12'] }),
  ],
  concept: 'Flag ripples on the bell tower as the school bell rings once.',
  tracks: [t('flag', 0, e(90, { sx: 0.7 }), e(90, { sx: 1.1 }), k(320, 11))],
  sound: [snd('metal', 0, { f: 1500, d: 320, g: 0.2 })],
});
icon('university', {
  family: 'building',
  parts: [
    p('bld', [12, 21], { s: rrect(4.4, 11.4, 15.2, 9.6, 1.2), l: 'M2.6 21h18.8', d: ['M8 14v4.4', 'M12 14v4.4', 'M16 14v4.4'] }),
    p('cap', [12, 6.6], { s: 'M12 3.2L3.8 7l8.2 3.8L20.2 7z' }, [p('tassel', [18.6, 7.6], { l: 'M18.6 7.6v3' })]),
  ],
  concept: 'The mortarboard lifts as if tossed in celebration; the tassel swings and settles.',
  tracks: [t('cap', 0, e(120, { y: -1.4, r: -4 }), e(110, {}, 'in'), k(420, 15)), t('tassel', 120, e(110, { r: 18 }), k(180, 8))],
  sound: [snd('air', 0, { f: 700, f2: 1500, d: 120, g: 0.16 }), snd('paper', 'cap:1', { d: 60, g: 0.18 })],
});
const BOOK_SP = (x: number) => rrect(x, 4, 3.6, 16.6, 1);
icon('library', {
  family: 'book',
  parts: [p('a', [5.2, 20.6], { s: BOOK_SP(3.4) }), p('b', [10.2, 20.6], { s: BOOK_SP(8.4) }), p('lean', [17.8, 20.6], { s: xf(rrect(14.2, 4.6, 3.6, 16, 1), mRotate(-16, 17.8, 20.6)) })],
  concept: 'The leaning book tips upright, wobbles, and falls back to lean on its neighbours.',
  tracks: [t('lean', 0, e(150, { r: 16 }), k(220, 10))],
  sound: [snd('wood', 'lean:0', { f: 320, d: 60, g: 0.22 })],
});
icon('library-big', {
  family: 'book',
  parts: [
    p('shelf', [12, 20.8], { l: 'M2.4 20.8h19.2' }),
    p('a', [5, 20], { s: rrect(3, 5.4, 4, 15.4, 1.2) }),
    p('b', [10, 20], { s: rrect(8, 3.2, 4, 17.6, 1.2), d: 'M8 7h4' }),
    p('lean', [18.6, 20.6], { s: xf(rrect(14.6, 4.6, 4.8, 16, 1.2), mRotate(-14, 18.6, 20.6)) }),
  ],
  concept: 'The big leaning volume tips upright and falls back against the shelf.',
  tracks: [t('lean', 0, e(150, { r: 14 }), k(220, 10))],
  sound: [snd('wood', 'lean:0', { f: 280, d: 70, g: 0.24 })],
});
icon('door-closed', {
  family: 'door',
  parts: [p('door', [12, 21], { s: 'M18 21V4.6a1.6 1.6 0 0 0-1.6-1.6H7.6A1.6 1.6 0 0 0 6 4.6V21', l: 'M3.4 21h17.2', d: 'M14.4 12h.01' })],
  concept: 'Two knocks: the door shudders twice in its frame.',
  tracks: [t('door', 0, e(40, { x: -0.3 }), e(60, {}), e(40, { x: -0.3 }), k(520, 20))],
  sound: [snd('wood', 0, { f: 240, d: 60, g: 0.32 }), snd('wood', 100, { f: 240, d: 60, g: 0.28 })],
});
icon('door-open', {
  family: 'door',
  parts: [p('frame', [12, 21], { l: ['M14.2 3.4h3.2a1.6 1.6 0 0 1 1.6 1.6V21', 'M3 21h18'] }), p('door', [14.2, 12], { s: 'M14.2 21V3.4L7 4.8a1.2 1.2 0 0 0-1 1.2v14.6z', d: 'M11.2 12.4h.01' })],
  concept: 'Door swings a little wider on its hinge and settles back ajar.',
  tracks: [t('door', 0, e(160, { sx: 0.7 }), k(260, 12))],
  sound: [snd('wood', 0, { f: 180, d: 140, g: 0.18 })],
});
icon('bath', {
  family: 'bath',
  parts: [p('tub', [12, 20], { s: 'M3 12h18v3a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z', l: ['M7 20l-1 1.6', 'M17 20l1 1.6'] }), p('tap', [8, 7], { l: 'M6.4 12V5.4a2 2 0 0 1 3.6-1.2' })],
  concept: 'Tap turns and the tub fills with a gentle bob of the water line.',
  tracks: [t('tap', 0, e(120, { r: 8 }), k(300, 13)), t('tub', 80, e(100, { sy: 0.96 }), k(340, 12))],
  sound: [snd('drop', 60, { f: 700, d: 50, g: 0.16 }), snd('drop', 140, { f: 900, d: 50, g: 0.14 })],
});
icon('shower-head', {
  family: 'bath',
  parts: [
    p('pipe', [7, 12], { l: ['M3.6 21V7.4a3.6 3.6 0 0 1 3.6-3.6h4.4', 'M11.6 3.8v2.4'], s: 'M8.6 6.2h6l1.4 3.4H7.2z' }),
    ...[[9.6, 12.4], [12, 12.4], [14.4, 12.4], [10.8, 15.4], [13.2, 15.4], [12, 18.4]].map(([x, y], i) => p('d' + i, [x, y], { l: dot(x, y) })),
  ],
  concept: 'Water drops fall from the head in a quick sequence.',
  tracks: [0, 1, 2, 3, 4, 5].map((i) => t('d' + i, i * 40, e(70, { y: 1, s: 1.6 }), k(420, 14))),
  sound: [0, 80, 160].map((at, i) => snd('drop', at, { f: 800 + i * 150, d: 40, g: 0.12 })),
});
const SOFA_SEAT = 'M3 13.4a2 2 0 0 1 4 0v1.6h10v-1.6a2 2 0 0 1 4 0v4.2a1.6 1.6 0 0 1-1.6 1.6H4.6A1.6 1.6 0 0 1 3 17.6z';
icon('sofa', {
  family: 'furniture',
  parts: [p('sofa', [12, 19.2], { s: SOFA_SEAT, l: ['M5 11.4V7.4A2.4 2.4 0 0 1 7.4 5h9.2A2.4 2.4 0 0 1 19 7.4v4', 'M5.4 19.2v1.6', 'M18.6 19.2v1.6'] })],
  concept: 'Cushions sink as someone sits and spring back.',
  tracks: [t('sofa', 0, e(110, { sy: 0.94 }), k(320, 11))],
  sound: [snd('rubber', 0, { f: 120, d: 100, g: 0.2 })],
});
icon('armchair', {
  family: 'furniture',
  parts: [p('ch', [12, 19.2], { s: 'M4.4 13.4a2 2 0 0 1 4 0v1.6h7.2v-1.6a2 2 0 0 1 4 0v4.2a1.6 1.6 0 0 1-1.6 1.6H6a1.6 1.6 0 0 1-1.6-1.6z', l: ['M6.4 11.4V7A2.4 2.4 0 0 1 8.8 4.6h6.4A2.4 2.4 0 0 1 17.6 7v4.4', 'M6.6 19.2v1.6', 'M17.4 19.2v1.6'] })],
  concept: 'Armchair cushion sinks as someone settles in, then springs back.',
  tracks: [t('ch', 0, e(110, { sy: 0.94 }), k(320, 11))],
  sound: [snd('rubber', 0, { f: 130, d: 100, g: 0.2 })],
});
icon('lamp', {
  family: 'furniture',
  parts: [p('stand', [12, 20.6], { l: ['M12 10.2v10.4', 'M8.4 20.6h7.2'] }), p('shade', [12, 3], { s: 'M8.4 2.8h7.2l2.6 7.4H5.8z' }, [p('cord', [15.4, 10.2], { l: 'M15.4 10.2v3' })])],
  concept: 'Pull-cord tugs, the shade swings, and the lamp clicks on.',
  tracks: [t('cord', 0, e(90, { y: 1.2 }), k(420, 13)), t('shade', 90, e(110, { r: 5 }), k(200, 9))],
  sound: [snd('click', 'cord:0', { f: 2000, g: 0.3 })],
});
icon('ruler', {
  family: 'tools',
  parts: [p('r', [12, 12], { s: R45(rrect(2.4, 8.4, 19.2, 7.2, 1.4), -45), d: [6, 9, 12, 15, 18].map((x, i) => R45(`M${x} 8.4v${i % 2 ? 2.4 : 3.4}`, -45)) })],
  concept: 'Ruler slides along its edge to measure, ticks once, and returns.',
  tracks: [t('r', 0, e(160, { x: 1, y: -1 }, 'inOut'), k(300, 14))],
  sound: [snd('tick', 'r:0', { f: 2600, d: 25, g: 0.2 })],
});
icon('square-letter-p', {
  family: 'sign',
  parts: [p('sq', [12, 12], { s: rrect(3.5, 3.5, 17, 17, 3.2) }, [p('P', [12, 12], { d: 'M9.6 16.8V7.2h3.4a2.9 2.9 0 0 1 0 5.8H9.6' })])],
  concept: 'The P redraws on the parking sign.',
  tracks: [t('P', 0, e(50, { draw: 0 }, 'in'), e(380, {}, 'inOut'))],
  sound: [snd('digital', 'P:1-40', { f: 880, n: [0, 7], d: 50, g: 0.16 })],
});
const PINE = 'M16.6 4.4l4 6.4h-2.4l2.6 4.6h-8.4l2.6-4.6h-2.4z';
icon('trees', {
  family: 'nature',
  parts: [p('t1', [8, 21], { s: circle(8, 8.6, 5), l: 'M8 13.6v7.4' }), p('t2', [16.6, 21], { s: PINE, l: 'M16.6 15.4v5.6' }), p('ground', [12, 21], { l: 'M2.6 21h18.8' })],
  concept: 'Both trees sway in a breeze, one after the other.',
  tracks: [sway('t1', 0, 5), sway('t2', 80, -5)],
  sound: [snd('air', 0, { f: 500, f2: 900, d: 300, g: 0.14 })],
});
icon('tree-deciduous', {
  family: 'nature',
  parts: [p('tr', [12, 21.4], { s: 'M8 18a4.6 4.6 0 0 1-1.8-8.8 6 6 0 0 1 11.6 0A4.6 4.6 0 0 1 16 18z', l: 'M12 18v3.4', d: 'M12 14.4l2.4-2' })],
  concept: 'Tree sways in the breeze from its trunk and settles.',
  tracks: [sway('tr', 0, 5)],
  sound: [snd('air', 0, { f: 500, f2: 900, d: 300, g: 0.14 })],
});
icon('tree-palm', {
  family: 'nature',
  parts: [p('trunk', [12, 21.4], { l: 'M12 21.4c0-6.4.6-10.4 2-12.4' }, [p('fronds', [14, 9], { l: ['M14 9c-2.4-3-6-3.8-9.6-2.4', 'M14 9c.2-3.2 2.6-5.4 6.2-5.6', 'M14 9c2.6-.8 5.2 0 7 2.2', 'M14 9c-2.8.4-4.6 2.4-5 5.4'] })])],
  concept: 'Palm fronds sway in the sea breeze while the trunk bends slightly.',
  tracks: [sway('trunk', 0, 3), t('fronds', 60, e(160, { r: -8 }, 'inOut'), k(140, 8))],
  sound: [snd('air', 0, { f: 400, f2: 800, d: 340, g: 0.14 })],
});
icon('sprout', {
  family: 'nature',
  parts: [p('st', [12, 21], { l: ['M12 21V11', 'M8 21h8'] }, [p('l1', [12, 11], { s: 'M12 11c0-3.2-2.4-5.6-6.4-5.6 0 3.6 2.4 5.6 6.4 5.6z' }), p('l2', [12, 13.6], { s: 'M12 13.6c0-3 2.2-5.2 5.6-5.2 0 3-2.2 5.2-5.6 5.2z' })])],
  concept: 'Sprout stretches up from the soil and its two leaves unfurl.',
  tracks: [t('st', 0, e(160, { sy: 0.85 }, 'in'), k(240, 12)), t('l1', 100, e(110, { r: 14 }), k(260, 11)), t('l2', 150, e(110, { r: -14 }), k(260, 11))],
  sound: [snd('pop', 100, { f: 360, f2: 560, d: 60, g: 0.16 })],
});
icon('leaf', {
  family: 'nature',
  parts: [p('lf', [5, 19], { s: 'M5 19c0-9 5-14.4 15.4-14.4C20.4 14 15 19 5 19z', d: 'M5 19l9.4-9.4' })],
  concept: 'Leaf flutters on its stem and settles.',
  tracks: [t('lf', 0, e(110, { r: -9 }), e(110, { r: 6 }), k(220, 10))],
  sound: [snd('paper', 0, { d: 150, g: 0.2, f: 2800 })],
});
const PICKET = (x: number) => `M${x} 6.4l1.4-2 1.4 2v14.2h-2.8z`;
icon('fence', {
  family: 'property',
  parts: [p('rails', [12, 12], { l: ['M6.4 9.6h3.6', 'M12.4 9.6h3.6', 'M6.4 15.4h3.6', 'M12.4 15.4h3.6', 'M18.4 9.6H21', 'M3 9.6h.6', 'M18.4 15.4H21', 'M3 15.4h.6'] }), ...[3.6, 9.6, 15.6].map((x, i) => p('p' + i, [x + 1.4, 20.6], { s: PICKET(x) }))],
  concept: 'Pickets pop up in a row, one after another, like a fence being raised.',
  tracks: [0, 1, 2].map((i) => t('p' + i, i * 70, e(90, { sy: 0.85 }), k(420, 13))),
  sound: [0, 70, 140].map((at) => snd('wood', at, { f: 420, d: 40, g: 0.2 })),
});
icon('hammer', {
  family: 'tools',
  parts: [p('hm', [5, 20], { s: [xf(rrect(10.8, 8.4, 2.4, 13.2, 1.2), mRotate(-42, 12, 12)), xf('M6.2 3.6h9.6a1.6 1.6 0 0 1 1.6 1.6v1.8a1.6 1.6 0 0 1-1.6 1.6H6.2l-1.8-1.6v-1.8z', mRotate(-42, 12, 12))] })],
  concept: 'Hammer draws back and strikes, bouncing slightly off the nail.',
  tracks: [t('hm', 0, e(140, { r: -18 }), e(90, { r: 6 }, 'in'), k(420, 14))],
  sound: [snd('wood', 'hm:1', { f: 600, d: 40, g: 0.34 }), snd('metal', 'hm:1', { f: 2200, d: 60, g: 0.14 })],
});
const DROP = 'M12 3c3.6 4.2 6 7.6 6 10.8a6 6 0 0 1-12 0C6 10.6 8.4 7.2 12 3z';
icon('droplet', {
  family: 'water',
  parts: [p('d', [12, 19.8], { s: DROP })],
  concept: 'Drop falls a short way and lands with a soft squash.',
  tracks: [t('d', 0, e(110, { y: -1.6 }), e(100, {}, 'in'), e(60, { sy: 0.86, sx: 1.08 }), k(420, 13))],
  sound: [snd('drop', 'd:1', { f: 900, d: 70, g: 0.3 })],
});
icon('droplets', {
  family: 'water',
  parts: [p('a', [8.6, 19.6], { s: xf(DROP, mul(mMove(-3.4, 1.4), mRotate(0))) }), p('b', [17.6, 12], { s: 'M17.6 3.4c2 2.4 3.4 4.4 3.4 6.2a3.4 3.4 0 0 1-6.8 0c0-1.8 1.4-3.8 3.4-6.2z' })],
  concept: 'Two drops fall in turn, each landing with a soft squash.',
  tracks: [t('b', 0, e(100, { y: -1.4 }), e(90, {}, 'in'), k(420, 13)), t('a', 120, e(110, { y: -1.4 }), e(100, {}, 'in'), e(60, { sy: 0.88 }), k(420, 13))],
  sound: [snd('drop', 'b:1', { f: 1200, d: 50, g: 0.22 }), snd('drop', 'a:1', { f: 850, d: 70, g: 0.28 })],
});
