import { circle, e, k, p, snd, t } from '../author/kit';
import { corner, dotted, inner, off, plain, type Base } from '../author/compose';

export const bell: Base = {
  family: 'bell',
  parts: [
    p('body', [12, 3.4], { s: 'M6.2 11.2a5.8 5.8 0 0 1 11.6 0v4.4c0 .9.4 1.7 1.1 2.2l.5.4H4.6l.5-.4c.7-.5 1.1-1.3 1.1-2.2z', l: 'M12 5.4V3.4' }, [
      p('clapper', [12, 8], { l: 'M10 20.6a2 2 0 0 0 4 0' }),
    ]),
  ],
  root: 'body',
  act: {
    concept: 'Bell body swings from its hanger; the clapper follows with a smaller, delayed arc.',
    tracks: [t('body', 0, e(110, { r: 14 }), k(210, 11)), t('clapper', 70, e(140, { r: -11 }), k(240, 10))],
    sound: [snd('metal', 'body:0-20', { f: 1250, d: 420, g: 0.42, pan: [-0.12, 0.12] })],
  },
  ack: {
    concept: 'Bell gives a small sympathetic swing.',
    tracks: [t('body', 0, e(100, { r: 7 }), k(240, 13))],
    sound: [snd('metal', 'body:0', { f: 1250, d: 220, g: 0.22 })],
  },
  slot: [12, 12.6, 3],
};

export const circ: Base = {
  parts: [p('c', [12, 12], { s: circle(12, 12, 9) })],
  root: 'c',
  act: { concept: '', tracks: [], sound: [] },
  slot: [12, 12, 3.6],
  family: 'circle',
};

export const user: Base = {
  family: 'user',
  parts: [
    p('bust', [12, 20.5], { s: 'M4.6 20.4v-.7a5.4 5.4 0 0 1 5.4-5.4h4a5.4 5.4 0 0 1 5.4 5.4v.7z' }, [
      p('head', [12, 12.4], { s: circle(12, 7.9, 3.9) }),
    ]),
  ],
  root: 'bust',
  act: {
    concept: 'Head gives a single friendly nod; shoulders stay grounded.',
    tracks: [t('head', 0, e(120, { y: 1, r: 0 }), k(360, 13))],
    sound: [snd('pop', 'head:0', { f: 420, f2: 640, d: 70, g: 0.32 })],
  },
  ack: {
    concept: 'The figure nods to acknowledge.',
    tracks: [t('head', 0, e(110, { y: 0.8 }), k(380, 14))],
    sound: [],
  },
  badgeShift: 'translate(-2.6 0)',
};

export const eye: Base = {
  family: 'eye',
  parts: [
    p('lids', [12, 12], { s: 'M2.6 12C4.7 7.7 8 5.6 12 5.6s7.3 2.1 9.4 6.4c-2.1 4.3-5.4 6.4-9.4 6.4S4.7 16.3 2.6 12z' }, [
      p('iris', [12, 12], { d: circle(12, 12, 3.1) }),
    ]),
  ],
  root: 'lids',
  act: {
    concept: 'Eye blinks (lids close vertically and reopen), then the iris glances left and right.',
    tracks: [t('lids', 0, e(110, { sy: 0.1 }, 'in'), k(420, 19)), t('iris', 300, e(140, { x: -1.5 }), e(170, { x: 1.2 }), k(300, 17))],
    sound: [snd('tick', 'lids:0', { f: 1500, d: 30, g: 0.18 })],
  },
  ack: {
    concept: 'Eye blinks once.',
    tracks: [t('lids', 0, e(110, { sy: 0.1 }, 'in'), k(420, 19))],
    sound: [],
  },
};

plain('bell', bell);
dotted('bell-dot', bell);
off('bell-off', bell);
corner('bell-plus', bell, 'plus');
inner('circle-check', circ, 'check');
plain('user', user);
corner('user-plus', user, 'plus');
plain('eye', eye);
off('eye-off', eye);
