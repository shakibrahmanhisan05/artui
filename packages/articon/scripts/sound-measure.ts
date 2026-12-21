/**
 * Objective sound pass (ENHANCE-ARTICON section 6). Claude cannot listen, so every icon's sound is rendered
 * through an OfflineAudioContext in headless Chromium using the shipped audio graph, and measured: sample peak
 * (dBFS), loudness (LUFS, BS.1770 K-weighted, 400 ms and 100 ms windows), duration and spectral centroid.
 *
 *   tsx scripts/sound-measure.ts            measure the authored gains, trim outliers, write the reports
 *   tsx scripts/sound-measure.ts --verify   re-measure the compiled output (out/gallery-data.json) and compare
 *
 * Outliers are icons more than 3 LU (100 ms window) from the median of their dominant voice. Their gains get a per-icon trim
 * (src/data/sound-trim.json, applied at build time) that moves them to the median. Trims are measured again
 * until they land within 1 LU. Nothing here says a sound is "good": that needs a human listening pass.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { chromium } from '@playwright/test';
import '../src/defs/index';
import { registry } from '../src/author/kit';
import { compileIcon } from '../src/author/compile';
import { applyTrim, GAIN_CAP } from '../src/author/soundTrim';
import { VOICE_NAMES } from '../src/core/audio';
import type { SoundEv, Voice } from '../src/core/types';
import type { SoundMetrics } from './lib/loudness';
import { VOICE_INFO } from './lib/voices';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'qa/out/sound');
const VOLUME = 0.6; // library default (getConfig().sound.volume)
const SPATIAL = true; // library default
const OUTLIER_LU = 3; // brief: flag icons more than +-3 LU from their voice's median
const SETTLE_LU = 1; // normalise outliers to within this of the median
const MIN_GROUP = 5; // a voice group needs this many icons for its median to mean anything
const MAX_TRIM_DB = 12;

type Measure = (e: SoundEv[], o: { volume: number; spatial: boolean; seed: number }) => Promise<SoundMetrics>;
const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0), 2166136261);
const median = (a: number[]) => { const s = [...a].sort((x, y) => x - y); const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r1 = (v: number) => Math.round(v * 10) / 10;

/** Voice that carries the sound: highest total relative gain over its events; ties go to the earliest event. */
export function dominantVoice(events: SoundEv[]): Voice {
  const w = new Map<Voice, number>();
  for (const e of events) w.set(e.v, (w.get(e.v) ?? 0) + (e.g ?? 0.5));
  let best = events[0].v, bw = -1;
  for (const e of events) if ((w.get(e.v) ?? 0) > bw + 1e-9) { best = e.v; bw = w.get(e.v)!; }
  return best;
}

async function openPage() {
  fs.mkdirSync(OUT, { recursive: true });
  await build({ entryPoints: [path.join(ROOT, 'scripts/lib/sound-page.ts')], bundle: true, format: 'iife', outfile: path.join(OUT, 'measure.js'), target: 'es2020', logLevel: 'error' });
  fs.writeFileSync(path.join(OUT, 'measure.html'), '<!doctype html><meta charset="utf-8"><title>sound measure</title><script src="measure.js"></script>');
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto(pathToFileURL(path.join(OUT, 'measure.html')).href);
  await page.waitForFunction(() => (window as any).__soundReady === true);
  const measure: Measure = (events, o) => page.evaluate(([e, opt]) => (window as any).measureSound(e, opt), [events, o] as const);
  return { browser, measure, version: browser.version() };
}

async function measureAll(measure: Measure, items: { name: string; events: SoundEv[] }[]) {
  const out = new Map<string, SoundMetrics>();
  for (let i = 0; i < items.length; i += 24)
    await Promise.all(items.slice(i, i + 24).map(async (it) => out.set(it.name, await measure(it.events, { volume: VOLUME, spatial: SPATIAL, seed: hash(it.name) }))));
  return out;
}

async function main() {
  const verify = process.argv.includes('--verify');
  const { browser, measure, version } = await openPage();
  try {
    if (verify) return await runVerify(measure);
    const base = [...registry().values()].map((a) => compileIcon(a, { trim: false }));
    for (const d of base) for (const e of d.sound) if ((e.at as number) + (e.d ?? 600) > 1300) throw new Error(`${d.name}: sound runs past the 1.6 s render window`);
    const voice = new Map(base.map((d) => [d.name, dominantVoice(d.sound)]));

    // canonical single event per voice (what the listening sheet plays), library defaults
    const voices = await measureAll(measure, VOICE_NAMES.map((v) => ({ name: 'voice:' + v, events: [{ v, at: 0 } as SoundEv] })));

    // 1. baseline: authored gains
    const before = await measureAll(measure, base.map((d) => ({ name: d.name, events: d.sound })));
    const groups = new Map<Voice, string[]>();
    for (const d of base) groups.set(voice.get(d.name)!, [...(groups.get(voice.get(d.name)!) ?? []), d.name]);
    const med = new Map<Voice, number>();
    for (const [v, names] of groups) if (names.length >= MIN_GROUP) med.set(v, median(names.map((n) => before.get(n)!.lufs100)));
    const isOutlier = (n: string, m: SoundMetrics) => med.has(voice.get(n)!) && Math.abs(m.lufs100 - med.get(voice.get(n)!)!) > OUTLIER_LU;
    const outliers = base.filter((d) => isOutlier(d.name, before.get(d.name)!)).map((d) => d.name);

    // 2. normalise outliers to the median, measuring each trim (the compressor makes level non-linear)
    const trim = new Map<string, number>();
    const clamped = new Set<string>();
    const after = new Map(before);
    let pending = outliers;
    for (let pass = 0; pass < 8 && pending.length; pass++) {
      for (const n of pending) {
        const delta = med.get(voice.get(n)!)! - after.get(n)!.lufs100;
        trim.set(n, Math.max(-MAX_TRIM_DB, Math.min(MAX_TRIM_DB, (trim.get(n) ?? 0) + delta)));
      }
      const byName = new Map(base.map((d) => [d.name, d]));
      const re = await measureAll(measure, pending.map((n) => ({ name: n, events: applyTrim(byName.get(n)!.sound, r1(trim.get(n)!)) })));
      for (const [n, m] of re) after.set(n, m);
      pending = pending.filter((n) => Math.abs(after.get(n)!.lufs100 - med.get(voice.get(n)!)!) > SETTLE_LU && (trim.get(n)! < MAX_TRIM_DB && trim.get(n)! > -MAX_TRIM_DB) && pass < 7);
    }
    for (const n of outliers) {
      const t = r1(trim.get(n)!);
      trim.set(n, t);
      const d = base.find((x) => x.name === n)!;
      if (t > 0 && d.sound.some((e) => (e.g ?? 0.5) * 10 ** (t / 20) > GAIN_CAP)) clamped.add(n);
    }
    const trims = Object.fromEntries([...trim].filter(([, v]) => v !== 0).sort(([a], [b]) => a.localeCompare(b)));
    fs.writeFileSync(path.join(ROOT, 'src/data/sound-trim.json'), JSON.stringify(trims, null, 2) + '\n');

    // 3. final numbers, medians recomputed on the final data
    const finalMed = new Map<Voice, number>();
    for (const [v, names] of groups) if (names.length >= MIN_GROUP) finalMed.set(v, median(names.map((n) => after.get(n)!.lufs100)));
    const stillOut = base.filter((d) => finalMed.has(voice.get(d.name)!) && Math.abs(after.get(d.name)!.lufs100 - finalMed.get(voice.get(d.name)!)!) > OUTLIER_LU).map((d) => d.name);

    const data = {
      generated: new Date().toISOString().slice(0, 10),
      method: { browser: `Chromium ${version}`, sampleRate: 48000, volume: VOLUME, spatial: SPATIAL, outlierLU: OUTLIER_LU, settleLU: SETTLE_LU, minGroup: MIN_GROUP },
      voices: Object.fromEntries(VOICE_NAMES.map((v) => [v, voices.get('voice:' + v)])),
      icons: base.map((d) => ({ name: d.name, voice: voice.get(d.name), events: d.sound.length, before: before.get(d.name), after: after.get(d.name), trimDb: trims[d.name] ?? 0, clamped: clamped.has(d.name) })),
      medians: { before: Object.fromEntries(med), after: Object.fromEntries(finalMed) },
      outliers: { before: outliers, after: stillOut },
    };
    fs.writeFileSync(path.join(ROOT, 'qa/sound-measurements.json'), JSON.stringify(data));
    fs.writeFileSync(path.join(ROOT, 'qa/sound-measurements.md'), markdown(data, base.length));
    console.log(`measured ${base.length} icons + ${VOICE_NAMES.length} voices; outliers ${outliers.length} -> ${stillOut.length}; trims ${Object.keys(trims).length}; clamped ${clamped.size}`);
  } finally {
    await browser.close();
  }
}

/** Re-measure what actually ships (compiled defs) and compare with the recorded final numbers. */
async function runVerify(measure: Measure) {
  const recorded = JSON.parse(fs.readFileSync(path.join(ROOT, 'qa/sound-measurements.json'), 'utf8'));
  const shipped = JSON.parse(fs.readFileSync(path.join(ROOT, 'out/gallery-data.json'), 'utf8')).icons.map((i: any) => i.def) as { name: string; sound: SoundEv[] }[];
  const now = await measureAll(measure, shipped.map((d) => ({ name: d.name, events: d.sound })));
  let worst = 0, worstName = '';
  for (const i of recorded.icons) {
    const dl = Math.abs(now.get(i.name)!.lufs100 - i.after.lufs100);
    if (dl > worst) { worst = dl; worstName = i.name; }
  }
  console.log(`verify: ${shipped.length} shipped sounds re-measured; largest difference from the recorded final loudness ${worst.toFixed(2)} LU (${worstName})`);
  if (worst > 0.1) process.exit(1);
}

function markdown(d: any, n: number): string {
  const f = (v: number) => (v === undefined ? '-' : v.toFixed(1));
  const icons = d.icons as any[];
  const L: string[] = [];
  const P = (s = '') => L.push(s);
  const all = icons.map((i) => i.after);
  const rng = (k: string, src: any[]) => `${Math.min(...src.map((x) => x[k])).toFixed(1)} to ${Math.max(...src.map((x) => x[k])).toFixed(1)}`;
  P('# Articon sound measurements');
  P();
  P(`Generated ${d.generated}. Script: \`pnpm --filter @tarunno/articon exec tsx scripts/sound-measure.ts\`. Nothing in this file says a sound is good: that needs Hisan's listening pass (\`qa/sheets/sound-listening.html\`).`);
  P();
  P('## Method');
  P();
  P(`- Every icon's sound events (and one canonical event per voice) are rendered through an OfflineAudioContext in headless ${d.method.browser}, using the shipped graph (\`createChain\` and \`scheduleEvents\` in \`src/core/audio.ts\`): per-event bus, stereo pan, master gain, compressor. 48 kHz, stereo, library defaults (volume ${d.method.volume}, spatial on), first sound of a burst (no density falloff), master gain at its steady state. Noise voices are seeded so every run measures the same samples.`);
  P('- Peak: sample peak over both channels, dBFS. Loudness: ITU-R BS.1770-4 K-weighting, both channels summed, maximum over sliding windows. "LUFS-100" uses 100 ms windows and is the number used to find outliers and trim: a 400 ms window averages a 10 ms click with 390 ms of silence, so clicks read far quieter than tones that are heard as similarly loud. "LUFS-M" is the standard momentary measure (400 ms windows), reported for reference. The real short-term window (3 s) is mostly silence for a sound under 600 ms, so it is not used. "LUFS-A" is the same loudness over the audible span only. Duration: first to last sample above -60 dBFS. Centroid: spectral centroid of the audible span.');
  P(`- Voice of an icon = the voice with the largest total relative gain among its events. Outlier = more than ${d.method.outlierLU} LU from the median LUFS-100 of its voice. Voices with fewer than ${d.method.minGroup} icons are measured but not normalised (a median of so few means nothing).`);
  P('- Outliers get a per-icon trim in `src/data/sound-trim.json`, applied at build time on top of the authored gains (capped at gain 0.6). Each trim is re-measured until the icon is within 1 LU of its voice median.');
  P();
  P('## Summary (⟦MEASURE: sound_loudness⟧)');
  P();
  P(`- ${n} icon sounds and ${VOICE_NAMES.length} voices measured. Loudness of the shipped sounds, LUFS-100: ${rng('lufs100', all)}, median ${median(all.map((x) => x.lufs100)).toFixed(1)}; LUFS-M (400 ms): ${rng('lufsM', all)}, median ${median(all.map((x) => x.lufsM)).toFixed(1)}. Sample peak: ${rng('peakDb', all)} dBFS. Duration: ${Math.min(...all.map((x) => x.durationMs))} to ${Math.max(...all.map((x) => x.durationMs))} ms, median ${Math.round(median(all.map((x) => x.durationMs)))} ms.`);
  P(`- Outliers (more than ${d.method.outlierLU} LU from their voice median): ${d.outliers.before.length} before trimming, ${d.outliers.after.length} after. Trims applied: ${icons.filter((i) => i.trimDb).length}${icons.some((i) => i.clamped) ? `; ${icons.filter((i) => i.clamped).length} limited by the 0.6 gain cap` : ''}.`);
  P('- Not measured: how the sounds feel on speakers or headphones, or whether any is irritating. That is the listening pass.');
  P();
  P('## Per voice');
  P();
  P('| Voice | Sound | Icons | Canonical event LUFS-100 / peak dBFS | Median LUFS-100 (before) | Range before | Outliers before | Trims | Median LUFS-100 (after) | Range after | Outliers after | Median peak dBFS | Median duration ms | Median centroid Hz |');
  P('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const v of VOICE_NAMES) {
    const g = icons.filter((i) => i.voice === v);
    const c = d.voices[v];
    if (!g.length) { P(`| ${v} | ${VOICE_INFO[v]} | 0 | ${f(c.lufs100)} / ${f(c.peakDb)} | - | - | - | - | - | - | - | - | - | - |`); continue; }
    const mb = d.medians.before[v], ma = d.medians.after[v];
    const rg = (k: 'before' | 'after') => `${Math.min(...g.map((i) => i[k].lufs100)).toFixed(1)} to ${Math.max(...g.map((i) => i[k].lufs100)).toFixed(1)}`;
    const ob = g.filter((i) => d.outliers.before.includes(i.name)).length, oa = g.filter((i) => d.outliers.after.includes(i.name)).length;
    P(`| ${v} | ${VOICE_INFO[v]} | ${g.length} | ${f(c.lufs100)} / ${f(c.peakDb)} | ${mb === undefined ? 'not normalised' : f(mb)} | ${rg('before')} | ${ob} | ${g.filter((i) => i.trimDb).length} | ${ma === undefined ? '-' : f(ma)} | ${rg('after')} | ${oa} | ${f(median(g.map((i) => i.after.peakDb)))} | ${Math.round(median(g.map((i) => i.after.durationMs)))} | ${Math.round(median(g.map((i) => i.after.centroidHz)))} |`);
  }
  const tr = icons.filter((i) => i.trimDb);
  P();
  P(`## Trims applied (${tr.length})`);
  P();
  if (!tr.length) P('None.');
  else {
    P('| Icon | Voice | LUFS-100 before | LUFS-100 after | Trim dB | Note |');
    P('|---|---|---|---|---|---|');
    for (const i of tr) P(`| ${i.name} | ${i.voice} | ${f(i.before.lufs100)} | ${f(i.after.lufs100)} | ${i.trimDb > 0 ? '+' : ''}${i.trimDb.toFixed(1)} | ${i.clamped ? 'limited by gain cap 0.6' : ''} |`);
  }
  P();
  P(`## Every icon (${n})`);
  P();
  P('Shipped values (after trims). Peak dBFS, LUFS-100, LUFS-M (400 ms), LUFS-A, duration ms, centroid Hz, trim dB.');
  P();
  P('| Icon | Voice | Events | Peak | LUFS-100 | LUFS-M | LUFS-A | Dur | Centroid | Trim |');
  P('|---|---|---|---|---|---|---|---|---|---|');
  for (const i of icons) P(`| ${i.name} | ${i.voice} | ${i.events} | ${f(i.after.peakDb)} | ${f(i.after.lufs100)} | ${f(i.after.lufsM)} | ${f(i.after.lufsA)} | ${i.after.durationMs} | ${i.after.centroidHz} | ${i.trimDb ? (i.trimDb > 0 ? '+' : '') + i.trimDb.toFixed(1) : ''} |`);
  return L.join('\n') + '\n';
}

await main();
