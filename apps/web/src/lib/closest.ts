// Close names for the 404 page (S-29) and the duplicate hint on the requests form (S-24). Names come from
// /data/names.json, built from the registry.
export interface Named { type: 'icon' | 'component' | 'palette'; name: string; href: string }

let names: Promise<Named[]> | undefined;
export function loadNames(): Promise<Named[]> {
  return (names ??= fetch('/data/names.json').then(async (r) => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const d = (await r.json()) as { icons: string[]; components: string[]; palettes: string[] };
    return [
      ...d.icons.map((name): Named => ({ type: 'icon', name, href: `/icons/${name}` })),
      ...d.components.map((name): Named => ({ type: 'component', name, href: `/components/${name}` })),
      ...d.palettes.map((name): Named => ({ type: 'palette', name, href: `/palettes/${name}` })),
    ];
  }).catch((e) => { names = undefined; throw e; }));
}

export function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length]!;
}

/** The `n` names nearest to `q`; ties keep the input order. */
export const closest = <T extends { name: string }>(q: string, list: readonly T[], n = 3): T[] =>
  list.map((x, i) => ({ x, i, d: distance(q, x.name) })).sort((a, b) => a.d - b.d || a.i - b.i).slice(0, n).map((r) => r.x);

const FILLER = new Set(['a', 'an', 'the', 'icon', 'icons', 'component', 'template', 'animated', 'please', 'for', 'of', 'with', 'and']);
const words = (s: string) => s.toLowerCase().replace(/([a-z])([A-Z])/g, '$1 $2').split(/[^\p{L}\p{N}\p{M}]+/u).filter((w) => w && !FILLER.has(w));
/** Same words in any order, or one typo away. "Bell icon" is `bell`; "shopping bag" is not `shopping-cart`. */
export function similar(title: string, name: string): boolean {
  const a = words(title).sort().join(' ');
  const b = words(name).sort().join(' ');
  if (!a || !b) return false;
  return a === b || (Math.min(a.length, b.length) >= 5 && distance(a, b) <= 1);
}
