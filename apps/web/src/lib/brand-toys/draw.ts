// @ts-nocheck: the logo kit's drawing code, kept as it was drawn and tested. Its edge is typed in ../brand-toy.ts.
// Small drawing engine: a scene is a function of time that returns layers {clip, p:[{d,f,s,w,m}]}.
const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const io = (k) => k * k * (3 - 2 * k), outC = (k) => 1 - (1 - k) ** 3, inQ = (k) => k * k, outQ = (k) => 1 - (1 - k) ** 2;
const spring = (t, f = 3, z = 0.4) => { if (t <= 0) return 0; const w = TAU * f, d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + ((z * w) / d) * Math.sin(d * t)); };
const ring = (t, f, tau) => (t <= 0 ? 0 : Math.exp(-t / tau) * Math.sin(TAU * f * t));
const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
const T = (x, y) => [1, 0, 0, 1, x, y], Sc = (x, y = x) => [x, 0, 0, y, 0, 0], Ro = (deg) => { const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r); return [c, s, -s, c, 0, 0]; };
const M = (...ms) => ms.reduce(mul);
const at = (px, py, m) => M(T(px, py), m, T(-px, -py)); // apply m about a point
const circle = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const FLOOR = 'M-3000-3000H4000V4000H-3000Z';
const floor = (f) => ({ d: FLOOR, f });

const NS = 'http://www.w3.org/2000/svg'; let uid = 0;
function svgStage(svg) { // keeps nodes between frames, so only attributes change
  const L = []; const el = (n, p) => p.appendChild(document.createElementNS(NS, n));
  return (layers) => {
    layers.forEach((l, i) => {
      if (!L[i]) { const id = 'c' + uid++, cp = el('clipPath', svg), c = el('circle', cp), g = el('g', svg); cp.id = id; L[i] = { id, c, g, n: [] }; }
      const s = L[i]; s.g.style.display = '';
      if (l.clip) { s.c.setAttribute('cx', l.clip[0]); s.c.setAttribute('cy', l.clip[1]); s.c.setAttribute('r', Math.max(0, l.clip[2])); s.g.setAttribute('clip-path', `url(#${s.id})`); } else s.g.removeAttribute('clip-path');
      l.p.forEach((q, j) => { const n = (s.n[j] ??= el('path', s.g)); n.style.display = ''; const k = q.m ? 'matrix(' + q.m.map((v) => +v.toFixed(3)).join(' ') + ')' : '';
        if (n._d !== q.d) n.setAttribute('d', (n._d = q.d)); if (n._m !== k) n.setAttribute('transform', (n._m = k));
        const a = [q.f || 'none', q.s || 'none', q.w || 0, q.cap || 'butt', q.o ?? 1].join(); if (n._a !== a) { n._a = a; n.setAttribute('fill', q.f || 'none'); n.setAttribute('stroke', q.s || 'none'); n.setAttribute('stroke-width', q.w || 0); n.setAttribute('stroke-linecap', q.cap || 'butt'); n.setAttribute('stroke-linejoin', 'round'); n.setAttribute('opacity', q.o ?? 1); } });
      for (let j = l.p.length; j < s.n.length; j++) s.n[j].style.display = 'none';
    });
    for (let i = layers.length; i < L.length; i++) L[i].g.style.display = 'none';
  };
}
const flood = (t, waves, x, y, draw, speed = 1500) => waves.map(([t0, th], i) => { const r = i === 0 ? 1e4 : Math.max(0, t - t0) * speed * (1 + 2.2 * Math.max(0, t - t0)); return { clip: r > 2200 ? null : [x, y, r], r, p: r > 0 ? draw(th) : [] }; }).filter((l) => l.r > 0).reduce((a, l) => (l.clip ? [...a, l] : [l]), []);
const HEX = { cobalt: '#1D4ED8', citrus: '#F2C811', coral: '#E4572E', navy: '#14213D', white: '#FFFFFF', paper: '#F7FAFF' };
const _pe = document.createElementNS(NS, 'path'), _pts = {};
const sample = (d, n = 160) => (_pts[d + n] ??= (() => { _pe.setAttribute('d', d); const L = _pe.getTotalLength(), o = []; for (let i = 0; i < n; i++) { const p = _pe.getPointAtLength((L * i) / (n - 1)); o.push([p.x, p.y]); } o.len = L; return o; })());
const f2 = (v) => (Math.round(v * 100) / 100).toString();
const poly = (p, close) => { let s = ''; for (let i = 0; i < p.length; i++) s += (i ? 'L' : 'M') + f2(p[i][0]) + ' ' + f2(p[i][1]); return s + (close ? 'Z' : ''); };
const smooth = (p) => { let s = 'M' + f2(p[0][0]) + ' ' + f2(p[0][1]); for (let i = 1; i < p.length - 1; i++) s += 'Q' + f2(p[i][0]) + ' ' + f2(p[i][1]) + ' ' + f2((p[i][0] + p[i + 1][0]) / 2) + ' ' + f2((p[i][1] + p[i + 1][1]) / 2); const e = p[p.length - 1]; return s + 'L' + f2(e[0]) + ' ' + f2(e[1]); };
const normals = (p) => p.map((_, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [-y / l, x / l]; });
const offset = (p, k, nn = normals(p)) => p.map((q, i) => [q[0] + nn[i][0] * (typeof k === 'function' ? k(i / (p.length - 1)) : k), q[1] + nn[i][1] * (typeof k === 'function' ? k(i / (p.length - 1)) : k)]);
const part = (p, a, b) => { const n = p.length - 1, A = clamp(a) * n, B = clamp(b) * n, o = []; if (B - A < 1e-4) return []; const g = (x) => { const i = Math.min(n - 1, Math.floor(x)), k = x - i; return [lerp(p[i][0], p[i + 1][0], k), lerp(p[i][1], p[i + 1][1], k)]; }; o.push(g(A)); for (let i = Math.ceil(A + 1e-6); i < B; i++) o.push(p[i]); o.push(g(B)); return o; };
function track(nodes) { const C = nodes.map((n) => ({ x: n[0], y: n[1], r: n[2] || 0, s: n[3] || 1 })); const T_ = [];
  for (let i = 0; i < C.length - 1; i++) { const a = C[i], b = C[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), base = Math.atan2(dy, dx), h = a.s * a.r - b.s * b.r, off = Math.asin(clamp(h / d, -1, 1)); const dir = base + off; // travel direction
    const nx = Math.sin(dir), ny = -Math.cos(dir); T_.push([[a.x + nx * a.s * a.r, a.y + ny * a.s * a.r], [b.x + nx * b.s * b.r, b.y + ny * b.s * b.r]]); }
  let s = 'M' + T_[0][0].map(f2).join(' '); T_.forEach(([p, q], i) => { s += 'L' + q.map(f2).join(' '); const c = C[i + 1]; if (i < T_.length - 1 && c.r) { const n = T_[i + 1][0], a0 = Math.atan2(q[1] - c.y, q[0] - c.x), a1 = Math.atan2(n[1] - c.y, n[0] - c.x); let da = (a1 - a0) * c.s; da = ((da % TAU) + TAU) % TAU; const am = a0 + c.s * da / 2, m = [c.x + c.r * Math.cos(am), c.y + c.r * Math.sin(am)]; const f = c.s > 0 ? 1 : 0; s += `A${c.r} ${c.r} 0 0 ${f} ${m.map(f2).join(' ')}A${c.r} ${c.r} 0 0 ${f} ${n.map(f2).join(' ')}`; } }); return s; }
export { TAU, clamp, lerp, seg, io, outC, inQ, outQ, spring, ring, mul, T, Sc, Ro, M, at, circle, floor, svgStage, flood, HEX, NS, sample, f2, poly, smooth, normals, offset, part, track };
