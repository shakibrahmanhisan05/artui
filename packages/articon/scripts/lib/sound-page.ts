// Runs inside the headless browser: renders sound events through an OfflineAudioContext using the shipped graph
// (createChain + scheduleEvents from src/core/audio.ts) and returns objective metrics.
import { createChain, scheduleEvents } from '../../src/core/audio';
import type { SoundEv } from '../../src/core/types';
import { analyse, SR } from './loudness';

const mulberry32 = (a: number) => () => {
  a |= 0;
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// Noise voices pick a random start offset in the noise buffer; seed it so every run measures the same samples.
(window as any).measureSound = async (events: SoundEv[], o: { volume: number; spatial: boolean; seed: number }) => {
  const real = Math.random;
  Math.random = mulberry32(o.seed);
  try {
    const off = new OfflineAudioContext(2, Math.ceil(SR * 1.6), SR);
    const master = createChain(off);
    master.gain.value = o.volume * 0.9; // steady state: what playSound sets after the first sound
    scheduleEvents(off, master, events, 0.005, { density: 1, panBias: 0, spatial: o.spatial });
    const buf = await off.startRendering();
    return analyse(buf.getChannelData(0), buf.getChannelData(1), SR);
  } finally {
    Math.random = real;
  }
};
(window as any).__soundReady = true;
