/**
 * The 60-icon cross-browser sample (ENHANCE-ARTICON section 5). Deterministic: same build, same list.
 *
 * Strata, in order of priority:
 *  1. modifier grammar: 6 icons each of inner glyph, corner badge, status dot and off-slash;
 *  2. mask cases that matter for solid/tonal and for cut masks: a mask whose content is animated
 *     (detail mask over an animated part, cut mask linked to a drawing part, shifted cut group);
 *  3. one icon from every one of the 23 catalogue categories not yet covered ("family" in the
 *     brief; the registry's finer `family` field has 140+ values, too many for 60 icons).
 * Every pick is tagged with the reasons it was chosen so the report can show coverage.
 */
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(import.meta.dirname, '../..');
const SAMPLE_SIZE = 60;

interface P { id: string; els: { r: string }[]; kids?: P[] }
interface Def { name: string; parts: P[]; cut?: { ids: string[]; shift?: string; link?: string }; motion: { tracks: { p: string; seq: { to?: Record<string, number> }[] }[] } }
interface Meta { name: string; categories: number[]; family?: string }
export interface SampleIcon { name: string; why: string[] }

const fnv = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  return h;
};

/** Which modifier function authored each icon, by scanning the sources (the registry does not record it). */
function modifierKinds(): Map<string, string> {
  const out = new Map<string, string>();
  const dir = path.join(ROOT, 'src/defs');
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.ts')) continue;
    for (const m of fs.readFileSync(path.join(dir, f), 'utf8').matchAll(/\b(inner|corner|dotted|off)\(\s*'([^']+)'/g)) out.set(m[2], m[1]);
  }
  return out;
}

const partIds = (ps: P[]): string[] => ps.flatMap((p) => [p.id, ...partIds(p.kids ?? [])]);
const hasDetail = (p: P): boolean => p.els.some((e) => e.r === 'd') || (p.kids ?? []).some(hasDetail);
const find = (ps: P[], id: string): P | undefined => {
  for (const p of ps) {
    if (p.id === id) return p;
    const k = find(p.kids ?? [], id);
    if (k) return k;
  }
};

/** Features of a def that put animated content inside a mask in some variant. */
export function maskCases(d: Def): string[] {
  const animated = new Set(d.motion.tracks.map((t) => t.p));
  const why: string[] = [];
  const drawn = new Set(d.motion.tracks.filter((t) => t.seq.some((s) => s.to && 'draw' in s.to)).map((t) => t.p));
  // Solid/tonal detail mask: a part with a shape and details; masks contain the detail parts, which may move.
  const visit = (ps: P[]) => {
    for (const p of ps) {
      if (p.els.some((e) => e.r === 's') && hasDetail(p)) {
        const inside = partIds([p]);
        if (inside.some((id) => animated.has(id))) why.push(inside.some((id) => drawn.has(id)) ? 'detail-mask+draw' : 'detail-mask+motion');
        if ((p.kids ?? []).some((k) => hasDetail(k) && animated.has(k.id))) why.push('detail-mask+animated-kid');
      }
      visit(p.kids ?? []);
    }
  };
  visit(d.parts);
  if (d.cut) {
    why.push('cut-mask');
    if (d.cut.link && drawn.has(d.cut.link)) why.push('cut-mask+linked-draw');
    if (d.cut.shift) why.push('cut-shift');
    if (d.cut.ids.some((id) => find(d.parts, id) && partIds([find(d.parts, id)!]).some((x) => animated.has(x)))) why.push('cut-group-animated');
  }
  return [...new Set(why)];
}

export function pickSample(): SampleIcon[] {
  const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'out/gallery-data.json'), 'utf8')) as { icons: { def: Def; meta: Meta }[] };
  const mods = modifierKinds();
  const info = data.icons
    .map(({ def, meta }) => ({ name: def.name, mod: mods.get(def.name), masks: maskCases(def), cats: meta.categories, family: meta.family ?? '' }))
    .sort((a, b) => fnv(a.name) - fnv(b.name));
  const picked = new Map<string, string[]>();
  const add = (name: string, why: string) => picked.set(name, [...(picked.get(name) ?? []), why]);
  const usedFamilies = new Set<string>();
  const take = (pred: (i: (typeof info)[number]) => boolean, n: number, why: string, preferMask = false) => {
    const cand = info.filter((i) => !picked.has(i.name) && pred(i));
    cand.sort((a, b) => Number(preferMask && b.masks.length > 0) - Number(preferMask && a.masks.length > 0) || Number(usedFamilies.has(a.family)) - Number(usedFamilies.has(b.family)));
    let c = 0;
    for (const i of cand) {
      if (c >= n) break;
      if (usedFamilies.has(i.family) && cand.some((o) => !usedFamilies.has(o.family) && !picked.has(o.name))) continue;
      add(i.name, why);
      usedFamilies.add(i.family);
      c++;
    }
  };
  for (const k of ['inner', 'corner', 'dotted', 'off']) take((i) => i.mod === k, 6, `modifier:${k}`, true);
  for (const m of ['detail-mask+animated-kid', 'detail-mask+draw', 'cut-mask+linked-draw', 'cut-shift', 'cut-group-animated', 'detail-mask+motion'])
    take((i) => !i.mod && i.masks.includes(m), 2, `mask:${m}`);
  const cats = new Set<number>();
  for (const i of info) if (picked.has(i.name)) i.cats.forEach((c) => cats.add(c));
  // Fill: always the first uncovered category, then any, until the sample is full.
  const allCats = [...new Set(info.flatMap((i) => i.cats))].sort((a, b) => a - b);
  for (const c of allCats) {
    if (picked.size >= SAMPLE_SIZE) break;
    if (cats.has(c)) continue;
    const i = info.find((x) => !picked.has(x.name) && !x.mod && x.cats.includes(c));
    if (i) { add(i.name, `category:${c}`); i.cats.forEach((y) => cats.add(y)); }
  }
  for (const i of info) {
    if (picked.size >= SAMPLE_SIZE) break;
    if (!picked.has(i.name) && !i.mod && !usedFamilies.has(i.family)) { add(i.name, 'family-spread'); usedFamilies.add(i.family); }
  }
  const masksOf = new Map(info.map((i) => [i.name, i.masks]));
  return [...picked]
    .slice(0, SAMPLE_SIZE)
    .map(([name, why]) => ({ name, why: [...new Set([...why, ...(masksOf.get(name) ?? []).map((m) => `has:${m}`)])] }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** Coverage of the sample: categories hit, modifier kinds, mask cases. Used by the report. */
export function sampleCoverage(sample: SampleIcon[]) {
  const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'out/gallery-data.json'), 'utf8')) as { icons: { def: Def; meta: Meta }[] };
  const by = new Map(data.icons.map((i) => [i.def.name, i]));
  const cats = new Set<number>();
  const allCats = new Set<number>(data.icons.flatMap((i) => i.meta.categories));
  const masks: Record<string, number> = {};
  const mods: Record<string, number> = {};
  const families = new Set<string>();
  for (const s of sample) {
    const i = by.get(s.name)!;
    i.meta.categories.forEach((c) => cats.add(c));
    families.add(i.meta.family ?? '');
    for (const m of maskCases(i.def)) masks[m] = (masks[m] ?? 0) + 1;
    for (const w of s.why) if (w.startsWith('modifier:')) mods[w.slice(9)] = (mods[w.slice(9)] ?? 0) + 1;
  }
  return { categories: `${cats.size}/${allCats.size}`, families: families.size, masks, mods };
}

if (process.argv[1] && import.meta.filename === path.resolve(process.argv[1])) {
  const s = pickSample();
  console.log(s.length, 'icons', JSON.stringify(sampleCoverage(s)));
}
