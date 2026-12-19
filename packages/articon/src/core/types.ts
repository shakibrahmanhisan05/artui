/**
 * Articon — core types.
 *
 * Element roles drive every visual variant from one geometry:
 *  s  shape   closed body. Outline: stroked. Solid/tonal: filled. Duotone: accent fill. Glass: gradient fill.
 *  l  line    open stroke, always stroked (handles, rays, wheels' spokes, badge glyphs).
 *  d  detail  inner detail lying on a shape. Stroked in outline/duotone/glass, knocked out of the fill in solid/tonal.
 *  f  fill    small filled mark (status dot, pupil) — filled in every variant.
 */
export type Role = 's' | 'l' | 'd' | 'f';

/** One path element. `x` = optical detail hidden at <= 18px. */
export interface El {
  r: Role;
  d: string;
  x?: 1;
}

export interface PartDef {
  id: string;
  /** Pivot / transform origin in viewBox units. */
  o: [number, number];
  els: El[];
  kids?: PartDef[];
  /** Set by the compiler when a track animates `draw` on this part (adds pathLength="1"). */
  dr?: 1;
}

/** Animatable properties. Rest state = all zero, scale 1, draw 1, opacity 1. */
export interface Props {
  x?: number; // translate x (viewBox units)
  y?: number; // translate y
  r?: number; // rotate (deg)
  s?: number; // uniform scale
  sx?: number;
  sy?: number;
  draw?: number; // stroke reveal 0..1
  o?: number; // opacity 0..1
}

export type Ease = 'out' | 'in' | 'inOut' | 'mech' | 'lin' | 'snap';

/** Eased segment (has `ms`) or spring segment (has `k`). `to` defaults to rest. */
export interface Seg {
  ms?: number;
  e?: Ease;
  k?: number; // stiffness
  c?: number; // damping
  to?: Props;
}

export interface Track {
  p: string; // part id
  at?: number; // delay ms
  seq: Seg[];
  /** Rotational symmetry (deg): an end rotation that is a multiple of this is visually identical to rest.
   *  -1 = mirror symmetry: the part may end mirrored (sx = -1) because it is symmetric about its origin. */
  sym?: number;
}

export type Trigger = 'hover' | 'focus' | 'click';

export interface Motion {
  /** Default trigger recommended for this icon in UI. */
  trigger: 'hover' | 'click';
  concept: string;
  tracks: Track[];
  /** Total duration (ms), computed by the compiler. */
  dur?: number;
  /** When set, the icon is intentionally static and this explains why. */
  still?: string;
}

export type Voice =
  | 'tick' // small metallic tick (settings, keys, toggles)
  | 'glass' // bright glass tick (confirmation details)
  | 'metal' // ringing bell-like partials
  | 'wood' // dry wooden knock
  | 'rubber' // soft rubber contact / thump
  | 'paper' // paper flutter / page
  | 'air' // filtered-noise air movement (glide, upload)
  | 'digital' // restrained tones for system states (notes list)
  | 'click' // mechanical switch click
  | 'thud' // low weighty impact
  | 'pop' // soft bubble pop
  | 'drop' // water droplet blip
  | 'crackle' // flame crackle
  | 'spark' // electric spark
  | 'engine' // low motor hum
  | 'pluck' // plucked string
  | 'scratch'; // pen / pencil on paper

export interface SoundEv {
  v: Voice;
  /** ms from trigger, or a motion reference "part:segIndex" (end of that segment) resolved at build. */
  at: number | string;
  f?: number; // base frequency (Hz) or filter centre for noise voices
  f2?: number; // end frequency for sweeps
  d?: number; // duration ms
  g?: number; // relative gain 0..1
  pan?: number | [number, number];
  n?: number[]; // note list (digital) as semitone offsets from f
}

export interface CutDef {
  /** Paths painted black into the cut mask: [d, 'f' fill | 's' stroke, strokeWidth?] */
  els: [string, 'f' | 's', number?][];
  /** Root part ids that live inside the cut group. */
  ids: string[];
  /** Static transform applied to cut parts (e.g. shift base left to make room for a badge). */
  shift?: string;
  /** Part whose `draw` animation also drives the stroke cuts (so a slash's gap draws with the slash). */
  link?: string;
}

export interface IconDef {
  name: string;
  parts: PartDef[];
  cut?: CutDef;
  motion: Motion;
  sound: SoundEv[];
}

export type Variant = 'outline' | 'solid' | 'duotone' | 'tonal' | 'glass';
export const VARIANTS: Variant[] = ['outline', 'solid', 'duotone', 'tonal', 'glass'];

export interface IconMeta {
  name: string;
  displayName: string;
  component: string;
  categories: number[];
  aliases: string[];
  tags?: string[];
  /** 'lucide' = canonical Lucide name; 'extension' = concept Lucide lacks, drawn originally. */
  source: 'lucide' | 'extension';
  family?: string;
}
