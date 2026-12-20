import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { applyTrim, GAIN_CAP, loadTrims } from '../src/author/soundTrim';
import type { SoundEv } from '../src/core/types';

const EV: SoundEv[] = [{ v: 'tick', at: 0, g: 0.3 }, { v: 'glass', at: 60 }];

describe('per-icon sound trims', () => {
  it('a trim of 0 dB changes nothing and returns copies', () => {
    const out = applyTrim(EV, 0);
    expect(out).toEqual(EV);
    expect(out[0]).not.toBe(EV[0]);
  });
  it('scales gain by the dB amount; an event without g counts as 0.5', () => {
    const out = applyTrim(EV, -6);
    expect(out[0].g).toBeCloseTo(0.3 * 10 ** (-6 / 20), 3);
    expect(out[1].g).toBeCloseTo(0.5 * 10 ** (-6 / 20), 3);
  });
  it('never raises a gain above the 0.6 authoring cap', () => {
    const out = applyTrim(EV, 12);
    for (const e of out) expect(e.g).toBeLessThanOrEqual(GAIN_CAP);
    expect(out[1].g).toBe(GAIN_CAP);
  });
  it('does not touch voice, timing or other fields', () => {
    const out = applyTrim([{ v: 'pop', at: 12, d: 90, f: 440, p: -0.2, g: 0.4 } as SoundEv], 3);
    expect(out[0]).toMatchObject({ v: 'pop', at: 12, d: 90, f: 440, p: -0.2 });
  });
  it('sound-trim.json is valid, names real icons and keeps each trim within +-12 dB', () => {
    const file = path.resolve(import.meta.dirname, '../src/data/sound-trim.json');
    const raw = JSON.parse(fs.readFileSync(file, 'utf8')) as Record<string, number>;
    expect(loadTrims()).toEqual(raw);
    const names = new Set(fs.readdirSync(path.resolve(import.meta.dirname, '../src/generated/icons')).map((f) => f.replace(/\.ts$/, '')));
    for (const [n, db] of Object.entries(raw)) {
      expect(names.has(n), `${n} is not an icon`).toBe(true);
      expect(Math.abs(db)).toBeLessThanOrEqual(12);
    }
  });
});
