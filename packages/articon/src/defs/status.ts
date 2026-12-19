/** Category 1 (status, theme) + Category 2 (accounts, auth). */
import { arc, circle, e, hold, icon, k, p, polar, ray, rrect, snd, star, t, n } from '../author/kit';
import { corner, dotted, inner, off, plain, type Base } from '../author/compose';
import { CIRCLE, LOCK, LOCK_BODY, MONITOR, OCTAGON, SEAL, SHIELD, TRIANGLE } from './bases';
import { user } from './pilot';

// ── status: circles ─────────────────────────────────────────────────────────
inner('circle-x', CIRCLE, 'x');
inner('circle-exclamation-point', CIRCLE, 'alert');
inner('circle-question-mark', CIRCLE, 'question');
inner('info', CIRCLE, 'info');
inner('circle-dollar-sign', CIRCLE, 'dollar', { slot: [12, 12, 4.4] });
icon('circle-check-big', {
  family: 'circle',
  parts: [p('ring', [12, 12], { l: arc(12, 12, 9, 50, 382) }), p('ck', [12, 12], { l: 'M8 11.2l3.4 3.4 9.4-9.4' })],
  concept: 'Oversized check sweeps out through the open ring while the ring turns slightly to meet it.',
  tracks: [t('ck', 0, e(80, { draw: 0 }, 'in'), e(320, {}, 'out')), t('ring', 60, e(160, { r: -14 }), k(260, 14))],
  sound: [snd('glass', 'ck:1-40', { f: 2700, d: 140, g: 0.38 })],
});
icon('circle-play', {
  family: 'media',
  parts: [p('c', [12, 12], { s: circle(12, 12, 9) }, [p('tri', [12, 12], { d: 'M10 8.6a.6.6 0 0 1 .9-.5l5 3.4a.6.6 0 0 1 0 1l-5 3.4a.6.6 0 0 1-.9-.5z' })])],
  concept: 'Play triangle nudges forward inside the disc and settles — playback begins.',
  tracks: [t('tri', 0, e(110, { x: 1.2 }), k(360, 13))],
  sound: [snd('click', 0, { f: 2400, g: 0.3 }), snd('digital', 40, { f: 660, n: [0, 7], d: 60, g: 0.16 })],
});
icon('circle-pause', {
  family: 'media',
  parts: [p('c', [12, 12], { s: circle(12, 12, 9) }, [p('l', [10, 12], { d: 'M10 8.8v6.4' }), p('r', [14, 12], { d: 'M14 8.8v6.4' })])],
  concept: 'Pause bars part slightly and settle back — playback holds.',
  tracks: [t('l', 0, e(110, { x: -0.9 }), k(400, 15)), t('r', 0, e(110, { x: 0.9 }), k(400, 15))],
  sound: [snd('click', 0, { f: 1900, g: 0.3 })],
});
icon('circle-user', {
  family: 'user',
  parts: [p('c', [12, 12], { s: circle(12, 12, 9), d: 'M6.6 18.4a6.2 6.2 0 0 1 10.8 0' }, [p('head', [12, 13.4], { d: circle(12, 10, 3.2) })])],
  concept: 'Head nods inside the avatar ring.',
  tracks: [t('head', 0, e(120, { y: 0.9 }), k(360, 13))],
  sound: [snd('pop', 'head:0', { f: 420, f2: 640, d: 60, g: 0.3 })],
});
icon('circle-gauge', {
  family: 'gauge',
  parts: [p('c', [12, 12], { s: circle(12, 12, 9), d: [circle(12, 12, 1.6)] }, [p('needle', [12, 12], { d: 'M13.2 10.8l3.6-3.6' })])],
  concept: 'Needle sweeps back toward zero, then surges forward past its reading and settles on it.',
  tracks: [t('needle', 0, e(150, { r: -70 }, 'inOut'), e(200, { r: 12 }), k(260, 11))],
  sound: [snd('tick', 'needle:0', { f: 1800, d: 30, g: 0.2 }), snd('tick', 'needle:1', { f: 2400, d: 35, g: 0.24 })],
});
// ── warning shapes ──────────────────────────────────────────────────────────
inner('triangle-exclamation-point', TRIANGLE, 'alert');
inner('octagon-exclamation-point', OCTAGON, 'alert');
// ── badges (seal) ───────────────────────────────────────────────────────────
plain('badge', SEAL);
inner('badge-check', SEAL, 'check');
inner('badge-exclamation-point', SEAL, 'alert');
inner('badge-info', SEAL, 'info');
inner('badge-question-mark', SEAL, 'question');
inner('badge-percent', SEAL, 'percent', { slot: [12, 12, 3.5] });
inner('badge-dollar-sign', SEAL, 'dollar', { slot: [12, 12, 3.8] });
// ── shields ─────────────────────────────────────────────────────────────────
plain('shield', SHIELD);
inner('shield-check', SHIELD, 'check');
inner('shield-exclamation-point', SHIELD, 'alert');
inner('shield-x', SHIELD, 'x');
inner('shield-plus', SHIELD, 'plus');
inner('shield-ban', SHIELD, 'slash', { slot: [12, 11.8, 3.9] });
inner('shield-user', SHIELD, 'user', { slot: [12, 11.4, 3.3] });
off('shield-off', SHIELD);

// ── loaders ─────────────────────────────────────────────────────────────────
icon('loader', {
  family: 'loader',
  parts: [p('sp', [12, 12], { l: [0, 45, 90, 135, 180, 225, 270, 315].map((a) => ray(12, 12, 4.2, 8.8, a)) })],
  concept: 'Spokes advance exactly one step (45°) per play — a single tick of progress; call play() repeatedly for indeterminate loading.',
  tracks: [{ ...t('sp', 0, e(460, { r: 45 }, 'mech')), sym: 45 }],
  sound: [snd('tick', 'sp:0-40', { f: 2600, d: 30, g: 0.2 })],
});
icon('loader-circle', {
  family: 'loader',
  parts: [p('arc', [12, 12], { l: arc(12, 12, 8.6, 0, 270) })],
  concept: 'Open ring makes one full revolution with ease-in-out and stops exactly where it began.',
  tracks: [{ ...t('arc', 0, e(780, { r: 360 }, 'inOut')), sym: 360 }],
  sound: [snd('air', 0, { f: 600, f2: 1200, d: 400, g: 0.14 })],
});
const blade = (a: number) => {
  const [x0, y0] = polar(12, 12, 0, a);
  const [x1, y1] = polar(12, 12, 9, a + 70);
  const [cx, cy] = polar(12, 12, 6.4, a + 10);
  return `M${n(x0)} ${n(y0)}Q${n(cx)} ${n(cy)} ${n(x1)} ${n(y1)}`;
};
icon('loader-pinwheel', {
  family: 'loader',
  parts: [p('pw', [12, 12], { s: circle(12, 12, 9), d: [blade(0), blade(120), blade(240)] })],
  concept: 'Pinwheel catches the air and turns a third of a revolution, locking on its symmetry.',
  tracks: [{ ...t('pw', 0, e(620, { r: 120 }, 'inOut')), sym: 120 }],
  sound: [snd('air', 0, { f: 900, f2: 1800, d: 380, g: 0.18 })],
});

// ── time ────────────────────────────────────────────────────────────────────
const clockFace = (name: string, hour: string, concept: string) =>
  icon(name, {
    family: 'clock',
    parts: [p('face', [12, 12], { s: circle(12, 12, 9) }, [p('hr', [12, 12], { d: hour }), p('min', [12, 12], { d: 'M12 12V6.4' })])],
    concept,
    tracks: [{ ...t('min', 0, e(680, { r: 360 }, 'inOut')), sym: 360 }, t('hr', 520, e(80, { r: 6 }), k(400, 14))],
    sound: [snd('tick', 0, { f: 2700, d: 30, g: 0.22 }), snd('tick', 'min:0-10', { f: 2400, d: 40, g: 0.26 })],
  });
clockFace('clock', 'M12 12l3.6 2.2', 'Minute hand sweeps one full hour and stops; the hour hand ticks once in response. Never spins endlessly.');
clockFace('clock-3', 'M12 12h4.2', 'Minute hand sweeps one full hour back to three o\'clock; the hour hand ticks once.');
icon('timer', {
  family: 'clock',
  parts: [
    p('body', [12, 13.6], { s: circle(12, 13.6, 7.8), l: 'M12 5.8V3.2' }, [p('hand', [12, 13.6], { d: 'M12 13.6l3-3' })]),
    p('btn', [12, 2.8], { l: 'M9.6 2.6h4.8' }),
  ],
  concept: 'Start button presses, then the hand sweeps one full lap and stops.',
  tracks: [t('btn', 0, e(80, { y: 1 }, 'in'), k(520, 20)), { ...t('hand', 90, e(640, { r: 360 }, 'inOut')), sym: 360 }],
  sound: [snd('click', 'btn:0', { f: 2400, g: 0.35 }), snd('tick', 'hand:0-10', { f: 2600, d: 35, g: 0.25 })],
});
icon('hourglass', {
  family: 'clock',
  parts: [
    p('hg', [12, 12], {
      l: ['M5.8 2.8h12.4', 'M5.8 21.2h12.4'],
      s: 'M7.6 2.8v2.4c0 2.4 4.4 4.4 4.4 6.8s-4.4 4.4-4.4 6.8v2.4h8.8v-2.4c0-2.4-4.4-4.4-4.4-6.8s4.4-4.4 4.4-6.8V2.8z',
    }),
  ],
  concept: 'Hourglass flips end over end (180°, symmetric) with a weighty mechanical turn and lands.',
  tracks: [{ ...t('hg', 0, e(560, { r: 180 }, 'mech')), sym: 180 }],
  sound: [snd('wood', 'hg:0-10', { f: 420, d: 55, g: 0.38 }), snd('paper', 'hg:0+20', { d: 200, g: 0.14, f: 5200 })],
});
icon('alarm-clock', {
  family: 'clock',
  parts: [
    p('body', [12, 13.2], { s: circle(12, 13.2, 7.4), d: 'M12 9.6v3.6l2.4 1.4', l: ['M6.8 18.6l-1.6 2', 'M17.2 18.6l1.6 2'] }, [
      p('bl', [5, 4.6], { l: 'M5.6 3.4L3 6' }),
      p('br', [19, 4.6], { l: 'M18.4 3.4L21 6' }),
    ]),
  ],
  concept: 'Alarm rings: the clock shivers in small, restrained alternations while the bells chatter, then stills.',
  tracks: [
    t('body', 0, e(50, { r: -5 }), e(60, { r: 5 }), e(60, { r: -4 }), e(60, { r: 3 }), k(400, 16)),
    t('bl', 0, e(50, { y: -0.8 }), e(50, {}), e(50, { y: -0.8 }), k(500, 18)),
    t('br', 25, e(50, { y: -0.8 }), e(50, {}), e(50, { y: -0.8 }), k(500, 18)),
  ],
  sound: [snd('metal', 0, { f: 2400, d: 60, g: 0.22, pan: -0.1 }), snd('metal', 60, { f: 2500, d: 60, g: 0.22, pan: 0.1 }), snd('metal', 120, { f: 2400, d: 60, g: 0.2, pan: -0.1 }), snd('metal', 180, { f: 2500, d: 90, g: 0.18, pan: 0.1 })],
});
icon('ban', {
  family: 'status',
  parts: [p('ring', [12, 12], { s: circle(12, 12, 9) }, [p('sl', [12, 12], { d: 'M5.6 5.6l12.8 12.8' })])],
  concept: 'Prohibition bar redraws across the ring with a muted thud.',
  tracks: [t('sl', 0, e(80, { draw: 0 }, 'in'), e(280, {}, 'out'))],
  sound: [snd('thud', 'sl:1-40', { f: 130, d: 80, g: 0.38 })],
});

// ── theme & appearance ──────────────────────────────────────────────────────
const RAYS8 = [0, 45, 90, 135, 180, 225, 270, 315];
icon('sun', {
  family: 'sun',
  parts: [p('core', [12, 12], { s: circle(12, 12, 4) }), p('rays', [12, 12], { l: RAYS8.map((a) => ray(12, 12, 6.8, 9, a)) })],
  concept: 'Rays turn one step (45°) and lock while the core gives a warm breath.',
  tracks: [{ ...t('rays', 0, e(160, { s: 1.1, r: 16 }), k(220, 13, { r: 45 })), sym: 45 }, t('core', 40, e(140, { s: 1.12 }), k(300, 13))],
  sound: [snd('glass', 'core:0', { f: 2100, d: 220, g: 0.22 })],
});
icon('sun-medium', {
  family: 'sun',
  parts: [p('core', [12, 12], { s: circle(12, 12, 3.6) }), p('rays', [12, 12], { l: RAYS8.map((a) => ray(12, 12, 6.4, 7.8, a)) })],
  concept: 'Shorter rays extend outward like the light brightening, then retract.',
  tracks: [t('rays', 0, e(150, { s: 1.18 }), k(280, 12)), t('core', 30, e(140, { s: 1.08 }), k(300, 14))],
  sound: [snd('glass', 'rays:0', { f: 1900, d: 180, g: 0.2 })],
});
const MOON = 'M20.2 13.8A8.4 8.4 0 1 1 10.2 3.8a6.4 6.4 0 0 0 10 10z';
icon('moon', {
  family: 'moon',
  parts: [p('m', [12, 12], { s: MOON })],
  concept: 'Crescent rocks gently like a cradle and settles.',
  tracks: [t('m', 0, e(200, { r: -14 }, 'inOut'), k(160, 9))],
  sound: [snd('glass', 0, { f: 1320, d: 260, g: 0.16 })],
});
icon('moon-star', {
  family: 'moon',
  parts: [p('m', [12, 12], { s: 'M18.6 15A8 8 0 1 1 9 5.4a6.2 6.2 0 0 0 9.6 9.6z' }), p('st', [18.6, 5.4], { l: 'M18.6 2.6c.3 1.6 1.2 2.5 2.8 2.8-1.6.3-2.5 1.2-2.8 2.8-.3-1.6-1.2-2.5-2.8-2.8 1.6-.3 2.5-1.2 2.8-2.8z' })],
  concept: 'Crescent rocks; the little star twinkles a quarter-turn as it catches the light.',
  tracks: [t('m', 0, e(200, { r: -12 }, 'inOut'), k(170, 10)), { ...t('st', 120, e(160, { r: 45, s: 1.3 }), k(260, 14, { r: 90 })), sym: 90 }],
  sound: [snd('glass', 0, { f: 1320, d: 220, g: 0.14 }), snd('glass', 'st:0', { f: 4200, d: 140, g: 0.18 })],
});
icon('sun-moon', {
  family: 'sun',
  parts: [
    p('core', [12, 12], { s: circle(12, 12, 4.6) }, [p('night', [12, 12], { f: 'M12 7.4a4.6 4.6 0 0 1 0 9.2 2.6 4.6 0 0 0 0-9.2z' })]),
    p('rays', [12, 12], { l: [180, 225, 270, 315, 0].map((a) => ray(12, 12, 7, 9, a)) }),
  ],
  concept: 'Day turns toward night: the rays swing back around the disc as the shadowed crescent rocks, then both settle.',
  tracks: [t('rays', 0, e(200, { r: -30 }, 'inOut'), k(200, 12)), t('night', 60, e(180, { r: 25 }, 'inOut'), k(200, 12))],
  sound: [snd('glass', 0, { f: 2200, d: 160, g: 0.16 }), snd('glass', 140, { f: 1320, d: 220, g: 0.14 })],
});
plain('monitor', MONITOR);
inner('monitor-cog', MONITOR, 'cog', { slot: [12, 10, 3] });
inner('monitor-sun', MONITOR, 'sun', { slot: [12, 10, 3.6], tags: ['brightness', 'light mode', 'extension'] });
dotted('monitor-dot', MONITOR, { at: [18.4, 5.6], r: 2.4 });
icon('palette', {
  family: 'paint',
  parts: [
    p('pal', [12, 12], { s: 'M12 3a9 9 0 0 0 0 18c1.2 0 2-.8 2-1.9 0-.5-.2-.9-.5-1.3s-.5-.8-.5-1.3c0-1.1.9-1.9 2-1.9h2.3A4.7 4.7 0 0 0 21 9.9C21 6 17 3 12 3z' }, [
      p('d1', [7.4, 12], { d: circle(7.4, 12, 0.9) }),
      p('d2', [9, 7.6], { d: circle(9, 7.6, 0.9) }),
      p('d3', [13.6, 6.6], { d: circle(13.6, 6.6, 0.9) }),
      p('d4', [17.2, 9.4], { d: circle(17.2, 9.4, 0.9) }),
    ]),
  ],
  concept: 'Paint wells pop in sequence around the palette, as if freshly loaded.',
  tracks: ['d1', 'd2', 'd3', 'd4'].map((d, i) => t(d, i * 55, e(80, { s: 1.6 }), k(420, 13))),
  sound: [0, 1, 2, 3].map((i) => snd('drop', i * 55, { f: 700 + i * 120, d: 50, g: 0.16, pan: -0.15 + i * 0.1 })),
});
icon('paintbrush', {
  family: 'paint',
  parts: [p('br', [20, 4], { s: 'M20.4 3.6a1.5 1.5 0 0 1 0 2.1l-7.4 7.4-2.1-2.1 7.4-7.4a1.5 1.5 0 0 1 2.1 0z', l: 'M10.6 11.6c-2.2 0-3.6 1.4-3.6 3.6 0 1.7-1.2 2.6-2.8 2.8 1 2 2.7 3 4.9 3 2.7 0 4.5-1.8 4.5-4.5' })],
  concept: 'Brush makes a sweeping stroke from its handle and returns.',
  tracks: [t('br', 0, e(120, { r: -9 }), e(130, { r: 6 }), k(260, 14))],
  sound: [snd('scratch', 0, { d: 240, g: 0.24, f: 2600 })],
});
icon('brush', {
  family: 'paint',
  parts: [
    p('h', [20, 4], { s: 'M20.2 3.8a1.5 1.5 0 0 1 0 2.1l-6.6 6.6-2.1-2.1 6.6-6.6a1.5 1.5 0 0 1 2.1 0z' }, [
      p('head', [12.5, 11.5], { s: 'M11.4 10.6l2 2c.6.6.6 1.6 0 2.2l-4.6 4.6a2.4 2.4 0 0 1-3.4 0l-.8-.8a2.4 2.4 0 0 1 0-3.4l4.6-4.6c.6-.6 1.6-.6 2.2 0z', d: 'M8.4 13.8l2 2' }),
    ]),
  ],
  concept: 'Broad brush presses into a stroke — bristles flex — and lifts back.',
  tracks: [t('h', 0, e(130, { r: -8 }), k(260, 13)), t('head', 60, e(100, { s: 0.92 }), k(360, 13))],
  sound: [snd('scratch', 0, { d: 200, g: 0.24, f: 2200 })],
});
icon('contrast', {
  family: 'theme',
  parts: [p('ring', [12, 12], { l: circle(12, 12, 9) }, [p('half', [12, 12], { f: 'M12 5.4a6.6 6.6 0 0 1 0 13.2z' })])],
  concept: 'Contrast dial turns one full revolution with mechanical easing — light and dark trade places and return.',
  tracks: [{ ...t('half', 0, e(700, { r: 360 }, 'mech')), sym: 360 }],
  sound: [snd('tick', 60, { f: 2000, d: 35, g: 0.2 }), snd('tick', 'half:0-20', { f: 2300, d: 40, g: 0.24 })],
});
const SPARK = (cx: number, cy: number, r: number) => {
  const a = r * 0.12;
  return `M${n(cx)} ${n(cy - r)}C${n(cx + a)} ${n(cy - r * 0.32)} ${n(cx + r * 0.32)} ${n(cy - a)} ${n(cx + r)} ${n(cy)}C${n(cx + r * 0.32)} ${n(cy + a)} ${n(cx + a)} ${n(cy + r * 0.32)} ${n(cx)} ${n(cy + r)}C${n(cx - a)} ${n(cy + r * 0.32)} ${n(cx - r * 0.32)} ${n(cy + a)} ${n(cx - r)} ${n(cy)}C${n(cx - r * 0.32)} ${n(cy - a)} ${n(cx - a)} ${n(cy - r * 0.32)} ${n(cx)} ${n(cy - r)}Z`;
};
export { SPARK };
icon('sparkles', {
  family: 'sparkle',
  parts: [p('big', [10, 13], { s: SPARK(10, 13, 7.6) }), p('sm', [18.6, 5.4], { s: SPARK(18.6, 5.4, 2.8) }), p('dot', [19, 18.6], { l: 'M19 17.2v2.8M17.6 18.6h2.8' })],
  concept: 'Big sparkle glints a quarter-turn; the small one and the plus twinkle after it.',
  tracks: [
    { ...t('big', 0, e(180, { r: 45, s: 1.12 }), k(260, 14, { r: 90 })), sym: 90 },
    t('sm', 120, e(90, { s: 1.5 }), k(400, 12)),
    t('dot', 190, e(80, { s: 1.5 }), k(400, 12)),
  ],
  sound: [snd('glass', 0, { f: 3400, d: 160, g: 0.2 }), snd('glass', 'sm:0', { f: 4600, d: 110, g: 0.16 }), snd('glass', 'dot:0', { f: 5400, d: 90, g: 0.12 })],
});
const WAND_RAYS = ['M17.6 2.6v2', 'M21.4 6.4h-2', 'M20.2 3.8l-1.2 1.2'];
icon('wand', {
  family: 'sparkle',
  parts: [
    p('w', [3.6, 20.4], { s: 'M3.6 18.6l10.2-10.2a1.3 1.3 0 0 1 1.8 1.8L5.4 20.4a1.3 1.3 0 0 1-1.8-1.8z' }),
    p('rays', [17.8, 6.2], { l: ['M17.8 2.4v1.8', 'M21.6 6.2h-1.8', 'M20.5 3.5l-1.3 1.3', 'M13.6 3.6l1 1', 'M20.4 10l-1-1'] }),
  ],
  concept: 'Wand flicks from the wrist and a small burst of rays flares at its tip.',
  tracks: [t('w', 0, e(110, { r: -10 }), k(320, 12)), t('rays', 90, e(80, { s: 0.4 }, 'in'), k(380, 11))],
  sound: [snd('air', 0, { f: 1400, f2: 3000, d: 90, g: 0.16 }), snd('glass', 'rays:0', { f: 4200, d: 160, g: 0.2 })],
});
icon('wand-sparkles', {
  family: 'sparkle',
  parts: [
    p('w', [3.4, 20.6], { s: 'M3.6 18.4l11.8-11.8a1.6 1.6 0 0 1 2.2 2.2L5.8 20.6a1.6 1.6 0 0 1-2.2-2.2z', d: 'M13.4 8.6l2 2' }),
    p('s1', [6.6, 5.6], { l: SPARK(6.6, 5.6, 2.6) }),
    p('s2', [19.2, 15.6], { l: SPARK(19.2, 15.6, 2.2) }),
  ],
  concept: 'Wand flicks; sparkles twinkle on either side in turn.',
  tracks: [t('w', 0, e(110, { r: -8 }), k(320, 12)), { ...t('s1', 80, e(140, { r: 45, s: 1.3 }), k(260, 13, { r: 90 })), sym: 90 }, { ...t('s2', 160, e(140, { r: 45, s: 1.3 }), k(260, 13, { r: 90 })), sym: 90 }],
  sound: [snd('air', 0, { f: 1400, f2: 3000, d: 90, g: 0.14 }), snd('glass', 's1:0', { f: 4000, d: 130, g: 0.18 }), snd('glass', 's2:0', { f: 5000, d: 110, g: 0.15 })],
});
icon('eye-closed', {
  family: 'eye',
  parts: [p('lid', [12, 12], { l: ['M2.8 10.2c2.2 3.2 5.3 4.8 9.2 4.8s7-1.6 9.2-4.8', 'M5 13.3l-1.5 2.2', 'M9.4 14.7l-.6 2.5', 'M14.6 14.7l.6 2.5', 'M19 13.3l1.5 2.2'] })],
  concept: 'Closed eye squeezes gently, lashes flexing, then relaxes.',
  tracks: [t('lid', 0, e(120, { sy: 0.8, y: -0.6 }), k(320, 14))],
  sound: [snd('tick', 'lid:0', { f: 1400, d: 25, g: 0.14 })],
});

// ── accounts: users ──────────────────────────────────────────────────────────
for (const g of ['minus', 'check', 'x', 'cog', 'pen', 'search'] as const) corner(`user-${g}`, user, g);
export const userRound: Base = {
  family: 'user',
  parts: [p('bust', [12, 20.8], { l: 'M4.4 20.8a7.6 7.6 0 0 1 15.2 0' }, [p('head', [12, 12.4], { s: circle(12, 8, 4.2) })])],
  root: 'bust',
  act: {
    concept: 'Round avatar nods once; the shoulders stay grounded.',
    tracks: [t('head', 0, e(120, { y: 1, s: 0.96 }), k(360, 13))],
    sound: [snd('pop', 'head:0', { f: 440, f2: 660, d: 70, g: 0.3 })],
  },
  ack: { concept: 'Avatar nods to acknowledge.', tracks: [t('head', 0, e(110, { y: 0.8 }), k(380, 14))], sound: [] },
  badgeShift: 'translate(-2.6 0)',
};
plain('user-round', userRound);
for (const g of ['check', 'plus', 'minus', 'x', 'cog', 'search'] as const) corner(`user-round-${g}`, userRound, g);
icon('users', {
  family: 'user',
  parts: [
    p('back', [17, 20], { l: ['M15.6 4.3a3.6 3.6 0 0 1 0 6.9', 'M17.6 14.8a5 5 0 0 1 3.8 4.8v.8'] }),
    p('front', [9, 20.4], { s: 'M2.6 20.4v-.6a5 5 0 0 1 5-5h2.8a5 5 0 0 1 5 5v.6z' }, [p('fh', [9, 11.8], { s: circle(9, 7.8, 3.6) })]),
  ],
  concept: 'Front person nods, then the one behind leans in to join — a group acknowledging.',
  tracks: [t('fh', 0, e(110, { y: 0.9 }), k(360, 13)), t('back', 110, e(120, { x: -0.8, y: 0.4 }), k(320, 13))],
  sound: [snd('pop', 'fh:0', { f: 420, f2: 620, d: 60, g: 0.26, pan: -0.1 }), snd('pop', 'back:0', { f: 520, f2: 760, d: 60, g: 0.22, pan: 0.12 })],
});
icon('users-round', {
  family: 'user',
  parts: [
    p('back', [17, 20], { l: ['M15.4 4.2a3.8 3.8 0 0 1 0 7.2', 'M18.2 14.6a7 7 0 0 1 3.4 6'] }),
    p('front', [9, 20.6], { l: 'M2.4 20.6a6.6 6.6 0 0 1 13.2 0' }, [p('fh', [9, 11.8], { s: circle(9, 7.8, 3.8) })]),
  ],
  concept: 'Front avatar nods, then the second leans in beside it.',
  tracks: [t('fh', 0, e(110, { y: 0.9 }), k(360, 13)), t('back', 110, e(120, { x: -0.8, y: 0.4 }), k(320, 13))],
  sound: [snd('pop', 'fh:0', { f: 440, f2: 640, d: 60, g: 0.26, pan: -0.1 }), snd('pop', 'back:0', { f: 540, f2: 780, d: 60, g: 0.22, pan: 0.12 })],
});
icon('contact', {
  family: 'contact',
  parts: [
    p('card', [12, 20.4], { s: rrect(3.6, 4.4, 16.8, 16, 2.4), l: ['M8 2.6v3.4', 'M16 2.6v3.4'] }, [
      p('person', [12, 13], { d: [circle(12, 10.6, 2.4), 'M7.8 17.2v-.2a2.4 2.4 0 0 1 2.4-2.4h3.6a2.4 2.4 0 0 1 2.4 2.4v.2'] }),
    ]),
  ],
  concept: 'Address card tips forward on its rings and the contact inside nods.',
  tracks: [t('card', 0, e(120, { sy: 0.96 }), k(340, 14)), t('person', 80, e(110, { y: 0.6 }), k(380, 14))],
  sound: [snd('paper', 0, { d: 90, g: 0.24 })],
});
icon('contact-round', {
  family: 'contact',
  parts: [
    p('card', [12, 20.4], { s: rrect(3.6, 4.4, 16.8, 16, 2.4), l: ['M8 2.6v3.4', 'M16 2.6v3.4'] }, [
      p('person', [12, 13], { d: [circle(12, 10.8, 2.6), 'M7.4 17.6a4.8 4.8 0 0 1 9.2 0'] }),
    ]),
  ],
  concept: 'Address card tips on its rings; the round avatar inside nods.',
  tracks: [t('card', 0, e(120, { sy: 0.96 }), k(340, 14)), t('person', 80, e(110, { y: 0.6 }), k(380, 14))],
  sound: [snd('paper', 0, { d: 90, g: 0.24 })],
});
icon('id-card', {
  family: 'contact',
  parts: [p('card', [12, 12], { s: rrect(2.6, 5, 18.8, 14, 2.4), d: [circle(8.4, 10.6, 2), 'M5.4 15.8a3 3 0 0 1 6 0', 'M14.2 10h4.2', 'M14.2 13.6h3'] })],
  concept: 'ID card flips edge-on and back, as if shown at a checkpoint.',
  tracks: [t('card', 0, e(150, { sx: 0.08 }, 'in'), e(170, {}, 'out'), k(400, 18))],
  sound: [snd('paper', 'card:0', { d: 70, g: 0.25 }), snd('click', 'card:1', { f: 2200, g: 0.2 })],
});
const RIDGES = [
  'M12 11.4c-.8 0-1.4.6-1.4 1.4v1.4c0 2.6-.7 4.4-2 6',
  'M14.8 13.2v1c0 2.6-.5 4.7-1.6 6.6',
  'M6.2 15.4c.4-1 .6-2 .6-3a5.2 5.2 0 0 1 9.2-3.4',
  'M17.4 11.6v1.4c0 2.8-.4 5-1.2 6.8',
  'M3.8 11.2a8.4 8.4 0 0 1 14.6-5',
  'M20.2 9.6c.2.8.3 1.6.3 2.6 0 1.6-.2 3.4-.6 4.8',
];
icon('fingerprint-pattern', {
  family: 'auth',
  parts: RIDGES.map((d, i) => p('r' + i, [12, 12], { l: d })),
  concept: 'Ridges are read from the centre outward, each redrawing in sequence like a sensor scan.',
  tracks: RIDGES.map((_, i) => t('r' + i, i * 45, e(60, { draw: 0 }, 'in'), e(260, {}, 'out'))),
  sound: [snd('digital', 'r5:1', { f: 1320, n: [0, 7], d: 55, g: 0.2 })],
});
const keyTurn = (id: string) => [t(id, 0, e(110, { x: 0.9, y: -0.9 }), e(140, { x: 0.9, y: -0.9, r: -14 }), k(300, 14))];
icon('key', {
  family: 'key',
  parts: [p('k', [8, 16], { s: circle(7.6, 16.4, 4.2), l: ['M10.6 13.4l9.4-9.4', 'M17.6 6.4l2.4 2.4', 'M14.8 9.2l1.8 1.8'] })],
  concept: 'Key slides into the lock along its shaft, then turns — insert and twist — and returns.',
  tracks: keyTurn('k'),
  sound: [snd('tick', 'k:0', { f: 2200, d: 40, g: 0.3 }), snd('click', 'k:1', { f: 1800, g: 0.35 })],
});
icon('key-round', {
  family: 'key',
  parts: [p('k', [8, 16], { s: circle(8, 16, 4.6), d: circle(8, 16, 1.1), l: ['M11.3 12.7l8.5-8.5', 'M17.6 6.4l2.6 2.6'] })],
  concept: 'Round-bow key slides in and turns, then returns.',
  tracks: keyTurn('k'),
  sound: [snd('tick', 'k:0', { f: 2300, d: 40, g: 0.3 }), snd('click', 'k:1', { f: 1900, g: 0.35 })],
});
icon('key-square', {
  family: 'key',
  parts: [p('k', [8, 16], { s: rrect(3.4, 11.8, 8.4, 8.4, 2), d: 'M7.6 16h.01', l: ['M11.8 12.2l8-8', 'M17.4 6.6l2.6 2.6', 'M14.8 9.2l1.8 1.8'] })],
  concept: 'Square-bow key slides in and turns, then returns.',
  tracks: keyTurn('k'),
  sound: [snd('tick', 'k:0', { f: 2100, d: 40, g: 0.3 }), snd('click', 'k:1', { f: 1700, g: 0.35 })],
});
plain('lock', LOCK);
icon('lock-keyhole', {
  family: 'lock',
  parts: [p('lb', [12, 21], { s: LOCK_BODY, d: [circle(12, 14.8, 1.4), 'M12 16.2v1.8'] }, [p('shk', [12, 10.4], { l: 'M8 10.4V7.6a4 4 0 0 1 8 0v2.8' })])],
  concept: 'Shackle lifts and drops shut over the keyhole; the body holds still.',
  tracks: [t('shk', 0, e(120, { y: -1.9 }), e(90, {}, 'in'), k(560, 20))],
  sound: [snd('click', 'shk:1', { f: 2300, g: 0.45 })],
});
const OPEN_SHACKLE = 'M8 10.4V7.6a4 4 0 0 1 7.8-1.4';
icon('lock-open', {
  family: 'lock',
  parts: [p('lb', [12, 21], { s: LOCK_BODY, d: 'M12 14.8v2.4' }, [p('shk', [8, 10.4], { l: OPEN_SHACKLE })])],
  concept: 'Shackle visibly releases — springs up and swings open — then settles.',
  tracks: [t('shk', 0, e(110, { y: -1.6, r: -8 }), k(240, 10))],
  sound: [snd('tick', 0, { f: 1700, d: 50, g: 0.35 }), snd('metal', 'shk:0', { f: 900, d: 90, g: 0.14 })],
});
icon('lock-keyhole-open', {
  family: 'lock',
  parts: [p('lb', [12, 21], { s: LOCK_BODY, d: [circle(12, 14.8, 1.4), 'M12 16.2v1.8'] }, [p('shk', [8, 10.4], { l: OPEN_SHACKLE })])],
  concept: 'Shackle springs free from the keyhole lock and settles open.',
  tracks: [t('shk', 0, e(110, { y: -1.6, r: -8 }), k(240, 10))],
  sound: [snd('tick', 0, { f: 1700, d: 50, g: 0.35 })],
});
const VF = ['M3.6 7.6V6a2.4 2.4 0 0 1 2.4-2.4h1.6', 'M16.4 3.6H18A2.4 2.4 0 0 1 20.4 6v1.6', 'M20.4 16.4V18a2.4 2.4 0 0 1-2.4 2.4h-1.6', 'M7.6 20.4H6A2.4 2.4 0 0 1 3.6 18v-1.6'];
icon('scan-face', {
  family: 'auth',
  parts: [p('vf', [12, 12], { l: VF }), p('face', [12, 12], { l: ['M9.2 9.6v.6', 'M14.8 9.6v.6'] }, [p('smile', [12, 14.4], { l: 'M8.8 14.4a4 4 0 0 0 6.4 0' })])],
  concept: 'Viewfinder locks onto the face, which answers with a smile.',
  tracks: [t('vf', 0, e(120, { s: 0.9 }), k(380, 14)), t('smile', 140, e(60, { draw: 0 }, 'in'), e(240, {}, 'out'))],
  sound: [snd('digital', 'smile:1', { f: 1320, n: [0, 4, 7], d: 50, g: 0.18 })],
});
icon('scan-eye', {
  family: 'auth',
  parts: [p('vf', [12, 12], { l: VF }), p('eye', [12, 12], { l: 'M6.4 12c1.3-2.4 3.2-3.6 5.6-3.6s4.3 1.2 5.6 3.6c-1.3 2.4-3.2 3.6-5.6 3.6S7.7 14.4 6.4 12z' }, [p('pupil', [12, 12], { f: circle(12, 12, 1) })])],
  concept: 'Viewfinder locks on; the eye blinks once to confirm the scan.',
  tracks: [t('vf', 0, e(120, { s: 0.9 }), k(380, 14)), t('eye', 140, e(90, { sy: 0.1 }, 'in'), k(420, 19))],
  sound: [snd('digital', 'eye:1', { f: 1320, n: [0, 7], d: 55, g: 0.18 })],
});
icon('at-sign', {
  family: 'comm',
  parts: [p('at', [12, 12], { l: [circle(12, 12, 3.8), 'M15.8 8.2v5a2.6 2.6 0 0 0 5.2 0V12a9 9 0 1 0-3.6 7.2'] })],
  concept: 'The @ writes itself: inner loop, then the outer swirl.',
  tracks: [t('at', 0, e(70, { draw: 0 }, 'in'), e(520, {}, 'inOut'))],
  sound: [snd('scratch', 'at:0', { d: 300, g: 0.22, f: 5000 })],
});
icon('crown', {
  family: 'award',
  parts: [p('cr', [12, 20.6], { s: 'M3.6 7.6l3.8 4.2L12 4.4l4.6 7.4 3.8-4.2-1.6 10.4H5.2z', l: 'M5.6 20.6h12.8' })],
  concept: 'Crown is lifted and set down with a regal little tilt.',
  tracks: [t('cr', 0, e(130, { y: -1.6, r: -6 }), e(110, {}, 'in'), k(420, 15))],
  sound: [snd('glass', 'cr:1', { f: 2200, d: 200, g: 0.24 })],
});
icon('award', {
  family: 'award',
  parts: [p('rib', [12, 18], { l: 'M8.6 13.8L7.4 21.2l4.6-2.6 4.6 2.6-1.2-7.4' }), p('med', [12, 8.8], { s: circle(12, 8.8, 6) })],
  concept: 'Medallion turns on its ribbon to flash its face, then settles front-on.',
  tracks: [t('med', 0, e(150, { sx: 0.1 }, 'in'), e(170, {}, 'out'), k(400, 18)), t('rib', 60, e(110, { sy: 1.05 }), k(360, 14))],
  sound: [snd('metal', 'med:0', { f: 1600, d: 180, g: 0.22 })],
});
