/**
 * Composition grammar: a Base (object or container) + a Glyph modifier.
 *  inner  → glyph sits inside the container's shape (knocked out in solid/tonal)
 *  corner → glyph sits at the bottom-right badge position with a clearance cut; base may shift
 *  dotted → status dot at top-right with clearance cut
 *  off    → disabled slash with knockout gap
 * Motion = base acknowledgment (base-specific) + glyph motion (glyph-specific), staggered.
 */
import type { PartDef, SoundEv, Track, Voice } from '../core/types';
import { GLYPHS, glyphSpec, tp, type GlyphName, type Glyph } from './glyphs';
import { circle, clone, e, icon, k, p, snd, t, type AuthorSpec } from './kit';

export interface Beat {
  concept: string;
  tracks: Track[];
  sound: SoundEv[];
}
export interface Base {
  parts: PartDef[];
  /** Part that inner glyphs attach to (must own the containing shape). */
  root: string;
  /** Full motion for the plain icon. */
  act: Beat;
  /** Subtle acknowledgment used when combined with a modifier (defaults to none). */
  ack?: Beat;
  /** Inner glyph slot: centre + half-size. */
  slot?: [number, number, number];
  /** Static transform applied to the base when a corner badge is present. */
  badgeShift?: string;
  trigger?: 'hover' | 'click';
  family?: string;
  tags?: string[];
}

export const NONE: Beat = { concept: '', tracks: [], sound: [] };

/** Register the plain base icon. */
export function plain(name: string, b: Base, extra: Partial<AuthorSpec> = {}) {
  icon(name, {
    parts: clone(b.parts),
    concept: b.act.concept,
    tracks: clone(b.act.tracks),
    sound: clone(b.act.sound),
    trigger: b.trigger,
    family: b.family,
    tags: b.tags,
    ...extra,
  });
}

function attachKid(parts: PartDef[], rootId: string, kid: PartDef): PartDef[] {
  const out = clone(parts);
  const visit = (ps: PartDef[]): boolean => {
    for (const q of ps) {
      if (q.id === rootId) {
        q.kids = [...(q.kids ?? []), kid];
        return true;
      }
      if (q.kids && visit(q.kids)) return true;
    }
    return false;
  };
  if (!visit(out)) throw new Error('attachKid: no root ' + rootId);
  return out;
}

function glyphPart(id: string, g: GlyphName, cx: number, cy: number, s: number, inner: boolean): PartDef {
  if (g === 'clock') {
    const ring = tp(GLYPHS.clock.lines[0], cx, cy, s);
    const hand = tp(GLYPHS.clock.lines[1], cx, cy, s);
    return p(id, [cx, cy], inner ? { d: ring } : { l: ring }, [p(id + 'h', [cx, cy], inner ? { d: hand } : { l: hand })]);
  }
  return p(id, [cx, cy], glyphSpec(g, cx, cy, s, inner));
}
function glyphMotion(id: string, g: GlyphName, at: number): Track[] {
  if (g === 'clock') return [{ ...t(id + 'h', at, e(620, { r: 360 }, 'inOut')), sym: 360 }];
  return (GLYPHS[g] as Glyph).motion(id, at);
}
function glyphSound(id: string, g: GlyphName, at: number): SoundEv[] {
  if (g === 'clock') return [snd('tick', `${id}h:0-300`, { f: 2800, d: 35, g: 0.3 }), snd('tick', `${id}h:0-20`, { f: 2500, d: 45, g: 0.34 })];
  return (GLYPHS[g] as Glyph).sound(id, at);
}

const join = (...c: string[]) => c.filter(Boolean).join(' ');

/** Glyph inside the container shape. */
export function inner(name: string, b: Base, g: GlyphName, o: { slot?: [number, number, number]; delay?: number; concept?: string; tags?: string[] } = {}) {
  const [cx, cy, s] = o.slot ?? b.slot ?? [12, 12, 3.6];
  const ack = b.ack ?? NONE;
  const at = o.delay ?? (ack.tracks.length ? 90 : 0);
  // Knock-out details need a filled shape on the root (or an ancestor); otherwise draw the glyph as positive lines.
  const rootHasShape = (() => {
    const find = (ps: PartDef[], chain: PartDef[]): PartDef[] | null => {
      for (const q of ps) {
        if (q.id === b.root) return [...chain, q];
        const r = q.kids && find(q.kids, [...chain, q]);
        if (r) return r;
      }
      return null;
    };
    return (find(b.parts, []) ?? []).some((q) => q.els.some((el) => el.r === 's'));
  })();
  icon(name, {
    parts: attachKid(b.parts, b.root, glyphPart('g', g, cx, cy, s, rootHasShape)),
    concept: o.concept ?? join((GLYPHS[g] as Glyph).concept, ack.concept),
    tracks: [...clone(ack.tracks), ...glyphMotion('g', g, at)],
    sound: [...clone(ack.sound), ...glyphSound('g', g, at)],
    trigger: b.trigger,
    family: b.family,
    tags: o.tags ?? b.tags,
  });
}

export const BADGE = { cx: 18, cy: 18, s: 2.9, cut: 5.6 };

/** Glyph as a corner badge (bottom-right) with clearance cut. */
export function corner(name: string, b: Base, g: GlyphName, o: { at?: [number, number]; s?: number; cut?: number; concept?: string; shift?: string | null; tags?: string[] } = {}) {
  const [cx, cy] = o.at ?? [BADGE.cx, BADGE.cy];
  const s = o.s ?? BADGE.s;
  const ack = b.ack ?? NONE;
  const ids = b.parts.map((q) => q.id);
  const shift = o.shift === null ? undefined : (o.shift ?? b.badgeShift);
  icon(name, {
    parts: [...clone(b.parts), glyphPart('mod', g, cx, cy, s, false)],
    cut: { els: [[circle(cx, cy, o.cut ?? BADGE.cut), 'f']], ids, ...(shift ? { shift } : {}) },
    concept: o.concept ?? join((GLYPHS[g] as Glyph).concept, ack.concept),
    tracks: [...clone(ack.tracks), ...glyphMotion('mod', g, ack.tracks.length ? 90 : 0)],
    sound: [...clone(ack.sound), ...glyphSound('mod', g, ack.tracks.length ? 90 : 0)],
    trigger: b.trigger,
    family: b.family,
    tags: o.tags ?? b.tags,
  });
}

/** Status dot at the top-right with clearance. */
export function dotted(name: string, b: Base, o: { at?: [number, number]; r?: number; concept?: string } = {}) {
  const [cx, cy] = o.at ?? [18.5, 5.5];
  const r = o.r ?? 2.6;
  const ack = b.ack ?? NONE;
  icon(name, {
    parts: [...clone(b.parts), p('dot', [cx, cy], { f: circle(cx, cy, r) })],
    cut: { els: [[circle(cx, cy, r + 2.3), 'f']], ids: b.parts.map((q) => q.id) },
    concept: o.concept ?? join('Status dot pops in from small and settles.', ack.concept),
    tracks: [...clone(ack.tracks), t('dot', 120, e(80, { s: 0.3 }, 'in'), k(420, 12))],
    sound: [...clone(ack.sound), snd('pop', 'dot:0+20', { f: 820, f2: 1300, d: 50, g: 0.35 })],
    trigger: b.trigger,
    family: b.family,
    tags: b.tags,
  });
}

/** Disabled state: diagonal slash with a knockout gap; slash draws in, base acknowledges. */
export function off(name: string, b: Base, o: { concept?: string; voice?: Voice; flip?: boolean; tags?: string[] } = {}) {
  const d = o.flip ? 'M21 3L3 21' : 'M3 3L21 21';
  const ack = b.ack ?? NONE;
  icon(name, {
    parts: [...clone(b.parts), p('off', [12, 12], { l: d })],
    cut: { els: [[d, 's', 2.6]], ids: b.parts.map((q) => q.id), link: 'off' },
    concept: o.concept ?? join('Disable slash draws across with a knockout gap; the object settles still.', ack.concept),
    tracks: [...clone(ack.tracks), t('off', 0, e(80, { draw: 0 }, 'in'), e(300, {}, 'out'))],
    sound: [...clone(ack.sound), snd(o.voice ?? 'click', 'off:1-30', { f: 1500, g: 0.35 }), snd('rubber', 'off:1', { f: 120, d: 70, g: 0.25 })],
    trigger: b.trigger,
    family: b.family,
    tags: o.tags ?? b.tags,
  });
}
