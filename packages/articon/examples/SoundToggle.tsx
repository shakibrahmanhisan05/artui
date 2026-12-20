'use client';
// Explicit opt-in sound control. The click itself is the user gesture that unlocks Web Audio.
import { useEffect, useState } from 'react';
import { getConfig, setSoundEnabled, setVolume, subscribe, unlockAudio, Volume2, VolumeX } from '@tarunno/articon/react';

export function SoundToggle() {
  const [on, setOn] = useState(getConfig().sound.enabled);
  useEffect(() => subscribe((c) => setOn(c.sound.enabled)), []);
  return (
    <div>
      <button type="button" aria-pressed={on} onClick={() => { setSoundEnabled(!on); if (!on) unlockAudio(); }}>
        {on ? <Volume2 /> : <VolumeX />} {on ? 'Sound on' : 'Sound off'}
      </button>
      {on && (
        <label>
          Volume <input type="range" min={0} max={1} step={0.05} defaultValue={getConfig().sound.volume} onChange={(e) => setVolume(+e.target.value)} />
        </label>
      )}
    </div>
  );
}
