/** Categories 8 (education awards), 12 (travel), 13 (social), 18 (media), 20–22 (events, charity, gaming). */
import { circle, dot, e, heart, hold, icon, k, mMirrorX, mMirrorY, mMove, mRotate, mul, p, polar, ray, rrect, snd, star, t, xf, n } from '../author/kit';
import { corner, inner, off, plain, type Base } from '../author/compose';
import { BRIEFCASE } from './life';
import { CAMERA } from './work';
import { HAND_PALM } from './commerce';
import type { Track } from '../core/types';

// ── media ───────────────────────────────────────────────────────────────────
off('camera-off', CAMERA);
const HEX = Array.from({ length: 6 }, (_, i) => polar(12, 12, 3.6, i * 60));
icon('aperture', {
  family: 'camera',
  parts: [p('ring', [12, 12], { s: circle(12, 12, 9) }, [p('blades', [12, 12], { d: HEX.map(([x, y], i) => { const [x2, y2] = polar(12, 12, 9, i * 60 + 98); return `M${n(x)} ${n(y)}L${n(x2)} ${n(y2)}`; }) })])],
  concept: 'Iris blades rotate closed a step and open again, locking on their six-fold symmetry.',
  tracks: [{ ...t('blades', 0, e(160, { r: 30, s: 0.85 }, 'in'), e(220, { r: 60 }, 'out')), sym: 60 }],
  sound: [snd('click', 0, { f: 2400, g: 0.3 }), snd('click', 'blades:0', { f: 2000, g: 0.26 })],
});
icon('crop', {
  family: 'edit',
  parts: [p('a', [10, 12], { l: 'M6 2.6V16a2 2 0 0 0 2 2h13.4' }), p('b', [14, 12], { l: 'M18 21.4V8a2 2 0 0 0-2-2H2.6' })],
  concept: 'Crop guides tighten toward each other and relax back to the frame.',
  tracks: [t('a', 0, e(120, { x: 1, y: -1 }), k(400, 15)), t('b', 0, e(120, { x: -1, y: 1 }), k(400, 15))],
  sound: [snd('click', 'a:0', { f: 2200, g: 0.26 })],
});
icon('focus', {
  family: 'camera',
  parts: [p('vf', [12, 12], { l: ['M3.6 7.6V6a2.4 2.4 0 0 1 2.4-2.4h1.6', 'M16.4 3.6H18A2.4 2.4 0 0 1 20.4 6v1.6', 'M20.4 16.4V18a2.4 2.4 0 0 1-2.4 2.4h-1.6', 'M7.6 20.4H6A2.4 2.4 0 0 1 3.6 18v-1.6'] }), p('pt', [12, 12], { s: circle(12, 12, 3) })],
  concept: 'Focus point tightens and the frame pinches in as the lens finds focus.',
  tracks: [t('pt', 0, e(110, { s: 1.35 }), k(380, 13)), t('vf', 40, e(110, { s: 0.92 }), k(380, 14))],
  sound: [snd('tick', 0, { f: 2400, d: 25, g: 0.18 }), snd('tick', 90, { f: 2800, d: 25, g: 0.18 })],
});
icon('play', {
  family: 'media',
  parts: [p('tri', [12, 12], { s: 'M7 4.6a1 1 0 0 1 1.5-.9l11 7.4a1 1 0 0 1 0 1.8l-11 7.4A1 1 0 0 1 7 19.4z' })],
  concept: 'Play triangle advances with a small forward nudge and settles.',
  tracks: [t('tri', 0, e(110, { x: 1.4 }), k(360, 13))],
  sound: [snd('click', 0, { f: 2400, g: 0.3 })],
});
icon('pause', {
  family: 'media',
  parts: [p('l', [7.7, 12], { s: rrect(5.6, 4, 4.2, 16, 1.2) }), p('r', [16.3, 12], { s: rrect(14.2, 4, 4.2, 16, 1.2) })],
  concept: 'Pause bars separate slightly and settle back together.',
  tracks: [t('l', 0, e(110, { x: -0.9 }), k(400, 15)), t('r', 0, e(110, { x: 0.9 }), k(400, 15))],
  sound: [snd('click', 0, { f: 1900, g: 0.3 })],
});
const SPEAKER = 'M10.6 4.8L6.4 8.6H3.8a1 1 0 0 0-1 1v4.8a1 1 0 0 0 1 1h2.6l4.2 3.8a.6.6 0 0 0 1-.4V5.2a.6.6 0 0 0-1-.4z';
const W1 = 'M15 9.4a3.8 3.8 0 0 1 0 5.2', W2 = 'M17.8 6.6a7.6 7.6 0 0 1 0 10.8';
const speaker = (name: string, waves: string[], concept: string, f: number) =>
  icon(name, {
    family: 'volume',
    parts: [p('spk', [7, 12], { s: SPEAKER }), ...waves.map((w, i) => p('w' + i, [12, 12], { l: w }))],
    concept,
    tracks: [t('spk', 0, e(70, { sx: 0.9 }), k(460, 14)), ...waves.map((_, i) => t('w' + i, 50 + i * 70, e(80, { x: 0.8 }), k(400, 13)))],
    sound: [snd('pluck', 0, { f, d: 160, g: 0.24 })],
  });
speaker('volume', [], 'Speaker cone pumps once.', 110);
speaker('volume-1', [W1], 'Speaker pumps and a sound wave pushes outward.', 165);
speaker('volume-2', [W1, W2], 'Speaker pumps and both waves ripple outward in turn.', 220);
icon('volume-x', {
  family: 'volume',
  parts: [p('spk', [7, 12], { s: SPEAKER }), p('x', [18, 12], { l: 'M15.4 9.4l5.2 5.2M20.6 9.4l-5.2 5.2' })],
  concept: 'Mute: the x redraws beside the speaker, which flinches quiet.',
  tracks: [t('x', 0, e(60, { draw: 0 }, 'in'), e(260, {}, 'out')), t('spk', 0, e(80, { s: 0.92 }), k(420, 15))],
  sound: [snd('thud', 'x:1', { f: 140, d: 60, g: 0.24 })],
});
icon('eighth-note', {
  family: 'music',
  parts: [p('note', [9, 18], { s: circle(8, 18, 2.8), l: ['M10.8 18V3.6', 'M10.8 3.6c2.4 1.4 5.2 2.2 6.2 5.6'] })],
  concept: 'Note bobs on the beat — a small hop and tilt — and lands.',
  tracks: [t('note', 0, e(100, { y: -1.4, r: -6 }), e(90, {}, 'in'), k(420, 14))],
  sound: [snd('pluck', 0, { f: 523, d: 220, g: 0.26 })],
});
icon('eighth-notes', {
  family: 'music',
  parts: [
    p('beam', [14.6, 6], { l: ['M9.2 18V5.6L20 3.6V16', 'M9.2 9.2L20 7.2'] }),
    p('n1', [6.6, 18], { s: circle(6.6, 18, 2.6) }),
    p('n2', [17.4, 16], { s: circle(17.4, 16, 2.6) }),
  ],
  concept: 'The two notes bounce in alternation like a short melody.',
  tracks: [t('n1', 0, e(90, { y: -1.2 }), k(420, 13)), t('n2', 120, e(90, { y: -1.2 }), k(420, 13)), t('beam', 0, e(90, { r: -4 }), e(110, { r: 4 }), k(380, 14))],
  sound: [snd('pluck', 0, { f: 523, d: 180, g: 0.22 }), snd('pluck', 120, { f: 659, d: 200, g: 0.22 })],
});

// ── education & awards ──────────────────────────────────────────────────────
icon('graduation-cap', {
  family: 'education',
  parts: [p('cap', [12, 9], { s: 'M12 4.4L2.6 9l9.4 4.6L21.4 9z', l: 'M6.4 11.2v4.8c0 1.6 2.6 3 5.6 3s5.6-1.4 5.6-3v-4.8' }, [p('tassel', [21.4, 9], { l: 'M21.4 9v5.2' })])],
  concept: 'Tassel swings with gravity while the cap stays stable.',
  tracks: [t('tassel', 0, e(140, { r: 22 }), k(150, 7))],
  sound: [snd('paper', 0, { d: 80, g: 0.16, f: 3400 })],
});
const PENCIL_P = 'M15.4 4.4a2.1 2.1 0 0 1 3 0l1.2 1.2a2.1 2.1 0 0 1 0 3L9.1 19.1l-4.8 1.1 1.1-4.8z';
icon('pencil-ruler', {
  family: 'education',
  parts: [
    p('ruler', [12, 12], { s: xf(rrect(2.2, 9.6, 19.6, 4.8, 1.2), mRotate(45, 12, 12)), d: [6, 9, 15, 18].map((x) => xf(`M${x} 9.6v2`, mRotate(45, 12, 12))) }),
    p('pencil', [6, 18], { s: PENCIL_P }),
  ],
  cut: { els: [[PENCIL_P, 's', 2.4]], ids: ['ruler'] },
  concept: 'Pencil sketches a short line along the ruler and lifts.',
  tracks: [t('pencil', 0, e(80, { x: -0.8, y: 0.7 }), e(80, { x: 0.5 }), e(80, { x: -0.6, y: 0.6 }), k(320, 17)), t('ruler', 0, e(120, { x: 0.6, y: 0.6 }), k(320, 15))],
  sound: [snd('scratch', 0, { d: 230, g: 0.26, f: 4200 })],
});
icon('eraser', {
  family: 'education',
  parts: [p('er', [12, 14], { s: 'M20.4 13.4l-7 7H8.8L3.6 15.2a1.8 1.8 0 0 1 0-2.6l9.4-9.4a1.8 1.8 0 0 1 2.6 0l4.8 4.8a1.8 1.8 0 0 1 0 2.6z', d: 'M8.4 8.6l7 7' }), p('line', [17, 20.4], { l: 'M13.4 20.4h7' })],
  concept: 'Eraser rubs back and forth twice and lifts.',
  tracks: [t('er', 0, e(70, { x: -1 }), e(70, { x: 1 }), e(70, { x: -0.8 }), k(380, 16))],
  sound: [snd('scratch', 0, { d: 220, g: 0.24, f: 1600 })],
});
icon('certificate', {
  family: 'award',
  parts: [
    p('doc', [12, 12], { s: rrect(2.6, 3.6, 18.8, 13.2, 1.8), d: ['M6 7.8h9.6', 'M6 11.2h5.4'] }),
    p('seal', [16.4, 15.6], { s: circle(16.4, 15.6, 2.8), l: 'M14.8 18l-.8 3.4 2.4-1.2 2.4 1.2-.8-3.4' }),
  ],
  cut: { els: [[circle(16.4, 15.6, 4.6), 'f']], ids: ['doc'] },
  concept: 'The seal is stamped onto the certificate and its ribbons flutter.',
  tracks: [t('seal', 0, e(90, { s: 1.3, y: -0.6 }), e(80, {}, 'in'), k(480, 15))],
  sound: [snd('thud', 'seal:1', { f: 160, d: 70, g: 0.3 })],
});
icon('medal', {
  family: 'award',
  parts: [
    p('rib', [12, 3], { l: ['M7.4 2.8l3.4 6.4', 'M16.6 2.8l-3.4 6.4'] }),
    p('med', [12, 3], { s: circle(12, 15, 5.6), d: star(12, 15.2, 2.6, 1.15, 5) }),
  ],
  concept: 'Medal swings on its ribbon like a pendulum and settles.',
  tracks: [t('med', 0, e(140, { r: 12 }), k(150, 7.5))],
  sound: [snd('metal', 0, { f: 1800, d: 160, g: 0.2 })],
});
icon('trophy', {
  family: 'award',
  parts: [
    p('cup', [12, 20.6], { s: 'M7 3.6h10v5.6a5 5 0 0 1-10 0z', l: ['M7 5.2H4.8a1.6 1.6 0 0 0-1.6 1.6v.4a3 3 0 0 0 3 3H7', 'M17 5.2h2.2a1.6 1.6 0 0 1 1.6 1.6v.4a3 3 0 0 1-3 3H17', 'M12 14.2v3.6'] }, [p('base', [12, 19.2], { s: rrect(7.6, 17.8, 8.8, 2.8, 0.8) })]),
  ],
  concept: 'Trophy is raised in victory — a lift and small tilt — and set back down.',
  tracks: [t('cup', 0, e(140, { y: -1.4, r: -4 }), e(110, {}, 'in'), k(420, 15))],
  sound: [snd('digital', 0, { f: 784, n: [0, 4, 7, 12], d: 55, g: 0.18 }), snd('metal', 'cup:1', { f: 2400, d: 120, g: 0.12 })],
});
icon('podium', {
  family: 'award',
  parts: [
    p('third', [18.4, 20.6], { s: rrect(15.4, 13.4, 6, 7.2, 1) }),
    p('second', [5.6, 20.6], { s: rrect(2.6, 10.6, 6, 10, 1) }),
    p('first', [12, 20.6], { s: rrect(8.6, 6.6, 6.8, 14, 1), d: 'M11.4 10.4l1-.8v3.8' }),
  ],
  concept: 'The steps rise into place — third, second, then first — like a ceremony.',
  tracks: [t('third', 0, e(100, { sy: 0.7 }, 'in'), k(400, 14)), t('second', 80, e(100, { sy: 0.7 }, 'in'), k(400, 14)), t('first', 160, e(100, { sy: 0.7 }, 'in'), k(400, 14))],
  sound: [snd('digital', 0, { f: 523, d: 50, g: 0.14 }), snd('digital', 80, { f: 659, d: 50, g: 0.14 }), snd('digital', 160, { f: 784, d: 70, g: 0.16 })],
});

// ── travel ──────────────────────────────────────────────────────────────────
icon('backpack', {
  family: 'travel',
  parts: [p('bp', [12, 21], { s: 'M5 9.8a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v9.4a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z', l: 'M9.4 4.8V3.4a1 1 0 0 1 1-1h3.2a1 1 0 0 1 1 1v1.4', d: [rrect(8, 13.6, 8, 4.4, 1.2), 'M8 10.4h8'] })],
  concept: 'Backpack is hitched up onto the shoulders and settles.',
  tracks: [t('bp', 0, e(120, { y: -1.2, sy: 1.04 }), k(320, 12))],
  sound: [snd('paper', 0, { d: 100, g: 0.18, f: 1800 }), snd('thud', 'bp:0+100', { f: 160, d: 60, g: 0.18 })],
});
plain('briefcase', BRIEFCASE);
icon('briefcase-business', {
  family: 'briefcase',
  parts: [p('bc', [12, 20.4], { s: rrect(2.6, 7, 18.8, 13.4, 2.2), d: 'M2.6 12.6h18.8' }, [p('handle', [12, 7], { l: 'M8.6 7V5.2a1.6 1.6 0 0 1 1.6-1.6h3.6a1.6 1.6 0 0 1 1.6 1.6V7' }), p('clasp', [12, 12.6], { d: 'M12 11.4v2.4' })])],
  concept: 'Clasp clicks shut and the briefcase lifts by its handle.',
  tracks: [t('clasp', 0, e(70, { sy: 1.5 }), k(480, 15)), t('bc', 80, e(130, { y: -1.2 }), k(300, 13))],
  sound: [snd('click', 0, { f: 2000, g: 0.3 })],
});
icon('luggage', {
  family: 'travel',
  parts: [p('lg', [12, 21], { s: rrect(5, 6.6, 14, 12.6, 2.2), l: ['M9 6.6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2.6', 'M8 19.2v1.6', 'M16 19.2v1.6'], d: ['M9.6 9.8v6.4', 'M14.4 9.8v6.4'] })],
  concept: 'Suitcase tips onto its wheels, rolls a little, and rights itself.',
  tracks: [t('lg', 0, e(140, { r: -7, x: 0.8 }), k(260, 12))],
  sound: [snd('rubber', 0, { f: 220, d: 80, g: 0.16 })],
});
icon('tent', {
  family: 'outdoors',
  parts: [p('tent', [12, 20.6], { s: 'M3 20.6L12 4.4l9 16.2z' }, [p('flap', [12, 14.6], { d: 'M9 20.6l3-6 3 6' })]), p('ground', [12, 20.6], { l: 'M2 20.6h20' })],
  concept: 'Tent door flap flutters open in the breeze and falls closed.',
  tracks: [t('flap', 0, e(110, { sx: 1.4 }), k(260, 11))],
  sound: [snd('air', 0, { f: 600, f2: 1000, d: 160, g: 0.14 })],
});
icon('tent-tree', {
  family: 'outdoors',
  parts: [
    p('tent', [8.6, 20.6], { s: 'M2.6 20.6l6-10.4 6 10.4z', d: 'M6.8 20.6l1.8-3.4 1.8 3.4' }),
    p('tree', [18, 20.6], { s: 'M18 3.6l3.4 5.6h-2l2.4 4.4h-7.6l2.4-4.4h-2z', l: 'M18 13.6v7' }),
    p('ground', [12, 20.6], { l: 'M2 20.6h20' }),
  ],
  concept: 'The pine sways beside the tent, whose door flap flutters.',
  tracks: [t('tree', 0, e(170, { r: 5 }, 'inOut'), k(150, 8.5)), t('tent', 60, e(100, { sy: 0.96 }), k(340, 12))],
  sound: [snd('air', 0, { f: 500, f2: 900, d: 260, g: 0.14 })],
});
const MTN = 'M2.6 20.2L9.4 6.8l4.4 7.6 2.2-3.2 5.4 9z';
icon('mountain', {
  family: 'outdoors',
  parts: [p('m', [12, 20.2], { s: MTN })],
  concept: 'The peaks rise up from the horizon and settle.',
  tracks: [t('m', 0, e(180, { sy: 0.8 }, 'in'), k(240, 13))],
  sound: [snd('air', 0, { f: 300, f2: 600, d: 200, g: 0.14 })],
});
icon('mountain-snow', {
  family: 'outdoors',
  parts: [p('m', [12, 20.2], { s: MTN }, [p('snow', [9.4, 11], { d: 'M6.6 12.4l1.6 1.2 1.4-1.6 1.6 1.4 1.2-1.2' })])],
  concept: 'Peaks rise from the horizon and the snowcap glints.',
  tracks: [t('m', 0, e(180, { sy: 0.8 }, 'in'), k(240, 13)), t('snow', 160, e(90, { s: 1.2 }), k(380, 13))],
  sound: [snd('glass', 160, { f: 3600, d: 160, g: 0.16 })],
});
icon('binoculars', {
  family: 'travel',
  parts: [p('bn', [12, 12], { l: ['M4.6 11.6L6 5.4a1.4 1.4 0 0 1 1.4-1h1.2A1.4 1.4 0 0 1 10 5.8v5.6', 'M19.4 11.6L18 5.4a1.4 1.4 0 0 0-1.4-1h-1.2A1.4 1.4 0 0 0 14 5.8v5.6', 'M10 12.6h4'], s: [circle(6.6, 16, 4.2), circle(17.4, 16, 4.2)] })],
  concept: 'Binoculars scan left, then right, and settle on the view.',
  tracks: [t('bn', 0, e(160, { x: -1.2 }, 'inOut'), e(200, { x: 1 }, 'inOut'), k(260, 15))],
  sound: [snd('glass', 'bn:1', { f: 3000, d: 70, g: 0.18 })],
});
icon('passport', {
  family: 'travel',
  tags: ['travel document', 'extension'],
  parts: [p('pp', [12, 21.4], { s: rrect(4.6, 2.6, 14.8, 18.8, 2), d: [circle(12, 10.2, 3.4), 'M12 6.8a5.6 5.6 0 0 1 0 6.8 5.6 5.6 0 0 1 0-6.8', 'M8.6 10.2h6.8', 'M9 17.2h6'] })],
  concept: 'Passport receives an entry stamp: it dips under the stamp and springs back.',
  tracks: [t('pp', 0, e(80, { sy: 0.95, y: 0.4 }, 'in'), k(460, 15))],
  sound: [snd('thud', 'pp:0', { f: 160, d: 70, g: 0.3 })],
});
icon('fuel', {
  family: 'travel',
  parts: [
    p('pump', [8, 21], { s: 'M3.4 21V5.2a1.6 1.6 0 0 1 1.6-1.6h6.4a1.6 1.6 0 0 1 1.6 1.6V21', l: 'M2.4 21h11.6', d: rrect(5.4, 6, 5.6, 4, 0.8) }),
    p('hose', [13, 8.4], { l: 'M13 13.6h1.6a1.6 1.6 0 0 1 1.6 1.6v1.4a1.6 1.6 0 0 0 3.2 0V8.8l-3-3' }),
  ],
  concept: 'Pump display ticks over as the nozzle hose sways.',
  tracks: [t('hose', 0, e(140, { r: 8 }), k(220, 10)), t('pump', 0, e(60, { sy: 0.98 }), k(500, 18))],
  sound: [snd('drop', 40, { f: 600, d: 50, g: 0.14 }), snd('drop', 120, { f: 680, d: 50, g: 0.12 }), snd('tick', 0, { f: 2400, d: 20, g: 0.14 })],
});

// ── social & community ──────────────────────────────────────────────────────
const THUMB_CUFF = rrect(2.6, 10.2, 4, 10.4, 1);
const THUMB_HAND = 'M6.6 10.4l3.6-6.6a1.8 1.8 0 0 1 3.2 1.4l-.8 4.4h5.6a2 2 0 0 1 2 2.4l-1.4 6.6a2.4 2.4 0 0 1-2.4 2H6.6z';
icon('thumbs-up', {
  family: 'social',
  parts: [p('th', [4.6, 20.6], { s: [THUMB_CUFF, THUMB_HAND] })],
  concept: 'Thumbs-up pumps upward once and settles.',
  tracks: [t('th', 0, e(110, { y: -1.4, r: -6 }), k(360, 12))],
  sound: [snd('pop', 'th:0', { f: 480, f2: 760, d: 60, g: 0.26 })],
});
icon('thumbs-down', {
  family: 'social',
  parts: [p('th', [4.6, 3.4], { s: [xf(THUMB_CUFF, mMirrorY(12)), xf(THUMB_HAND, mMirrorY(12))] })],
  concept: 'Thumbs-down dips once and settles.',
  tracks: [t('th', 0, e(110, { y: 1.4, r: 6 }), k(360, 12))],
  sound: [snd('pop', 'th:0', { f: 640, f2: 400, d: 60, g: 0.24 })],
});
const FLAG_W = 'M4.6 4.4c2.4-1.6 4.6-1.6 7 0s4.6 1.6 7 0v9.4c-2.4 1.6-4.6 1.6-7 0s-4.6-1.6-7 0z';
icon('flag', {
  family: 'social',
  parts: [p('pole', [4.6, 21], { l: 'M4.6 21.4V3.6' }), p('fl', [4.6, 9], { s: FLAG_W })],
  concept: 'Flag waves in two soft ripples on its pole.',
  tracks: [t('fl', 0, e(100, { sx: 0.88, sy: 1.04 }), e(100, { sx: 1.04, sy: 0.97 }), k(280, 11))],
  sound: [snd('air', 0, { f: 700, f2: 1200, d: 180, g: 0.14 })],
});
icon('flag-triangle-right', {
  family: 'social',
  parts: [p('pole', [6.6, 21], { l: 'M6.6 21.4V3' }), p('fl', [6.6, 8.4], { s: 'M6.6 3.4l11.4 5-11.4 5z' })],
  concept: 'Pennant flutters on its pole and settles.',
  tracks: [t('fl', 0, e(100, { sx: 0.85 }), e(100, { sx: 1.05 }), k(280, 11))],
  sound: [snd('air', 0, { f: 700, f2: 1200, d: 160, g: 0.14 })],
});
icon('hand', {
  family: 'hand',
  parts: [p('hand', [12, 21], { l: ['M18.4 11.2V6.6a1.6 1.6 0 0 0-3.2 0V10', 'M15.2 9.6V4.8a1.6 1.6 0 0 0-3.2 0v4.6', 'M12 9.4V5.8a1.6 1.6 0 0 0-3.2 0v7.6', 'M18.4 8.8a1.6 1.6 0 0 1 3.2 0v4.4a8 8 0 0 1-8 8h-1.2c-2.2 0-3.6-.6-5.1-2.1l-3.3-3.3a1.6 1.6 0 0 1 2.3-2.3l1.9 1.9'] })],
  concept: 'Open hand gives a friendly wave from the wrist.',
  tracks: [t('hand', 0, e(100, { r: -10 }), e(110, { r: 8 }), k(260, 11))],
  sound: [snd('air', 0, { f: 600, f2: 900, d: 160, g: 0.12 })],
});
icon('hand-heart', {
  family: 'charity',
  parts: [p('hand', [8, 18], { l: HAND_PALM }), p('h', [15.4, 6.6], { s: heart(15.4, 6.8, 4.4) })],
  concept: 'The open hand lifts the heart, which gives a warm beat.',
  tracks: [t('h', 0, e(120, { y: -1.4, s: 1.1 }), k(300, 11)), t('hand', 0, e(110, { y: -0.6 }), k(360, 14))],
  sound: [snd('rubber', 'h:0', { f: 160, d: 80, g: 0.3 })],
});
icon('hand-helping', {
  family: 'charity',
  parts: [p('low', [8, 18], { l: HAND_PALM.map((d) => xf(d, mMove(0, 0.8))) }), p('up', [16, 6], { l: HAND_PALM.map((d) => xf(d, mul(mMove(0, -1.2), mRotate(180, 12, 12)))) })],
  concept: 'The upper hand reaches down to meet the open palm, which lifts to help.',
  tracks: [t('up', 0, e(140, { x: -1, y: 1.2 }), k(300, 13)), t('low', 60, e(120, { y: -0.8 }), k(340, 14))],
  sound: [snd('pop', 120, { f: 400, f2: 600, d: 70, g: 0.22 })],
});
icon('handshake', {
  family: 'charity',
  parts: [
    p('cuffs', [12, 12], { s: ['M2.4 10.4l3-1 1.8 7.4-3 1z', 'M21.6 10.4l-3-1-1.8 7.4 3 1z'] }),
    p('clasp', [12, 13], { l: ['M7 10l3.6-2.6a2 2 0 0 1 2.2 0L17 10.4', 'M17.2 15l-4 3a1.6 1.6 0 0 1-2-.2L7.4 14.2', 'M11 13.2l2 2', 'M12.8 11.4l2.2 2.2'] }),
  ],
  concept: 'The clasped hands shake twice — up, down — and hold.',
  tracks: [t('clasp', 0, e(80, { y: -0.8 }), e(80, { y: 0.6 }), e(80, { y: -0.4 }), k(420, 16))],
  sound: [snd('rubber', 0, { f: 220, d: 50, g: 0.18 }), snd('rubber', 160, { f: 220, d: 50, g: 0.16 })],
});
icon('party-popper', {
  family: 'events',
  parts: [
    p('cone', [6, 18], { s: 'M3.4 20.6L8.4 8.6l7 7z' }),
    p('burst', [12, 12], { l: ['M13.4 5.4c.6-1.4 2-2 3.4-1.6', 'M17.4 10.6c1.2-.8 2.8-.8 3.8.2', 'M15.2 8.8l2.4-2.4'], f: [circle(10.8, 3.6, 0.8), circle(20.4, 6.4, 0.8), circle(19.8, 14.2, 0.8)] }),
  ],
  concept: 'Popper fires: the cone kicks back and the confetti bursts outward, then settles.',
  tracks: [t('cone', 0, e(70, { x: -0.6, y: 0.6 }), k(420, 14)), t('burst', 20, e(90, { s: 0.5 }, 'in'), k(300, 10))],
  sound: [snd('pop', 0, { f: 300, f2: 900, d: 60, g: 0.34 }), snd('paper', 60, { d: 200, g: 0.2, f: 4200 })],
});

// ── gaming ──────────────────────────────────────────────────────────────────
icon('gamepad', {
  family: 'game',
  parts: [p('pad', [12, 12], { s: rrect(2.4, 6.4, 19.2, 11.2, 5.6), d: ['M6.2 12h4', 'M8.2 10v4'] }, [p('b1', [15.4, 11], { d: dot(15.4, 11) }), p('b2', [17.6, 13.2], { d: dot(17.6, 13.2) })])],
  concept: 'Face buttons depress independently in a quick combo.',
  tracks: [t('b1', 0, e(60, { s: 1.8 }), k(480, 15)), t('b2', 90, e(60, { s: 1.8 }), k(480, 15)), t('pad', 0, e(80, { r: -3 }), k(380, 14))],
  sound: [snd('click', 0, { f: 2600, g: 0.2 }), snd('click', 90, { f: 2900, g: 0.2 })],
});
icon('gamepad-2', {
  family: 'game',
  parts: [
    p('pad', [12, 12], { s: 'M6.4 6.4h11.2a4 4 0 0 1 3.9 3.2l1 5.4a2.6 2.6 0 0 1-4.6 2.2l-1.6-2H7.7l-1.6 2a2.6 2.6 0 0 1-4.6-2.2l1-5.4a4 4 0 0 1 3.9-3.2z', d: ['M6.4 10.8h3', 'M7.9 9.3v3'] }, [
      p('b1', [15.6, 10.2], { d: dot(15.6, 10.2) }),
      p('b2', [17.4, 12], { d: dot(17.4, 12) }),
    ]),
  ],
  concept: 'Buttons press in turn while the controller tilts with the action.',
  tracks: [t('b1', 0, e(60, { s: 1.8 }), k(480, 15)), t('b2', 80, e(60, { s: 1.8 }), k(480, 15)), t('pad', 0, e(90, { r: 4 }), k(360, 13))],
  sound: [snd('click', 0, { f: 2600, g: 0.2 }), snd('click', 80, { f: 2900, g: 0.2 })],
});
icon('gamepad-directional', {
  family: 'game',
  parts: [p('dp', [12, 12], { s: 'M9.6 3.4h4.8v6.2h6.2v4.8h-6.2v6.2H9.6v-6.2H3.4V9.6h6.2z', d: ['M12 5.6l-.9 1.2h1.8z', 'M12 18.4l-.9-1.2h1.8z', 'M5.6 12l1.2-.9v1.8z', 'M18.4 12l-1.2-.9v1.8z'] })],
  concept: 'D-pad rocks toward the right as it is pressed, then recentres.',
  tracks: [t('dp', 0, e(70, { x: 0.8, sx: 0.96 }), k(480, 15))],
  sound: [snd('click', 0, { f: 2200, g: 0.26 })],
});
icon('joystick', {
  family: 'game',
  parts: [p('base', [12, 18], { s: rrect(4, 16, 16, 4.6, 1.6), l: 'M17 16v-1.6' }), p('stick', [12, 16], { l: 'M12 16V8.6' }, [p('ball', [12, 6], { s: circle(12, 6, 2.6) })])],
  concept: 'Stick moves within its bounds — left, then right — and recentres.',
  tracks: [t('stick', 0, e(100, { r: -14 }), e(120, { r: 12 }), k(320, 13))],
  sound: [snd('tick', 'stick:0', { f: 2000, d: 25, g: 0.18 }), snd('tick', 'stick:1', { f: 2300, d: 25, g: 0.18 })],
});
const SWORD = ['M12 2.6l1.4 1.8V15h-2.8V4.4z', 'M8.4 15h7.2', 'M12 15v4.4', 'M12 21h.01'];
icon('swords', {
  family: 'game',
  parts: [
    p('a', [12, 17], { l: SWORD.map((d) => xf(d, mRotate(-38, 12, 12))) }),
    p('b', [12, 17], { l: SWORD.map((d) => xf(d, mRotate(38, 12, 12))) }),
  ],
  concept: 'Swords draw apart and clash together, ringing as they meet.',
  tracks: [t('a', 0, e(120, { r: -10 }), e(70, {}, 'in'), k(520, 16)), t('b', 0, e(120, { r: 10 }), e(70, {}, 'in'), k(520, 16))],
  sound: [snd('metal', 'a:1', { f: 1800, d: 220, g: 0.24 })],
});
icon('skull', {
  family: 'game',
  parts: [p('sk', [12, 20], { s: 'M12 3a7.6 7.6 0 0 0-7.6 7.6c0 2.4 1.1 4.4 2.8 5.8v2.6a1.4 1.4 0 0 0 1.4 1.4h6.8a1.4 1.4 0 0 0 1.4-1.4v-2.6c1.7-1.4 2.8-3.4 2.8-5.8A7.6 7.6 0 0 0 12 3z', d: [circle(9, 11.4, 1.6), circle(15, 11.4, 1.6), 'M10.4 21v-2', 'M13.6 21v-2'] })],
  concept: 'Skull chatters twice — a quick double nod — and stills.',
  tracks: [t('sk', 0, e(60, { y: 0.6 }), e(60, {}), e(60, { y: 0.6 }), k(480, 16))],
  sound: [snd('wood', 0, { f: 700, d: 25, g: 0.2 }), snd('wood', 120, { f: 700, d: 25, g: 0.18 })],
});
icon('ghost', {
  family: 'game',
  parts: [p('gh', [12, 12], { s: 'M5 20.6V10a7 7 0 0 1 14 0v10.6l-2.4-1.8-2.3 1.8-2.3-1.8-2.3 1.8-2.3-1.8z', d: ['M9.6 10h.01', 'M14.4 10h.01'] })],
  concept: 'Ghost floats upward with a wavering hem and drifts back down.',
  tracks: [t('gh', 0, e(200, { y: -1.6, sx: 0.95 }, 'inOut'), e(120, { y: -1.2, sx: 1.03 }), k(160, 10))],
  sound: [snd('air', 0, { f: 300, f2: 520, d: 320, g: 0.16 })],
});
const PIPS: Record<number, [number, number][]> = {
  1: [[12, 12]],
  2: [[8.6, 8.6], [15.4, 15.4]],
  3: [[8.2, 8.2], [12, 12], [15.8, 15.8]],
  4: [[8.6, 8.6], [15.4, 8.6], [8.6, 15.4], [15.4, 15.4]],
  5: [[8.2, 8.2], [15.8, 8.2], [12, 12], [8.2, 15.8], [15.8, 15.8]],
  6: [[8.6, 7.8], [15.4, 7.8], [8.6, 12], [15.4, 12], [8.6, 16.2], [15.4, 16.2]],
};
for (let i = 1; i <= 6; i++) {
  const sym = [1, 4, 5].includes(i) ? 90 : 180;
  icon(`dice-${i}`, {
    family: 'dice',
    parts: [p('die', [12, 12], { s: rrect(3.5, 3.5, 17, 17, 3.2), d: PIPS[i].map(([x, y]) => dot(x, y)) })],
    concept: `Die tumbles ${sym === 90 ? 'a quarter' : 'a half'} turn with a hop and lands showing ${i} again.`,
    tracks: [{ ...t('die', 0, e(150, { y: -1.6, r: sym * 0.45 }), e(170, { r: sym }, 'in'), k(520, 18, { r: sym })), sym }],
    sound: [snd('wood', 'die:1', { f: 520, d: 40, g: 0.3 }), snd('wood', 'die:1+60', { f: 600, d: 30, g: 0.18 })],
  });
}
icon('dices', {
  family: 'dice',
  parts: [
    p('a', [8, 15.2], { s: rrect(2.6, 9.8, 10.8, 10.8, 2.2), d: [dot(5.8, 13), dot(10.2, 17.4), dot(8, 15.2)] }),
    p('b', [17.6, 6.6], { s: rrect(13.8, 2.8, 7.6, 7.6, 1.8), d: [dot(16, 5), dot(19.2, 8.2)] }),
  ],
  concept: 'Both dice tumble with a hop, one after the other, and land.',
  tracks: [{ ...t('a', 0, e(150, { y: -1.4, r: 40 }), e(150, { r: 90 }, 'in'), k(520, 18, { r: 90 })), sym: 90 }, { ...t('b', 90, e(140, { y: -1.2, r: 80 }), e(140, { r: 180 }, 'in'), k(520, 18, { r: 180 })), sym: 180 }],
  sound: [snd('wood', 'a:1', { f: 520, d: 40, g: 0.28 }), snd('wood', 'b:1', { f: 620, d: 35, g: 0.24 })],
});
const BASE = rrect(6.2, 17.6, 11.6, 3, 1.2);
const chess = (name: string, body: string | string[], details: string[], tracks: Track[], concept: string, lines: string[] = []) =>
  icon(name, {
    family: 'chess',
    parts: [p('pc', [12, 20.6], { s: [...(Array.isArray(body) ? body : [body]), BASE], d: details, l: lines })],
    concept,
    tracks,
    sound: [snd('wood', 'pc:1', { f: 360, d: 60, g: 0.32 })],
  });
const hopTo = (x: number, y: number) => [t('pc', 0, e(130, { x, y }), e(110, {}, 'in'), k(520, 19))];
chess('chess-pawn', [circle(12, 6.4, 2.6), 'M10 10.6l-1.4 7h6.8l-1.4-7z'], ['M8.8 10.6h6.4'], hopTo(0, -1.6), 'Pawn makes its one modest step forward and sets down.');
chess('chess-rook', 'M7 3.6h2.2v2h1.7v-2h2.2v2h1.7v-2H17v4.2l-1.6 1.6v8.2H8.6V9.4L7 7.8z', ['M8.6 9.4h6.8'], [t('pc', 0, e(140, { x: 1.4 }), e(100, {}, 'in'), k(520, 19))], 'Rook slides straight along its file without lifting and settles.');
chess('chess-bishop', ['M12 3.4c2.6 2.2 4 4.4 4 6.6a4 4 0 0 1-8 0c0-2.2 1.4-4.4 4-6.6z', 'M9.4 14l-.8 3.6h6.8l-.8-3.6z'], ['M12.8 6.8l-2 2', 'M8.6 14h6.8'], [t('pc', 0, e(140, { x: 1, y: -1 }), e(110, {}, 'in'), k(520, 19))], 'Bishop glides along its diagonal and sets down.');
chess('chess-knight', 'M7.6 17.6c0-2.6 1.4-3.8 3.4-5l-3-1.2a1.4 1.4 0 0 1-.7-1.9l2.4-4.6 2-.6.8-2 1.6 2c3.2 1.4 4.8 4.4 4.8 8.2v5.1z', ['M12.2 7.6h.01'], [t('pc', 0, e(110, { y: -1.8 }), e(110, { x: 1, y: -1.8 }), e(100, {}, 'in'), k(520, 19))], 'Knight hops in its L — up, then across — and lands.');
chess('chess-queen', ['M6.6 7.6l2 5.4h6.8l2-5.4-3.2 2.4L12 4.8l-2.2 5.2z', 'M8.6 13l-.8 4.6h8.4l-.8-4.6z'], ['M8.6 13h6.8'], [t('pc', 0, e(140, { y: -1.4, r: -5 }), e(110, {}, 'in'), k(520, 19))], 'Queen rises with a regal tilt and sets down with authority.');
chess('chess-king', ['M8.4 9.6a3.6 3.6 0 0 1 7.2 0c0 1.4-.6 2.4-1.4 3.4H9.8c-.8-1-1.4-2-1.4-3.4z', 'M9.4 13l-.8 4.6h6.8l-.8-4.6z'], [], [t('pc', 0, e(160, { y: -1.2 }), hold(40, { y: -1.2 }), e(110, {}, 'in'), k(540, 20))], 'King steps a single deliberate square and settles.', ['M12 2.4v3.4', 'M10.4 4h3.2']);
