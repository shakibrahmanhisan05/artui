// @ts-nocheck: the logo kit's drawing code, kept as it was drawn and tested. Its edge is typed in ../brand-toy.ts.
// Folded: press it and the strip folds a star, a heart, a play sign, a tick.
import { TAU, clamp, lerp, seg, io, outC, inQ, outQ, spring, T, Sc, Ro, M, at, floor, flood, f2, poly } from './draw.ts';
export const V2 = (() => {
  const S = 4.8, S2 = 2.6, W = 17.5;
  const wasabi = { bg: '#E9F056', a: '#0B4A50', b: '#17A398' }, teal = { bg: '#006D77', a: '#E9F056', b: '#FFFFFF' }, night = { bg: '#0A0F0D', a: '#34D399', b: '#E9F056' }, coral = { bg: '#FF5C34', a: '#FFFFFF', b: '#14213D' }, mint = { bg: '#BFF0DD', a: '#047857', b: '#FF5C34' };
  const tip = (i, r = 52, cx = 50, cy = 56) => { const a = ((-90 + 144 * (i - 1)) * Math.PI) / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  const F = { a: [[15, 98], [50, 10], [86, 93], [5, 64]], star: [tip(0), tip(1), tip(2), tip(3), tip(4), tip(5)], bolt: [[68, -4], [20, 58], [80, 48], [32, 110]], play: [[25, 4], [25, 100], [92, 52], [25, 4]], check: [[8, 52], [38, 88], [94, 14]], heart: [[50, 96], [12, 52], [30, 18], [50, 40], [70, 18], [88, 52], [50, 96]] };
  const unit = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [x / l, y / l, l]; };
  const mixc = (c, k) => { if (c.length < 7) c = '#' + [...c.slice(1)].map((x) => x + x).join(''); const h = (i) => parseInt(c.slice(i, i + 2), 16); return '#' + [1, 3, 5].map((i) => Math.round(h(i) * (1 - k)).toString(16).padStart(2, '0')).join(''); };
  // a fold is a squeeze across the crease: 1 = folded flat, -1 = not folded yet
  const across = (P, c, s) => { const n = [-c[1], c[0]], k = s - 1; const m = [1 + k * n[0] * n[0], k * n[0] * n[1], k * n[0] * n[1], 1 + k * n[1] * n[1]]; return M(T(P[0], P[1]), [...m, 0, 0], T(-P[0], -P[1])); };
  // P: corner points of the finished figure. f[j]: how far joint j is folded, 0 to 1. len: length of strip showing. from: where it starts
  function strip(P, th, m, f = [], len = 1e9, w = W, from = 0) {
    const n = P.length - 1, out = []; let mt = m, flips = 0, L = 0, shade = 0;
    for (let i = 0; i < n; i++) { const d = unit(P[i], P[i + 1]), nx = (-d[1] * w) / 2, ny = (d[0] * w) / 2, ring_ = n > 2 && Math.hypot(P[0][0] - P[n][0], P[0][1] - P[n][1]) < 0.01, prev = i ? unit(P[i - 1], P[i]) : ring_ ? unit(P[n - 1], P[n]) : null, next = i < n - 1 ? unit(P[i + 1], P[i + 2]) : ring_ ? unit(P[0], P[1]) : null; let part_ = false;
      const crease = (e) => { const x = d[0] + e[0], y = d[1] + e[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
      if (i) { const c = crease(prev), s = -Math.cos(Math.PI * clamp(f[i - 1] ?? 1)); mt = M(mt, across(P[i], c, s)); if (s < 0) flips++; shade = Math.max(shade * 0.6, 0.34 * (1 - Math.abs(s))); }
      const end = (Q, c) => { if (!c) return [[Q[0] + nx, Q[1] + ny], [Q[0] - nx, Q[1] - ny]]; return [1, -1].map((s) => { const ax = Q[0] + s * nx, ay = Q[1] + s * ny, det = -d[0] * c[1] + d[1] * c[0], t = (-(Q[0] - ax) * c[1] + (Q[1] - ay) * c[0]) / det; return [ax + d[0] * t, ay + d[1] * t]; }); };
      if (L + d[2] <= from) { L += d[2]; continue; } if (L >= len) break; let e = P[i + 1], ce = next ? crease(next) : null; if (L + d[2] > len) { const q = len - L; e = [P[i][0] + d[0] * q, P[i][1] + d[1] * q]; ce = null; } let b = P[i], cb = prev ? crease(prev) : null; if (L < from) { const q = from - L; b = [P[i][0] + d[0] * q, P[i][1] + d[1] * q]; cb = null; }
      const a = end(b, cb), z = end(e, ce); out.push({ d: poly([a[0], z[0], z[1], a[1]], 1), f: mixc((i + flips) % 2 ? th.b : th.a, shade), s: mixc((i + flips) % 2 ? th.b : th.a, shade), w: 0.35, m: mt }); L += d[2]; }
    return out;
  }
  const total = (P) => P.reduce((s, p, i) => (i ? s + unit(P[i - 1], p)[2] : 0), 0);
  const big = (x = 500, y = 500, s = S, r = 0) => M(T(x, y), Ro(r), Sc(s), T(-50, -52));
  const swing = (u, t0, d = 0.17) => { const k = seg(u, t0, t0 + d); return k < 1 ? inQ(k) * 0.999 : 1; }; // a flap falls over faster and faster, then lies flat
  // fold figure g from a straight strip. returns joint progress at time u
  const FD = 0.115, folds = (g, u) => F[g].slice(2).map((_, j) => swing(u, j * FD));
  const foldT = (g) => (F[g].length - 3) * FD + 0.17;
  // from figure A to figure B: flick straight, then fold again
  function refold(th, A, B, u, m) { const o = 0.05, nA = F[A].length - 2, un = nA * o + 0.09; if (u < un) return strip(F[A], th, m, F[A].slice(2).map((_, j) => 1 - outQ(seg(u, (nA - 1 - j) * o, (nA - 1 - j) * o + 0.09))));
    const v = u - un, k = io(seg(v, 0, 0.1)), P = F[B].map((p) => p), a0 = F[A][0], a1 = unit(F[A][0], F[A][1]), b1 = unit(F[B][0], F[B][1]); if (k < 1) { const ang = (d) => Math.atan2(d[1], d[0]); let da = ang(b1) - ang(a1); da = ((da + Math.PI) % TAU + TAU) % TAU - Math.PI; const tot = lerp(total(F[A]), total(F[B]), k), an = ang(a1) + da * k, s = [lerp(a0[0], F[B][0][0], k), lerp(a0[1], F[B][0][1], k)]; return strip([s, [s[0] + Math.cos(an) * tot, s[1] + Math.sin(an) * tot]], th, m); }
    return strip(P, th, m, folds(B, v - 0.1)); }
  const refoldT = (A, B) => (F[A].length - 2) * 0.05 + 0.09 + 0.1 + foldT(B);
  // A to star: more strip slides out of the cross-stroke and folds twice
  const LA = total(F.a), LS = total(F.star), AX = [F.a[0], F.a[1], F.a[2], [F.a[2][0] + unit(F.a[2], F.a[3])[0] * unit(F.star[2], F.star[3])[2], F.a[2][1] + unit(F.a[2], F.a[3])[1] * unit(F.star[2], F.star[3])[2]]];
  function starring(th, u, m) { const k = io(seg(u, 0, 0.3)), P = F.star.map((p, i) => (i < 4 ? [lerp(AX[i][0], p[0], k), lerp(AX[i][1], p[1], k)] : p)); return strip(P, th, m, [1, 1, swing(u, 0.16), swing(u, 0.32)], lerp(LA, total(P), outQ(seg(u, 0, 0.17)))); }
  // letters
  const LT = { r: { w: 44, p: [[[9, 97], [9, 43], [42, 43]]] }, t: { w: 50, p: [[[25, 12], [25, 88], [49, 88]], [[0, 43], [49, 43]]] }, U: { w: 70, p: [[[9, 2], [9, 88], [61, 88], [61, 2]]] }, I: { w: 18, p: [[[9, 2], [9, 97]]] } };
  let X = 100; for (const c of 'rtUI') { LT[c].x = X; X += LT[c].w + (c === 'r' ? 5 : 11); } const WW = X - 11, WX = 500 - (WW * S2) / 2;
  const letters = (th, u) => [...'rtUI'].flatMap((c, j) => { const L = LT[c], v = u - j * 0.15; if (v <= 0) return []; const m = M(T(WX + L.x * S2, 500 - 52 * S2), Sc(S2)); return L.p.flatMap((p, n) => { const z = v - n * 0.14; if (z <= 0) return []; const l0 = unit(p[0], p[1])[2]; return strip(p, n ? { a: th.b, b: th.a } : th, m, p.slice(2).map((_, i) => swing(z, 0.1 + i * 0.1, 0.14)), z < 0.12 ? l0 * outQ(z / 0.12) : 1e9).filter((q, i) => z > 0.1 || i === 0); }); });
  const K = { f1: 0.42, f2: 0.72, star: 1.75, spin: 2.22, home: 3.0, a: 4.4, go: 5.4, end: 7.4 };
  const thump = (u, a = 0.05) => (u > 0 ? a * Math.exp(-u / 0.07) * Math.cos(u * 26) : 0);
  function draw(th, t) { const o = [floor(th.bg)];
    if (t < K.star) { const land = Math.max(thump(t - K.f1 - 0.17), thump(t - K.f2 - 0.17)), len = LA + 620 * (1 - outC(seg(t, K.f2 + 0.02, K.f2 + 0.3))), slide = 1 - outC(seg(t, 0.05, 0.4)); // a long strip shoots in, folds, folds, and is pulled to length
      const d = unit(F.a[0], F.a[1]), m = M(T(500, 500), Sc(S * (1 + land)), T(-50, -52), T(-d[0] * 330 * slide, -d[1] * 330 * slide)); const P = [...F.a]; const q = unit(P[2], P[3]); P[3] = [P[2][0] + q[0] * 900, P[2][1] + q[1] * 900]; return o.concat(strip(P, th, m, [swing(t, K.f1), swing(t, K.f2)], len)); }
    if (t < K.home) { const u = t - K.star, r = 144 * spring(t - K.spin, 1.7, 0.5), c = big(500, 500, S * (1 + thump(u - 0.49, 0.09))); return o.concat(starring(th, u, M(at(500, 500 + 4 * S, Ro(r)), c))); }
    if (t < K.a) return o.concat(refold(th, 'star', 'heart', t - K.home, big(500, 500, S * (1 + thump(t - K.home - refoldT('star', 'heart'))))));
    if (t < K.go) return o.concat(refold(th, 'heart', 'a', t - K.a, big(500, 500, S * (1 + thump(t - K.a - refoldT('heart', 'a'))))));
    const k = spring(t - K.go, 2.3, 0.66), s = lerp(S, S2, k); return o.concat(strip(F.a, th, M(T(lerp(500 - 50 * S, WX, k), 500 - 52 * s), Sc(s))), letters(th, t - K.go - 0.16)); }
  const film = (t) => flood(t, [[0, wasabi], [K.star + 0.49, teal], [K.home + refoldT('star', 'heart') - 0.02, mint], [K.a + refoldT('heart', 'a') - 0.02, wasabi]], 500, 500, (th) => draw(th, t), 1900);
  const snaps = (t0, A, B) => [...F[A].slice(2).map((_, j) => [t0 + j * 0.05 + 0.03, 'flick', j]), ...F[B].slice(2).map((_, j) => [t0 + (F[A].length - 2) * 0.05 + 0.19 + j * FD + 0.17, 'snap', j])];
  const ev = [[0.06, 'swish'], [K.f1 + 0.17, 'snap', 0], [K.f2 + 0.17, 'snap', 2], [K.f2 + 0.18, 'note', 'D4'], [K.star + 0.02, 'swish'], [K.star + 0.33, 'snap', 3], [K.star + 0.49, 'snap', 5], [K.star + 0.5, 'bell', 'D5'], [K.star + 0.5, 'bloom'], ...snaps(K.home, 'star', 'heart'), [K.home + refoldT('star', 'heart'), 'note', 'A4'], ...snaps(K.a, 'heart', 'a'), [K.a + refoldT('heart', 'a'), 'note', 'D4'], ...[0, 1, 2, 3].flatMap((i) => [[K.go + 0.2 + i * 0.15, 'snap', i], [K.go + 0.3 + i * 0.15, 'note', ['F#4', 'A4', 'B4', 'D5'][i]]]), [K.go + 0.8, 'bell', 'D6']];
  const TOYS = ['star', 'heart', 'play', 'check'], TH = [teal, mint, night, coral], HOLD = 1.45;
  // from: the toy it is showing when it is pressed again early
  function press(n, u, from = -1) { const g = TOYS[n % 4], q = TH[n % 4], src = from < 0 ? 'a' : TOYS[from % 4], direct = g === 'star' && from < 0, inT = direct ? 0.49 : refoldT(src, g), back = u > HOLD, v = u - HOLD, star2 = g === 'star';
    const fig = (th) => { if (!back) { const m = big(500, 500, S * (1 - 0.04 * Math.sin(Math.PI * seg(u, 0, 0.1)) + thump(u - inT, 0.07))); return direct ? starring(th, u, M(at(500, 500 + 4 * S, Ro(144 * spring(u - 0.5, 1.7, 0.5))), m)) : refold(th, src, g, u, m); }
      return star2 ? starring(th, 0.5 - v * 1.5, big()) : refold(th, g, 'a', v, big(500, 500, S * (1 + thump(v - refoldT(g, 'a'))))); };
    return flood(u, [[0, from < 0 ? wasabi : TH[from % 4]], [inT - 0.02, q], [HOLD + (star2 ? 0.3 : refoldT(g, 'a')) - 0.02, wasabi]], 500, 500, (th) => [floor(th.bg), ...fig(th)], 1900); }
  const pressEv = () => TOYS.map((g) => (g === 'star' ? [[0.02, 'swish'], [0.33, 'snap', 3], [0.49, 'snap', 5], [0.5, 'bell', 'D5'], [0.5, 'note', 'D5'], [HOLD + 0.1, 'flick', 0], [HOLD + 0.2, 'flick', 1], [HOLD + 0.31, 'snap', 0]] : [...snaps(0, 'a', g), [refoldT('a', g), 'note', { play: 'A4', heart: 'F#4', bolt: 'B4', check: 'D5' }[g]], ...snaps(HOLD, g, 'a'), [HOLD + refoldT(g, 'a'), 'note', 'D4']]));
  const inner = (a) => a.map((q) => `<path d="${q.d}" fill="${q.f}" transform="matrix(${q.m.map(f2).join(' ')})"/>`).join('');
  const I = [1, 0, 0, 1, 0, 0], gaps = (P, c, bg, x = 0) => { const s = strip(P, { a: c, b: c }, I); return s.map((q, i) => (i ? `<path d="${q.d}" fill="${c}" stroke="${bg}" stroke-width="2.600" stroke-linejoin="round" transform="translate(${x})"/>` : `<path d="${q.d}" fill="${c}" transform="translate(${x})"/>`)).join(''); };
  const mark = (a, b, bg) => (a === b ? gaps(F.a, a, bg) : inner(strip(F.a, { a, b }, I)));
  const lock = (a, b, bg) => mark(a, b, bg) + [...'rtUI'].map((c) => LT[c].p.map((p, n) => (a === b ? gaps(p, a, bg, LT[c].x) : inner(strip(p, n ? { a: b, b: a } : { a, b }, T(LT[c].x, 0))))).join('')).join('');
  return { id: 'fold', name: 'Folded', film, D: K.end, ev, rest: () => [{ clip: null, p: [floor(wasabi.bg), ...strip(F.a, wasabi, big())] }], press, pressEv, HOLD, pressD: 2.4, n: 4, mark, lock, box: '-3 0 104 104', lockBox: `-1 0 ${WW + 2} 105`, F, strip, wasabi, LT, WW, W, unit };
})();
