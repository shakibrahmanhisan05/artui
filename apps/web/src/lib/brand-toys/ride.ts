// @ts-nocheck: the logo kit's drawing code, kept as it was drawn and tested. Its edge is typed in ../brand-toy.ts.
// The ride: every press sends another ball.
import { clamp, lerp, spring, T, Sc, Ro, M, at, circle, floor, flood, sample, f2, smooth, normals, part, track } from './draw.ts';
export const V4 = (() => {
  const S = 4.7, S2 = 2.75, W = 12, R = 9.6, N = 220;
  const A = 'M10 95L55 30C63 18 60 5 50 5C40 5 37 18 45 30L85 82C94 95 80 101 72 91C58 73 36 64 12 68', P = sample(A, N), LEN = P.len;
  const lilac = { bg: '#C4B5FD', l: '#1B1230', b: '#FF5C34' }, mint = { bg: '#5EEAD4', l: '#0E2C42', b: '#FF4FA0' }, peach = { bg: '#FFB59E', l: '#5B1235', b: '#1D4ED8' }, night = { bg: '#1B1230', l: '#C4B5FD', b: '#FF5C34' }, TH = [lilac, mint, peach, night];
  const EXTRA = ['#F2C811', '#FF4FA0', '#0F9F8F', '#FF5C34', '#1D4ED8'];
  // time along the track from height: v squared = v0 squared + 2 g h
  const RUN = 1.32, clock = (() => { const v = P.map((p) => Math.sqrt(0.55 + 2.2 * ((p[1] - 4) / 90))); const c = [0]; for (let i = 1; i < N; i++) c.push(c[i - 1] + 2 / (v[i] + v[i - 1])); const e = c[N - 1]; return c.map((x) => (x / e) * RUN); })();
  const where = (t) => { if (t <= 0) return 0; if (t >= RUN) return 1; let a = 0, b = N - 1; while (b - a > 1) { const m = (a + b) >> 1; if (clock[m] <= t) a = m; else b = m; } return (a + (t - clock[a]) / (clock[b] - clock[a])) / (N - 1); };
  const pt = (k) => { const x = clamp(k) * (N - 1), i = Math.min(N - 2, Math.floor(x)), f = x - i; return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f), Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0])]; };
  const tt_ = (k) => clock[Math.round(k * (N - 1))];
  const END = pt(1), d0 = pt(0), HOP = 0.62;
  const big = (x = 500, y = 500, s = S) => M(T(x, y), Sc(s), T(-47, -51));
  // the line shivers where a ball has just been, and dips when one lands on its end
  const line = (th, m, k = 1, waves = [], land = -1, w = W) => { let p = P; if (waves.length || land >= 0) { const nn = P.nn ??= normals(P); p = P.map((q, i) => { const z = i / (N - 1); let h = 0; for (const u of waves) { const d = u - clock[i]; if (d > 0 && d < 0.5) h += 2.4 * Math.exp(-d / 0.1) * Math.sin(d * 46); } if (land >= 0) h += 5.5 * Math.exp(-land / 0.16) * Math.sin(land * 30) * Math.max(0, (z - 0.72) / 0.28) ** 2; return [q[0] + nn[i][0] * h, q[1] + nn[i][1] * h - 0]; }); } const e = part(p, 0, k); return e.length > 1 ? [{ d: smooth(e), s: th.l, w, cap: 'round', m }] : []; };
  const ball = (x, y, c, m, st = 1, an = 0, r = R) => ({ d: circle(0, 0, 1), f: c, m: M(m, T(x, y), Ro((an * 180) / Math.PI), Sc(r * st, r / Math.sqrt(st))) });
  const dipEnd = (u) => (u >= 0 ? 5.5 * Math.exp(-u / 0.16) * Math.sin(u * 30) : 0), nEnd = (() => { const q = normals(P)[N - 1]; return q; })();
  const seat = (u, c, m, r = R) => { const h = dipEnd(u), sq = u >= 0 ? 0.3 * Math.exp(-u / 0.07) * Math.cos(u * 30) : 0; return ball(END[0] + nEnd[0] * h, END[1] + nEnd[1] * h, c, m, 1 + sq, 0, r); };
  // one ball on the track at time u (0 = at the foot). before the foot it comes in along the slope
  const rider = (u, c, m) => { if (u < 0) { const d = -u * 210, a = d0[2]; return ball(d0[0] - Math.cos(a) * d, d0[1] - Math.sin(a) * d, c, m, 1.18, a); } const k = where(u), q = pt(k), v = 1 + 0.2 * clamp((q[1] - 10) / 80); return ball(q[0], q[1], c, m, v, q[2]); };
  // off the end: up in an arc and either back down onto the end or away
  const leap = (u, c, m, away) => { const k = u / HOP; if (away) return ball(END[0] - 95 * u - 6, END[1] - 150 * u + 330 * u * u, c, m, 1.08, 0); const y = END[1] - 34 * 4 * k * (1 - k), x = END[0] - 11 * Math.sin(Math.PI * k); return ball(x, y, c, m, 1 + 0.12 * Math.abs(1 - 2 * k), Math.PI / 2); };
  // a full run with n balls, the last one stays. gap between balls in seconds
  const GAP_ = 0.17, runT = (n) => (n - 1) * GAP_ + RUN + HOP;
  function run(th, u, n, m, drawn = true, cols = EXTRA) { const o = [], w = [...Array(n)].map((_, i) => u - i * GAP_), land = u - runT(n); o.push(...line(th, m, drawn ? 1 : where(u), w.filter((x) => x > 0 && x < RUN + 0.5), land)); w.forEach((x, i) => { const last = i === n - 1, c = last ? th.b : cols[(i + 1) % 5] === th.b ? '#fff' : cols[(i + 1) % 5]; if (x < RUN) o.push(rider(x, c, m)); else if (!last) { if (x < RUN + 2) o.push(leap(x - RUN, c, m, true)); } else if (x < RUN + HOP) o.push(leap(x - RUN, c, m)); else o.push(seat(land, c, m)); }); return o; }
  const LT = { r: ['M0 95V71A22 22 0 0 1 22 49'], t: ['M0 24V76A19 19 0 0 0 19 95', 'M-13 49H18'], U: ['M0 11V67A27 28 0 0 0 54 67V11'], I: ['M0 11V95'] }, LX = { r: 110, t: 160, U: 202, I: 280 }, WW = 288, WX = 500 - (WW * S2) / 2;
  const K = { r1: 0.36, r2: 2.95, go: 5.5, end: 7.7 }, N2 = 4, HT = [0.42, 0.72, 1.0, 1.28], BACK = 0.62;
  function draw(th, t) { const o = [floor(th.bg)];
    if (t < K.r2 - 0.35) return o.concat(run(th, t - K.r1, 1, big(), false));
    if (t < K.go) { const u = t - K.r2, m = big(); return o.concat(run(th, u, N2, m), u < RUN - 0.03 ? [seat(t - T1, th.b, m)] : u < RUN + 1.6 ? [leap(u - RUN + 0.05, th.b, m, true)] : []); }
    const u = t - K.go, k = spring(u, 2.3, 0.68), s = lerp(S, S2, k), m = M(T(lerp(500 - 47 * S, WX, k), 500 - 51 * s), Sc(s)), wm = M(T(WX, 500 - 51 * S2), Sc(S2)), land = u - HT[3] - BACK; o.push(...line(th, m, 1, [], land));
    [...'rtUI'].forEach((c, i) => { const v = u - HT[i], g = v < 0 ? 0 : spring(v + 0.02, 3.6, 0.36); if (g > 0.02) LT[c].forEach((d) => o.push({ d, s: th.l, w: W, cap: 'round', m: M(wm, T(LX[c], 95), Sc(1, g), T(0, -95)) })); });
    // the ball skips across, and each skip knocks a letter up
    const ST = [[END[0], END[1]], [LX.r + 8, 95], [LX.t + 2, 95], [LX.U + 27, 95], [LX.I, 95 - 84 - R - 4]], TS = [0.08, ...HT]; let b;
    if (u < TS[0]) b = seat(9, th.b, m); else if (u < HT[3]) { const i = TS.filter((q) => u >= q).length - 1, q = (u - TS[i]) / (TS[i + 1] - TS[i]), a = ST[i], z = ST[i + 1], h = i === 0 ? 62 : 74; b = ball(lerp(a[0], z[0], q), lerp(a[1], z[1], q) - h * 4 * q * (1 - q), th.b, m, 1 + 0.14 * Math.abs(1 - 2 * q), Math.PI / 2); }
    else if (land < 0) { const q = (u - HT[3]) / BACK, a = ST[4]; b = ball(lerp(a[0], END[0], q), lerp(a[1], END[1], q) - 95 * 4 * q * (1 - q), th.b, m, 1.05, 0); } else b = seat(land, th.b, m); return o.concat([b]); }
  const T1 = K.r1 + RUN + HOP, T2 = K.r2 + runT(N2);
  const film = (t) => flood(t, [[0, lilac], [K.r2 + tt_(0.32), mint], [T2, lilac]], 500, 480, (th) => draw(th, t), 1900);
  const NT = [[0.02, 'D4'], [0.3, 'A4'], [0.36, 'D5'], [0.43, 'B4'], [0.55, 'F#4'], [0.72, 'D4'], [0.86, 'E4'], [0.99, 'A4']];
  const runEv = (t0, n) => [[t0, 'roll', RUN], ...[...Array(n)].flatMap((_, i) => NT.filter((_, j) => n < 2 || (i + j) % 2 === 0 || j === 7).map(([k, q]) => [t0 + i * GAP_ + tt_(k), 'note', q])), [t0 + (n - 1) * GAP_ + RUN, 'boing'], [t0 + runT(n), 'thock'], [t0 + runT(n), 'note', 'D5']];
  const ev = [[0.02, 'whoosh', 0.4], ...runEv(K.r1, 1), [K.r2 - 0.3, 'whoosh', 0.35], ...runEv(K.r2, N2), [T2, 'bell', 'D6'], ...HT.flatMap((q, i) => [[K.go + q, 'thock'], [K.go + q, 'note', ['F#4', 'A4', 'B4', 'D5'][i]]]), [K.go + 0.08, 'boing'], [K.go + HT[3] + 0.02, 'boing'], [K.go + HT[3] + BACK, 'thock'], [K.go + HT[3] + BACK, 'bell', 'D6']];
  // on the page every press launches one more ball. The newest ball keeps the seat
  const LEAD = 0.26; let st, k0 = 0; const reset = () => { st = { balls: [], out: [], seat: { c: null, t: -9 }, th: 0, fl: -9 }; }; reset();
  const live = { reset, down: (t) => { const c = EXTRA[k0++ % 5]; if (st.seat) { st.out.push({ t, c: st.seat.c }); st.seat = null; } st.balls.push({ t: t + LEAD, c }); if (st.balls.length > 14) st.balls.shift(); if (t - st.fl > 1.1) { st.fl = t + LEAD + tt_(0.32) - 0.12; st.th++; } },
    frame: (t) => { const w = [], n = st.balls.length; let land = -1; st.balls = st.balls.filter((b) => t - b.t < RUN + 2.2 || b === st.balls[n - 1]); st.out = st.out.filter((o) => t - o.t < 2);
      const last = st.balls[st.balls.length - 1]; if (last && t - last.t >= RUN + HOP && !st.seat) { st.seat = { c: last.c, t: last.t + RUN + HOP }; st.balls = st.balls.filter((b) => b !== last); } if (st.seat) land = t - st.seat.t;
      st.balls.forEach((b) => { const u = t - b.t; if (u > 0 && u < RUN + 0.5) w.push(u); });
      const L = (th) => { const m = big(), col = (c) => (!c ? th.b : c === th.bg ? '#FFFFFF' : c); const o = [floor(th.bg), ...line(th, m, 1, w, land)]; st.out.forEach((q) => o.push(leap(t - q.t, col(q.c), m, true))); st.balls.forEach((b) => { const u = t - b.t; o.push(u < RUN ? rider(u, col(b.c), m) : leap(u - RUN, col(b.c), m, b !== last)); }); if (st.seat) o.push(seat(land, col(st.seat.c), m)); return o; };
      const f = t - st.fl, A_ = TH[(st.th + 3) % 4], B_ = TH[st.th % 4]; return { live: st.balls.length > 0 || st.out.length > 0 || land < 1 || f < 1, p: flood(Math.max(0, f), st.th ? [[0, A_], [0.001, B_]] : [[0, B_]], 500, 300, L, 1900) }; } };
  const inner = (L) => L.map((q) => `<path d="${q.d}" fill="${q.f || 'none'}" stroke="${q.s || 'none'}" stroke-width="${f2(q.w || 0)}" stroke-linecap="round" stroke-linejoin="round" transform="matrix(${q.m.map((v) => +v.toFixed(3)).join(' ')})"/>`).join(''), I = [1, 0, 0, 1, 0, 0];
  const mark = (l, b, bg, small) => inner(line({ l }, I, 1, [], -1, small ? 13.5 : W)) + `<circle cx="${f2(END[0])}" cy="${f2(END[1])}" r="${small ? 11.5 : R}" fill="${b}"${l === b ? ` stroke="${bg}" stroke-width="3"` : ''}/>`;
  const lock = (l, b, bg) => mark(l, b, bg) + [...'rtUI'].map((c) => LT[c].map((d) => `<path transform="translate(${LX[c]})" d="${d}" fill="none" stroke="${l}" stroke-width="${W}" stroke-linecap="round"/>`).join('')).join('');
  return { id: 'ride', name: 'The ride', film, D: K.end, ev, runEv, LEAD, live, rest: (n) => [{ clip: null, p: [floor(TH[n % 4].bg), ...line(TH[n % 4], big()), seat(9, TH[n % 4].b, big())] }], n: 4, mark, lock, box: '-3 -4 108 108', lockBox: `0 -4 ${WW} 108`, TH, A, LT, LX, WW, W, R, END, clock, RUN, HOP, N, plain: (t) => [{ clip: null, p: draw(lilac, t) }] };
})();
