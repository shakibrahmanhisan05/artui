// @ts-nocheck: the logo kit's drawing code, kept as it was drawn and tested. Its edge is typed in ../brand-toy.ts.
// One line: press it and the line becomes a heart, a rocket, a cursor.
import { clamp, lerp, seg, outC, inQ, outQ, spring, ring, T, Sc, Ro, M, at, floor, flood, HEX, NS, sample } from './draw.ts';
export const C2 = (() => {
  const S = 4.8, S2 = 2.4, SW = 15, N = 168;
  const GOOD = { a: 'M13 91L42 18Q50 2 58 18L84 74C93 94 76 99 66 87C52 70 36 61 12 65',
    heart: 'M50 90C20 68 8 50 10 34C12 14 38 8 50 30C62 8 88 14 90 34C92 50 80 68 50 90',
    rocket: 'M50 95L37 78L15 90C13 72 19 62 28 55C22 32 34 14 50 4C66 14 78 32 72 55C81 62 87 72 85 90L63 78L50 95',
    bolt: 'M60 2L12 58H45L38 99L88 41H54L60 2', cursor: 'M22 12L30 86L48 64L78 62L22 12', star: 'M50 88L25 92L31 63L9 44L38 41L50 12L62 41L91 44L69 63L75 92L50 78',
    cloud: 'M30 80C8 80 6 54 26 52C26 28 58 22 66 42C88 38 98 66 78 78C74 80 60 80 30 80', smile: 'M14 42C16 92 84 92 86 42C74 58 26 58 14 42', home: 'M20 86V46L50 14L80 46V86H60V62H40V86H20' };
  const BAD = 'M28 96C16 84 35 74 21 62C24 48 40 50 32 36C44 32 34 20 48 6C60 -2 54 20 64 16C74 30 58 34 72 44C86 48 70 60 88 66C80 78 98 82 86 94C74 102 80 82 66 86C70 70 54 82 50 68C40 78 36 56 28 70C18 74 20 56 2 64';
  const R_ = 'M115 91V67A22 22 0 0 1 137 45', T1 = 'M172 20V72A19 19 0 0 0 191 91', T2 = 'M159 45H190', U_ = 'M215 13V63A28 28 0 0 0 271 63V13', I_ = 'M298 13V91', WW = 311;
  const pts = {}; const pe = document.createElementNS(NS, 'path');
  const sample = (d) => (pts[d] ??= (() => { pe.setAttribute('d', d); const L = pe.getTotalLength(), o = []; for (let i = 0; i < N; i++) { const p = pe.getPointAtLength((L * i) / (N - 1)); o.push([p.x - 50, p.y - 50]); } return o; })());
  const f1 = (v) => v.toFixed(2);
  const path = (p) => { let s = 'M' + f1(p[0][0]) + ' ' + f1(p[0][1]); for (let i = 1; i < p.length - 1; i++) s += 'Q' + f1(p[i][0]) + ' ' + f1(p[i][1]) + ' ' + f1((p[i][0] + p[i + 1][0]) / 2) + ' ' + f1((p[i][1] + p[i + 1][1]) / 2); const e = p[p.length - 1]; return s + 'L' + f1(e[0]) + ' ' + f1(e[1]); };
  // the line travels from one drawing to the next like a plucked string
  function between(A, B, u, amp = 7) { const a = sample(A), b = sample(B), k = spring(u, 3.1, 0.42), w = amp * Math.exp(-u / 0.13) * Math.cos(u * 62) * clamp(u / 0.02); const o = [];
    for (let i = 0; i < N; i++) { const q = i / (N - 1), j = Math.min(N - 2, i), nx = -(b[j + 1][1] - b[j][1]), ny = b[j + 1][0] - b[j][0], l = Math.hypot(nx, ny) || 1, h = w * Math.sin(Math.PI * 5 * q); o.push([lerp(a[i][0], b[i][0], k) + (nx / l) * h, lerp(a[i][1], b[i][1], k) + (ny / l) * h]); } return o; }
  const cut = (p, k) => p.slice(0, Math.max(2, Math.round(k * N)));
  const line = (th, p, m, w = SW) => ({ d: typeof p === 'string' ? p : path(p), s: th.l, w, cap: 'round', m });
  const big = (x = 500, y = 500, s = S, r = 0) => M(T(x, y), Ro(r), Sc(s));
  let grid = ''; for (let i = -40; i <= 60; i++) grid += `M${i * 50} -2000V3000M-2000 ${i * 50}H3000`;
  const paper = { bg: '#F6F8FB', l: '#17171D', grid: '#CFE0F5' }, sun = { bg: HEX.citrus, l: HEX.navy }, red = { bg: HEX.coral, l: '#fff' }, blue = { bg: HEX.cobalt, l: '#fff' }, pink = { bg: '#FFA3D1', l: '#17171D' }, night = { bg: HEX.navy, l: HEX.citrus };
  const back = (th) => (th.grid ? [floor(th.bg), { d: grid, s: th.grid, w: 2 }] : [floor(th.bg)]);
  // a flat pencil whose tip is at 0,0
  const pencil = (x, y, r, o = 1) => { const m = M(T(x, y), Ro(r)); return [{ d: 'M0 0L58-20V20Z', f: '#F6D9B4', m, o }, { d: 'M0 0L17-6V6Z', f: '#17171D', m, o }, { d: 'M58-20H420V20H58Z', f: '#FF4FA0', m, o }, { d: 'M58-7H420V7H58Z', f: '#FF7DB9', m, o }, { d: 'M420-20H456V20H420Z', f: '#DDE3EA', m, o }, { d: 'M456-20H486Q500-20 500-6V6Q500 20 486 20H456Z', f: '#E4572E', m, o }]; };
  const K = { d0: 0.15, d1: 1.3, snap: 1.75, s1: 2.55, s2: 3.05, s3: 3.55, a: 4.05, go: 4.5, end: 6.3 };
  const WX = 500 - (WW * S2) / 2;
  function word(th, k, t) { // k: big A to word; t: seconds since the letters started (or a big number)
    const s = lerp(S, S2, k), x = lerp(500, WX + 50 * S2, k), m = M(T(WX, 500 - 50 * S2), Sc(S2)), o = [line(th, GOOD.a, M(T(x, 500), Sc(s), T(-50, -50)))];
    const wr = (d, a, b) => { const u = seg(t, a, b); if (u <= 0) return; const p = sample(d).map(([X, Y]) => [X + 50, Y + 50]); o.push(line(th, cut(p, outQ(u)), m)); };
    wr(R_, 0, 0.16); wr(T1, 0.13, 0.31); wr(T2, 0.27, 0.36); wr(U_, 0.34, 0.6); wr(I_, 0.56, 0.7); return o; }
  function draw(th, t) {
    const o = back(th);
    if (t < K.snap) { const u = seg(t, K.d0, K.d1), k = u + 0.035 * Math.sin(u * 19) * Math.sin(Math.PI * u), p = sample(BAD), sh = seg(t, 1.45, K.snap), j = sh * 9, q = Math.round(t * 60);
      const x = 500 + j * Math.sin(q * 2.3), y = 500 + j * Math.cos(q * 3.1); if (u > 0) o.push(line(th, cut(p, clamp(k)), big(x, y, S * (1 - 0.05 * sh)), 6.5));
      const tip = p[Math.min(N - 1, Math.max(0, Math.round(clamp(k) * N) - 1))], out = seg(t, K.d1 + 0.02, K.d1 + 0.32), inn = 1 - outC(seg(t, 0, K.d0)); o.push(...pencil(500 + tip[0] * S + 900 * inQ(out) + 500 * inn, 500 + tip[1] * S - 260 * out - 300 * inn, -38 + 5 * Math.sin(u * 40))); return o; }
    const seq = [[K.snap, BAD, GOOD.a], [K.s1, GOOD.a, GOOD.heart], [K.s2, GOOD.heart, GOOD.rocket], [K.s3, GOOD.rocket, GOOD.bolt], [K.a, GOOD.bolt, GOOD.a]];
    if (t < K.go) { const c = seq.filter((q) => t >= q[0]).pop(), u = t - c[0], first = c[0] === K.snap; o.push(line(th, between(c[1], c[2], u, first ? 9 : 6), big(500, 500, S * (1 + 0.1 * Math.exp(-u / 0.09) * Math.sin(u * 30)), first ? 0 : 5 * ring(u, 3.2, 0.12)), lerp(first ? 6.5 : SW, SW, spring(u, 4, 0.4)))); return o; }
    return o.concat(word(th, spring(t - K.go, 2.4, 0.62), t - K.go - 0.12));
  }
  const film = (t) => flood(t, [[0, paper], [K.snap + 0.02, sun], [K.s1 + 0.02, red], [K.s2 + 0.02, blue], [K.s3 + 0.02, night], [K.a + 0.02, sun]], 500, 500, (th) => draw(th, t), 1900);
  const ev = [[K.d0, 'pencil', K.d1 - K.d0], [1.45, 'tense', 0.3], [K.snap, 'pluck', 'D3'], [K.snap + 0.01, 'thock'], [K.snap + 0.02, 'bloom'], [K.s1, 'pluck', 'F#3'], [K.s2, 'pluck', 'A3'], [K.s3, 'pluck', 'B3'], [K.a, 'pluck', 'D4'], [K.a, 'thock'], [K.go + 0.14, 'note', 'A4'], [K.go + 0.27, 'note', 'B4'], [K.go + 0.48, 'note', 'D5'], [K.go + 0.7, 'note', 'F#5'], [K.go + 0.72, 'bell', 'D6']];
  const TOYS = ['heart', 'rocket', 'cursor', 'cloud', 'bolt', 'star', 'smile', 'home'], TH = [red, blue, pink, night, sun, blue, red, pink], HOLD = 0.8;
  // press n: the line becomes toy n, holds, and comes back. from = the toy it was showing, when pressed again early
  const press = (n, u, from = -1) => { const g = GOOD[TOYS[n % 8]], th = TH[n % 8], back1 = u > HOLD, v = back1 ? u - HOLD : u, g0 = from < 0 ? GOOD.a : GOOD[TOYS[from % 8]];
    return flood(u, [[0, from < 0 ? sun : TH[from % 8]], [0.02, th], [HOLD + 0.02, sun]], 500, 500, (q) => [...back(q), line(q, between(back1 ? g : g0, back1 ? GOOD.a : g, v, 6), big(500, 500, S * (1 + 0.1 * Math.exp(-v / 0.09) * Math.sin(v * 30)), 5 * ring(v, 3.2, 0.12)))], 1900); };
  return { id: 'line', name: 'One line', film, D: K.end, ev, word: (k) => [{ clip: null, p: [...back(sun), ...word(sun, k, k * 0.75)] }], rest: () => [{ clip: null, p: [...back(sun), line(sun, GOOD.a, M(T(500, 500), Sc(S), T(-50, -50)))] }], press, pressD: 1.75, HOLD, GOOD, BAD,
    mark: (a) => `<path d="${GOOD.a}" fill="none" stroke="${a}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>`, markBox: '1.5 2 99 99',
    lock: (a, b) => `<g fill="none" stroke="${a}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"><path d="${GOOD.a}"/><path d="${R_}${T1}${T2}${U_}"/><path d="${I_}" stroke="${b}"/></g>`, lockBox: '4 1 302 101', L: { r: R_, t: T1, t2: T2, U: U_, I: I_ }, WW };
})();
