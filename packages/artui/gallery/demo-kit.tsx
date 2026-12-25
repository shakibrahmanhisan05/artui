/** Shared helpers and sample data for the gallery demos. */
import { useState, type ReactNode } from 'react';
import * as A from '../src';
import { TOY_ART, type ToyArt } from '../src/components/toy-art';
import { face } from '../src/templates/kit';
import { Book, Folder, Sparkles, ChartBar, Shield, ShoppingBag } from '@tarunno/articon/react';

export interface Demo {
  render: () => ReactNode; code?: string; wide?: boolean; tall?: boolean;
  /** Pictures only: pressed before the picture is taken, so a tile shows what opens, not the key that opens it. A
   *  selector inside the demo, or '' for its first button. The live demo still starts closed. */
  press?: string;
  /** Pictures only: taken on a phone-wide stage (390 px), for a part made for phones (a bottom sheet, a phone menu). */
  stage?: 'phone';
}
export const S = ({ children, gap = 4 }: { children: ReactNode; gap?: any }) => <A.Stack gap={gap}>{children}</A.Stack>;
export const I = ({ children }: { children: ReactNode }) => <A.Inline gap={3} wrap>{children}</A.Inline>;
export const ph = (seed: string, ratio = '16 / 10', motif: any = 'shapes') => <A.ImagePlaceholder seed={seed} ratio={ratio} motif={motif} />;
export const W = ({ max = 480, children }: { max?: number; children: ReactNode }) => <div style={{ maxWidth: max }}>{children}</div>;
export const navItems: A.NavItem[] = [
  { label: 'Product', mega: { columns: [{ title: 'Write', items: [{ label: 'Editor', description: 'Draft together in real time', icon: Book }, { label: 'Templates', description: 'Start from proven structures', icon: Folder }] }, { title: 'Ship', items: [{ label: 'Publishing', description: 'Schedule and review', icon: Sparkles }, { label: 'Analytics', description: 'See what gets read', icon: ChartBar }] }], featured: <A.Card variant="flat">{ph('offline-drafts', '16 / 10')}<A.Card.Header title="What's new" subtitle="Drafts now save while you're offline" /></A.Card> } },
  { label: 'Solutions', children: [{ label: 'Universities', description: 'Course and research teams', icon: Book }, { label: 'Clinics', description: 'Scheduling and intake', icon: Shield }, { label: 'Retail', description: 'Catalogues and campaigns', icon: ShoppingBag }] },
  { label: 'Pricing', href: '#', current: true }, { label: 'Docs', href: '#' }, { label: 'Customers', href: '#' }, { label: 'Company', href: '#' },
];
export const people = ['Lena Brandt', 'Dayo Adebayo', 'Mei Tanaka', 'Otto Lindqvist', 'Rafi Karim', 'Ines Duarte'];
export const rows = [{ id: 'INV-2041', client: 'Corner Bakery', amount: 1840, status: 'pending' as const, due: '2026-12-20' }, { id: 'INV-2040', client: 'Hill Street School', amount: 12500, status: 'success' as const, due: '2026-12-02' }, { id: 'INV-2039', client: 'Kite & Sons', amount: 640, status: 'error' as const, due: '2026-11-28' }, { id: 'INV-2038', client: 'Two Wheels Repair', amount: 3200, status: 'success' as const, due: '2026-11-20' }, { id: 'INV-2037', client: 'Paper Boat Press', amount: 980, status: 'draft' as const, due: '2026-12-30' }];
export function Stateful<T>({ init, children }: { init: T; children: (v: T, set: (v: T) => void) => ReactNode }) { const [v, set] = useState(init); return <>{children(v, set)}</>; }
/** A button that opens an overlay; the overlay is passed the open state. */
export function Opener({ label, children, icon }: { label: ReactNode; icon?: A.IconSource; children: (open: boolean, set: (o: boolean) => void) => ReactNode }) {
  const [o, set] = useState(false);
  return <><A.Button variant="outline" tone="neutral" icon={icon} onClick={() => set(true)}>{label}</A.Button>{children(o, set)}</>;
}
export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
export const day = (offset: number, h = 9, m = 0) => { const d = new Date(); d.setHours(h, m, 0, 0); d.setDate(d.getDate() + offset); return d; };

let toneUrl: string | null = null;
/** A real (generated) 6-second audio file so media demos exercise real media events. */
export function TONE_URL() {
  if (toneUrl || typeof window === 'undefined' || typeof URL.createObjectURL !== 'function') return toneUrl ?? '';
  const sr = 8000, n = sr * 6, b = new ArrayBuffer(44 + n * 2), v = new DataView(b);
  const w = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) { const t = i / sr; const env = Math.min(1, t * 4) * Math.min(1, (6 - t) * 2); v.setInt16(44 + i * 2, Math.sin(2 * Math.PI * (220 + 30 * Math.sin(t)) * t) * 3000 * env, true); }
  toneUrl = URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
  return toneUrl;
}

// ── sample pictures: deterministic SVG data URLs (no network, identical on server and client) ──
const hash = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
// Cut-paper scenery in the site's own inks: sky, sun, far hill, near hill, foreground. Flat colour, no grain, no fake photo.
const PALETTES = [
  ['#9AD7F5', '#F2C811', '#3E7BE0', '#1D4ED8', '#14213D'],
  ['#FFC27A', '#FFF6DC', '#E4572E', '#A4326B', '#2B1B4D'],
  ['#C6EBD9', '#FFFFFF', '#38AF88', '#0B7560', '#0B2F3A'],
  ['#14213D', '#F2C811', '#3457B8', '#223E8F', '#0B1430'],
];
const cache = new Map<string, string>();
/** A sample photo: 'landscape' (hills and sun), 'pano' (wraps seamlessly left–right), 'product' (an object on a plain ground) or 'portrait'. */
export function photo(seed: string, kind: 'landscape' | 'pano' | 'product' | 'portrait' = 'landscape', w = kind === 'pano' ? 2400 : 1200, h = kind === 'pano' ? 600 : kind === 'portrait' ? 1200 : 800) {
  const key = `${seed}|${kind}|${w}|${h}`;
  const hit = cache.get(key); if (hit) return hit;
  const r = hash(seed), p = PALETTES[r % PALETTES.length];
  let body = '';
  if (kind === 'portrait') { const f = face({ skin: ((r >> 5) % 5) as 0, hair: (['bob', 'curls', 'quiff', 'long', 'cap'] as const)[(r >> 9) % 5]!, ground: p[0]!, shirt: p[3]! }); cache.set(key, f); return f; }
  if (kind === 'product') {
    const art: ToyArt = /jacket|shirt/.test(seed) ? 'shirt' : /mug/.test(seed) ? 'coffee' : /door|house/.test(seed) ? 'house' : 'backpack', k = (h * 0.62) / 24, x = w / 2 - 12 * k, y = h * 0.16;
    const cut = (dy: number, col: string, n: number) => `<g transform="translate(${x} ${y + dy}) scale(${k})" fill="none" stroke="currentColor" color="${col}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${TOY_ART[art].replaceAll('@id', 'm' + n)}</g>`;
    body = `<rect width="${w}" height="${h}" fill="${p[1]}"/><rect y="${h * 0.74}" width="${w}" height="${h * 0.26}" fill="${p[0]}"/><ellipse cx="${w / 2}" cy="${h * 0.81}" rx="${h * 0.3}" ry="${h * 0.045}" fill="${p[4]}" opacity=".22"/>`
      + [18, 14, 10, 6].map((d, i) => cut(d * (h / 800) * 1.6, p[4]!, i)).join('') + cut(0, p[2]!, 9);
  } else {
    const n = kind === 'pano' ? 4 : 1.5, sunX = w * (0.25 + ((r >> 4) % 50) / 100);
    const hill = (base: number, amp: number, ph: number, col: string) => { let d = `M0 ${h}`; for (let x = 0; x <= w; x += w / 48) d += ` L${x.toFixed(0)} ${(h * base + Math.sin((x / w) * Math.PI * 2 * n + ph) * h * amp).toFixed(1)}`; return `<path d="${d} L${w} ${h} Z" fill="${col}"/>`; };
    body = `<rect width="${w}" height="${h}" fill="${p[0]}"/><circle cx="${sunX}" cy="${h * 0.34}" r="${h * 0.13}" fill="${p[1]}"/>` + hill(0.56, 0.1, r % 7, p[2]!) + hill(0.72, 0.07, (r >> 3) % 7, p[3]!) + hill(0.88, 0.05, (r >> 6) % 7, p[4]!);
  }
  const url = 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"${kind === 'pano' ? ' preserveAspectRatio="none"' : ''}>${body}</svg>`);
  cache.set(key, url);
  return url;
}

/** A custom control that plugs into FormField's context, to show the field parts on their own. */
export function KitControl({ placeholder, defaultValue }: { placeholder?: string; defaultValue?: string }) {
  const f = A.useField();
  return <input id={f?.id} className="aui-input__control" placeholder={placeholder} defaultValue={defaultValue} aria-describedby={A.describedBy(f)} aria-invalid={f?.invalid || undefined} required={f?.required} />;
}
