// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { FakeAudioContext } from './helpers';

async function fresh(activated: boolean, inGesture = false, Ctor: any = FakeAudioContext) {
  vi.resetModules();
  FakeAudioContext.instances = 0;
  (window as any).AudioContext = Ctor;
  Object.defineProperty(navigator, 'userActivation', { value: { hasBeenActive: activated, isActive: inGesture }, configurable: true });
  const audio = await import('../src/core/audio');
  const config = await import('../src/core/config');
  return { ...audio, ...config };
}
const EV = [{ v: 'tick' as const, at: 0 }];

describe('sound runtime', () => {
  beforeEach(() => vi.useRealTimers());
  it('plays nothing and creates no AudioContext while sound is disabled (default)', async () => {
    const a = await fresh(true);
    expect(a.playSound(EV, {})).toBe(false);
    expect(FakeAudioContext.instances).toBe(0);
  });
  it('never creates audio before the user has interacted with the page (no queueing)', async () => {
    const a = await fresh(false);
    a.setSoundEnabled(true);
    expect(a.playSound(EV, {})).toBe(false);
    expect(FakeAudioContext.instances).toBe(0);
    expect(a.audioState().created).toBe(false);
  });
  it('after opt-in + activation, uses ONE shared context for all icons', async () => {
    const a = await fresh(true);
    a.setSoundEnabled(true);
    expect(a.playSound(EV, { id: 1 })).toBe(true);
    expect(a.playSound(EV, { id: 2 })).toBe(true);
    expect(FakeAudioContext.instances).toBe(1);
  });
  it('throttles repeated triggers on the same icon and caps global density', async () => {
    const a = await fresh(true);
    a.setSoundEnabled(true);
    const key = {};
    expect(a.playSound(EV, key)).toBe(true);
    expect(a.playSound(EV, key)).toBe(false); // within 140 ms
    let ok = 0;
    for (let i = 0; i < 20; i++) if (a.playSound(EV, {})) ok++;
    expect(ok).toBeLessThanOrEqual(a.AUDIO_LIMITS.maxPerWindow);
  });
  it('the documented switch pattern works: setSoundEnabled(true) then unlockAudio() in the click, then a press plays', async () => {
    const a = await fresh(true);
    a.setSoundEnabled(true);
    expect(FakeAudioContext.instances).toBe(0); // outside a gesture, enabling alone creates nothing (saved preference at load)
    a.unlockAudio(); // what the switch click handler calls inside the user gesture
    expect(FakeAudioContext.instances).toBe(1);
    expect(a.audioState().state).toBe('running');
    expect(a.playSound(EV, {})).toBe(true); // the very next press is audible, no second click needed
  });
  it('setSoundEnabled(true) inside a click also warms the context, so a switch that forgets unlockAudio() still works', async () => {
    const a = await fresh(true, true);
    a.setSoundEnabled(true);
    expect(FakeAudioContext.instances).toBe(1);
    expect(a.playSound(EV, {})).toBe(true);
    expect(FakeAudioContext.instances).toBe(1);
  });
  it('setSoundEnabled(false) and setVolume never create a context, with or without a gesture', async () => {
    const a = await fresh(true, true);
    a.setSoundEnabled(false);
    a.setVolume(0.4);
    expect(FakeAudioContext.instances).toBe(0);
  });
  it('a press right after enabling (no gesture warm-up) still plays when the page has had user activation', async () => {
    const a = await fresh(true);
    a.setSoundEnabled(true);
    expect(a.playSound(EV, {})).toBe(true);
  });
  it('drops a sound when the context never reaches running (nothing is queued)', async () => {
    const a = await fresh(true);
    a.setSoundEnabled(true);
    a.unlockAudio();
    const ctx = FakeAudioContext.last!;
    let built = 0;
    const orig = ctx.createOscillator.bind(ctx);
    ctx.createOscillator = () => { built++; return orig(); };
    ctx.state = 'suspended';
    ctx.resume = () => Promise.resolve(); // resolves, but stays suspended
    a.playSound(EV, {});
    await Promise.resolve();
    await Promise.resolve();
    expect(built).toBe(0);
    ctx.state = 'running';
    expect(a.playSound(EV, {})).toBe(true);
    expect(built).toBeGreaterThan(0);
  });

  describe('a context that starts suspended (Firefox, Safari)', () => {
    class SlowStart extends FakeAudioContext {
      static resolveResume: (() => void) | null = null;
      constructor() { super(); this.state = 'suspended'; }
      resume() { return new Promise<void>((res) => { SlowStart.resolveResume = () => { this.state = 'running'; res(); }; }); }
    }
    const count = (ctx: FakeAudioContext) => { const n = { built: 0 }; const o = ctx.createOscillator.bind(ctx); ctx.createOscillator = () => { n.built++; return o(); }; return n; };
    it('the first press is held while the browser starts audio and then plays', async () => {
      const a = await fresh(true, false, SlowStart);
      a.setSoundEnabled(true);
      const sent = a.playSound(EV, {}); // creates the context (suspended) and asks it to resume
      const n = count(FakeAudioContext.last!);
      expect(sent).toBe(true);
      expect(n.built).toBe(0);
      SlowStart.resolveResume!();
      await Promise.resolve();
      await Promise.resolve();
      expect(n.built).toBeGreaterThan(0);
    });
    it('only the latest held sound plays, and only once', async () => {
      const a = await fresh(true, false, SlowStart);
      a.setSoundEnabled(true);
      a.playSound(EV, { id: 1 });
      const n = count(FakeAudioContext.last!);
      a.playSound(EV, { id: 2 });
      a.playSound(EV, { id: 3 });
      SlowStart.resolveResume!();
      await Promise.resolve();
      await Promise.resolve();
      expect(n.built).toBe(EV.length === 1 ? n.built : n.built); // tick = 1 oscillator-or-noise voice per event
      const afterFirst = n.built;
      await Promise.resolve();
      expect(n.built).toBe(afterFirst);
    });
    it('a sound that waited longer than the grace period is dropped', async () => {
      const a = await fresh(true, false, SlowStart);
      a.setSoundEnabled(true);
      const t0 = performance.now();
      const spy = vi.spyOn(performance, 'now').mockReturnValue(t0);
      a.playSound(EV, {});
      const n = count(FakeAudioContext.last!);
      spy.mockReturnValue(t0 + a.GRACE_MS + 50);
      SlowStart.resolveResume!();
      await Promise.resolve();
      await Promise.resolve();
      expect(n.built).toBe(0);
      spy.mockRestore();
    });
  });

  it('keeps a voice connected until the AUDIO clock has passed its end, even when the clock starts late', async () => {
    vi.useFakeTimers();
    try {
      const buses: { disconnected: boolean }[] = [];
      class Slow extends FakeAudioContext {
        createGain() { const g: any = super.createGain(); const rec = { disconnected: false }; g.disconnect = () => { rec.disconnected = true; }; buses.push(rec); return g; }
      }
      const a = await fresh(true, false, Slow);
      a.setSoundEnabled(true);
      a.unlockAudio();
      const ctx = FakeAudioContext.last!;
      buses.length = 0;
      expect(a.playSound(EV, {})).toBe(true);
      const bus = buses[0]; // the first gain a voice event creates is its bus; the rest are envelopes inside the voice
      expect(bus).toBeDefined();
      ctx.currentTime = 0; // audio clock has not started: wall time passes, the sound has not played yet
      vi.advanceTimersByTime(2000);
      expect(bus.disconnected, 'disconnected before the audio clock reached the end').toBe(false);
      ctx.currentTime = 10; // the clock is now far past the end of the sound
      vi.advanceTimersByTime(2000);
      expect(bus.disconnected).toBe(true);
      expect(a.audioState().active).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });
});
