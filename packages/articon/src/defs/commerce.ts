/** Category 4 — shopping, payment & delivery (+ shared finance objects). */
import { arc, circle, e, heart, hold, icon, k, p, polar, poly, rrect, snd, star, t, n } from '../author/kit';
import { corner, inner, plain, type Base } from '../author/compose';
import { BOOKMARK, CARD, PACKAGE, TICKET } from './bases';

// ── shopping ────────────────────────────────────────────────────────────────
export const CART: Base = {
  family: 'cart',
  parts: [
    p('cart', [12, 19], { l: 'M2.4 3.4h2.4l.8 3.4', s: 'M5.6 6.8h14.6l-1.7 7.5a1.6 1.6 0 0 1-1.6 1.3H8.6A1.6 1.6 0 0 1 7 14.3z' }, [
      p('w1', [9, 19.6], { s: circle(9, 19.6, 1.4) }),
      p('w2', [17, 19.6], { s: circle(17, 19.6, 1.4) }),
    ]),
  ],
  root: 'cart',
  act: {
    concept: 'Cart nudges forward and the basket leans back on the push; the wheels bounce and it rolls back to rest.',
    tracks: [t('cart', 0, e(150, { x: 1.6, r: -3 }), k(260, 14)), t('w1', 80, e(60, { y: -0.5 }), k(500, 16)), t('w2', 110, e(60, { y: -0.5 }), k(500, 16))],
    sound: [snd('rubber', 'w1:0', { f: 220, d: 50, g: 0.22 }), snd('rubber', 'w2:0', { f: 250, d: 50, g: 0.2 }), snd('tick', 0, { f: 2600, d: 30, g: 0.14 })],
  },
  ack: { concept: 'Cart rolls forward a touch.', tracks: [t('cart', 0, e(130, { x: 1 }), k(300, 15))], sound: [snd('rubber', 60, { f: 220, d: 50, g: 0.18 })] },
  slot: [12.9, 11.2, 2.4],
};
plain('shopping-cart', CART);
inner('shopping-cart-plus', CART, 'plus');
inner('shopping-cart-minus', CART, 'minus');
icon('shopping-bag', {
  family: 'bag',
  parts: [p('bag', [12, 20], { s: 'M5.4 7.6h13.2l.9 11.6a1.6 1.6 0 0 1-1.6 1.8H6.1a1.6 1.6 0 0 1-1.6-1.8z' }, [p('h', [12, 7.6], { d: 'M8.8 10.6V7a3.2 3.2 0 0 1 6.4 0v3.6' })])],
  concept: 'Bag is lifted a little; its handles flex under the weight and it settles.',
  tracks: [t('bag', 0, e(130, { y: -1.4 }), k(300, 13)), t('h', 30, e(110, { sy: 1.12 }), k(300, 12))],
  sound: [snd('paper', 0, { d: 140, g: 0.26, f: 2200 })],
});
icon('shopping-basket', {
  family: 'bag',
  parts: [
    p('bk', [12, 4], { s: 'M3 10.4h18l-1.6 8.4a2 2 0 0 1-2 1.6H6.6a2 2 0 0 1-2-1.6z', d: ['M9 13.6v3.6', 'M12 13.6v3.6', 'M15 13.6v3.6'], l: ['M7.4 10.4l3-6', 'M16.6 10.4l-3-6'] }),
  ],
  concept: 'Basket swings gently from its handles and settles.',
  tracks: [t('bk', 0, e(140, { r: 6 }), k(200, 10))],
  sound: [snd('wood', 0, { f: 300, d: 60, g: 0.26 }), snd('wood', 'bk:0', { f: 340, d: 50, g: 0.18 })],
});
const scallopAwning = 'M3.4 8.6a2.15 2.15 0 0 0 4.3 0 2.15 2.15 0 0 0 4.3 0 2.15 2.15 0 0 0 4.3 0 2.15 2.15 0 0 0 4.3 0';
icon('store', {
  family: 'store',
  parts: [
    p('bld', [12, 20.6], { l: ['M5 11.4v8.2a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8.2', 'M10 20.6v-4.2a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4.2'] }),
    p('aw', [12, 3.6], { l: ['M3.4 8.6l1.8-4.2a1.4 1.4 0 0 1 1.3-.8h11a1.4 1.4 0 0 1 1.3.8l1.8 4.2', scallopAwning] }),
  ],
  concept: 'Awning flutters open in a breeze as the shop door bell chimes.',
  tracks: [t('aw', 0, e(110, { sy: 1.12 }), k(300, 10))],
  sound: [snd('metal', 30, { f: 2640, d: 220, g: 0.18 })],
});
// ── packages & boxes ────────────────────────────────────────────────────────
plain('package', PACKAGE);
corner('package-check', PACKAGE, 'check');
corner('package-plus', PACKAGE, 'plus');
corner('package-minus', PACKAGE, 'minus');
corner('package-x', PACKAGE, 'x');
corner('package-search', PACKAGE, 'search');
icon('package-open', {
  family: 'package',
  parts: [
    p('box', [12, 21.4], { s: 'M3.8 9.6v7.3L12 21.4l8.2-4.5V9.6L12 13.9z', d: 'M12 13.9v7.5' }),
    p('fl', [3.8, 9.6], { l: 'M3.8 9.6L1.9 6.4l8.4-4.6L12 5' }),
    p('fr', [20.2, 9.6], { l: 'M20.2 9.6l1.9-3.2-8.4-4.6L12 5' }),
  ],
  concept: 'Both flaps swing wider open and settle back, revealing the contents.',
  tracks: [t('fl', 0, e(140, { r: -12 }), k(260, 11)), t('fr', 30, e(140, { r: 12 }), k(260, 11))],
  sound: [snd('paper', 0, { d: 150, g: 0.28, f: 1800 })],
});
icon('box', {
  family: 'package',
  parts: [p('body', [12, 20.4], { s: rrect(3.8, 8.4, 16.4, 12, 1.6), d: 'M9.6 12.4h4.8' }), p('lid', [12, 6], { s: rrect(2.8, 4.2, 18.4, 3.8, 1.2) })],
  concept: 'Lid lifts off the box, hovers, and drops back on.',
  tracks: [t('lid', 0, e(140, { y: -1.8 }), hold(60, { y: -1.8 }), e(100, {}, 'in'), k(520, 20))],
  sound: [snd('wood', 'lid:2', { f: 360, d: 60, g: 0.3 })],
});
icon('boxes', {
  family: 'package',
  parts: [
    p('bl', [7, 20.4], { s: rrect(2.6, 12.8, 8.6, 7.6, 1.4), d: 'M6.9 12.8v2.4' }),
    p('br', [17, 20.4], { s: rrect(12.8, 12.8, 8.6, 7.6, 1.4), d: 'M17.1 12.8v2.4' }),
    p('top', [12, 11], { s: rrect(7.7, 3.6, 8.6, 7.6, 1.4), d: 'M12 3.6V6' }),
  ],
  concept: 'Top box is set down onto the stack; the boxes beneath squash slightly with the weight.',
  tracks: [t('top', 0, e(120, { y: -1.8 }), e(110, {}, 'in'), k(520, 18)), t('bl', 230, e(60, { sy: 0.94 }), k(460, 16)), t('br', 230, e(60, { sy: 0.94 }), k(460, 16))],
  sound: [snd('thud', 'top:1', { f: 140, d: 90, g: 0.38 })],
});
// ── tags & tickets ──────────────────────────────────────────────────────────
const TAG = 'M3.4 4.6v6.2a1.6 1.6 0 0 0 .5 1.1l8.4 8.4a1.6 1.6 0 0 0 2.2 0l5.8-5.8a1.6 1.6 0 0 0 0-2.2L11.9 3.9a1.6 1.6 0 0 0-1.1-.5H4.6a1.2 1.2 0 0 0-1.2 1.2z';
icon('tag', {
  family: 'tag',
  parts: [p('tag', [7.8, 7.8], { s: TAG, d: circle(7.8, 7.8, 1.2) })],
  concept: 'Price tag swings from its hole and settles.',
  tracks: [t('tag', 0, e(150, { r: 12 }), k(200, 9))],
  sound: [snd('paper', 0, { d: 70, g: 0.24, f: 3400 })],
});
icon('tags', {
  family: 'tag',
  parts: [
    p('back', [7, 7], { l: 'M6.2 3.4h2.4a1.6 1.6 0 0 1 1.1.5l7.6 7.6' }),
    p('tag', [7, 9.4], { s: 'M2.8 7v5.4a1.6 1.6 0 0 0 .5 1.1l7.4 7.4a1.6 1.6 0 0 0 2.2 0l4.8-4.8a1.6 1.6 0 0 0 0-2.2L10.3 6.5A1.6 1.6 0 0 0 9.2 6H3.8a1 1 0 0 0-1 1z', d: circle(6.6, 9.8, 1.1) }),
  ],
  concept: 'Front tag swings from its hole while the one behind sways a beat later.',
  tracks: [t('tag', 0, e(150, { r: 12 }), k(200, 9)), t('back', 90, e(150, { r: 8 }), k(220, 10))],
  sound: [snd('paper', 0, { d: 90, g: 0.24, f: 3400 })],
});
plain('ticket', TICKET);
inner('ticket-check', TICKET, 'check', { slot: [9.2, 12, 2.6] });
inner('ticket-percent', TICKET, 'percent', { slot: [9.2, 12, 2.8] });
icon('gift', {
  family: 'gift',
  parts: [
    p('box', [12, 20.6], { s: rrect(4.2, 11, 15.6, 9.6, 1.6), d: 'M12 11v9.6' }),
    p('lid', [12, 9], { s: rrect(3, 7.4, 18, 3.6, 1.2), d: 'M12 7.4V11' }, [
      p('bow', [12, 7.4], { l: ['M12 7.4C10.8 4.4 7.8 3.4 7 5c-.8 1.6 1.8 2.4 5 2.4', 'M12 7.4c1.2-3 4.2-4 5-2.4.8 1.6-1.8 2.4-5 2.4'] }),
    ]),
  ],
  concept: 'Lid pops up with its bow, hangs for a beat of anticipation, and settles back down.',
  tracks: [t('lid', 0, e(140, { y: -2, r: -4 }), hold(60, { y: -2, r: -4 }), e(110, {}, 'in'), k(480, 18)), t('bow', 60, e(120, { s: 1.15 }), k(300, 11))],
  sound: [snd('pop', 'lid:0-60', { f: 520, f2: 880, d: 70, g: 0.28 }), snd('paper', 'lid:2', { d: 60, g: 0.2 })],
});
icon('shirt', {
  family: 'apparel',
  parts: [p('sh', [12, 3.4], { s: 'M8.6 3.4L4 5.4a1 1 0 0 0-.6 1.1l.8 3.8a1 1 0 0 0 1.2.8l2.2-.5v9a1 1 0 0 0 1 1h6.8a1 1 0 0 0 1-1v-9l2.2.5a1 1 0 0 0 1.2-.8l.8-3.8a1 1 0 0 0-.6-1.1l-4.6-2a3.4 3.4 0 0 1-6.8 0z' })],
  concept: 'Shirt sways on its hanger and settles.',
  tracks: [t('sh', 0, e(160, { r: 7 }), k(180, 9))],
  sound: [snd('air', 0, { f: 400, f2: 700, d: 160, g: 0.16 })],
});
icon('watch', {
  family: 'apparel',
  parts: [
    p('w', [12, 12], { s: circle(12, 12, 5.8), l: ['M8.6 7.4l.7-3.7a1 1 0 0 1 1-.8h3.4a1 1 0 0 1 1 .8l.7 3.7', 'M8.6 16.6l.7 3.7a1 1 0 0 0 1 .8h3.4a1 1 0 0 0 1-.8l.7-3.7'] }, [
      p('hand', [12, 12], { d: 'M12 9.4V12l1.6 1' }),
    ]),
  ],
  concept: 'Watch hand sweeps one full hour and stops; the face gives a small tilt on the wrist.',
  tracks: [{ ...t('hand', 0, e(620, { r: 360 }, 'inOut')), sym: 360 }, t('w', 0, e(120, { r: -6 }), k(260, 13))],
  sound: [snd('tick', 0, { f: 3000, d: 25, g: 0.2 }), snd('tick', 'hand:0-10', { f: 2700, d: 30, g: 0.24 })],
});
icon('gem', {
  family: 'apparel',
  parts: [p('gem', [12, 12], { s: 'M6.6 3.6h10.8l4 5.2L12 20.6 2.6 8.8z', d: ['M2.6 8.8h18.8', 'M9.8 3.6L8.2 8.8 12 20.6', 'M14.2 3.6l1.6 5.2L12 20.6'] })],
  concept: 'Gem turns a few degrees to catch the light and flashes back.',
  tracks: [t('gem', 0, e(140, { sx: 0.84, r: -4 }), k(320, 12))],
  sound: [snd('glass', 'gem:0', { f: 4200, d: 220, g: 0.22 })],
});
// ── love & ratings ──────────────────────────────────────────────────────────
export const HEART_PATH = heart(12, 12.2, 9);
export const HEART: Base = {
  family: 'heart',
  parts: [p('h', [12, 13], { s: HEART_PATH })],
  root: 'h',
  act: {
    concept: 'Two restrained heartbeats — lub, dub — returning exactly to 1×.',
    tracks: [t('h', 0, e(100, { s: 1.14 }), e(90, { s: 0.98 }), e(90, { s: 1.09 }), k(320, 14))],
    sound: [snd('rubber', 'h:0-30', { f: 140, d: 80, g: 0.45 }), snd('rubber', 'h:2-30', { f: 120, d: 90, g: 0.35 })],
  },
  ack: { concept: 'Heart gives one beat.', tracks: [t('h', 0, e(100, { s: 1.08 }), k(340, 14))], sound: [] },
  slot: [12, 11.6, 3.2],
};
plain('heart', HEART);
icon('heart-crack', {
  family: 'heart',
  parts: [p('h', [12, 13], { s: HEART_PATH }, [p('crack', [12, 12], { d: 'M12 6.4l-1.6 3.4 3 2.4-2.2 3.6' })])],
  concept: 'Heart flinches as the crack splits down its centre.',
  tracks: [t('h', 0, e(80, { sx: 0.94, sy: 1.02 }), k(420, 12)), t('crack', 30, e(60, { draw: 0 }, 'in'), e(220, {}, 'snap'))],
  sound: [snd('wood', 'crack:1-80', { f: 900, d: 30, g: 0.32 }), snd('thud', 'crack:1', { f: 110, d: 80, g: 0.25 })],
});
icon('heart-handshake', {
  family: 'heart',
  parts: [p('h', [12, 13], { s: HEART_PATH }, [p('hands', [12, 12], { d: ['M7.4 11.8l2.8-2.6a1.8 1.8 0 0 1 2.5 0l3.6 3.6', 'M10.2 12.6l2.2 2.2', 'M8.8 14.2l1.8 1.8'] })])],
  concept: 'Heart beats once as the hands inside squeeze together.',
  tracks: [t('h', 0, e(100, { s: 1.08 }), k(340, 14)), t('hands', 40, e(110, { sx: 0.88 }), k(380, 14))],
  sound: [snd('rubber', 'h:0-30', { f: 150, d: 80, g: 0.38 })],
});
inner('bookmark-check', BOOKMARK, 'check');
inner('bookmark-plus', BOOKMARK, 'plus');
plain('bookmark', BOOKMARK);
const STAR = star(12, 12.4, 9.6, 4.1, 5);
icon('star', {
  family: 'star',
  parts: [p('st', [12, 12.4], { s: STAR })],
  concept: 'Star turns one point (72°) with a small lift and locks on its symmetry.',
  tracks: [{ ...t('st', 0, e(220, { r: 40, s: 1.12 }), k(240, 13, { r: 72 })), sym: 72 }],
  sound: [snd('glass', 'st:0', { f: 3600, d: 180, g: 0.26 })],
});
const starPts = Array.from({ length: 10 }, (_, i) => polar(12, 12.4, i % 2 ? 4.1 : 9.6, i * 36));
const leftHalf = [starPts[0], starPts[9], starPts[8], starPts[7], starPts[6], starPts[5]];
icon('star-half', {
  family: 'star',
  parts: [p('st', [12, 12.4], { s: poly([...leftHalf, [12, starPts[5][1]]], true) })],
  concept: 'Half star rocks once on its point like a half-rating being set.',
  tracks: [t('st', 0, e(140, { r: -10 }), k(260, 12))],
  sound: [snd('glass', 'st:0', { f: 3000, d: 140, g: 0.22 })],
});
// ── payment ─────────────────────────────────────────────────────────────────
plain('credit-card', CARD);
corner('credit-card-check', CARD, 'check');
corner('credit-card-plus', CARD, 'plus');
corner('credit-card-minus', CARD, 'minus');
corner('credit-card-x', CARD, 'x');
icon('wallet', {
  family: 'wallet',
  parts: [
    p('w', [12, 20], { s: 'M19.4 7.4V5.6a1.6 1.6 0 0 0-1.6-1.6H5.4a2.2 2.2 0 0 0 0 4.4h14.2a1.6 1.6 0 0 1 1.6 1.6v8.8a1.6 1.6 0 0 1-1.6 1.6H5.4a2.2 2.2 0 0 1-2.2-2.2V6.2' }, [
      p('clasp', [17.4, 14], { d: 'M17.4 14h.01' }),
    ]),
  ],
  concept: 'Wallet flap flexes as it opens a crack and snaps shut on the clasp.',
  tracks: [t('w', 0, e(110, { sy: 1.04, y: -0.4 }), k(380, 14)), t('clasp', 60, e(70, { s: 1.8 }), k(420, 13))],
  sound: [snd('click', 'clasp:0', { f: 1900, g: 0.3 })],
});
icon('wallet-cards', {
  family: 'wallet',
  parts: [
    p('cards', [12, 8], { l: ['M5.6 7V5.4A1.6 1.6 0 0 1 7.2 3.8h9.6a1.6 1.6 0 0 1 1.6 1.6V7'] }),
    p('w', [12, 20], { s: rrect(3, 7, 18, 13.2, 2.2), d: 'M3 12h4.2a1.4 1.4 0 0 1 1.2.7 4 4 0 0 0 7.2 0 1.4 1.4 0 0 1 1.2-.7H21' }),
  ],
  concept: 'A card slides up out of the wallet pocket and back down.',
  tracks: [t('cards', 0, e(150, { y: -1.6 }), hold(40, { y: -1.6 }), k(380, 16))],
  sound: [snd('paper', 0, { d: 100, g: 0.26, f: 2800 })],
});
icon('banknote', {
  family: 'cash',
  parts: [p('note', [12, 12], { s: rrect(2.4, 6, 19.2, 12, 2), d: [circle(12, 12, 2.4), 'M6 12h.01', 'M18 12h.01'] })],
  concept: 'Banknote flutters as it is counted out, then lies flat.',
  tracks: [t('note', 0, e(80, { sy: 0.86, r: -2 }), e(80, { sy: 1.04, r: 1.5 }), k(380, 14))],
  sound: [snd('paper', 0, { d: 160, g: 0.3, f: 3000 })],
});
icon('coins', {
  family: 'cash',
  parts: [
    p('back', [15, 9], { l: arc(15, 9, 6, 284, 166) }),
    p('front', [9, 15], { s: circle(9, 15, 6), d: circle(9, 15, 3) }),
  ],
  concept: 'Front coin hops and clinks down against the coin behind it.',
  tracks: [t('front', 0, e(110, { y: -1.6 }), e(100, {}, 'in'), k(520, 16)), t('back', 200, e(50, { x: 0.4, y: -0.4 }), k(500, 16))],
  sound: [snd('metal', 'front:1', { f: 2400, d: 120, g: 0.24 }), snd('tick', 'front:1+50', { f: 3400, d: 40, g: 0.16 })],
});
export const HAND_PALM = ['M2.8 15.4l3.2-2.8a2.4 2.4 0 0 1 1.6-.6h4.4a1.6 1.6 0 0 1 0 3.2H9.6', 'M2.8 20.4l3.6-2.4h6.2l5.6-3.8a1.6 1.6 0 0 0-2-2.4l-3.6 2.6'];
icon('hand-coins', {
  family: 'cash',
  parts: [p('hand', [8, 18], { l: HAND_PALM }), p('c1', [16.4, 6.4], { s: circle(16.4, 6.4, 3.2) }), p('c2', [9.8, 7.8], { s: circle(9.8, 7.8, 2.3) })],
  concept: 'Coins drop into the open palm one after another with a clink; the hand dips to receive them.',
  tracks: [t('c1', 0, e(110, { y: -1.8 }), e(100, {}, 'in'), k(520, 16)), t('c2', 60, e(110, { y: -1.6 }), e(100, {}, 'in'), k(520, 16)), t('hand', 200, e(70, { y: 0.6 }), k(380, 14))],
  sound: [snd('metal', 'c1:1', { f: 2400, d: 100, g: 0.2 }), snd('metal', 'c2:1', { f: 2800, d: 100, g: 0.18 })],
});
icon('receipt', {
  family: 'receipt',
  parts: [p('r', [12, 3], { s: 'M5.2 3.4v17.4l2.3-1.4 2.3 1.4 2.2-1.4 2.2 1.4 2.3-1.4 2.3 1.4V3.4l-2.3 1.4-2.3-1.4-2.2 1.4-2.2-1.4-2.3 1.4z', d: ['M9 9.6h6', 'M9 13h6'] })],
  concept: 'Receipt curls as it is torn off the roll, then hangs flat.',
  tracks: [t('r', 0, e(110, { sy: 1.06, r: 3 }), k(300, 12))],
  sound: [snd('paper', 0, { d: 180, g: 0.3, f: 3600 })],
});
icon('receipt-text', {
  family: 'receipt',
  parts: [p('r', [12, 3], { s: 'M5.2 3.4v17.4l2.3-1.4 2.3 1.4 2.2-1.4 2.2 1.4 2.3-1.4 2.3 1.4V3.4l-2.3 1.4-2.3-1.4-2.2 1.4-2.2-1.4-2.3 1.4z' }, [p('txt', [12, 11.6], { d: ['M8.8 8.6h6.4', 'M8.8 11.6h6.4', 'M8.8 14.6h3.6'] })])],
  concept: 'Receipt curls off the roll as the line items print top to bottom.',
  tracks: [t('r', 0, e(110, { sy: 1.05, r: 2 }), k(300, 12)), t('txt', 80, e(60, { draw: 0 }, 'in'), e(360, {}, 'lin'))],
  sound: [snd('engine', 60, { f: 140, f2: 160, d: 260, g: 0.14 }), snd('paper', 0, { d: 120, g: 0.24 })],
});
inner('receipt-indian-rupee', {
  family: 'receipt',
  parts: [p('r', [12, 3], { s: 'M5.2 3.4v17.4l2.3-1.4 2.3 1.4 2.2-1.4 2.2 1.4 2.3-1.4 2.3 1.4V3.4l-2.3 1.4-2.3-1.4-2.2 1.4-2.2-1.4-2.3 1.4z' })],
  root: 'r',
  act: { concept: '', tracks: [], sound: [] },
  ack: { concept: 'Receipt curls off the roll.', tracks: [t('r', 0, e(110, { sy: 1.05, r: 2 }), k(300, 12))], sound: [snd('paper', 0, { d: 120, g: 0.24 })] },
}, 'rupee', { slot: [12, 11.8, 3.4] });
