/** Categories 16 (technology & IT) + 17 (AI & automation) + device status. */
import { arc, circle, dot, e, hold, icon, k, mMove, mRotate, mul, p, polar, ray, rrect, snd, t, xf, n } from '../author/kit';
import { corner, inner, off, plain, type Base } from '../author/compose';
import { CLOUD, SERVER } from './bases';

// ── code ────────────────────────────────────────────────────────────────────
const part2 = (a: string, b: string, name: string, concept: string, amt = 1.2, extra: any[] = [], tr: any[] = []) =>
  icon(name, {
    family: 'code',
    parts: [p('l', [12, 12], { l: a }), p('r', [12, 12], { l: b }), ...extra],
    concept,
    tracks: [t('l', 0, e(90, { x: -amt }), k(420, 14)), t('r', 0, e(90, { x: amt }), k(420, 14)), ...tr],
    sound: [snd('click', 0, { f: 2600, g: 0.22, pan: -0.1 }), snd('click', 70, { f: 2900, g: 0.2, pan: 0.1 })],
  });
part2('M8.6 6.6L3.4 12l5.2 5.4', 'M15.4 6.6l5.2 5.4-5.2 5.4', 'code', 'Brackets part outward and snap back, like a keystroke landing between them.');
part2('M8 7.6L3.6 12 8 16.4', 'M16 7.6l4.4 4.4-4.4 4.4', 'code-xml', 'Closing slash redraws as the tag brackets part and close.', 1, [p('sl', [12, 12], { l: 'M13.8 4.4l-3.6 15.2' })], [t('sl', 40, e(50, { draw: 0 }, 'in'), e(220, {}, 'out'))]);
part2('M8.2 3.6H7.4a2 2 0 0 0-2 2v4.2a2.2 2.2 0 0 1-2.2 2.2 2.2 2.2 0 0 1 2.2 2.2v4.2a2 2 0 0 0 2 2h.8', 'M15.8 3.6h.8a2 2 0 0 1 2 2v4.2a2.2 2.2 0 0 0 2.2 2.2 2.2 2.2 0 0 0-2.2 2.2v4.2a2 2 0 0 1-2 2h-.8', 'braces', 'Braces open outward to make room for a block, then close.');
part2('M8.4 3.6H5.6v16.8h2.8', 'M15.6 3.6h2.8v16.8h-2.8', 'brackets', 'Square brackets part and close around their contents.');
part2('M8.6 3.4a12.4 12.4 0 0 0 0 17.2', 'M15.4 3.4a12.4 12.4 0 0 1 0 17.2', 'parentheses', 'Parentheses part and close like a function being called.');
icon('terminal', {
  family: 'code',
  parts: [p('pr', [7, 12], { l: 'M4.4 17.4l5.6-5.4-5.6-5.4' }), p('cur', [16, 18.6], { l: 'M12.4 18.6h7.2' })],
  concept: 'Prompt nudges forward and the cursor blinks once, ready for input.',
  tracks: [t('pr', 0, e(90, { x: 1 }), k(420, 14)), t('cur', 60, e(110, { o: 0.1 }, 'inOut'), hold(70, { o: 0.1 }), e(140, {}, 'inOut'))],
  sound: [snd('click', 0, { f: 2600, g: 0.22 })],
});
icon('square-terminal', {
  family: 'code',
  parts: [p('sq', [12, 12], { s: rrect(3.4, 3.4, 17.2, 17.2, 2.6) }, [p('pr', [8.6, 12], { d: 'M7.4 9l3 3-3 3' }), p('cur', [12.6, 15], { d: 'M12.6 15h4' })])],
  concept: 'Prompt nudges and the cursor types forward, then returns.',
  tracks: [t('pr', 0, e(90, { x: 0.8 }), k(420, 14)), t('cur', 60, e(120, { sx: 1.5 }), k(360, 15))],
  sound: [snd('click', 0, { f: 2600, g: 0.22 }), snd('click', 90, { f: 2800, g: 0.18 })],
});
icon('binary', {
  family: 'code',
  parts: [
    p('a', [6, 7.4], { l: 'M5.2 4.4h1.6v6' }),
    p('b', [16.2, 7.4], { s: rrect(14, 4.4, 4.4, 6, 2.2) }),
    p('c', [7.2, 16.6], { s: rrect(5, 13.6, 4.4, 6, 2.2) }),
    p('d', [17, 16.6], { l: 'M16 13.6h1.6v6' }),
  ],
  concept: 'Bits flip one after another, each turning edge-on and back.',
  tracks: ['a', 'b', 'c', 'd'].map((id, i) => t(id, i * 60, e(80, { sx: 0.1 }, 'in'), k(420, 15))),
  sound: [0, 60, 120, 180].map((at, i) => snd('digital', at + 70, { f: i % 2 ? 1318 : 988, d: 35, g: 0.14 })),
});
icon('blocks', {
  family: 'code',
  parts: [
    p('base', [12, 16], { s: [rrect(3.4, 12.8, 7.6, 7.6, 1.4), rrect(13, 12.8, 7.6, 7.6, 1.4), rrect(3.4, 3.2, 7.6, 7.6, 1.4)] }),
    p('top', [16.8, 7], { s: xf(rrect(13.6, 3.8, 6.4, 6.4, 1.2), mRotate(45, 16.8, 7)) }),
  ],
  concept: 'Loose block hops and turns a quarter, then lands back in its slot beside the others.',
  tracks: [{ ...t('top', 0, e(140, { y: -1.4, r: 40 }), e(110, { r: 90 }, 'in'), k(500, 18, { r: 90 })), sym: 90 }],
  sound: [snd('wood', 'top:1', { f: 440, d: 50, g: 0.3 })],
});
icon('command', {
  family: 'code',
  parts: [p('cmd', [12, 12], { l: 'M9 6.2a2.8 2.8 0 1 0-2.8 2.8h11.6a2.8 2.8 0 1 0-2.8-2.8v11.6a2.8 2.8 0 1 0 2.8-2.8H6.2a2.8 2.8 0 1 0 2.8 2.8z' })],
  concept: 'Command key presses down and springs back.',
  tracks: [t('cmd', 0, e(70, { s: 0.88 }, 'in'), k(480, 15))],
  sound: [snd('click', 0, { f: 2200, g: 0.3 })],
});

// ── hardware ───────────────────────────────────────────────────────────────
const pins = (pos: number[], side: 'n' | 's' | 'e' | 'w') =>
  pos.map((v) => (side === 'n' ? `M${v} 5.6V3` : side === 's' ? `M${v} 18.4V21` : side === 'w' ? `M5.6 ${v}H3` : `M18.4 ${v}H21`));
icon('cpu', {
  family: 'hardware',
  parts: [
    p('chip', [12, 12], { s: rrect(5.6, 5.6, 12.8, 12.8, 2), l: [...pins([9, 12, 15], 'n'), ...pins([9, 12, 15], 's'), ...pins([9, 12, 15], 'w'), ...pins([9, 12, 15], 'e')] }, [
      p('core', [12, 12], { d: rrect(9.2, 9.2, 5.6, 5.6, 1) }),
    ]),
  ],
  concept: 'Core pulses twice as the processor ticks over.',
  tracks: [t('core', 0, e(70, { s: 1.2 }), e(70, {}), e(70, { s: 1.15 }), k(420, 15))],
  sound: [snd('digital', 0, { f: 1760, d: 30, g: 0.12 }), snd('digital', 140, { f: 1760, d: 30, g: 0.1 })],
});
icon('gpu', {
  family: 'hardware',
  parts: [
    p('card', [11, 12], { s: rrect(2.4, 6, 17.6, 11, 1.8), l: ['M20 8.4h1.6v6.4H20', 'M6.4 17v2.4', 'M10 17v2.4', 'M13.6 17v2.4'], d: 'M15.6 9.4v5.2' }, [
      p('fan', [9, 11.5], { d: [circle(9, 11.5, 3.2), ...[0, 120, 240].map((a) => { const [x, y] = polar(9, 11.5, 3.2, a); return `M9 11.5L${n(x)} ${n(y)}`; })] }),
    ]),
  ],
  concept: 'Cooling fan spins up a third of a turn and locks.',
  tracks: [{ ...t('fan', 0, e(520, { r: 120 }, 'inOut')), sym: 120 }],
  sound: [snd('engine', 0, { f: 140, f2: 220, d: 420, g: 0.12 })],
});
icon('hard-drive', {
  family: 'hardware',
  parts: [p('hd', [12, 12], { s: rrect(2.6, 12.6, 18.8, 8, 2), l: 'M2.6 14.8L5.4 5.6a2 2 0 0 1 1.9-1.4h9.4a2 2 0 0 1 1.9 1.4l2.8 9.2' }, [p('led', [6.6, 16.6], { d: [dot(6.6, 16.6), dot(10, 16.6)] })])],
  concept: 'Activity LEDs blink twice as the drive spins and the casing hums.',
  tracks: [t('led', 0, e(60, { s: 1.6 }), e(60, {}), e(60, { s: 1.6 }), k(420, 14)), t('hd', 0, e(50, { y: 0.25 }), e(50, {}), k(500, 18))],
  sound: [snd('engine', 0, { f: 180, f2: 200, d: 260, g: 0.1 }), snd('tick', 60, { f: 3000, d: 20, g: 0.14 }), snd('tick', 180, { f: 3000, d: 20, g: 0.12 })],
});
icon('keyboard', {
  family: 'hardware',
  parts: [
    p('kb', [12, 12], { s: rrect(2.4, 5.6, 19.2, 12.8, 2.2), d: 'M8 15h8' }, [
      p('k1', [6, 9.4], { d: dot(6, 9.4) }), p('k2', [9.4, 9.4], { d: dot(9.4, 9.4) }), p('k3', [12.8, 9.4], { d: dot(12.8, 9.4) }), p('k4', [16.2, 9.4], { d: dot(16.2, 9.4) }),
      p('k5', [7.6, 12.2], { d: dot(7.6, 12.2) }), p('k6', [11, 12.2], { d: dot(11, 12.2) }), p('k7', [14.4, 12.2], { d: dot(14.4, 12.2) }), p('k8', [17.8, 12.2], { d: dot(17.8, 12.2) }),
    ]),
  ],
  concept: 'Keys are typed in a quick run; each presses and springs back.',
  tracks: ['k1', 'k6', 'k3', 'k8', 'k5'].map((id, i) => t(id, i * 55, e(50, { s: 1.9 }), k(480, 15))),
  sound: [0, 55, 110, 165, 220].map((at, i) => snd('click', at, { f: 2500 + (i % 2) * 300, g: 0.16 })),
});
icon('memory-stick', {
  family: 'hardware',
  parts: [p('ram', [12, 12], { s: rrect(2.4, 5.6, 19.2, 9.6, 1.4), d: [rrect(5.4, 8, 3.4, 4.4, 0.6), rrect(10.3, 8, 3.4, 4.4, 0.6), rrect(15.2, 8, 3.4, 4.4, 0.6)], l: ['M5.4 15.2v3', 'M9 15.2v3', 'M12.6 15.2v3', 'M16.2 15.2v3', 'M19.4 15.2v3'] })],
  concept: 'Memory module seats into its slot with a firm click.',
  tracks: [t('ram', 0, e(110, { y: -1.2 }), e(80, { y: 0.5 }, 'in'), k(520, 19))],
  sound: [snd('click', 'ram:1', { f: 2000, g: 0.38 })],
});
icon('mouse', {
  family: 'hardware',
  parts: [p('ms', [12, 12], { s: rrect(6.2, 3, 11.6, 18, 5.8) }, [p('wheel', [12, 8.4], { d: 'M12 7v2.8' })])],
  concept: 'Scroll wheel rolls down a notch and back; the mouse gives a click.',
  tracks: [t('wheel', 0, e(90, { y: 1.2 }), k(420, 14)), t('ms', 140, e(50, { sy: 0.96 }), k(500, 18))],
  sound: [snd('tick', 0, { f: 3000, d: 20, g: 0.16 }), snd('tick', 50, { f: 3000, d: 20, g: 0.14 }), snd('click', 140, { f: 2400, g: 0.28 })],
});
icon('bluetooth', {
  family: 'connect',
  parts: [p('bt', [12, 12], { l: 'M6.8 7.4l10 9.2-4.8 4.4V3l4.8 4.4-10 9.2' })],
  concept: 'The rune redraws in one continuous stroke as the devices pair.',
  tracks: [t('bt', 0, e(50, { draw: 0 }, 'in'), e(500, {}, 'inOut'))],
  sound: [snd('digital', 'bt:1-40', { f: 1046, n: [0, 7], d: 60, g: 0.18 })],
});
const WIFI = ['M8.6 15.4a4.8 4.8 0 0 1 6.8 0', 'M5.4 12.1a9.4 9.4 0 0 1 13.2 0', 'M2.2 8.8a14 14 0 0 1 19.6 0'];
const WIFI_B: Base = {
  family: 'connect',
  parts: [p('dot', [12, 19], { f: circle(12, 19, 1.2) }), p('a1', [12, 19], { l: WIFI[0] }), p('a2', [12, 19], { l: WIFI[1] }), p('a3', [12, 19], { l: WIFI[2] })],
  root: 'dot',
  act: {
    concept: 'Signal bars light up from the dot outward, arc by arc.',
    tracks: [t('dot', 0, e(70, { s: 1.5 }), k(420, 13)), ...['a1', 'a2', 'a3'].map((id, i) => t(id, 60 + i * 60, e(80, { s: 1.08 }), k(400, 14)))],
    sound: [snd('digital', 0, { f: 1046, n: [0, 4, 7], d: 50, g: 0.16 })],
  },
  ack: { concept: 'Signal flickers once.', tracks: [t('a2', 0, e(80, { s: 1.06 }), k(400, 14))], sound: [] },
};
plain('wifi', WIFI_B);
off('wifi-off', WIFI_B);
icon('battery', {
  family: 'power',
  parts: [p('bat', [11, 12], { s: rrect(2.6, 7, 16.4, 10, 2.2), l: 'M21.4 10.4v3.2' }, [p('lvl', [6, 12], { d: 'M6 12h5' })])],
  concept: 'Charge level tops up toward full and settles back to its reading.',
  tracks: [t('lvl', 0, e(200, { sx: 1.8 }, 'inOut'), k(260, 15))],
  sound: [snd('digital', 0, { f: 784, n: [0, 4, 7], d: 50, g: 0.14 })],
});
icon('battery-charging', {
  family: 'power',
  parts: [p('bat', [11, 12], { l: ['M8.4 17H4.8a2.2 2.2 0 0 1-2.2-2.2V9.2A2.2 2.2 0 0 1 4.8 7h2.8', 'M13.6 7h3.2a2.2 2.2 0 0 1 2.2 2.2v5.6a2.2 2.2 0 0 1-2.2 2.2H14', 'M21.4 10.4v3.2'] }), p('bolt', [11, 12], { l: 'M11.6 5.4L8.6 12h4.4l-2.8 6.6' })],
  concept: 'Lightning bolt pulses as current flows into the cell.',
  tracks: [t('bolt', 0, e(80, { s: 1.25 }), e(80, { s: 0.95 }), k(420, 13))],
  sound: [snd('spark', 0, { d: 60, g: 0.2 }), snd('digital', 80, { f: 1318, d: 40, g: 0.12 })],
});

// ── servers & cloud ─────────────────────────────────────────────────────────
plain('server', SERVER);
corner('server-cog', SERVER, 'cog');
corner('server-crash', SERVER, 'zap');
off('server-off', SERVER);
plain('cloud', CLOUD);
inner('cloud-check', CLOUD, 'check');
inner('cloud-cog', CLOUD, 'cog', { slot: [12.3, 14.4, 2.6] });
inner('cloud-upload', CLOUD, 'arrow-up', { slot: [12.3, 14, 3.2] });
inner('cloud-download', CLOUD, 'arrow-down', { slot: [12.3, 14, 3.2] });
off('cloud-off', CLOUD);
icon('cloud-sun', {
  family: 'cloud',
  parts: [
    p('sun', [8.4, 8.6], { l: [arc(8.4, 8.6, 3.4, 200, 60), ...[270, 315, 0, 45].map((a) => ray(8.4, 8.6, 5.4, 6.8, a))] }),
    p('cl', [13, 15.4], { s: 'M17.6 20.4H10a3.6 3.6 0 0 1-.6-7.2 4.8 4.8 0 0 1 9.2 1 3.1 3.1 0 0 1-1 6.2z' }),
  ],
  concept: 'Cloud drifts aside as the sun behind it brightens, then floats back.',
  tracks: [t('cl', 0, e(240, { x: 1.4 }, 'inOut'), k(130, 10)), { ...t('sun', 60, e(160, { s: 1.12 }), k(240, 13, { r: 45 })), sym: 45 }],
  sound: [snd('air', 0, { f: 500, f2: 900, d: 240, g: 0.16 }), snd('glass', 100, { f: 2100, d: 200, g: 0.16 })],
});

// ── network & integration ──────────────────────────────────────────────────
const NET: Base = {
  family: 'network',
  parts: [
    p('top', [12, 5.4], { s: rrect(9.4, 2.8, 5.2, 5.2, 1.2) }),
    p('links', [12, 12], { l: ['M12 8v4.2', 'M5.6 16v-1.8a2 2 0 0 1 2-2h8.8a2 2 0 0 1 2 2V16'] }),
    p('a', [5.6, 18.6], { s: rrect(3, 16, 5.2, 5.2, 1.2) }),
    p('b', [18.4, 18.6], { s: rrect(15.8, 16, 5.2, 5.2, 1.2) }),
  ],
  root: 'top',
  act: {
    concept: 'Top node sends a signal down the links; both child nodes pulse as it arrives.',
    tracks: [t('top', 0, e(80, { s: 1.2 }), k(400, 13)), t('links', 60, e(40, { draw: 0 }, 'in'), e(220, {}, 'out')), t('a', 260, e(80, { s: 1.2 }), k(400, 13)), t('b', 260, e(80, { s: 1.2 }), k(400, 13))],
    sound: [snd('digital', 0, { f: 880, d: 40, g: 0.14 }), snd('digital', 260, { f: 1318, d: 40, g: 0.14 })],
  },
  ack: { concept: 'Top node pulses.', tracks: [t('top', 0, e(80, { s: 1.15 }), k(400, 13))], sound: [] },
};
plain('network', NET);
off('network-off', NET, { tags: ['offline', 'extension'] });
icon('webhook', {
  family: 'network',
  parts: [
    p('edges', [12, 12], { l: ['M10.8 7.6l-4.2 8.2', 'M8 17.8h8', 'M13.2 7.6l4.2 8.2'] }),
    p('n1', [12, 5.4], { s: circle(12, 5.4, 2.3) }),
    p('n2', [5.6, 17.8], { s: circle(5.6, 17.8, 2.3) }),
    p('n3', [18.4, 17.8], { s: circle(18.4, 17.8, 2.3) }),
  ],
  concept: 'An event fires: the signal travels around the loop and each endpoint pulses in turn.',
  tracks: ['n1', 'n3', 'n2'].map((id, i) => t(id, i * 110, e(80, { s: 1.25 }), k(400, 13))),
  sound: [0, 110, 220].map((at, i) => snd('digital', at, { f: [988, 1175, 1318][i], d: 40, g: 0.14 })),
});
icon('api', {
  family: 'network',
  tags: ['integration', 'endpoint', 'extension'],
  parts: [
    p('plugL', [7, 12], { s: 'M9.6 8.4H7a3.6 3.6 0 0 0 0 7.2h2.6z', l: 'M2.6 12H3.4' }),
    p('plugR', [17, 12], { s: 'M14.4 8.4H17a3.6 3.6 0 0 1 0 7.2h-2.6z', l: ['M20.6 12h.8', 'M14.4 10.4h-1.6', 'M14.4 13.6h-1.6'] }),
  ],
  concept: 'The two connector halves pull apart and click back together — a request meets its endpoint.',
  tracks: [t('plugL', 0, e(110, { x: -1.4 }), e(80, {}, 'in'), k(520, 18)), t('plugR', 0, e(110, { x: 1.4 }), e(80, {}, 'in'), k(520, 18))],
  sound: [snd('click', 'plugL:1', { f: 2200, g: 0.36 })],
});
const ORBIT_R = 8.4;
icon('orbit', {
  family: 'science',
  parts: [
    p('core', [12, 12], { s: circle(12, 12, 2.8) }),
    p('ring', [12, 12], { l: [arc(12, 12, ORBIT_R, 62, 208), arc(12, 12, ORBIT_R, 242, 28)] }),
    p('moons', [12, 12], { s: [circle(...polar(12, 12, ORBIT_R, 45), 1.8), circle(...polar(12, 12, ORBIT_R, 225), 1.8)] }),
  ],
  concept: 'The two moons travel half an orbit around the core and lock in symmetric position.',
  tracks: [{ ...t('moons', 0, e(700, { r: 180 }, 'inOut')), sym: 180 }],
  sound: [snd('air', 0, { f: 400, f2: 900, d: 520, g: 0.12, pan: [-0.12, 0.12] })],
});

// ── tools & power ───────────────────────────────────────────────────────────
icon('wrench', {
  family: 'tools',
  parts: [p('wr', [17, 8], { s: xf('M13.2 10.8a5 5 0 0 1 6.3-6.4l-2.9 2.9.5 2.3 2.3.5 2.9-2.9a5 5 0 0 1-6.4 6.3l-7.6 7.6a1.8 1.8 0 0 1-2.5-2.5z', mMove(-0.6, 0.4)) })],
  concept: 'Wrench turns a bolt a short way, ratchets back, and settles.',
  tracks: [t('wr', 0, e(150, { r: -22 }), e(90, { r: -18 }), k(320, 14))],
  sound: [snd('tick', 'wr:0', { f: 1700, d: 40, g: 0.3 }), snd('metal', 'wr:0', { f: 900, d: 90, g: 0.12 })],
});
const ZAP = 'M13.4 2.6L4.6 13.4h6.8l-1 8 8.8-10.8h-6.8z';
const ZAP_B: Base = {
  family: 'power',
  parts: [p('z', [12, 12], { s: ZAP })],
  root: 'z',
  act: {
    concept: 'Bolt strikes: a quick drop with a sharp scale snap, then it settles — no flashing.',
    tracks: [t('z', 0, e(70, { y: -1.4, s: 0.9 }, 'out'), k(560, 16))],
    sound: [snd('spark', 0, { d: 80, g: 0.3 })],
  },
  ack: { concept: 'Bolt twitches.', tracks: [t('z', 0, e(70, { s: 0.92 }), k(540, 16))], sound: [] },
};
plain('zap', ZAP_B);
off('zap-off', ZAP_B);
const BULB = 'M9 17.4v-1.2c0-1.3-.6-2.4-1.5-3.4a6 6 0 1 1 9 0c-.9 1-1.5 2.1-1.5 3.4v1.2z';
const BULB_B: Base = {
  family: 'idea',
  parts: [p('bulb', [12, 20], { s: BULB, l: ['M9.4 20.6h5.2'] }, [p('fil', [12, 11], { d: 'M10.4 13.6l1.6-2 1.6 2' })])],
  root: 'bulb',
  act: {
    concept: 'An idea lands: the bulb gives a bright little lift and its filament springs up.',
    tracks: [t('bulb', 0, e(110, { s: 1.08, y: -0.6 }), k(320, 12)), t('fil', 40, e(90, { sy: 1.5 }), k(380, 12))],
    sound: [snd('glass', 'bulb:0', { f: 2640, d: 220, g: 0.26 })],
  },
  ack: { concept: 'Bulb dims and settles.', tracks: [t('bulb', 0, e(110, { s: 0.95 }), k(340, 14))], sound: [] },
};
plain('lightbulb', BULB_B);
off('lightbulb-off', BULB_B);
icon('rocket', {
  family: 'launch',
  parts: [
    p('rk', [12, 12], { s: 'M9.6 14.4L9.6 14.4 7.4 12.2C8.8 6.8 13 3.6 20.4 3.6c0 7.4-3.2 11.6-8.6 13z', d: circle(15.2, 8.8, 1.6), l: ['M7.4 12.2l-3.6.6 2.8-3.8h3.6', 'M11.8 16.6l-.6 3.6 3.8-2.8V13.8'] }),
    p('flame', [6, 18], { l: 'M6.2 15.8c-1.2 1.2-1.8 4-1.8 4s2.8-.6 4-1.8' }),
  ],
  concept: 'Rocket launches up along its heading as the exhaust flares, then eases back to the pad.',
  tracks: [t('rk', 0, e(90, { x: -0.4, y: 0.4 }, 'in'), e(220, { x: 1.6, y: -1.6 }), k(200, 13)), t('flame', 60, e(90, { s: 1.4 }), k(300, 11))],
  sound: [snd('air', 60, { f: 300, f2: 1600, d: 300, g: 0.26, pan: [-0.05, 0.15] }), snd('engine', 0, { f: 60, f2: 120, d: 260, g: 0.14 })],
});
const ELLIPSE = 'M2.6 12a9.4 3.6 0 1 0 18.8 0 9.4 3.6 0 1 0-18.8 0';
icon('atom', {
  family: 'science',
  parts: [p('orbits', [12, 12], { l: [ELLIPSE, xf(ELLIPSE, mRotate(60)), xf(ELLIPSE, mRotate(120))] }), p('nuc', [12, 12], { f: circle(12, 12, 1.4) })],
  concept: 'Electron orbits turn 60° together and lock on their symmetry; the nucleus pulses.',
  tracks: [{ ...t('orbits', 0, e(620, { r: 60 }, 'inOut')), sym: 60 }, t('nuc', 0, e(80, { s: 1.5 }), k(400, 13))],
  sound: [snd('digital', 0, { f: 1568, n: [0, 7, 12], d: 45, g: 0.12 })],
});
icon('dna', {
  family: 'science',
  parts: [p('helix', [12, 12], { l: ['M5 3c0 4.6 14 4.4 14 9s-14 4.4-14 9', 'M19 3c0 4.6-14 4.4-14 9s14 4.4 14 9'], d: [] }), p('rungs', [12, 12], { l: ['M7.6 5.6h8.8', 'M9.6 8.6h4.8', 'M9.6 15.4h4.8', 'M7.6 18.4h8.8'] })],
  concept: 'Double helix twists through half a turn — the strands trade places — and is identical at rest.',
  tracks: [{ ...t('helix', 0, e(560, { sx: -1 }, 'inOut')), sym: -1 }, t('rungs', 0, e(280, { sx: 0.2 }, 'inOut'), e(280, {}, 'inOut'))],
  sound: [snd('digital', 0, { f: 880, n: [0, 4, 7, 12], d: 45, g: 0.12 })],
});
icon('percent', {
  family: 'math',
  parts: [p('pc', [12, 12], { l: ['M18.6 5.4L5.4 18.6', circle(7, 7, 2.4), circle(17, 17, 2.4)] })],
  concept: 'Percent sign turns half a revolution (point-symmetric) and locks.',
  tracks: [{ ...t('pc', 0, e(480, { r: 180 }, 'mech')), sym: 180 }],
  sound: [snd('tick', 'pc:0-20', { f: 2600, d: 40, g: 0.24 })],
});
icon('scale', {
  family: 'justice',
  parts: [
    p('post', [12, 12], { l: ['M12 4v16.6', 'M7.6 20.6h8.8'] }),
    p('beam', [12, 6.4], { l: 'M4.4 6.4h15.2' }, [
      p('pl', [4.4, 6.4], { s: 'M2.4 14.6L4.4 8l2 6.6a2.2 2.2 0 0 1-4 0z' }),
      p('pr', [19.6, 6.4], { s: 'M17.6 14.6L19.6 8l2 6.6a2.2 2.2 0 0 1-4 0z' }),
    ]),
  ],
  concept: 'Balance beam tips as weight is added, the pans swing level beneath it, and it comes to rest.',
  tracks: [t('beam', 0, e(160, { r: 8 }), k(150, 8)), t('pl', 0, e(160, { r: -8 }), k(150, 8)), t('pr', 0, e(160, { r: -8 }), k(150, 8))],
  sound: [snd('metal', 0, { f: 1400, d: 160, g: 0.16 })],
});
icon('flame', {
  family: 'fire',
  parts: [p('fl', [12, 21.4], { s: 'M12 21.4a6.6 6.6 0 0 0 6.6-6.6c0-3.4-2-5.8-3.8-7.8-.4 2-1.4 3.4-2.8 3.4 1-3.6-.4-6.6-3-8 .2 3.4-3.6 6-3.6 10.2A6.6 6.6 0 0 0 12 21.4z' }, [p('core', [12, 20], { d: 'M12 18.4a2.2 2.2 0 0 1-2.2-2.2c0-1.4 1-2.2 2.2-3.4 1.2 1.2 2.2 2 2.2 3.4a2.2 2.2 0 0 1-2.2 2.2z' })])],
  concept: 'Flame flickers — a few restrained stretches and sways — then burns steady.',
  tracks: [t('fl', 0, e(90, { sy: 1.08, sx: 0.95, r: -3 }), e(90, { sy: 0.96, sx: 1.03, r: 2 }), e(90, { sy: 1.05, r: -1 }), k(320, 14)), t('core', 40, e(90, { sy: 1.15 }), k(320, 12))],
  sound: [snd('crackle', 0, { d: 260, g: 0.28 })],
});

// ── AI ─────────────────────────────────────────────────────────────────────
icon('bot', {
  family: 'ai',
  parts: [
    p('head', [12, 20], { s: rrect(4, 8, 16, 12, 2.8), l: ['M2.2 13.4v2.6', 'M21.8 13.4v2.6'] }, [
      p('eyes', [12, 13.6], { d: ['M9 12.8v1.6', 'M15 12.8v1.6'] }),
      p('ant', [12, 8], { l: 'M12 8V4.4', f: circle(12, 3.4, 1.1) }),
    ]),
  ],
  concept: 'Bot blinks both eyes and its antenna gives a small responsive twitch — no random bobbing.',
  tracks: [t('eyes', 0, e(80, { sy: 0.1 }, 'in'), k(460, 18)), t('ant', 80, e(90, { r: 14 }), k(300, 10))],
  sound: [snd('digital', 0, { f: 1046, n: [0, 7, 12], d: 45, g: 0.16 })],
});
const BRAIN_L = 'M12 5.4a3.2 3.2 0 0 0-5.8-1.8 3 3 0 0 0-2.4 4.2 3.4 3.4 0 0 0-.6 5.6 3.4 3.4 0 0 0 2.4 5.2 3.2 3.2 0 0 0 6.4.6z';
const BRAIN_R = 'M12 5.4a3.2 3.2 0 0 1 5.8-1.8 3 3 0 0 1 2.4 4.2 3.4 3.4 0 0 1 .6 5.6 3.4 3.4 0 0 1-2.4 5.2 3.2 3.2 0 0 1-6.4.6z';
icon('brain', {
  family: 'ai',
  parts: [p('l', [12, 12], { s: BRAIN_L, d: ['M6.4 8.4a2.4 2.4 0 0 0 2.6 1.4', 'M5.6 13.4a3 3 0 0 0 3.4-.4'] }), p('r', [12, 12], { s: BRAIN_R, d: ['M17.6 8.4a2.4 2.4 0 0 1-2.6 1.4', 'M18.4 13.4a3 3 0 0 1-3.4-.4'] })],
  concept: 'The two hemispheres pulse in alternation — a thought passing across.',
  tracks: [t('l', 0, e(90, { s: 1.06 }), k(380, 13)), t('r', 110, e(90, { s: 1.06 }), k(380, 13))],
  sound: [snd('digital', 0, { f: 660, d: 50, g: 0.12, pan: -0.1 }), snd('digital', 110, { f: 880, d: 50, g: 0.12, pan: 0.1 })],
});
icon('brain-circuit', {
  family: 'ai',
  parts: [
    p('l', [12, 12], { s: BRAIN_L, d: ['M6.4 8.4a2.4 2.4 0 0 0 2.6 1.4', 'M5.6 13.4a3 3 0 0 0 3.4-.4'] }),
    p('trace', [16, 12], { l: ['M12 7.4h3.4l1.4 1.4', 'M12 12h6.4', 'M12 16.6h3.4l1.4-1.4'], f: [circle(18.4, 9.6, 1), circle(19.4, 12, 1), circle(18.4, 14.4, 1)] }),
  ],
  concept: 'Thought becomes signal: the circuit traces draw out from the hemisphere to their pads.',
  tracks: [t('l', 0, e(90, { s: 1.05 }), k(380, 13)), t('trace', 60, e(50, { draw: 0 }, 'in'), e(320, {}, 'out'))],
  sound: [snd('digital', 60, { f: 880, n: [0, 4, 7], d: 45, g: 0.14 })],
});
const BARS = [[4, 9.4, 14.6], [8, 6, 18], [12, 3.6, 20.4], [16, 7.4, 16.6], [20, 10.4, 13.6]];
icon('audio-lines', {
  family: 'audio',
  parts: BARS.map(([x, y0, y1], i) => p('b' + i, [x, 12], { l: `M${x} ${y0}V${y1}` })),
  concept: 'Waveform bars rise and fall in a short travelling wave, as if voice is detected.',
  tracks: BARS.map((_, i) => t('b' + i, i * 45, e(90, { sy: i % 2 ? 0.55 : 1.3 }), k(380, 12))),
  sound: [snd('pluck', 0, { f: 220, d: 140, g: 0.16 }), snd('pluck', 90, { f: 330, d: 140, g: 0.14 })],
});

// ── debugging ──────────────────────────────────────────────────────────────
const BUG: Base = {
  family: 'bug',
  parts: [
    p('body', [12, 14], { s: 'M12 7.6a4.6 4.6 0 0 1 4.6 4.6V15a4.6 4.6 0 0 1-9.2 0v-2.8A4.6 4.6 0 0 1 12 7.6z', d: 'M12 11.2v8', l: ['M9.6 7.4a2.4 2.4 0 0 1 4.8 0', 'M10.2 5L8.8 3.4', 'M13.8 5l1.4-1.6'] }, [
      p('legL', [7.4, 14], { l: ['M7.4 11.6l-2.6-1.4', 'M7.4 14.4H4.2', 'M7.6 17.2l-2.6 1.6'] }),
      p('legR', [16.6, 14], { l: ['M16.6 11.6l2.6-1.4', 'M16.6 14.4h3.2', 'M16.4 17.2l2.6 1.6'] }),
    ]),
  ],
  root: 'body',
  act: {
    concept: 'Bug scuttles: legs step in alternation as the body wiggles, then it freezes.',
    tracks: [t('legL', 0, e(60, { r: 12 }), e(60, { r: -10 }), k(420, 14)), t('legR', 60, e(60, { r: -12 }), e(60, { r: 10 }), k(420, 14)), t('body', 0, e(80, { r: -4 }), e(80, { r: 4 }), k(380, 14))],
    sound: [0, 50, 100, 150].map((at) => snd('tick', at, { f: 3600, d: 12, g: 0.12 })),
  },
  ack: { concept: 'Bug twitches.', tracks: [t('legL', 0, e(60, { r: 10 }), k(420, 14)), t('legR', 0, e(60, { r: -10 }), k(420, 14))], sound: [] },
};
plain('bug', BUG);
off('bug-off', BUG);
