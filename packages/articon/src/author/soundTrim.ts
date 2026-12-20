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

export function loadTrims(): Record<string, number> {
  try {
    return JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, '../data/sound-trim.json'), 'utf8'));
  } catch {
    return {};
  }
}

/** Scale every event's gain by `db`, capped at GAIN_CAP. Returns copies; `db` of 0 changes nothing. */
export function applyTrim(events: SoundEv[], db: number): SoundEv[] {
  if (!db) return events.map((e) => ({ ...e }));
  const k = 10 ** (db / 20);
  return events.map((e) => ({ ...e, g: Math.round(Math.min(GAIN_CAP, (e.g ?? 0.5) * k) * 1000) / 1000 }));
}
