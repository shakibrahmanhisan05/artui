// @ts-nocheck: the logo kit's drawing code, kept as it was drawn and tested. Its edge is typed in ../brand-toy.ts.
// Balloon: hold it and it grows; hold too long and it bursts into another colour.
import { clamp, lerp, seg, outQ, spring, ring, T, Sc, Ro, M, at, floor, flood, sample, f2, smooth, offset, part, track } from './draw.ts';
export const V3 = (() => {
  const S = 4.8, S2 = 2.45, N = 120, FAT = 24;
  const A = track([[20, 85], [50, 23, 10.5, 1], [79, 78, 9, 1], [41, 100, 43, -1], [20, 58]]), LIMP = 'M22 88C12 84 16 74 26 76C40 79 38 90 52 88C66 86 60 74 72 74C86 74 90 84 80 89C72 93 66 84 58 80';
  const HEART = 'M50 86C24 66 14 52 17 36C20 20 42 18 50 36C58 18 80 20 83 36C86 52 76 66 50 86', CLOUD = 'M34 76C14 76 12 54 30 52C30 32 58 26 66 44C86 42 92 70 74 75C64 77 48 76 34 76', STAR = 'M50 16L60 40L86 42L66 59L73 85L50 70L27 85L34 59L14 42L40 40L50 16';
  const pal = (bg, l, h) => ({ bg, l, h }), pink = pal('#FFA3D1', '#E3221A', '#fff'), red = pal('#E3221A', '#FFA3D1', '#fff'), sky = pal('#8BE0FF', '#FF4FA0', '#fff'), sun = pal('#F4F13B', '#FF5B2E', '#fff'), grape = pal('#FF5B2E', '#FFE45C', '#fff'), PAL = [pink, sky, sun, red, grape];
  // the balloon: a fat line, a tied end, and shine that runs along it
  function balloon(p, w, c, m, o = {}) { const L = [], hl = o.hl === false ? null : offset(p, -w * 0.21), a = p[0], b = p[Math.min(5, p.length - 1)], an = Math.atan2(a[1] - b[1], a[0] - b[0]), k = clamp(w / FAT, 0.35, 1.25);
    if (o.knot !== false) L.push({ d: 'M0-2.500L7.500-6Q6 0 7.500 6L0 2.500Z', f: c.l, s: c.l, w: 1.6, m: M(m, T(a[0], a[1]), Ro((an * 180) / Math.PI), T(w * 0.43, 0), Sc(k)) });
    const e = part(p, 0, o.k ?? 1); if (e.length < 2) return L; L.push({ d: smooth(e), s: c.l, w, cap: 'round', m });
    if (hl && w > 6) (o.shine ?? [[0.07, 0.2], [0.235, 0.242], [0.8, 0.9]]).forEach(([x, y]) => { if ((o.k ?? 1) > y) L.push({ d: smooth(part(hl, x, y)), s: c.h, w: w * 0.13, cap: 'round', m }); }); return L; }
  const mix2 = (a, b, k) => a.map((p, i) => [lerp(p[0], b[i][0], k), lerp(p[1], b[i][1], k)]);
  const big = (sx = 1, sy = 1, r = 0, dy = 0) => M(T(500, 500 + dy), Ro(r), Sc(S * sx, S * sy), T(-51, -52));
  const PA = sample(A, N), PL = sample(LIMP, N), W0 = 5;
  // three breaths: how full it is (0 to 1) at time u
  const breaths = (u, ts, lv) => { let v = 0, prev = 0; ts.forEach((t0, i) => { if (u > t0) { const k = u - t0; v = prev + (lv[i] - prev) * (k < 0.26 ? outQ(k / 0.26) : 1 + 0.16 * Math.exp(-(k - 0.26) / 0.1) * Math.cos((k - 0.26) * 30) - 0.16 * Math.exp(-(k - 0.26) / 0.1) + 0); } prev = lv[i]; }); return v; };
  const ripple = (p, u, a) => (a < 0.02 ? p : offset(p, (q) => a * Math.sin(q * 26 - u * 24) * Math.sin(Math.PI * q)));
  const blow = (c, f, u, m) => balloon(ripple(mix2(PL, PA, clamp(f, 0, 1.06)), u, 1.6 * (1 - clamp(f))), lerp(W0, FAT, f), c, m);
  // bits after a pop
  const BITS = [...Array(26)].map((_, i) => { const a = i * 2.399, r = 0.55 + ((i * 37) % 10) / 20; return { a, r, s: 10 + ((i * 53) % 17), t: i % 4 }; });
  const pop = (u, c, big_ = 1) => (u < 0 || u > 0.75 ? [] : BITS.map((b) => { const q = PA[(b.s * 7) % N], R = 520 * b.r * big_ * (1 - Math.exp(-u / 0.13)), x = 500 + (q[0] - 51) * S * 1.1 + Math.cos(b.a) * R, y = 500 + (q[1] - 52) * S * 1.1 + Math.sin(b.a) * R + 900 * u * u, k = 1 - seg(u, 0.3, 0.75); return { d: b.t ? 'M-1-.45Q0-.9 1-.3Q.6.6-.4.7Q-1 .5-1-.45Z' : 'M-1-.16H1V.16H-1Z', f: b.t === 1 ? c.h : c.l, m: M(T(x, y), Ro(b.a * 57 + u * 700 * (b.t - 1.5)), Sc(b.s * 1.5 * Math.max(0.01, k))) }; }));
  // letters
  const LT = { r: { x: 115, d: ['M0 86V60A18 18 0 0 1 18 42H22'] }, t: { x: 181, d: ['M0 14V68A17 17 0 0 0 17 85H20', 'M-19 42H19'] }, U: { x: 231, d: ['M0 13V58A26 27 0 0 0 52 58V13'] }, I: { x: 314, d: ['M0 13V86'] } }, WW = 327, WX = 500 - (WW * S2) / 2;
  const SH = { r: [[[0.14, 0.42], [0.52, 0.53]]], t: [[[0.06, 0.26], [0.34, 0.35]], [[0.12, 0.4]]], U: [[[0.05, 0.24], [0.3, 0.305], [0.86, 0.95]]], I: [[[0.08, 0.5], [0.62, 0.63]]] };
  const letter = (c, th, f, m0, wob = 0) => LT[c].d.flatMap((d, n) => balloon(sample(d, 40), lerp(4, FAT, f), th, M(m0, T(LT[c].x, 0), at(0, 50, Ro(wob))), { knot: false, shine: SH[c][n] }));
  const K = { b: [0.3, 0.78, 1.26], lv: [0.3, 0.62, 1], grow: 2.25, pop: 3.45, go: 3.75, l: [3.8, 4.0, 4.18, 4.36, 4.54], end: 7.0 };
  const grown = (u) => { const j = clamp(u / 1.2); return { w: FAT + 15 * j ** 1.3 + (j > 0.35 ? 0.9 * (j - 0.35) * Math.sin(u * 95) : 0), s: 1 + 0.13 * j, sh: 7 * Math.max(0, j - 0.4) ** 1.5 }; };
  function draw(th, t) { const o = [floor(th.bg)];
    if (t < K.pop) { if (t < K.grow) { const f = breaths(t, K.b, K.lv), puff = K.b.reduce((s, b) => s + (t > b ? Math.exp(-(t - b) / 0.12) * Math.sin(Math.min(1, (t - b) / 0.12) * Math.PI) : 0), 0), fl = seg(t, 1.6, 2.2) * 6 * Math.sin((t - 1.6) * 5); return o.concat(blow(th, f, t, big(1 + 0.05 * puff, 1 - 0.05 * puff, 0, -fl))); }
      const g = grown(t - K.grow), q = Math.round(t * 60); return o.concat(balloon(PA, g.w, th, big(g.s + g.sh * 0.003 * Math.sin(q * 2.1), g.s + g.sh * 0.003 * Math.cos(q * 2.7), g.sh * 0.25 * Math.sin(q * 1.9)))); }
    const u = t - K.go; o.push(...pop(t - K.pop, th, 1.15)); if (u > 0) { const m = M(T(WX, 500 - 51 * S2), Sc(S2)), bob = (i) => 1.5 * Math.sin((t - K.l[i]) * 3.2 + i) * seg(t, K.l[i] + 0.4, K.l[i] + 1), f = (i) => spring(t - K.l[i], 3.2, 0.34);
      if (t > K.l[0]) o.push(...balloon(mix2(PL, PA, clamp(f(0), 0, 1.1)), lerp(4, FAT, f(0)), th, M(m, T(0, bob(0)))));
      [...'rtUI'].forEach((c, i) => { if (t > K.l[i + 1]) o.push(...letter(c, th, f(i + 1), M(m, T(0, bob(i + 1))), 14 * (1 - f(i + 1)))); }); }
    return o; }
  const film = (t) => flood(t, [[0, pink], [K.pop, red]], 500, 500, (th) => draw(th, t), 3200);
  const ev = [...K.b.flatMap((b, i) => [[b, 'breath', i], [b + 0.2, 'squeak', i]]), [K.b[2] + 0.28, 'boing'], [K.grow, 'breath', 3], [K.grow + 0.1, 'stretch', 1.1], [K.pop, 'pop'], [K.pop + 0.01, 'bloom'], ...K.l.map((q, i) => [q + 0.06, 'plop', i]), ...K.l.map((q, i) => [q + 0.08, 'note', ['D4', 'F#4', 'A4', 'B4', 'D5'][i]]), [K.l[4] + 0.12, 'bell', 'D6']];
  // on the page the balloon answers to how long it is held
  const BURST = 1.2; let st = { n: 0, mode: 'rest', t0: 0, g: 0 };
  const at_ = (n) => PAL[n % 5];
  const hold = { BURST,
    down: (t) => { st = { ...st, mode: 'hold', t0: t }; }, up: (t) => { if (st.mode !== 'hold') return null; const g = clamp(t - st.t0, 0, BURST); st = { ...st, mode: 'let', t0: t, g }; return g < 0.22 ? 'tap' : 'let'; },
    frame: (t) => { const u = t - st.t0, c = at_(st.n), F_ = floor(c.bg);
      if (st.mode === 'hold') { if (u >= BURST) { st = { n: st.n + 1, mode: 'pop', t0: t }; return { p: hold.frame(t).p, pop: true, live: true }; } const g = grown(u), q = Math.round(t * 60), sq = 0.09 * Math.sin(Math.PI * seg(u, 0, 0.2)); return { live: true, p: [{ clip: null, p: [F_, ...balloon(PA, g.w, c, big(g.s + sq + g.sh * 0.003 * Math.sin(q * 2.1), g.s - sq + g.sh * 0.003 * Math.cos(q * 2.7), g.sh * 0.25 * Math.sin(q * 1.9)))] }] }; }
      if (st.mode === 'let') { const g = grown(st.g), tap = st.g < 0.22, k = Math.exp(-u / 0.16), w = FAT + (g.w - FAT) * k * Math.cos(u * 22) - (tap ? 0 : 5 * Math.exp(-u / 0.2) * Math.sin(Math.min(1, u / 0.12) * Math.PI)), s = 1 + (g.s - 1) * k * Math.cos(u * 22), sq = 0.075 * Math.exp(-u / 0.14) * Math.cos(u * 34), r = tap ? 0 : 60 * st.g * ring(u, 2.4, 0.22) * 0.4; if (u > 1.1) st.mode = 'rest'; return { live: u <= 1.1, p: [{ clip: null, p: [F_, ...balloon(PA, w, c, big(s + sq, s - sq, r))] }] }; }
      if (st.mode === 'pop') { const old = at_(st.n - 1), f = u < 0.34 ? 0 : spring(u - 0.34, 2.6, 0.36); if (u > 1.7) st.mode = 'rest'; return { live: u <= 1.7, p: flood(u, [[0, old], [0.01, c]], 500, 500, (q) => [floor(q.bg), ...pop(u, q), ...(u > 0.34 ? balloon(mix2(PL, PA, clamp(f, 0, 1.08)), lerp(W0, FAT, f), c, big()) : [])], 3200) }; }
      return { live: false, p: [{ clip: null, p: [F_, ...balloon(PA, FAT, c, big())] }] }; }, reset: () => { st = { n: 0, mode: 'rest', t0: 0, g: 0 }; } };
  const inner = (L) => L.map((q) => `<path d="${q.d}" fill="${q.f || 'none'}" stroke="${q.s || 'none'}" stroke-width="${f2(q.w || 0)}" stroke-linecap="round" stroke-linejoin="round" transform="matrix(${q.m.map(f2).join(' ')})"/>`).join(''), I = [1, 0, 0, 1, 0, 0];
  const mark = (l, h, small) => inner(balloon(PA, small ? 20 : FAT, { l, h }, I, small ? { knot: false, shine: [[0.05, 0.24]] } : {})), lock = (l, h) => mark(l, h) + [...'rtUI'].map((c) => inner(letter(c, { l, h }, 1, I))).join('');
  return { id: 'balloon', name: 'Balloon', film, D: K.end, ev, hold, rest: (n) => [{ clip: null, p: [floor(at_(n).bg), ...balloon(PA, FAT, at_(n), big())] }], mark, lock, box: '-2 -2 106 106', lockBox: `3 -1 ${WW + 2} 107`, PAL, n: 5, A, PA, balloon, letter, LT, SH, WW, FAT };
})();
