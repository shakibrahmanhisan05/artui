/**
 * Per-icon loudness trims (dB) found by the objective sound pass (scripts/sound-measure.ts) and stored in
 * src/data/sound-trim.json. Applied at build time on top of the authored gains, so the authored definitions
 * stay untouched and the trims can be reviewed, regenerated or removed in one file.
 */
import fs from 'node:fs';
import path from 'node:path';
import type { SoundEv } from '../core/types';

/** Authoring rule (ENHANCE-ARTICON section 1): gain never above 0.6. */
export const GAIN_CAP = 0.6;

const TRIM_FILE = path.resolve(import.meta.dirname, '../data/sound-trim.json');

/** A missing file means "no trims". A file that exists but is malformed must fail the build, not silently ship untrimmed sounds. */
export function loadTrims(file: string = TRIM_FILE): Record<string, number> {
  let raw: string;
  try {
    raw = fs.readFileSync(file, 'utf8');
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return {};
    throw e;
  }
  const v: unknown = JSON.parse(raw); // throws on malformed JSON
  if (!v || typeof v !== 'object' || Array.isArray(v) || Object.values(v).some((x) => typeof x !== 'number' || !Number.isFinite(x))) throw new Error(`${file}: expected an object of icon name to a number of dB`);
  return v as Record<string, number>;
}

/** Scale every event's gain by `db`, capped at GAIN_CAP. Returns copies; `db` of 0 changes nothing. */
export function applyTrim(events: SoundEv[], db: number): SoundEv[] {
  if (!db) return events.map((e) => ({ ...e }));
  const k = 10 ** (db / 20);
  return events.map((e) => ({ ...e, g: Math.round(Math.min(GAIN_CAP, (e.g ?? 0.5) * k) * 1000) / 1000 }));
}
