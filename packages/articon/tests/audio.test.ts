// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { FakeAudioContext } from './helpers';

async function fresh(activated: boolean) {
  vi.resetModules();
  FakeAudioContext.instances = 0;
  (window as any).AudioContext = FakeAudioContext;
  Object.defineProperty(navigator, 'userActivation', { value: { hasBeenActive: activated }, configurable: true });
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
  it('drops (does not queue) a sound when the context is suspended', async () => {
    const a = await fresh(true);
    a.setSoundEnabled(true);
    a.unlockAudio();
    const ctx = FakeAudioContext.last!;
    ctx.state = 'suspended';
    ctx.resume = () => Promise.resolve(); // stays suspended
    expect(a.playSound(EV, {})).toBe(false);
    ctx.state = 'running';
    expect(a.playSound(EV, {})).toBe(true);
  });
});
