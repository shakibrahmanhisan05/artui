import type { El, IconDef, PartDef, Variant } from './types';

export interface RenderOptions {
  variant?: Variant;
  /** Unique per rendered instance; prefixes mask/gradient ids. */
  uid?: string;
  /** Rendered pixel size; drives optical stroke weight and small-size simplification. */
  size?: number;
  strokeWidth?: number;
}

/** Optical stroke table: thicker at 16 px, lighter at 48 px so the ink weight reads consistently. */
export function opticalStroke(size = 24): number {
  if (size <= 16) return 2;
  if (size <= 20) return 1.85;
  if (size <= 24) return 1.75;
  if (size <= 32) return 1.6;
  return 1.5;
}

const SMALL_MAX = 18;
const MASK_BOX = 'x="-24" y="-24" width="72" height="72"';

function hasRole(parts: PartDef[], r: El['r']): boolean {
  return parts.some((p) => p.els.some((e) => e.r === r) || (p.kids ? hasRole(p.kids, r) : false));
}
function hasDetailsDeep(p: PartDef): boolean {
  return p.els.some((e) => e.r === 'd') || (p.kids ?? []).some(hasDetailsDeep);
}

/** Inner markup (everything inside <svg>). Pure and deterministic → SSR/hydration safe. */
export function renderInner(def: IconDef, o: RenderOptions = {}): string {
  const v: Variant = o.variant ?? 'outline';
  const uid = o.uid ?? 'ac';
  const small = (o.size ?? 24) <= SMALL_MAX;
  const filled = v === 'solid' || v === 'tonal';
  const anyShape = hasRole(def.parts, 's');
  // Tonal: secondary (line/dot) elements of the object take the second tone; modifiers stay full strength.
  const toneAll = v === 'tonal' && anyShape ? ' opacity=".5"' : '';
  const defs: string[] = [];
  let maskN = 0;

  const shapeAttr =
    v === 'solid' || v === 'tonal'
      ? ' fill="currentColor"'
      : v === 'duotone'
        ? ' style="fill:var(--ac-accent,currentColor);fill-opacity:var(--ac-accent-opacity,.3)"'
        : v === 'glass'
          ? ` fill="url(#${uid}-g)"`
          : '';

  const vis = (p: PartDef) => p.els.filter((e) => !(small && e.x));
  const pl = (p: PartDef) => (p.dr ? ' pathLength="1"' : '');

  const detailTree = (p: PartDef, self: boolean): string => {
    const ds = vis(p)
      .filter((e) => e.r === 'd')
      .map((e) => `<path d="${e.d}"${pl(p)}/>`)
      .join('');
    const kids = (p.kids ?? []).map((k) => `<g data-p="${k.id}">${detailTree(k, false)}</g>`).join('');
    return self ? `<g data-ps="${p.id}">${ds}</g>${kids}` : ds + kids;
  };

  const part = (p: PartDef, mod = false): string => {
    const tone2 = mod ? '' : toneAll;
    const els = vis(p);
    const S = els.filter((e) => e.r === 's');
    const D = els.filter((e) => e.r === 'd');
    const L = els.filter((e) => e.r === 'l');
    const F = els.filter((e) => e.r === 'f');
    const a = pl(p);
    let out = `<g data-p="${p.id}">`;
    if (S.length) {
      const shapes = S.map((e) => `<path d="${e.d}"${a}/>`).join('');
      if (filled && hasDetailsDeep(p)) {
        const mid = `${uid}-m${maskN++}`;
        defs.push(
          `<mask id="${mid}" maskUnits="userSpaceOnUse" ${MASK_BOX}><rect ${MASK_BOX} fill="#fff"/><g fill="none" stroke="#000">${detailTree(p, true)}</g></mask>`,
        );
        out += `<g mask="url(#${mid})"${shapeAttr}>${shapes}</g>`;
      } else out += shapeAttr ? `<g${shapeAttr}>${shapes}</g>` : shapes;
    }
    if (!filled) for (const e of D) out += `<path d="${e.d}"${a}/>`;
    if (L.length) {
      const ls = L.map((e) => `<path d="${e.d}"${a}/>`).join('');
      out += tone2 ? `<g${tone2}>${ls}</g>` : ls;
    }
    for (const e of F) out += `<path d="${e.d}" fill="currentColor"${tone2}${a}/>`;
    for (const k of p.kids ?? []) out += part(k, mod);
    return out + '</g>';
  };

  let body = '';
  if (def.cut) {
    const cid = `${uid}-c`;
    const link = def.cut.link;
    const linkPl = link && findPartR(def.parts, link)?.dr ? ' pathLength="1"' : '';
    const cutEls = def.cut.els
      .map(([d, mode, extra]) => {
        if (mode === 'f') return `<path d="${d}" fill="#000" stroke="none"/>`;
        const path = `<path d="${d}" fill="none" stroke="#000" stroke-width="${+(strokeOf(o) + (extra ?? 2.5)).toFixed(3)}"${linkPl}/>`;
        return link ? `<g data-p="${link}">${path}</g>` : path;
      })
      .join('');
    defs.push(`<mask id="${cid}" maskUnits="userSpaceOnUse" ${MASK_BOX}><rect ${MASK_BOX} fill="#fff"/>${cutEls}</mask>`);
    const inCut = def.parts.filter((p) => def.cut!.ids.includes(p.id)).map((p) => part(p)).join('');
    const shifted = def.cut.shift ? `<g transform="${def.cut.shift}">${inCut}</g>` : inCut;
    body += `<g mask="url(#${cid})">${shifted}</g>`;
    body += def.parts.filter((p) => !def.cut!.ids.includes(p.id)).map((p) => part(p, true)).join('');
  } else body = def.parts.map((p) => part(p)).join('');

  if (v === 'glass' && anyShape)
    defs.unshift(
      `<linearGradient id="${uid}-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".5"/><stop offset=".55" stop-color="currentColor" stop-opacity=".16"/><stop offset="1" stop-color="currentColor" stop-opacity=".07"/></linearGradient>`,
    );
  return (defs.length ? `<defs>${defs.join('')}</defs>` : '') + body;
}

function findPartR(parts: PartDef[], id: string): PartDef | undefined {
  for (const q of parts) {
    if (q.id === id) return q;
    const k = q.kids && findPartR(q.kids, id);
    if (k) return k;
  }
}

function strokeOf(o: RenderOptions) {
  return o.strokeWidth ?? opticalStroke(o.size ?? 24);
}

export interface SvgOptions extends RenderOptions {
  label?: string;
  className?: string;
}

/** Full standalone <svg> string (plain-SVG / server output). */
export function renderSVG(def: IconDef, o: SvgOptions = {}): string {
  const size = o.size ?? 24;
  const sw = strokeOf(o);
  const a11y = o.label ? `role="img" aria-label="${esc(o.label)}"` : 'aria-hidden="true"';
  const cls = `ac ac-${def.name}${o.className ? ' ' + esc(o.className) : ''}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" class="${cls}" data-ac="${def.name}" data-variant="${o.variant ?? 'outline'}" focusable="false" ${a11y}>${renderInner(def, o)}</svg>`;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
