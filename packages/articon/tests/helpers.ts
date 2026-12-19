import { vi } from 'vitest';
/** Fake Web Animations API so motion can be asserted in jsdom. */
export function mockAnimate() {
  const calls: { el: Element; kf: Keyframe[]; opts: KeyframeAnimationOptions }[] = [];
  const fn = vi.fn(function (this: Element, kf: Keyframe[], opts: KeyframeAnimationOptions) {
    calls.push({ el: this, kf, opts });
    return { playState: 'running', pending: false, cancel() {}, finished: Promise.resolve() } as unknown as Animation;
  });
  (Element.prototype as any).animate = fn;
  return { fn, calls, restore: () => delete (Element.prototype as any).animate };
}
export function mockMatchMedia(reduce: boolean) {
  (window as any).matchMedia = (q: string) => ({ matches: q.includes('reduce') ? reduce : false, media: q, addEventListener() {}, removeEventListener() {} });
}
export class FakeAudioContext {
  static instances = 0;
  static last: FakeAudioContext | null = null;
  state: AudioContextState = 'running';
  currentTime = 0;
  sampleRate = 48000;
  destination = {};
  constructor() { FakeAudioContext.instances++; FakeAudioContext.last = this; }
  private node(extra: any = {}) {
    const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
    const n: any = { connect: (x: any) => x, disconnect() {}, start() {}, stop() {}, gain: param(), frequency: param(), Q: param(), pan: param(), threshold: param(), knee: param(), ratio: param(), attack: param(), release: param(), ...extra };
    return n;
  }
  createGain() { return this.node(); }
  createOscillator() { return this.node(); }
  createBiquadFilter() { return this.node(); }
  createDynamicsCompressor() { return this.node(); }
  createStereoPanner() { return this.node(); }
  createBufferSource() { return this.node(); }
  createBuffer(_c: number, len: number) { return { sampleRate: 48000, getChannelData: () => new Float32Array(len) }; }
  resume() { this.state = 'running'; return Promise.resolve(); }
}
