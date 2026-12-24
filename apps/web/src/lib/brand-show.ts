// How the site changes clothes (BRAND.md §4). The page is photographed (View Transitions), the new brand is put on
// underneath, and the new picture is uncovered by the brand's own move:
//   One line   a pencil scribbles the page over          Folded     a strip of paper folds its way across
//   Balloon    a balloon is blown up until it bursts      The ride   a ball bounces through and pulls the page behind it
// About a second. Nothing moves its place, every press goes through to the page underneath, and any press, key or
// scroll ends the show at once. No View Transitions: the brand simply changes.
// The show's own CSS rides in this chunk and goes on the page when the chunk first loads. A plain CSS import here would
// make the build link the file from every page (2 KB zipped each, over the 40 KB budget on / and /bn); nothing in it
// matches a page before the show, the chip or a moving logo is put there.
import showCSS from '../styles/brand.css?inline';
import { BRAND_LABEL, brandAfter, type BrandId } from '../config/brand.ts';
import { LIVE_LOGO } from './brand-logos.ts';
import { readPrefs } from './prefs.ts';

if (typeof document !== 'undefined' && !document.getElementById('aui-brand-show')) {
  const style = document.createElement('style');
  style.id = 'aui-brand-show';
  style.textContent = showCSS;
  document.head.append(style);
}

const TAU = Math.PI * 2;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const seg = (k: number, a: number, b: number) => clamp((k - a) / (b - a));
const io = (k: number) => k * k * (3 - 2 * k);
const n = (v: number) => v.toFixed(1);
const loop = (p: number[][]) => `M${p.map(([x, y]) => `${n(x!)} ${n(y!)}`).join('L')}Z`;

/** clip(k): the uncovered part of the new page at k (0 to 1), always the same kind of path so frames can blend.
 *  draw(g, k): what moves on top of it. hits: when (0 to 1) something lands, for the sound. */
interface Move { ms: number; frames: number; clip(k: number): string; draw(g: CanvasRenderingContext2D, k: number): void; hits: number[] }
type Mover = (x: number, y: number, w: number, h: number) => Move;

const disc = (g: CanvasRenderingContext2D, x: number, y: number, r: number, f: string) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fillStyle = f; g.fill(); };
const shape = (g: CanvasRenderingContext2D, p: number[][], f: string) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x!, y!) : g.moveTo(x!, y!))); g.closePath(); g.fillStyle = f; g.fill(); };

const MOVES: Record<BrandId, Mover> = {
  // A fat pencil line runs left and right down the page until all of it is covered.
  line(x, y, w, h) {
    const rows = clamp(Math.round(h / 190), 3, 6), band = h / rows, r = band * 1.02;
    const pts: number[][] = [[x, y]];
    for (let i = 0; i <= rows; i++) pts.push([i % 2 ? -r * 0.25 : w + r * 0.25, band * (i + 0.3)]);
    const len = pts.slice(1).map((p, i) => Math.hypot(p[0]! - pts[i]![0]!, p[1]! - pts[i]![1]!)), total = len.reduce((a, b) => a + b, 0);
    const head = (k: number) => { let d = k * total; for (let i = 0; i < len.length; i++) { if (d <= len[i]! || i === len.length - 1) { const q = clamp(d / len[i]!), a = pts[i]!, b = pts[i + 1]!; return { i, p: [mix(a[0]!, b[0]!, q), mix(a[1]!, b[1]!, q)], left: b[0]! < a[0]! }; } d -= len[i]!; } return { i: 0, p: pts[0]!, left: false }; };
    return {
      ms: 950, frames: 40, hits: [0, 0.94],
      clip(k) {
        const e = head(k), R = r * clamp(k * 7 + 0.02);
        return len.map((_, i) => {
          const a = pts[i]!, on = i <= e.i, b = i < e.i ? pts[i + 1]! : on ? e.p : a, q = on && k > 0 ? R : 0;
          const dx = pts[i + 1]![0]! - a[0]!, dy = pts[i + 1]![1]! - a[1]!, l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * q, ny = (dx / l) * q;
          return `M${n(a[0]! + nx)} ${n(a[1]! + ny)}A${n(q)} ${n(q)} 0 0 1 ${n(a[0]! - nx)} ${n(a[1]! - ny)}L${n(b[0]! - nx)} ${n(b[1]! - ny)}A${n(q)} ${n(q)} 0 0 1 ${n(b[0]! + nx)} ${n(b[1]! + ny)}Z`;
        }).join('') + loop([[0, 0], [k >= 1 ? w : 0, 0], [k >= 1 ? w : 0, h], [0, h]]);
      },
      draw(g, k) {
        const e = head(k), s = clamp(Math.min(w, h) / 420, 0.9, 1.7), out = seg(k, 0.93, 1);
        g.translate(e.p[0]! + 700 * out, e.p[1]! - 260 * out); g.rotate(-0.66 + 0.1 * Math.sin(k * 40)); g.scale(s, s);
        shape(g, [[0, 0], [58, -20], [58, 20]], '#F7E3C4'); shape(g, [[0, 0], [17, -6], [17, 6]], '#17171D');
        g.fillStyle = '#FF4FA0'; g.fillRect(58, -20, 362, 40); g.fillStyle = '#FF7DB9'; g.fillRect(58, -7, 362, 14);
        g.fillStyle = '#DDE3EA'; g.fillRect(420, -20, 36, 40); g.fillStyle = '#E4572E'; g.fillRect(456, -20, 40, 40);
      },
    };
  },

  // The strip of the logo, as wide as a street, turns over and over across the page. Each turn lands with a snap.
  folded(_x, _y, w, h) {
    const l = Math.hypot(w * 0.9, h * 0.55), nx = (w * 0.9) / l, ny = (h * 0.55) / l, far = nx * w + ny * h, turns = 5, m = far / (turns - 1), L = (w + h) * 1.5;
    const at = (k: number) => { const u = clamp(k, 0, 0.9999) * turns, i = Math.floor(u), q = clamp((u - i) / 0.82), s = -Math.cos(Math.PI * q * q); return { i, s, crease: i * m }; };
    const quad = (a: number, b: number) => [[nx * a - ny * L, ny * a + nx * L], [nx * a + ny * L, ny * a - nx * L], [nx * b + ny * L, ny * b - nx * L], [nx * b - ny * L, ny * b + nx * L]];
    return {
      ms: 1000, frames: 60, hits: Array.from({ length: turns }, (_, i) => (i + 0.82) / turns),
      clip(k) { const { s, crease } = at(k); return k >= 1 ? loop(quad(far + m, -L)) : loop(quad(crease + Math.min(0, s) * m, -L)); },
      draw(g, k) {
        if (k >= 0.995) return;
        const { i, s, crease } = at(k), side = (i + (s > 0 ? 1 : 0)) % 2, dim = 1 - 0.3 * (1 - Math.abs(s));
        const c = side ? [23, 163, 152] : [11, 74, 80];
        shape(g, quad(crease, crease + s * m), `rgb(${c.map((v) => Math.round(v * dim)).join(' ')})`);
        shape(g, quad(crease - 1.5, crease + 1.5), 'rgb(4 38 42)');
      },
    };
  },

  // Three breaths from the logo, a moment too long, and it bursts.
  balloon(x, y, w, h) {
    const small = Math.min(w, h), diag = Math.hypot(w, h), N = 56, POP = 0.66;
    const breath = (k: number) => { let v = 0.02; for (const [a, b] of [[0.02, 0.42], [0.2, 0.72], [0.38, 1]] as const) if (k > a) { const q = seg(k, a, a + 0.12); v = mix(v, b, q * (2 - q)); } return v; };
    const at = (k: number) => { const v = breath(k), c = io(seg(k, 0, 0.5)), shake = k > 0.54 ? (k - 0.54) * 70 : 0; return { r: small * 0.4 * v, x: mix(x, w / 2, c) + shake * Math.sin(k * 330), y: mix(y, h * 0.48, c) + shake * Math.cos(k * 290) }; };
    const end = at(POP - 0.001);
    const bits = Array.from({ length: 34 }, (_, i) => ({ a: i * 2.399, v: 0.5 + ((i * 37) % 10) / 14, s: 9 + ((i * 53) % 19), t: i % 5 }));
    return {
      ms: 1250, frames: 75, hits: [0.02, 0.2, 0.38, POP],
      clip(k) {
        const c = k < POP ? at(k) : end, b = seg(k, POP, POP + 0.17);
        return loop(Array.from({ length: N }, (_, i) => { const a = (i / N) * TAU, egg = 1 + 0.07 * Math.sin(a) + 0.03 * Math.sin(a * 3 + k * 40) * (1 - b), spike = b > 0 && b < 1 ? 1 + (i % 2 ? -0.32 : 0.3) * Math.sin(Math.PI * b) : 1, r = b > 0 ? mix(c.r, diag * 1.05, b * b * (3 - 2 * b)) * spike : c.r * egg; return [c.x + Math.cos(a) * r, c.y + Math.sin(a) * r]; }));
      },
      draw(g, k) {
        if (k < POP) {
          const c = at(k), r = c.r;
          g.save(); g.translate(c.x, c.y);
          g.lineWidth = Math.max(2, r * 0.055); g.strokeStyle = '#E3221A'; g.beginPath(); for (let i = 0; i <= N; i++) { const a = (i / N) * TAU, q = r * (1 + 0.07 * Math.sin(a) + 0.03 * Math.sin(a * 3 + k * 40)); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.stroke();
          shape(g, [[-r * 0.05, r * 1.07], [r * 0.05, r * 1.07], [r * 0.11, r * 1.2], [-r * 0.11, r * 1.2]], '#E3221A');
          g.lineCap = 'round'; g.lineWidth = r * 0.075; g.strokeStyle = '#FFFFFF'; g.beginPath(); g.arc(0, 0, r * 0.82, Math.PI * 1.08, Math.PI * 1.36); g.stroke(); g.beginPath(); g.arc(0, 0, r * 0.82, Math.PI * 1.43, Math.PI * 1.45); g.stroke();
          g.restore(); return;
        }
        const u = (k - POP) * 1.25, gone = seg(k, 0.88, 1);
        for (const b of bits) { const R = small * 0.95 * b.v * (1 - Math.exp(-u / 0.12)), px = end.x + Math.cos(b.a) * (end.r + R), py = end.y + Math.sin(b.a) * (end.r + R) + 900 * u * u, s = b.s * (1 - gone); g.save(); g.translate(px, py); g.rotate(b.a + u * 14 * (b.t - 2)); g.fillStyle = b.t === 1 ? '#FFFFFF' : b.t === 3 ? '#7DD6FF' : '#E3221A'; g.beginPath(); g.ellipse(0, 0, s, s * (b.t ? 0.5 : 0.18), 0, 0, TAU); g.fill(); g.restore(); }
      },
    };
  },

  // It drops off the logo, bounces three times and leaves on the right with the old page.
  ride(x, y, w, h) {
    const R = clamp(Math.min(w, h) * 0.075, 26, 60), ground = h * 0.84 - R, T = [0, 0.26, 0.56, 0.8, 1], H = [0, h * 0.5, h * 0.3, h * 0.17];
    const at = (k: number) => { const i = Math.max(0, T.findIndex((t, j) => k < (T[j + 1] ?? 2) && k >= t)), q = seg(k, T[i]!, T[i + 1] ?? 1), by = i === 0 ? mix(y, ground, q * q) : ground - H[i]! * 4 * q * (1 - q); return { x: mix(x, w + R * 5, k), y: by, sq: i > 0 ? Math.exp(-(k - T[i]!) * 34) : 0 }; };
    const Y = 22, lag = Math.min(w * 0.07, 90);
    return {
      ms: 1200, frames: 60, hits: [0.26, 0.56, 0.8],
      clip(k) { const b = at(k), on = seg(k, 0, 0.12); return loop([[0, -2], ...Array.from({ length: Y + 1 }, (_, i) => { const yy = (h * i) / Y; return [Math.max(0, (b.x - R * 0.2 - lag * (1 - Math.exp(-(((yy - b.y) / (h * 0.24)) ** 2)))) * on), yy]; }), [0, h + 2]]); },
      draw(g, k) {
        const b = at(k), a = (b.x - x) / R;
        g.fillStyle = 'rgb(27 18 48 / .22)'; const near = clamp(1 - (ground - b.y) / (h * 0.6), 0.2); g.beginPath(); g.ellipse(b.x, ground + R * 1.02, R * near, R * 0.2 * near, 0, 0, TAU); g.fill();
        g.translate(b.x, b.y + R * 0.3 * b.sq); g.scale(1 + 0.3 * b.sq, 1 - 0.3 * b.sq);
        disc(g, 0, 0, R, '#FF5C34'); g.save(); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip(); g.rotate(a); g.fillStyle = '#FFF6E6'; g.fillRect(-R, -R * 0.24, R * 2, R * 0.48); g.restore();
        g.strokeStyle = '#1B1230'; g.lineWidth = R * 0.09; g.beginPath(); g.arc(0, 0, R * 0.955, 0, TAU); g.stroke();
      },
    };
  },
};

const root = document.documentElement;
const sound = () => (readPrefs().sound === true ? import('./brand-sound.ts').catch(() => null) : null);

/** The new brand's own headline face, so "Press it." doesn't change its letters after the show. */
async function headline(css: string) {
  const url = /url\((\/brand\/[^)]+\.woff2)\)/.exec(css)?.[1], family = /--brand-poster:"([^"]+)"/.exec(css)?.[1];
  if (!url || !family || !document.querySelector('[data-brand-live]')) return;
  try { document.fonts.add(await new FontFace(family, `url(${url})`).load()); } catch { /* the site's own face stays */ }
}

type ViewTransition = { ready: Promise<void>; finished: Promise<void>; skipTransition(): void };
let running: ViewTransition | undefined;
export async function change(id: BrandId, css: string, from: Element | null, apply: () => void): Promise<void> {
  running?.skipTransition();
  if (chip) chip.hidden = true; // what it said is about to be old
  const doc = document as Document & { startViewTransition?: (fn: () => void) => ViewTransition };
  await Promise.race([headline(css), new Promise((r) => setTimeout(r, 400))]);
  if (!doc.startViewTransition) { apply(); return; }
  const at = (from ?? document.querySelector('[data-brand-logo]'))?.getBoundingClientRect();
  const w = innerWidth, h = innerHeight, x = at ? clamp(at.left + Math.min(at.width / 2, 30), 0, w) : 60, y = at ? clamp(at.top + at.height / 2, 0, h) : 32;
  const move = MOVES[id](x, y, w, h);

  const fx = Object.assign(document.createElement('canvas'), { className: 'brand-fx' });
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  fx.width = w * dpr; fx.height = h * dpr; fx.setAttribute('aria-hidden', 'true');
  document.body.append(fx);
  const g = fx.getContext('2d')!;
  root.dataset.brandShow = '';
  const t = (running = doc.startViewTransition(apply));
  const stop = () => t.skipTransition();
  const ends = ['pointerdown', 'keydown', 'wheel', 'touchmove'] as const;
  try {
    await t.ready;
    // The press that started this is over by now; the next one ends it.
    for (const e of ends) window.addEventListener(e, stop, { capture: true, passive: true });
    root.animate({ clipPath: Array.from({ length: move.frames + 1 }, (_, i) => `path("${move.clip(i / move.frames)}")`) }, { duration: move.ms, easing: 'linear', fill: 'both', pseudoElement: '::view-transition-new(root)' });
    void sound()?.then((s) => s?.arrive(id, move.hits.map((q) => (q * move.ms) / 1000), move.ms / 1000));
    const t0 = performance.now();
    const frame = () => {
      const k = (performance.now() - t0) / move.ms;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
      if (k >= 1 || running !== t) return;
      g.save(); move.draw(g, k); g.restore(); requestAnimationFrame(frame);
    };
    frame();
    await t.finished;
  } catch { /* skipped or refused by the browser: the brand is on either way */ }
  for (const e of ends) window.removeEventListener(e, stop, { capture: true });
  fx.remove();
  if (running === t) { running = undefined; delete root.dataset.brandShow; }
}

/** The logo makes its entrance wherever it stands (header, footer): the live drawing lies over the still one for as long as it moves. */
export function playLogo(id: BrandId): void {
  for (const a of document.querySelectorAll<HTMLElement>('[data-brand-logo]')) {
    const box = a.getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight) continue;
    a.querySelector('.brand-live')?.remove();
    const s = document.createElement('span');
    s.className = 'brand-live'; s.setAttribute('aria-hidden', 'true');
    s.innerHTML = LIVE_LOGO[id];
    a.append(s); a.dataset.playing = '';
    window.setTimeout(() => { if (!s.isConnected) return; s.remove(); delete a.dataset.playing; }, 2400);
  }
}

// ---- the line that says what happened, and holds the control (WCAG 2.2.2): a small sheet under the header ----
let chip: HTMLElement | undefined, timer = 0;
export function say(id: BrandId, by: 'visitor' | 'clock'): void {
  const words = JSON.parse(document.querySelector<HTMLElement>('[data-brand-words]')?.dataset.brandWords ?? '{}') as Record<string, string>;
  if (!words.now) return;
  if (!chip) {
    chip = Object.assign(document.createElement('div'), { className: 'brand-chip' });
    chip.innerHTML = '<p role="status"></p><button type="button" class="key" data-tone="surface" data-wide><span class="key__top"><span class="key__label"></span></span></button>';
    chip.querySelector('button')!.addEventListener('click', () => { void import('./brand.ts').then((b) => { const on = !b.brandKept(); b.keepBrand(on); say(b.brandNow(), on ? 'visitor' : 'clock'); }); });
    chip.addEventListener('pointerenter', () => window.clearTimeout(timer));
    chip.addEventListener('focusin', () => window.clearTimeout(timer));
    chip.addEventListener('pointerleave', () => hide(2500));
    chip.addEventListener('focusout', () => hide(2500));
    (document.querySelector('[data-header]') ?? document.body).append(chip);
  }
  const kept = by === 'visitor', name = BRAND_LABEL[id];
  chip.querySelector('p')!.textContent = (kept ? words.kept! : words.now).replace('{name}', name).replace('{next}', BRAND_LABEL[brandAfter(id)]);
  chip.querySelector('.key__label')!.textContent = kept ? words.go! : words.keep!;
  chip.hidden = false;
  delete chip.dataset.in; void chip.offsetWidth; chip.dataset.in = '';
  hide(kept ? 4000 : 7000);
}
function hide(ms: number) {
  window.clearTimeout(timer);
  timer = window.setTimeout(() => { if (chip && !chip.matches(':hover, :focus-within')) chip.hidden = true; }, ms);
}
