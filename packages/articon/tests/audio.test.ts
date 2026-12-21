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

  describe('a context that starts suspended (observed in Firefox; Safari expected, not verified)', () => {
    /** Every resume() call returns its own promise; resolveAll() settles them in call order and starts the context. */
    class SlowStart extends FakeAudioContext {
      static pending: (() => void)[] = [];
      gains: any[] = [];
      constructor() { super(); this.state = 'suspended'; SlowStart.pending = []; }
      resume() { return new Promise<void>((res) => { SlowStart.pending.push(() => { this.state = 'running'; res(); }); }); }
      createGain() { const g = super.createGain(); this.gains.push(g); return g; }
      static async resolveAll() { for (const r of SlowStart.pending.splice(0)) r(); await Promise.resolve(); await Promise.resolve(); }
    }
    /** Counts the source nodes a voice builds, which is what "a sound was scheduled" means for a fake context. */
    const count = (ctx: FakeAudioContext) => {
      const n = { built: 0 };
      const o = ctx.createOscillator.bind(ctx), b = ctx.createBufferSource.bind(ctx);
      ctx.createOscillator = () => { n.built++; return o(); };
      ctx.createBufferSource = () => { n.built++; return b(); };
      return n;
    };
    /** What one press of `events` builds on an already-running context, for comparison. */
    const oneShot = async (events: any[]) => {
      const a = await fresh(true);
      a.setSoundEnabled(true);
      a.unlockAudio();
      const n = count(FakeAudioContext.last!);
      a.playSound(events, {});
      return n.built;
    };
    const ONE = [{ v: 'tick' as const, at: 0 }];
    const TWO = [{ v: 'tick' as const, at: 0 }, { v: 'tick' as const, at: 60 }];

    it('the first press is held while the browser starts audio and then plays', async () => {
      const a = await fresh(true, false, SlowStart);
      a.setSoundEnabled(true);
      const sent = a.playSound(EV, {}); // creates the context (suspended) and asks it to resume
      const n = count(FakeAudioContext.last!);
      expect(sent).toBe(true);
      expect(n.built).toBe(0);
      await SlowStart.resolveAll();
      expect(n.built).toBe(await oneShot(EV));
      expect(n.built).toBeGreaterThan(0);
    });

    it('only the LAST of several held presses plays, exactly once', async () => {
      const base1 = await oneShot(ONE);
      const base2 = await oneShot(TWO);
      expect(base1).toBeGreaterThan(0);
      expect(base2).toBe(2 * base1); // so "the two-event press played alone" is distinguishable from "any other combination"
      const a = await fresh(true, false, SlowStart);
      a.setSoundEnabled(true);
      a.playSound(ONE, { id: 1 });
      const n = count(FakeAudioContext.last!);
      a.playSound(ONE, { id: 2 });
      a.playSound(TWO, { id: 3 }); // the last press
      expect(SlowStart.pending.length, 'one resume() per held press').toBe(3);
      await SlowStart.resolveAll();
      expect(n.built, 'only the last press (two events) was scheduled').toBe(base2);
      await SlowStart.resolveAll();
      await Promise.resolve();
      expect(n.built, 'and not again').toBe(base2);
    });

    it('a sound that waited longer than the grace period is dropped', async () => {
      const a = await fresh(true, false, SlowStart);
      a.setSoundEnabled(true);
      const t0 = performance.now();
      const spy = vi.spyOn(performance, 'now').mockReturnValue(t0);
      a.playSound(EV, {});
      const n = count(FakeAudioContext.last!);
      spy.mockReturnValue(t0 + a.GRACE_MS + 50);
      await SlowStart.resolveAll();
      expect(n.built).toBe(0);
      spy.mockRestore();
    });

    it('icon workbench preview pattern: enable, play, restore "off" at once; the held press still plays', async () => {
      // apps/web IconWorkbench.previewSound: unlockAudio(); configure(enabled:true); playSound(); configure(enabled:was)
      // all in one synchronous run, retrying only when playSound returns false. The context starts ~70 ms later.
      class After70 extends SlowStart {
        resume() { return new Promise<void>((res) => setTimeout(() => { this.state = 'running'; res(); }, 70)); }
      }
      const a = await fresh(true, false, After70);
      a.unlockAudio();
      const n = count(FakeAudioContext.last!);
      const was = a.getConfig().sound.enabled;
      expect(was).toBe(false); // global Sound is off
      a.configure({ sound: { enabled: true } });
      const ok = a.playSound(EV, {});
      a.configure({ sound: { enabled: was } });
      expect(ok, 'true: the host does not retry').toBe(true);
      expect(a.getConfig().sound.enabled).toBe(false);
      await new Promise((r) => setTimeout(r, 150));
      expect(n.built, 'the preview press was heard').toBe(await oneShot(EV));
      expect(n.built).toBeGreaterThan(0);
      // the global setting really is still off: the next ordinary press makes no sound
      const before = n.built;
      expect(a.playSound(EV, {})).toBe(false);
      expect(n.built).toBe(before);
    });

    it('a held press plays with the volume and spatial setting it was accepted under', async () => {
      const a = await fresh(true, false, SlowStart);
      a.setSoundEnabled(true);
      a.setVolume(0.8);
      a.playSound(EV, {});
      a.setVolume(0.1); // changed while the context was starting
      const ctx = FakeAudioContext.last as SlowStart;
      let target = 0;
      const master = ctx.gains[0]; // created by ensure() through createChain; buses and envelopes come later
      master.gain.setTargetAtTime = (v: number) => { target = v; };
      await SlowStart.resolveAll();
      expect(target).toBeCloseTo(0.8 * 0.9, 5);
    });

    it('a held press is not made quieter by entries that left the density window while it waited', async () => {
      const a = await fresh(true, false, SlowStart);
      a.setSoundEnabled(true);
      a.unlockAudio();
      const ctx = FakeAudioContext.last as SlowStart;
      ctx.state = 'running'; // start running for the first press
      const t0 = performance.now();
      const spy = vi.spyOn(performance, 'now').mockReturnValue(t0);
      expect(a.playSound(EV, { id: 'a' })).toBe(true); // recent = [t0]
      ctx.state = 'suspended'; // the browser suspends it again
      spy.mockReturnValue(t0 + 200);
      expect(a.playSound(EV, { id: 'b' })).toBe(true); // held; at press time one recent entry -> would be 0.7
      ctx.gains.length = 0;
      spy.mockReturnValue(t0 + 750); // 550 ms after the press: inside the grace period; the first entry is now 750 ms old
      await SlowStart.resolveAll();
      const bus = ctx.gains[0]; // the first gain a voice event creates is its bus
      expect(bus.gain.value, 'density 1: nothing recent').toBe(1);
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
