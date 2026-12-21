import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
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

describe('loadTrims', () => {
  const tmp = (content: string) => { const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'trim-')), 'sound-trim.json'); fs.writeFileSync(f, content); return f; };
  it('a missing file means no trims', () => {
    expect(loadTrims(path.join(os.tmpdir(), 'does-not-exist-' + Date.now(), 'sound-trim.json'))).toEqual({});
  });
  it('malformed JSON throws instead of silently shipping untrimmed sounds', () => {
    expect(() => loadTrims(tmp('{ "bell": 3,'))).toThrow();
  });
  it('wrong shapes throw', () => {
    expect(() => loadTrims(tmp('[1,2]'))).toThrow(/expected an object/);
    expect(() => loadTrims(tmp('{"bell":"loud"}'))).toThrow(/expected an object/);
    expect(() => loadTrims(tmp('null'))).toThrow(/expected an object/);
  });
  it('reads a valid file', () => {
    expect(loadTrims(tmp('{"bell":-3.5}'))).toEqual({ bell: -3.5 });
  });
});

describe('qa/sound-measurements.md', () => {
  const md = path.resolve(import.meta.dirname, '../qa/sound-measurements.md');
  it('every table has the same number of cells in its header, divider and rows (GitHub drops it otherwise)', () => {
    const lines = fs.readFileSync(md, 'utf8').split('\n');
    let tables = 0;
    for (let i = 0; i < lines.length; i++) {
      if (!lines[i].startsWith('|') || (i > 0 && lines[i - 1].startsWith('|'))) continue; // only at the start of a table
      tables++;
      const n = lines[i].split('|').length;
      for (let j = i; j < lines.length && lines[j].startsWith('|'); j++) expect(lines[j].split('|').length, `line ${j + 1}: ${lines[j].slice(0, 60)}`).toBe(n);
    }
    expect(tables).toBeGreaterThanOrEqual(3);
  });
  it('names the engine next to the version', () => {
    expect(fs.readFileSync(md, 'utf8')).toMatch(/headless Chromium \d+\.\d+/);
  });
});
