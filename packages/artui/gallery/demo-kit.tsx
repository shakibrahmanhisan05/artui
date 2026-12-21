/** Shared helpers and sample data for the gallery demos. */
import { useState, type ReactNode } from 'react';
import * as A from '../src';
import { Book, Folder, Sparkles, ChartBar, Shield, ShoppingBag } from '@tarunno/articon/react';

export interface Demo { render: () => ReactNode; code?: string; wide?: boolean; tall?: boolean }
export const S = ({ children, gap = 4 }: { children: ReactNode; gap?: any }) => <A.Stack gap={gap}>{children}</A.Stack>;
export const I = ({ children }: { children: ReactNode }) => <A.Inline gap={3} wrap>{children}</A.Inline>;
export const ph = (seed: string, ratio = '16 / 10', motif: any = 'shapes') => <A.ImagePlaceholder seed={seed} ratio={ratio} motif={motif} />;
export const W = ({ max = 480, children }: { max?: number; children: ReactNode }) => <div style={{ maxWidth: max }}>{children}</div>;
export const navItems: A.NavItem[] = [
  { label: 'Product', mega: { columns: [{ title: 'Write', items: [{ label: 'Editor', description: 'Draft together in real time', icon: Book }, { label: 'Templates', description: 'Start from proven structures', icon: Folder }] }, { title: 'Ship', items: [{ label: 'Publishing', description: 'Schedule and review', icon: Sparkles }, { label: 'Analytics', description: 'See what gets read', icon: ChartBar }] }], featured: <A.Card variant="flat"><A.Card.Header title="What's new" subtitle="Offline drafts are here" /></A.Card> } },
  { label: 'Solutions', children: [{ label: 'Universities', description: 'Course and research teams', icon: Book }, { label: 'Clinics', description: 'Scheduling and intake', icon: Shield }, { label: 'Retail', description: 'Catalogues and campaigns', icon: ShoppingBag }] },
  { label: 'Pricing', href: '#', current: true }, { label: 'Docs', href: '#' }, { label: 'Customers', href: '#' }, { label: 'Company', href: '#' },
];
export const people = ['Amara Okafor', 'Liu Wen', 'Sofia Reyes', 'Tomas Novak', 'Priya Nair', 'Jonas Berg'];
export const rows = [{ id: 'INV-2041', client: 'Harbor Clinic', amount: 1840, status: 'pending' as const, due: '2026-12-20' }, { id: 'INV-2040', client: 'Northfield College', amount: 12500, status: 'success' as const, due: '2026-12-02' }, { id: 'INV-2039', client: 'Okafor & Sons', amount: 640, status: 'error' as const, due: '2026-11-28' }, { id: 'INV-2038', client: 'Brackenhill Studio', amount: 3200, status: 'success' as const, due: '2026-11-20' }, { id: 'INV-2037', client: 'Quillfern Labs', amount: 980, status: 'draft' as const, due: '2026-12-30' }];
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
// Natural, desaturated photo tones (fog, sea, sand, dusk) — sample photography, not brand colour.
const PALETTES = [
  ['#E9E6E0', '#D3CEC5', '#AFA89B', '#7F786B', '#4E493F'],
  ['#E1E7E6', '#BFCBCA', '#93A7A7', '#627D7E', '#36504F'],
  ['#EFE7DA', '#DDCDB4', '#C0A684', '#8F7658', '#5A4833'],
  ['#E8E2DC', '#CBC0B9', '#A1938F', '#706567', '#443C41'],
];
const cache = new Map<string, string>();
/** A sample photo: 'landscape' (hills and sun), 'pano' (wraps seamlessly left–right), 'product' (an object on a plain ground) or 'portrait'. */
export function photo(seed: string, kind: 'landscape' | 'pano' | 'product' | 'portrait' = 'landscape', w = kind === 'pano' ? 2400 : 1200, h = kind === 'pano' ? 600 : kind === 'portrait' ? 1200 : 800) {
  const key = `${seed}|${kind}|${w}|${h}`;
  const hit = cache.get(key); if (hit) return hit;
  const r = hash(seed), p = PALETTES[r % PALETTES.length];
  let body = '';
  if (kind === 'product') {
    body = `<rect width="${w}" height="${h}" fill="${p[0]}"/><ellipse cx="${w / 2}" cy="${h * 0.84}" rx="${w * 0.22}" ry="${h * 0.04}" fill="${p[4]}" opacity=".18"/>`
      + `<rect x="${w * 0.36}" y="${h * 0.22}" width="${w * 0.28}" height="${h * 0.6}" rx="${w * 0.05}" fill="${p[3]}"/><rect x="${w * 0.36}" y="${h * 0.22}" width="${w * 0.28}" height="${h * 0.14}" rx="${w * 0.05}" fill="${p[4]}"/>`
      + `<rect x="${w * 0.41}" y="${h * 0.48}" width="${w * 0.18}" height="${h * 0.16}" rx="${w * 0.01}" fill="${p[0]}" opacity=".85"/><circle cx="${w * 0.5}" cy="${h * 0.56}" r="${h * 0.035}" fill="${p[2]}"/>`;
  } else if (kind === 'portrait') {
    body = `<rect width="${w}" height="${h}" fill="${p[1]}"/><circle cx="${w / 2}" cy="${h * 0.38}" r="${w * 0.17}" fill="${p[3]}"/><path d="M${w * 0.18} ${h} C ${w * 0.2} ${h * 0.66}, ${w * 0.8} ${h * 0.66}, ${w * 0.82} ${h} Z" fill="${p[4]}"/>`;
  } else {
    const k = kind === 'pano' ? 4 : 1.5, sunX = w * (0.25 + ((r >> 4) % 50) / 100);
    const hill = (base: number, amp: number, ph: number, col: string) => { let d = `M0 ${h}`; for (let x = 0; x <= w; x += w / 48) d += ` L${x.toFixed(0)} ${(h * base + Math.sin((x / w) * Math.PI * 2 * k + ph) * h * amp).toFixed(1)}`; return `<path d="${d} L${w} ${h} Z" fill="${col}"/>`; };
    body = `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p[1]}"/><stop offset="1" stop-color="${p[0]}"/></linearGradient><radialGradient id="g"><stop offset="0" stop-color="#FFF9EE" stop-opacity=".85"/><stop offset="1" stop-color="#FFF9EE" stop-opacity="0"/></radialGradient></defs><rect width="${w}" height="${h}" fill="url(#s)"/><circle cx="${sunX}" cy="${h * 0.32}" r="${h * 0.22}" fill="url(#g)"/><circle cx="${sunX}" cy="${h * 0.32}" r="${h * 0.05}" fill="#FFF9EE" opacity=".9"/>`
      + hill(0.58, 0.06, r % 7, p[2]) + hill(0.7, 0.05, (r >> 3) % 7, p[3]) + hill(0.84, 0.04, (r >> 6) % 7, p[4]);
  }
  const grain = `<filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="${w}" height="${h}" filter="url(#n)" opacity=".08"/>`;
  const url = 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"${kind === 'pano' ? ' preserveAspectRatio="none"' : ''}>${body}${grain}</svg>`);
  cache.set(key, url);
  return url;
}

/** A custom control that plugs into FormField's context, to show the field parts on their own. */
export function KitControl({ placeholder, defaultValue }: { placeholder?: string; defaultValue?: string }) {
  const f = A.useField();
  return <input id={f?.id} className="aui-input__control" placeholder={placeholder} defaultValue={defaultValue} aria-describedby={A.describedBy(f)} aria-invalid={f?.invalid || undefined} required={f?.required} />;
}
