// /draw's snap and its picture (PRESS-IT.md §6.3). The icon's own outline paths (registry /data/registry/svg) are drawn
// over the sketch in fat glossy lines, and "Share my drawing" makes a 1080 × 1350 PNG here, on the device: nothing is
// uploaded (AC-S06-4 still holds; only "Send sketch" sends anything).
import { SPACE, WIDTH, type PadWidth, type Pt } from './draw-pad.ts';

const paths = new Map<string, Promise<string[] | null>>();
let sprite: Promise<Document | null> | undefined;

const drawn = (root: ParentNode | null) => {
  const ds = root ? [...root.querySelectorAll('path')].filter((el) => !el.closest('defs, mask')).map((el) => el.getAttribute('d') ?? '').filter(Boolean) : [];
  return ds.length ? ds : null;
};
/** The outline sprite the match keys already loaded (cached by the browser and, offline, by /sw.js). */
const fromSprite = (name: string) => {
  sprite ??= fetch('/sprites/outline.svg').then((r) => (r.ok ? r.text() : null)).then((t) => (t ? new DOMParser().parseFromString(t, 'image/svg+xml') : null)).catch(() => null);
  return sprite.then((doc) => drawn(doc?.getElementById(name) ?? null));
};

/** The `d` of every drawn path of the icon (masks and defs left out): its own small file first, else the sprite. */
export function iconPaths(name: string): Promise<string[] | null> {
  let p = paths.get(name);
  if (!p) {
    const signal = typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(2500) : undefined;
    p = fetch(`/data/registry/svg/${encodeURIComponent(name)}-outline.svg`, { signal })
      .then((r) => (r.ok ? r.text() : null))
      .then((text) => (text ? drawn(new DOMParser().parseFromString(text, 'image/svg+xml')) : null))
      .catch(() => null)
      .then((ds) => ds ?? fromSprite(name));
    void p.then((ds) => { if (!ds) paths.delete(name); }); // try again next time
    paths.set(name, p);
  }
  return p;
}

export interface PictureColours { paper: string; grid: string; ink: string; pencil: string; flood: string; floodInk: string; floodSide: string }
export interface PictureInput {
  strokes: Pt[][]; width: PadWidth; name: string; paths: string[];
  colours: PictureColours; drew: string; found: string; address: string;
  /** The page's own faces (system ones in low-data mode, so nothing new is downloaded). */
  fonts: { display: string; mono: string };
}

export const PICTURE = { w: 1080, h: 1350 } as const;

export const dataUrl = (blob: Blob) => new Promise<string>((ok, fail) => {
  const r = new FileReader();
  r.onload = () => ok(String(r.result));
  r.onerror = () => fail(r.error);
  r.readAsDataURL(blob);
});

/** Resolve any CSS colour (custom properties, color-mix) to one the canvas understands. */
export function resolveColour(el: Element, value: string): string {
  const probe = document.createElement('span');
  probe.style.color = value;
  probe.style.display = 'none';
  el.append(probe);
  const c = getComputedStyle(probe).color;
  probe.remove();
  return c || value;
}

export async function makePicture(o: PictureInput): Promise<Blob> {
  const { w, h } = PICTURE;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  if (!g) throw new Error('no canvas');
  const { display: DISPLAY, mono: MONO } = o.fonts;
  try { await Promise.all([document.fonts.load(`800 80px ${DISPLAY}`), document.fonts.load(`500 32px ${MONO}`)]); } catch { /* system fonts */ }
  const k = o.colours;

  // Graph paper.
  g.fillStyle = k.paper; g.fillRect(0, 0, w, h);
  g.strokeStyle = k.grid; g.lineWidth = 2;
  g.beginPath();
  for (let x = 0; x <= w; x += 45) { g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, h); }
  for (let y = 0; y <= h; y += 45) { g.moveTo(0, y + 0.5); g.lineTo(w, y + 0.5); }
  g.stroke();

  const M = 72;
  // "I drew this." and the sketch, fitted into the top half.
  g.fillStyle = k.ink; g.textBaseline = 'alphabetic';
  g.font = `800 84px ${DISPLAY}`;
  g.fillText(o.drew, M, 140);
  const box = { x: M, y: 180, w: w - 2 * M, h: 430 };
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const st of o.strokes) for (const [x, y] of st) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const span = Math.max(x1 - x0, y1 - y0, SPACE * 0.2);
  const scale = Math.min((box.w - 60) / span, (box.h - 60) / span);
  const cx = box.x + box.w / 2 - ((x0 + x1) / 2) * scale, cy = box.y + box.h / 2 - ((y0 + y1) / 2) * scale;
  g.strokeStyle = k.pencil; g.lineCap = g.lineJoin = 'round';
  g.lineWidth = Math.max(9, WIDTH[o.width] * scale * 0.9);
  for (const st of o.strokes) {
    g.beginPath();
    g.moveTo(cx + st[0]![0] * scale, cy + st[0]![1] * scale);
    if (st.length === 1) g.lineTo(cx + st[0]![0] * scale + 0.1, cy + st[0]![1] * scale);
    for (const [x, y] of st.slice(1)) g.lineTo(cx + x * scale, cy + y * scale);
    g.stroke();
  }

  // "ArtUI found this." on a flat colour, with the icon in fat glossy lines.
  const panel = { x: M, y: 660, w: w - 2 * M, h: 520 };
  g.fillStyle = k.flood;
  g.beginPath(); g.roundRect(panel.x, panel.y, panel.w, panel.h, 48); g.fill();
  g.fillStyle = k.floodInk;
  g.font = `800 64px ${DISPLAY}`;
  g.fillText(o.found, panel.x + 44, panel.y + 96);
  const size = 330, s = size / 24;
  g.save();
  g.translate(w / 2 - size / 2, panel.y + 150);
  g.scale(s, s);
  g.lineCap = g.lineJoin = 'round';
  const layers: [string, number, number, number, number][] = [[k.floodSide, 2.9, 0, 0.62, 1], [k.floodInk, 2.6, 0, 0, 1], ['#ffffff', 0.42, -0.42, -0.6, 0.62]];
  for (const [colour, lw, dx, dy, alpha] of layers) {
    g.save(); g.translate(dx, dy); g.globalAlpha = alpha; g.strokeStyle = colour; g.lineWidth = lw;
    for (const d of o.paths) g.stroke(new Path2D(d));
    g.restore();
  }
  g.restore();

  // The address, and the icon's name.
  g.fillStyle = k.ink;
  g.font = `500 32px ${MONO}`;
  g.fillText(o.address, M, h - 72);
  g.textAlign = 'right';
  g.fillText(o.name, w - M, h - 72);

  return new Promise((ok, fail) => c.toBlob((b) => (b ? ok(b) : fail(new Error('toBlob'))), 'image/png'));
}
