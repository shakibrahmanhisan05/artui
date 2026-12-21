/**
 * Builds the human listening sheet: one static HTML page (qa/sheets/sound-listening.html) with the shipped Articon
 * runtime, every icon's sound events and the measured values inlined. No CDN, no network. Run after
 * `scripts/sound-measure.ts` and a build (it reads qa/sound-measurements.json and out/gallery-data.json).
 */
import fs from 'node:fs';
import path from 'node:path';
import { buildSync } from 'esbuild';
import type { SoundEv, Voice } from '../src/core/types';
import { VOICE_INFO } from './lib/voices';

const ROOT = path.resolve(import.meta.dirname, '..');
const m = JSON.parse(fs.readFileSync(path.join(ROOT, 'qa/sound-measurements.json'), 'utf8'));
const defs = new Map<string, { sound: SoundEv[] }>(JSON.parse(fs.readFileSync(path.join(ROOT, 'out/gallery-data.json'), 'utf8')).icons.map((i: any) => [i.def.name, i.def]));
const r1 = (v: number) => Math.round(v * 10) / 10;

const voices = Object.keys(VOICE_INFO).map((v) => ({ name: v, info: VOICE_INFO[v as Voice], events: [{ v, at: 0 }], l: r1(m.voices[v].lufs100), p: r1(m.voices[v].peakDb) }));
const icons = m.icons.map((i: any) => ({
  n: i.name,
  v: i.voice,
  ev: defs.get(i.name)!.sound, // shipped events, after trims
  l: r1(i.after.lufs100),
  p: r1(i.after.peakDb),
  s: `${i.events} sound${i.events > 1 ? 's' : ''}, ${i.after.durationMs} ms`,
  ...(i.trimDb ? { q: 'adjusted by the measuring pass' } : {}),
}));

// Part 2: per voice with a median (enough icons to compare), the loudest and the quietest icon as measured.
const quick: string[] = [];
for (const v of Object.keys(VOICE_INFO)) {
  const g = icons.filter((i: any) => i.v === v);
  if (g.length < m.method.minGroup) continue;
  const s = [...g].sort((a: any, b: any) => a.l - b.l);
  quick.push(s[s.length - 1].n);
  if (s[0].n !== s[s.length - 1].n) quick.push(s[0].n);
}
// Voices too small to compare: include the icons themselves (they are few) so every type is heard in context.
for (const v of Object.keys(VOICE_INFO)) {
  const g = icons.filter((i: any) => i.v === v);
  if (g.length > 0 && g.length < m.method.minGroup) for (const i of g.slice(0, 2)) if (!quick.includes(i.n)) quick.push(i.n);
}

const runtime = buildSync({ entryPoints: [path.join(ROOT, 'src/core/browser.ts')], bundle: true, format: 'iife', globalName: 'Articon', minify: true, write: false, target: 'es2020' }).outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const data = { built: m.generated, method: `${m.method.browser} (Web Audio, 48 kHz)`, voices, icons, quick };
const html = fs.readFileSync(path.join(ROOT, 'scripts/lib/sound-sheet.template.html'), 'utf8')
  .replace('/*RUNTIME*/', () => runtime)
  .replace('/*DATA*/', () => JSON.stringify(data).replace(/</g, '\\u003c'));
fs.mkdirSync(path.join(ROOT, 'qa/sheets'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'qa/sheets/sound-listening.html'), html);
console.log(`sheet: qa/sheets/sound-listening.html ${(html.length / 1024).toFixed(0)} KB; ${voices.length} voices, ${icons.length} icons, ${quick.length} in the quick list`);
