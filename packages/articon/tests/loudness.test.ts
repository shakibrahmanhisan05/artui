// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { analyse, centroid, kWeight, SR } from '../scripts/lib/loudness';

const sine = (f: number, amp: number, secs: number) => {
  const x = new Float32Array(Math.round(SR * secs));
  for (let i = 0; i < x.length; i++) x[i] = amp * Math.sin((2 * Math.PI * f * i) / SR);
  return x;
};
const rms = (x: Float64Array | Float32Array) => Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length);

describe('loudness measures (BS.1770 K-weighting at 48 kHz)', () => {
  it('a full-scale 997 Hz sine in one channel reads -3.01 LUFS (the BS.1770 calibration point)', () => {
    const l = sine(997, 1, 1), r = new Float32Array(l.length);
    expect(analyse(l, r).lufsA).toBeGreaterThan(-3.2);
    expect(analyse(l, r).lufsA).toBeLessThan(-2.8);
  });
  it('the same sine in both channels is 3 LU louder', () => {
    const l = sine(997, 0.5, 1);
    const one = analyse(l, new Float32Array(l.length)).lufsA;
    const two = analyse(l, l).lufsA;
    expect(two - one).toBeGreaterThan(2.95);
    expect(two - one).toBeLessThan(3.05);
  });
  it('halving the amplitude lowers loudness by 6.02 LU and peak by 6.02 dB', () => {
    const a = sine(1000, 0.5, 1), b = sine(1000, 0.25, 1), z = new Float32Array(a.length);
    expect(analyse(a, z).lufsA - analyse(b, z).lufsA).toBeCloseTo(6.02, 1);
    expect(analyse(a, z).peakDb - analyse(b, z).peakDb).toBeCloseTo(6.02, 1);
    expect(analyse(a, z).peakDb).toBeCloseTo(-6.02, 1);
  });
  it('K-weighting attenuates rumble about 13 dB at 20 Hz and lifts highs (RLB high-pass, high shelf)', () => {
    const ratio20 = rms(kWeight(sine(20, 1, 1))) / rms(sine(20, 1, 1));
    expect(20 * Math.log10(ratio20)).toBeGreaterThan(-14.5);
    expect(20 * Math.log10(ratio20)).toBeLessThan(-12);
    expect(rms(kWeight(sine(8000, 1, 1)))).toBeGreaterThan(rms(sine(8000, 1, 1)) * 1.3);
  });
  it('a 10 ms click reads much quieter in a 400 ms window than in a 100 ms window; a steady tone does not', () => {
    const burst = new Float32Array(SR);
    burst.set(sine(2000, 0.5, 0.01), Math.round(0.2 * SR));
    const tone = sine(2000, 0.5, 0.8);
    const z = new Float32Array(SR), zt = new Float32Array(tone.length);
    const b = analyse(burst, z), t = analyse(tone, zt);
    expect(b.lufs100 - b.lufsM).toBeGreaterThan(5); // 100 ms window: about 10 LU less dilution than 400 ms
    expect(Math.abs(t.lufs100 - t.lufsM)).toBeLessThan(0.5);
  });
  it('duration is the span above -60 dBFS and onset is where it starts', () => {
    const l = new Float32Array(SR); // 1 s of silence
    l.set(sine(1000, 0.5, 0.2), Math.round(0.3 * SR));
    const m = analyse(l, new Float32Array(l.length));
    expect(m.onsetMs).toBeGreaterThanOrEqual(299);
    expect(m.onsetMs).toBeLessThanOrEqual(302);
    expect(m.durationMs).toBeGreaterThanOrEqual(195);
    expect(m.durationMs).toBeLessThanOrEqual(201);
  });
  it('spectral centroid of a pure tone is its frequency; a brighter tone has a higher centroid', () => {
    expect(Math.abs(centroid(sine(1000, 0.5, 0.5)) - 1000)).toBeLessThan(40);
    expect(centroid(sine(3000, 0.5, 0.5))).toBeGreaterThan(centroid(sine(500, 0.5, 0.5)));
  });
  it('silence measures as -120 and zero duration instead of -Infinity', () => {
    const z = new Float32Array(SR);
    expect(analyse(z, z)).toMatchObject({ peakDb: -120, lufsM: -120, durationMs: 0 });
  });
});
