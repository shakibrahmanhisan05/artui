import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cue, configureSound, getSoundConfig, resetSound, setSoundEnabled, setSoundVolume, linkArticon, soundState, LIMITS, motionLevel, play } from '../src';

let created = 0, started = 0, state: 'running' | 'suspended' = 'running';
class Param { value = 0; setValueAtTime() { return this; } exponentialRampToValueAtTime() { return this; } setTargetAtTime() { return this; } }
class Node { connect(n: any) { return n; } disconnect() {} }
class Osc extends Node { type = 'sine'; frequency = new Param(); start() { started++; } stop() {} }
class Src extends Node { buffer: any; start() { started++; } stop() {} }
class FakeCtx { state = state; currentTime = 0; sampleRate = 8000; destination = new Node(); constructor() { created++; }
  createGain() { return Object.assign(new Node(), { gain: new Param() }); } createOscillator() { return new Osc(); } createBufferSource() { return new Src(); }
  createBiquadFilter() { return Object.assign(new Node(), { type: 'lowpass', Q: new Param(), frequency: new Param() }); } createStereoPanner() { return Object.assign(new Node(), { pan: new Param() }); }
  createDynamicsCompressor() { return Object.assign(new Node(), { threshold: new Param(), ratio: new Param(), attack: new Param(), release: new Param() }); }
  createBuffer(_c: number, n: number) { return { getChannelData: () => new Float32Array(n) }; } resume() { this.state = 'running'; return Promise.resolve(); } }

describe('sound bus', () => {
  beforeEach(() => { resetSound(); vi.useFakeTimers(); vi.setSystemTime(1000); started = 0; state = 'running'; (window as any).AudioContext = FakeCtx; });
  afterEach(() => { vi.useRealTimers(); });
  it('is off by default and plays nothing until enabled', () => {
    expect(getSoundConfig().enabled).toBe(false);
    expect(cue('tap')).toBe(false);
    expect(soundState().created).toBe(false);
  });
  it('plays one cue when enabled and clamps volume', () => {
    setSoundEnabled(true); setSoundVolume(4);
    expect(getSoundConfig().volume).toBe(1);
    expect(cue('success')).toBe(true);
    expect(started).toBeGreaterThan(0);
  });
  it('throttles the same key and caps cues per window', () => {
    setSoundEnabled(true);
    expect(cue('tap')).toBe(true);
    expect(cue('tap')).toBe(false); // same key inside perKeyMs
    let played = 1;
    for (let i = 0; i < 30; i++) { vi.advanceTimersByTime(LIMITS.perKeyMs + 1); vi.setSystemTime(Date.now()); if (cue('select', { key: 'k' + i })) played++; }
    expect(played).toBeLessThanOrEqual(LIMITS.maxPerWindow + Math.ceil((30 * (LIMITS.perKeyMs + 1)) / LIMITS.windowMs) * LIMITS.maxPerWindow);
  });
  it('plays at most one cue per DOM event (nested components)', () => {
    setSoundEnabled(true);
    const ev = new Event('click');
    expect(cue('tap', { event: ev })).toBe(true);
    expect(cue('select', { event: ev, key: 'other' })).toBe(false);
  });
  it('respects policies: silent plays nothing, essential only outcomes', () => {
    setSoundEnabled(true);
    expect(cue('tap', { policy: 'silent' })).toBe(false);
    expect(cue('tap', { policy: 'essential' })).toBe(false);
    expect(cue('success', { policy: 'essential' })).toBe(true);
  });
  it('drops (never queues) cues while the context is suspended', () => {
    state = 'suspended'; (window as any).AudioContext = class extends FakeCtx { state = 'suspended' as any; resume() { return Promise.resolve(); } };
    resetSound(); setSoundEnabled(true);
    expect(cue('tap', { key: 'x1' })).toBe(false);
  });
  it('syncs one visible toggle with Articon in both directions', () => {
    let a = { sound: { enabled: false, volume: 0.6 } }; const subs = new Set<any>();
    const api = { configure: (p: any) => { a = { sound: { ...a.sound, ...p.sound } }; subs.forEach((f) => f(a)); }, subscribe: (f: any) => { subs.add(f); return () => subs.delete(f); }, getConfig: () => a };
    const off = linkArticon(api);
    setSoundEnabled(true); expect(a.sound.enabled).toBe(true);
    api.configure({ sound: { enabled: false } }); expect(getSoundConfig().enabled).toBe(false);
    off(); configureSound({ enabled: true }); expect(a.sound.enabled).toBe(false);
  });
});

describe('motion runtime', () => {
  it('reads product preference and the OS setting; product can only reduce', () => {
    const root = document.createElement('div'); root.setAttribute('data-aui-motion', 'auto'); const el = document.createElement('span'); root.appendChild(el); document.body.appendChild(root);
    expect(motionLevel(el)).toBe('full');
    (globalThis as any).__reduced = true; expect(motionLevel(el)).toBe('reduced');
    root.setAttribute('data-aui-motion', 'none'); expect(motionLevel(el)).toBe('none');
    (globalThis as any).__reduced = false; root.setAttribute('data-aui-motion', 'reduced'); expect(motionLevel(el)).toBe('reduced');
  });
  it('play() resolves immediately (no animation) when motion is none', async () => {
    const root = document.createElement('div'); root.setAttribute('data-aui-motion', 'none'); const el = document.createElement('span'); root.appendChild(el);
    (el as any).animate = vi.fn();
    await play(el, { slot: 'control', full: [{ opacity: 0 }, { opacity: 1 }] });
    expect((el as any).animate).not.toHaveBeenCalled();
  });
});
