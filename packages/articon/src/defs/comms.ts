/** Category 3 — communication & notifications. */
import { circle, e, hold, icon, k, p, rrect, snd, t } from '../author/kit';
import { corner, inner, off, plain, type Base } from '../author/compose';
import { GLOBE, MAIL, MSG_CIRCLE, MSG_SQUARE } from './bases';
import { bell } from './pilot';

// ── mail ────────────────────────────────────────────────────────────────────
plain('mail', MAIL);
corner('mail-check', MAIL, 'check');
corner('mail-exclamation-point', MAIL, 'alert');
corner('mail-question-mark', MAIL, 'question');
corner('mail-plus', MAIL, 'plus');
corner('mail-x', MAIL, 'x');
icon('mail-open', {
  family: 'mail',
  parts: [
    p('env', [12, 21], { s: 'M21.2 9.8v8.8a2.4 2.4 0 0 1-2.4 2.4H5.2a2.4 2.4 0 0 1-2.4-2.4V9.8a2 2 0 0 1 .9-1.7l7.2-4.6a2 2 0 0 1 2.2 0l7.2 4.6a2 2 0 0 1 .9 1.7z', d: 'M3.4 9.6l8.6 5.6 8.6-5.6' }, [
      p('letter', [12, 10], { d: 'M7 12V8.4a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1V12' }),
    ]),
  ],
  concept: 'A letter rises a few units out of the open envelope and settles back in.',
  tracks: [t('letter', 0, e(180, { y: -2.2 }), hold(60, { y: -2.2 }), k(260, 15))],
  sound: [snd('paper', 0, { d: 160, g: 0.3 })],
});
icon('inbox', {
  family: 'mail',
  parts: [
    p('tray', [12, 20], { s: 'M2.8 12.6l2.6-6.6a2 2 0 0 1 1.9-1.2h9.4a2 2 0 0 1 1.9 1.2l2.6 6.6v5a2.4 2.4 0 0 1-2.4 2.4H5.2a2.4 2.4 0 0 1-2.4-2.4z' }, [
      p('slot', [12, 13.8], { d: 'M2.8 12.6h4.8l1.6 2.6h5.6l1.6-2.6h4.8' }),
    ]),
  ],
  concept: 'Tray dips as an item drops in; the slot flexes and springs back.',
  tracks: [t('tray', 0, e(90, { sy: 0.94 }, 'in'), k(420, 14)), t('slot', 0, e(100, { y: 1 }), k(380, 12))],
  sound: [snd('paper', 0, { d: 70, g: 0.25 }), snd('rubber', 'tray:0', { f: 200, d: 70, g: 0.3 })],
});

// ── messages ────────────────────────────────────────────────────────────────
plain('message-circle', MSG_CIRCLE);
plain('message-square', MSG_SQUARE);
inner('message-circle-heart', MSG_CIRCLE, 'heart', { slot: [12, 12, 3.4] });
inner('message-square-text', MSG_SQUARE, 'text', { slot: [12, 10.6, 3.6] });
inner('message-square-plus', MSG_SQUARE, 'plus', { slot: [12, 10.7, 3] });
inner('message-square-reply', MSG_SQUARE, 'reply', { slot: [12, 10.7, 3.4] });
inner('message-square-share', MSG_SQUARE, 'share', { slot: [12, 10.7, 3.4] });
inner('message-square-exclamation-point', MSG_SQUARE, 'alert', { slot: [12, 10.6, 3.4] });
icon('messages-square', {
  family: 'message',
  parts: [
    p('back', [19, 13], { l: 'M8.4 8.4V5.4a2 2 0 0 1 2-2h8.8a2 2 0 0 1 2 2v9.8l-3.2-2.6h-2.4' }),
    p('front', [3.6, 20.6], { s: 'M2.8 10.4a2 2 0 0 1 2-2h8.8a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7.4l-3.2 2.6a.8.8 0 0 1-1.4-.6z' }),
  ],
  concept: 'Front message pops, then the reply behind it answers with its own pop — a conversation.',
  tracks: [t('front', 0, e(100, { s: 1.08 }), k(340, 12)), t('back', 140, e(100, { x: 0.6, y: -0.6 }), k(340, 12))],
  sound: [snd('pop', 'front:0', { f: 460, f2: 760, d: 60, g: 0.28, pan: -0.1 }), snd('pop', 'back:0', { f: 640, f2: 980, d: 60, g: 0.24, pan: 0.12 })],
});
icon('messages-circle', {
  family: 'message',
  parts: [
    p('back', [20, 12], { l: 'M9.2 6.2a7 7 0 0 1 12 5.6 7 7 0 0 1-.6 2.4l.8 3.4-3.2-1' }),
    p('front', [3, 21], { s: 'M9.4 8.6a6.4 6.4 0 1 1-2.9 12.1l-3.3.9.9-3.2A6.4 6.4 0 0 1 9.4 8.6z' }),
  ],
  concept: 'Front bubble pops, then the bubble behind replies.',
  tracks: [t('front', 0, e(100, { s: 1.08 }), k(340, 12)), t('back', 140, e(100, { x: 0.6, y: -0.6 }), k(340, 12))],
  sound: [snd('pop', 'front:0', { f: 440, f2: 740, d: 60, g: 0.28, pan: -0.1 }), snd('pop', 'back:0', { f: 620, f2: 960, d: 60, g: 0.24, pan: 0.12 })],
});

// ── phone ───────────────────────────────────────────────────────────────────
const HANDSET =
  'M7.4 3.6c.6 0 1.1.4 1.3 1l1 3.2c.2.6 0 1.2-.4 1.6l-1.5 1.4a12.4 12.4 0 0 0 5.4 5.4l1.4-1.5c.4-.4 1-.6 1.6-.4l3.2 1c.6.2 1 .7 1 1.3v2.4a2 2 0 0 1-2.2 2A16.6 16.6 0 0 1 3 5.8a2 2 0 0 1 2-2.2z';
const ringTracks = (id: string) => [t(id, 0, e(60, { r: -9 }), e(60, { r: 8 }), e(60, { r: -6 }), e(60, { r: 4 }), k(420, 17))];
const ringSound = [snd('metal', 0, { f: 2300, d: 60, g: 0.18 }), snd('metal', 60, { f: 2450, d: 60, g: 0.18 }), snd('metal', 120, { f: 2300, d: 70, g: 0.16 })];
export const PHONE: Base = {
  family: 'phone',
  parts: [p('hs', [11, 12.4], { s: HANDSET })],
  root: 'hs',
  act: { concept: 'Handset rings: a short, restrained alternating shiver, then still.', tracks: ringTracks('hs'), sound: ringSound },
  ack: { concept: 'Handset gives one short ring.', tracks: [t('hs', 0, e(60, { r: -7 }), e(60, { r: 5 }), k(420, 17))], sound: [] },
};
plain('phone', PHONE);
off('phone-off', PHONE, { flip: true });
icon('phone-call', {
  family: 'phone',
  parts: [p('hs', [11, 12.4], { s: HANDSET }), p('w1', [14.4, 9.6], { l: 'M14.4 6.6a3.4 3.4 0 0 1 3 3' }), p('w2', [14.4, 9.6], { l: 'M14.6 3a7 7 0 0 1 6.4 6.4' })],
  concept: 'Handset rings while the call waves ripple outward, inner then outer.',
  tracks: [...ringTracks('hs'), t('w1', 40, e(60, { draw: 0 }, 'in'), e(180, {}, 'out')), t('w2', 130, e(60, { draw: 0 }, 'in'), e(200, {}, 'out'))],
  sound: ringSound,
});
const phoneArrow = (name: string, ar: string[], mv: { x: number; y: number }, concept: string, f: number, f2: number) =>
  icon(name, {
    family: 'phone',
    parts: [p('hs', [11, 12.4], { s: HANDSET }), p('ar', [17.8, 6.2], { l: ar })],
    concept,
    tracks: [t('ar', 0, e(90, { x: -mv.x * 0.5, y: -mv.y * 0.5 }, 'in'), e(150, { x: mv.x * 1.4, y: mv.y * 1.4 }), k(320, 14)), t('hs', 120, e(60, { r: -6 }), e(60, { r: 4 }), k(420, 17))],
    sound: [snd('air', 'ar:0', { f, f2, d: 140, g: 0.2 }), snd('metal', 'hs:0', { f: 2300, d: 60, g: 0.14 })],
  });
phoneArrow('phone-incoming', ['M20.6 3.4l-5.4 5.4', 'M15.2 4.2v4.6h4.6'], { x: -1, y: 1 }, 'Arrow slides in toward the handset, which answers with a short ring.', 2200, 900);
phoneArrow('phone-outgoing', ['M15.2 8.8l5.4-5.4', 'M16 3.4h4.6V8'], { x: 1, y: -1 }, 'Arrow shoots out from the handset as it gives a short ring.', 900, 2200);
icon('phone-missed', {
  family: 'phone',
  parts: [p('hs', [11, 12.4], { s: HANDSET }), p('x', [18, 6], { l: 'M15.6 3.6l4.8 4.8M20.4 3.6l-4.8 4.8' })],
  concept: 'A single unanswered ring, then the x marks it missed.',
  tracks: [t('hs', 0, e(60, { r: -7 }), e(60, { r: 5 }), k(420, 17)), t('x', 160, e(60, { draw: 0 }, 'in'), e(240, {}, 'out'))],
  sound: [snd('metal', 0, { f: 2300, d: 60, g: 0.16 }), snd('digital', 'x:1-60', { f: 660, n: [0, -3], d: 70, g: 0.2 })],
});

// ── video & audio ───────────────────────────────────────────────────────────
export const VIDEO: Base = {
  family: 'video',
  parts: [p('cam', [9, 12], { s: rrect(2.6, 6.2, 12.6, 11.6, 2.4) }, [p('lens', [15.2, 12], { l: 'M15.2 10.4l4.9-3a.6.6 0 0 1 .9.5v8.2a.6.6 0 0 1-.9.5l-4.9-3' })])],
  root: 'cam',
  act: {
    concept: 'Lens hood pushes forward as recording starts and settles back.',
    tracks: [t('lens', 0, e(120, { x: 1.2, sy: 1.1 }), k(340, 13)), t('cam', 40, e(90, { x: -0.4 }), k(400, 15))],
    sound: [snd('click', 0, { f: 2000, g: 0.3 }), snd('digital', 50, { f: 880, d: 70, g: 0.16 })],
  },
  ack: { concept: 'Lens hood twitches.', tracks: [t('lens', 0, e(100, { x: 0.8 }), k(360, 14))], sound: [] },
};
plain('video', VIDEO);
off('video-off', VIDEO);
export const MIC: Base = {
  family: 'mic',
  parts: [p('stand', [12, 21], { l: ['M5.8 11.2a6.2 6.2 0 0 0 12.4 0', 'M12 17.4v3.8'] }, [p('cap', [12, 14], { s: rrect(9, 2.8, 6, 11.6, 3) })])],
  root: 'stand',
  act: {
    concept: 'Capsule bobs as it picks up a voice; the stand stays put.',
    tracks: [t('cap', 0, e(80, { y: -0.9 }), e(80, { y: 0.4 }), k(400, 14))],
    sound: [snd('pop', 0, { f: 300, f2: 420, d: 60, g: 0.26 })],
  },
  ack: { concept: 'Capsule bobs once.', tracks: [t('cap', 0, e(90, { y: -0.7 }), k(400, 15))], sound: [] },
};
plain('mic', MIC);
off('mic-off', MIC);
icon('mic-vocal', {
  family: 'mic',
  parts: [p('mic', [4.6, 19.6], { s: [circle(15.6, 8.4, 5), 'M11.8 11.6l-7.4 7.4a1.3 1.3 0 0 0 0 1.8l.2.2a1.3 1.3 0 0 0 1.8 0l7.4-7.4'], d: ['M12.4 9.6l6-6', 'M14.4 12.4l4.4-4.4'] })],
  concept: 'Handheld mic tilts toward the singer and back.',
  tracks: [t('mic', 0, e(140, { r: -9 }), k(280, 13))],
  sound: [snd('pop', 0, { f: 280, f2: 380, d: 70, g: 0.26 })],
});
const CUP_L = 'M3.6 14.2h2a1.8 1.8 0 0 1 1.8 1.8v2.8a1.8 1.8 0 0 1-1.8 1.8h-.2a1.8 1.8 0 0 1-1.8-1.8z';
const CUP_R = 'M20.4 14.2h-2a1.8 1.8 0 0 0-1.8 1.8v2.8a1.8 1.8 0 0 0 1.8 1.8h.2a1.8 1.8 0 0 0 1.8-1.8z';
icon('headphones', {
  family: 'audio',
  parts: [p('band', [12, 12], { l: 'M3.6 16.6v-4.2a8.4 8.4 0 0 1 16.8 0v4.2' }), p('l', [5.5, 17], { s: CUP_L }), p('r', [18.5, 17], { s: CUP_R })],
  concept: 'Ear cups pulse to a beat, left then right, while the band flexes.',
  tracks: [t('l', 0, e(80, { s: 1.12 }), k(420, 13)), t('r', 120, e(80, { s: 1.12 }), k(420, 13)), t('band', 0, e(100, { sy: 0.96 }), k(360, 13))],
  sound: [snd('pluck', 0, { f: 110, d: 180, g: 0.3, pan: -0.15 }), snd('pluck', 120, { f: 165, d: 180, g: 0.26, pan: 0.15 })],
});
icon('headset', {
  family: 'audio',
  parts: [
    p('band', [12, 12], { l: 'M3.6 15.6v-3.2a8.4 8.4 0 0 1 16.8 0v3.2' }),
    p('l', [5.5, 16], { s: 'M3.6 13.2h2a1.8 1.8 0 0 1 1.8 1.8v2.2a1.8 1.8 0 0 1-1.8 1.8h-.2a1.8 1.8 0 0 1-1.8-1.8z' }),
    p('r', [18.5, 16], { s: 'M20.4 13.2h-2a1.8 1.8 0 0 0-1.8 1.8v2.2a1.8 1.8 0 0 0 1.8 1.8h.2a1.8 1.8 0 0 0 1.8-1.8z' }, [p('boom', [20.4, 18], { l: 'M20.4 18.6v.4a2.4 2.4 0 0 1-2.4 2.4h-4.4' })]),
  ],
  concept: 'Mic boom swings toward the mouth, ready to talk, and settles.',
  tracks: [t('boom', 0, e(140, { r: 14 }), k(280, 12)), t('r', 0, e(90, { s: 1.06 }), k(420, 14))],
  sound: [snd('click', 0, { f: 1800, g: 0.25 }), snd('digital', 80, { f: 740, n: [0, 5], d: 55, g: 0.16 })],
});

// ── notifications ───────────────────────────────────────────────────────────
icon('bell-ring', {
  family: 'bell',
  parts: [...bell.parts, p('wl', [4, 6], { l: 'M3.4 9.2a8.6 8.6 0 0 1 2.4-4.6' }), p('wr', [20, 6], { l: 'M20.6 9.2a8.6 8.6 0 0 0-2.4-4.6' })],
  concept: 'Bell swings from its hanger with a lagging clapper while the ring lines flare outward on each side.',
  tracks: [...bell.act.tracks, t('wl', 60, e(90, { x: -0.8, y: -0.4 }), k(360, 12)), t('wr', 60, e(90, { x: 0.8, y: -0.4 }), k(360, 12))],
  sound: [snd('metal', 'body:0-20', { f: 1250, d: 480, g: 0.44, pan: [-0.14, 0.14] })],
});
corner('bell-check', bell, 'check');
corner('bell-minus', bell, 'minus');
icon('megaphone', {
  family: 'broadcast',
  parts: [
    p('cone', [5, 12], { s: 'M3.6 9.8v4.4a1.4 1.4 0 0 0 1.4 1.4h2.2l7.6 4.2a1 1 0 0 0 1.4-.9V5.1a1 1 0 0 0-1.4-.9L7.2 8.4H5a1.4 1.4 0 0 0-1.4 1.4z', l: 'M7.4 15.6l1 4.2' }),
    p('wave', [19, 12], { l: 'M19.2 9.2a4 4 0 0 1 0 5.6' }),
  ],
  concept: 'Megaphone kicks back slightly as the sound wave flares out in front.',
  tracks: [t('cone', 0, e(80, { x: -0.8 }), k(400, 14)), t('wave', 40, e(90, { x: 1.2, sy: 1.25 }), k(360, 12))],
  sound: [snd('digital', 0, { f: 523, n: [0, 7], d: 60, g: 0.22 })],
});
icon('radio', {
  family: 'broadcast',
  parts: [
    p('src', [12, 12], { s: circle(12, 12, 1.8) }),
    p('in', [12, 12], { l: ['M8.4 8.4a5 5 0 0 0 0 7.2', 'M15.6 8.4a5 5 0 0 1 0 7.2'] }),
    p('out', [12, 12], { l: ['M5.4 5.4a9.2 9.2 0 0 0 0 13.2', 'M18.6 5.4a9.2 9.2 0 0 1 0 13.2'] }),
  ],
  concept: 'Broadcast pulses from the source: inner waves, then outer waves, ripple outward and return.',
  tracks: [t('src', 0, e(80, { s: 1.3 }), k(400, 13)), t('in', 60, e(90, { s: 1.12 }), k(360, 13)), t('out', 130, e(90, { s: 1.08 }), k(360, 13))],
  sound: [snd('digital', 0, { f: 1046, d: 50, g: 0.16 }), snd('digital', 130, { f: 1046, d: 50, g: 0.1 })],
});
icon('rss', {
  family: 'broadcast',
  parts: [p('dot', [5.6, 18.4], { f: circle(5.6, 18.4, 1.3) }), p('a1', [4.4, 19.6], { l: 'M4.4 11.4a8.2 8.2 0 0 1 8.2 8.2' }), p('a2', [4.4, 19.6], { l: 'M4.4 4.4a15.2 15.2 0 0 1 15.2 15.2' })],
  concept: 'Feed pulses: the dot pops, then each arc ripples outward in turn.',
  tracks: [t('dot', 0, e(80, { s: 1.5 }), k(420, 13)), t('a1', 70, e(90, { s: 1.08 }), k(360, 13)), t('a2', 140, e(90, { s: 1.05 }), k(360, 13))],
  sound: [snd('pop', 0, { f: 700, f2: 1000, d: 40, g: 0.18 }), snd('digital', 140, { f: 1318, d: 50, g: 0.12 })],
});
plain('globe', GLOBE);
icon('hash', {
  family: 'social',
  parts: [p('v', [12, 12], { l: ['M9.8 3.6L8 20.4', 'M16 3.6l-1.8 16.8'] }), p('h', [12, 12], { l: ['M4.4 8.8h15.6', 'M4 15.2h15.6'] })],
  concept: 'Hash redraws: the two uprights strike first, then the crossbars.',
  tracks: [t('v', 0, e(60, { draw: 0 }, 'in'), e(220, {}, 'out')), t('h', 150, e(60, { draw: 0 }, 'in'), e(220, {}, 'out'))],
  sound: [snd('tick', 'v:1-60', { f: 2400, d: 30, g: 0.22 }), snd('tick', 'h:1-60', { f: 2800, d: 30, g: 0.22 })],
});
