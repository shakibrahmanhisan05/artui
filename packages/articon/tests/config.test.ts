// @vitest-environment node
import { describe, it, expect, beforeEach } from 'vitest';
import { getConfig, setSoundEnabled, setVolume, setMotionPreference, resetConfig, subscribe, motionAllowed } from '../src/core/config';

describe('global configuration', () => {
  beforeEach(() => resetConfig());
  it('sound is OFF by default', () => {
    expect(getConfig().sound.enabled).toBe(false);
  });
  it('opt-in, volume clamping and mute', () => {
    setSoundEnabled(true);
    setVolume(4);
    expect(getConfig().sound).toMatchObject({ enabled: true, volume: 1 });
    setVolume(-1);
    expect(getConfig().sound.volume).toBe(0);
    setSoundEnabled(false);
    expect(getConfig().sound.enabled).toBe(false);
  });
  it('notifies subscribers so apps can persist preferences in their own settings store', () => {
    const seen: boolean[] = [];
    const off = subscribe((c) => seen.push(c.sound.enabled));
    setSoundEnabled(true);
    off();
    setSoundEnabled(false);
    expect(seen).toEqual([true]);
  });
  it('motion preference: explicit reduce/full override the system setting; no window during SSR', () => {
    expect(motionAllowed()).toBe(true); // node: no matchMedia → treated as no preference, and no crash
    setMotionPreference('reduce');
    expect(motionAllowed()).toBe(false);
    setMotionPreference('full');
    expect(motionAllowed()).toBe(true);
  });
});
