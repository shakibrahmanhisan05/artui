/**
 * Objective loudness measures for short sounds (ENHANCE-ARTICON section 6). Pure functions, no browser APIs,
 * so they run both in the measuring page and in unit tests.
 *
 *  - peak: sample peak in dBFS over both channels.
 *  - lufsM: BS.1770-4 K-weighted loudness, maximum over sliding 400 ms windows (momentary loudness), both
 *    channels summed. The real short-term window is 3 s, which would be mostly silence for sounds under 600 ms.
 *  - lufs100: the same K-weighted loudness, maximum over sliding 100 ms windows. A 400 ms window averages a 10 ms
 *    click with 390 ms of silence, so clicks read far quieter than tones that are heard as similarly loud (loudness
 *    integrates over roughly 100 to 200 ms). This is the measure used to find outliers and trim gains.
 *  - lufsA: the same K-weighted loudness over the active span only (no silence dilution).
 *  - durationMs: first to last sample above -60 dBFS.
 *  - centroidHz: spectral centroid of the active span (Hann window, magnitude spectrum).
 *
 * K-weighting uses the BS.1770 coefficients for 48 kHz, so render at 48000 Hz.
 */
export const SR = 48000;
const GATE = 0.001; // -60 dBFS

type Biquad = { b: [number, number, number]; a: [number, number] };
const PRE: Biquad = { b: [1.53512485958697, -2.69169618940638, 1.19839281085285], a: [-1.69065929318241, 0.73248077421585] };
const RLB: Biquad = { b: [1, -2, 1], a: [-1.99004745483398, 0.99007225036621] };

function biquad(x: Float32Array | Float64Array, f: Biquad): Float64Array {
  const y = new Float64Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = f.b[0] * x[i] + f.b[1] * x1 + f.b[2] * x2 - f.a[0] * y1 - f.a[1] * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}
export const kWeight = (x: Float32Array | Float64Array): Float64Array => biquad(biquad(x, PRE), RLB);

const lufs = (msSum: number) => (msSum > 0 ? -0.691 + 10 * Math.log10(msSum) : -Infinity);
const meanSquare = (x: Float64Array, from: number, to: number) => {
  let s = 0;
  for (let i = from; i < to; i++) s += x[i] * x[i];
  return s / Math.max(1, to - from);
};

/** Maximum loudness over sliding windows of `secs` (hop = secs / 8, zero-padded at the end). */
export function windowMax(l: Float64Array, r: Float64Array, secs: number, sr = SR): number {
  const win = Math.round(secs * sr), hop = Math.max(1, Math.round(win / 8));
  let best = -Infinity;
  for (let s = 0; s < l.length; s += hop) {
    const e = s + win;
    let a = 0, b = 0;
    for (let i = s; i < Math.min(e, l.length); i++) { a += l[i] * l[i]; b += r[i] * r[i]; }
    best = Math.max(best, lufs((a + b) / win));
  }
  return best;
}

function fft(re: Float64Array, im: Float64Array) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const ur = re[i + k], ui = im[i + k];
        const vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci;
        const vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
        re[i + k] = ur + vr; im[i + k] = ui + vi;
        re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi;
        const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
      }
    }
  }
}

export function centroid(mono: Float32Array | Float64Array, sr = SR): number {
  if (mono.length < 8) return 0;
  let n = 1;
  while (n < mono.length) n <<= 1;
  n = Math.max(n, 1024) * 2; // zero-pad for a smoother spectrum
  const re = new Float64Array(n), im = new Float64Array(n);
  for (let i = 0; i < mono.length; i++) re[i] = mono[i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (mono.length - 1)));
  fft(re, im);
  let num = 0, den = 0;
  for (let k = 1; k < n / 2; k++) {
    const m = Math.hypot(re[k], im[k]);
    num += ((k * sr) / n) * m;
    den += m;
  }
  return den > 0 ? num / den : 0;
}

/** Momentary loudness: maximum over 400 ms windows. */
export const momentaryMax = (l: Float64Array, r: Float64Array, sr = SR) => windowMax(l, r, 0.4, sr);

export interface SoundMetrics {
  peakDb: number;
  lufsM: number;
  lufs100: number;
  lufsA: number;
  durationMs: number;
  centroidHz: number;
  onsetMs: number;
}

const round = (v: number, d = 2) => (Number.isFinite(v) ? Math.round(v * 10 ** d) / 10 ** d : -120);

export function analyse(left: Float32Array, right: Float32Array, sr = SR): SoundMetrics {
  let peak = 0, first = -1, last = -1;
  for (let i = 0; i < left.length; i++) {
    const m = Math.max(Math.abs(left[i]), Math.abs(right[i]));
    if (m > peak) peak = m;
    if (m > GATE) { if (first < 0) first = i; last = i; }
  }
  if (first < 0) return { peakDb: -120, lufsM: -120, lufs100: -120, lufsA: -120, durationMs: 0, centroidHz: 0, onsetMs: 0 };
  const kl = kWeight(left), kr = kWeight(right);
  const lufsA = lufs(meanSquare(kl, first, last + 1) + meanSquare(kr, first, last + 1));
  const mono = new Float32Array(last + 1 - first);
  for (let i = first; i <= last; i++) mono[i - first] = (left[i] + right[i]) / 2;
  return {
    peakDb: round(20 * Math.log10(peak)),
    lufsM: round(momentaryMax(kl, kr, sr)),
    lufs100: round(windowMax(kl, kr, 0.1, sr)),
    lufsA: round(lufsA),
    durationMs: Math.round(((last + 1 - first) / sr) * 1000),
    centroidHz: Math.round(centroid(mono, sr)),
    onsetMs: Math.round((first / sr) * 1000),
  };
}
