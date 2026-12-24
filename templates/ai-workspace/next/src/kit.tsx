import type { ComponentType, CSSProperties } from 'react';
// Shared pieces for the templates. Kept tiny on purpose: an exported starter copies this file next to the page.

/** BRAND-VOICE tpl.demo.label, en + bn. */
export const DEMO_LABEL = {
  en: 'All names, prices and images are demo content.',
  bn: 'সব নাম, দাম আর ছবি ডেমো কনটেন্ট।',
} as const;

/** The always-visible demo label every template carries (truth rule: demo content is clearly labelled as demo). */
export function DemoNotice({ lang = 'en' }: { lang?: 'en' | 'bn' }) {
  return (
    <p role="note" data-demo-label="" lang={lang}
      style={{ margin: 0, padding: 'var(--aui-s-2) var(--aui-s-5)', textAlign: 'center', fontSize: 'var(--aui-fs-xs)', lineHeight: 1.5, color: 'var(--aui-c-text-muted)', background: 'var(--aui-c-surface-sunken)', borderBottom: 'var(--aui-bw) solid var(--aui-c-divider)' }}>
      {DEMO_LABEL[lang]}
    </p>
  );
}

/**
 * Sample pictures, all drawn from Articon icons and simple cut shapes: no stock photos, no grey hills.
 *  <Toy>    one or more solid icons with a thick cut edge, standing on a floor (products, places, food, covers)
 *  face()   a drawn person as a data URL, for avatars and portraits
 * Colours are the theme's roles, so a palette or a brand recolours every picture.
 */
type Ink = 'brand' | 'accent' | 'accent2' | 'text' | 'surface' | 'canvas' | 'soft' | 'mint' | 'pink' | 'sky';
const INK: Record<Ink, string> = {
  brand: 'var(--aui-c-brand)', accent: 'var(--aui-c-accent)', accent2: 'var(--aui-c-accent2)', text: 'var(--aui-c-text)', surface: 'var(--aui-c-surface-elevated)', canvas: 'var(--aui-c-canvas)',
  soft: 'color-mix(in oklab, var(--aui-c-surface) 78%, var(--aui-c-brand))',
  mint: 'color-mix(in oklab, var(--aui-c-surface) 60%, oklch(0.8 0.14 165))', pink: 'color-mix(in oklab, var(--aui-c-surface) 45%, oklch(0.78 0.15 350))', sky: 'color-mix(in oklab, var(--aui-c-surface) 45%, oklch(0.78 0.12 235))',
};
export interface ToyPart { icon: ComponentType<any>; ink?: Ink; /** Width in % of the picture's short side. */ size?: number; /** Centre, in % of the picture. */ x?: number; y?: number; tilt?: number; shade?: boolean; variant?: string }
export interface ToyProps { parts: ToyPart[]; ground?: Ink; /** Height of the wall in %; 100 = no floor. */ sky?: number; ratio?: string; label?: string; className?: string; style?: CSSProperties }

export function Toy({ parts, ground = 'brand', sky = 72, ratio, label, className, style }: ToyProps) {
  return (
    <span className={'aui-toy' + (className ? ' ' + className : '')} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}
      style={{ aspectRatio: ratio, '--ground': INK[ground], '--sky': `${sky}%`, ...style } as CSSProperties}>
      {parts.map((p, i) => {
        const v = { '--toy': INK[p.ink ?? 'accent'], '--w': `${p.size ?? 58}cqmin`, '--x': `${p.x ?? 50}%`, '--y': `${p.y ?? 50}%`, '--tilt': `${p.tilt ?? 0}deg` } as CSSProperties;
        const C = p.icon;
        return [p.shade !== false && sky < 100 ? <span key={'s' + i} className="aui-toy__shade" style={v} /> : null, <C key={i} variant={p.variant ?? 'solid'} size={24} animate="none" sound={false} style={v} />];
      })}
    </span>
  );
}

// ── people ────────────────────────────────────────────────────────────────────────────────────────────────────────────
export interface Look { skin: 0 | 1 | 2 | 3 | 4; hair: 'bob' | 'crop' | 'bun' | 'curls' | 'long' | 'scarf' | 'cap' | 'quiff' | 'bald'; ink?: string; shirt?: string; ground?: string; glasses?: boolean; beard?: boolean }
const SKIN = ['#FFD9BF', '#F2BC94', '#D79A6B', '#A96C43', '#744529'];
const SHADE = ['#F2B898', '#DB9C70', '#B87A4C', '#87522F', '#58331D'];
export function face({ skin, hair, ink = '#1B1D2A', shirt = '#1D4ED8', ground = '#F2C811', glasses, beard }: Look): string {
  const s = SKIN[skin], d = SHADE[skin], L = `fill="none" stroke="#1B1D2A" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"`;
  const back: Record<string, string> = {
    bob: `<path d="M21 46C19 20 34 9 48 9s29 11 27 37l1 19c-5 4-11 4-14 1H34c-3 3-9 3-14-1z" fill="${ink}"/>`,
    long: `<path d="M20 47C18 19 33 8 48 8s30 11 28 39l4 41H16z" fill="${ink}"/>`,
    bun: `<circle cx="48" cy="11" r="10.5" fill="${ink}"/><path d="M23 45C21 24 34 14 48 14s27 10 25 31z" fill="${ink}"/>`,
    curls: `<g fill="${ink}"><circle cx="30" cy="26" r="12"/><circle cx="44" cy="17" r="12.5"/><circle cx="60" cy="20" r="12.5"/><circle cx="69" cy="33" r="11"/><circle cx="25" cy="39" r="10"/><circle cx="72" cy="45" r="8.5"/><circle cx="23" cy="50" r="7.5"/></g>`,
    scarf: `<path d="M48 7C28 7 19 23 20 45c1 18 3 28-6 43h68c-9-15-7-25-6-43C77 23 68 7 48 7z" fill="${ink}"/>`,
  };
  const front: Record<string, string> = {
    bob: `<path d="M26 45c1-13 6-17 13-19 9 7 20 8 29 5 2 3 3 8 3 14 4-22-7-33-23-33S23 23 26 45z" fill="${ink}"/>`,
    long: `<path d="M26 46c2-13 10-19 22-27 4 11 13 18 22 27 4-24-8-34-22-34S22 23 26 46z" fill="${ink}"/>`,
    bun: `<path d="M27 39c4-7 12-13 21-13s17 6 21 13c2-15-8-23-21-23s-23 8-21 23z" fill="${ink}"/>`,
    crop: `<path d="M26 43c-3-19 8-29 22-29s25 10 22 29c-2-6-3-10-6-13-9 2-23 2-32 0-3 3-4 7-6 13z" fill="${ink}"/>`,
    quiff: `<path d="M26 42c-2-7-2-13 1-18-1-6 5-12 13-12 9-5 27-3 29 9 4 5 3 13 1 21-2-6-3-9-6-12-10 1-19-1-26-5-4 5-9 8-12 17z" fill="${ink}"/>`,
    curls: `<g fill="${ink}"><circle cx="34" cy="28" r="8"/><circle cx="47" cy="24" r="8.5"/><circle cx="60" cy="28" r="8"/></g>`,
    cap: `<path d="M25 36c0-16 10-25 23-25s23 9 23 25z" fill="${ink}"/><path d="M23 36h44c9 0 15 2 18 6-10 2-52 2-62 0z" fill="${ink}"/>`,
    scarf: `<path d="M27 47c-1-14 8-24 21-24s22 10 21 24c5-19-4-33-21-33S22 28 27 47z" fill="${ink}"/>`,
    bald: '',
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="${ground}"/>${back[hair] ?? ''}`
    + (hair === 'scarf' ? '' : `<path d="M10 98c2-19 15-26 38-26s36 7 38 26z" fill="${shirt}"/>`)
    + `<path d="M39 62h18v11c0 5-4 8-9 8s-9-3-9-8z" fill="${d}"/>` + (hair === 'scarf' ? '' : `<circle cx="25.500" cy="47" r="5" fill="${d}"/><circle cx="70.500" cy="47" r="5" fill="${d}"/>`)
    + `<path d="M26 40c0-14 9-20 22-20s22 6 22 20c0 18-9 31-22 31S26 58 26 40z" fill="${s}"/>`
    + (beard ? `<path d="M26 44c3 6 7 8 10 8 4-3 20-3 24 0 3 0 7-2 10-8 0 18-9 30-22 30S26 62 26 44z" fill="${ink}"/><path d="M40 58c5 4 11 4 16 0" fill="none" stroke="${s}" stroke-width="3.400" stroke-linecap="round"/>` : `<path d="M40 58c4 5 12 5 16 0" ${L}/>`)
    + (hair === 'scarf' ? `<path d="M22 58c5 14 15 20 26 20s21-6 26-20c3 12 6 20 12 30H10c6-10 9-18 12-30z" fill="${ink}"/>` : '')
    + front[hair] + `<circle cx="39" cy="44" r="2.9" fill="#1B1D2A"/><circle cx="57" cy="44" r="2.9" fill="#1B1D2A"/><path d="M48 45.500v5.500" fill="none" stroke="${d}" stroke-width="3.400" stroke-linecap="round"/>`
    + (glasses ? `<g ${L}><rect x="30" y="37" width="15" height="13.500" rx="6"/><rect x="51" y="37" width="15" height="13.500" rx="6"/><path d="M45 43h6"/></g>` : '')
    + `</svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}
