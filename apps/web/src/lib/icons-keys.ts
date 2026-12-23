// Playing the icon keys (/icons, its category pages, the related keys on an icon page). The animations come in lazy
// packs, one per /icons section (/data/icon-packs/{id}.json), and the Articon runtime loads on the first hover or press;
// at most 12 icons move at once (PRESS-IT.md §4.4). Sound only when the visitor turned it on.
import { lowDataOn, readPrefs } from './prefs.ts';
import { reducedMotion } from './display.ts';
import type { IconVariant } from './icon-code.ts';
import type { IconDef } from './icons-live.ts';

type Live = typeof import('./icons-live.ts');
const MAX_MOVING = 12;
export const STROKE_VARIANTS: IconVariant[] = ['outline', 'duotone'];
/** Articon's optical stroke table, for the variants without a stroke control (same values as `opticalStroke`). */
export const optical = (size: number) => (size <= 16 ? 2 : size <= 20 ? 1.85 : size <= 24 ? 1.75 : size <= 32 ? 1.6 : 1.5);
export const sprite = (variant: IconVariant, name: string) => `<svg aria-hidden="true" focusable="false"><use href="/sprites/${variant}.svg#${name}"/></svg>`;
export const soundOn = () => readPrefs().sound === true;
export const calm = () => reducedMotion() || lowDataOn();

let liveP: Promise<Live | null> | undefined;
export const live = () => (liveP ??= import('./icons-live.ts').catch(() => { liveP = undefined; return null; }));
const packs = new Map<string, Promise<Record<string, IconDef> | null>>();
function pack(id: string): Promise<Record<string, IconDef> | null> {
  if (!packs.has(id)) {
    packs.set(id, fetch(`/data/icon-packs/${id}.json`).then((r) => (r.ok ? (r.json() as Promise<Record<string, IconDef>>) : null))
      .catch(() => { packs.delete(id); return null; }));
  }
  return packs.get(id)!;
}
/** The definition behind a key (`data-n` name, `data-p` pack). */
export const defOf = async (key: HTMLElement) => (await pack(key.dataset.p!))?.[key.dataset.n!] ?? null;

export interface Look { variant: IconVariant; size: number; strokeWidth: number }
/** Plays keys; `look()` gives the current variant, size and stroke (a key re-mounts when they change). */
export function keyPlayer(look: () => Look) {
  const mounted = new Map<Element, { sig: string; icon: { play: () => void } }>();
  let moving = 0;
  return {
    forget: (host: Element) => mounted.delete(host),
    async play(key: HTMLElement, withSound: boolean): Promise<void> {
      const [m, def] = await Promise.all([live(), defOf(key)]);
      if (!m || !def) return;
      if (withSound && soundOn()) m.playSound(def.sound, key);
      if (calm() || moving >= MAX_MOVING) return;
      const host = key.querySelector('.ik__g')!;
      const l = look();
      const sig = `${l.variant}|${l.size}|${l.strokeWidth}`;
      let h = mounted.get(host);
      if (!h || h.sig !== sig) {
        h = { sig, icon: m.mount(host as HTMLElement, def, { ...l, animate: 'none', sound: false }) };
        mounted.set(host, h);
      }
      moving++;
      h.icon.play();
      window.setTimeout(() => { moving--; }, Math.max(400, def.motion?.dur ?? 900));
    },
  };
}

/** Hover (a mouse) and keyboard focus play the keys inside `root`. */
export function hoverPlay(root: HTMLElement, player: ReturnType<typeof keyPlayer>): void {
  let hovered: Element | null = null;
  root.addEventListener('pointerover', (e) => {
    void live();
    if (e.pointerType !== 'mouse') return;
    const key = (e.target as Element).closest<HTMLElement>('.ik');
    if (key === hovered) return;
    hovered = key;
    if (key) void player.play(key, true);
  });
  root.addEventListener('pointerleave', () => { hovered = null; });
  root.addEventListener('focusin', (e) => {
    const key = (e.target as Element).closest<HTMLElement>('.ik');
    if (key && key.matches(':focus-visible')) void player.play(key, true);
  });
}
