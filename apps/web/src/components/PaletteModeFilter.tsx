// S-10/S-12 mode filter (All / Light / Dark), client:idle. Cards stay in the static HTML; this only hides them.
import { useEffect, useState } from 'react';
import { SegmentedControl } from '@tarunno/artui';

export interface ModeStrings { label: string; all: string; light: string; dark: string; empty: string }
type Mode = 'all' | 'light' | 'dark';

export default function PaletteModeFilter({ s }: { s: ModeStrings }) {
  const [mode, setMode] = useState<Mode>('all');
  useEffect(() => {
    const m = new URL(location.href).searchParams.get('mode');
    if (m === 'light' || m === 'dark') setMode(m);
  }, []);
  useEffect(() => {
    let shown = 0;
    for (const li of document.querySelectorAll<HTMLElement>('[data-pal]')) {
      const hit = mode === 'all' || li.dataset.mode === mode;
      li.hidden = !hit;
      if (hit) shown++;
    }
    for (const sec of document.querySelectorAll<HTMLElement>('[data-pal-section]')) sec.hidden = !sec.querySelector('[data-pal]:not([hidden])');
    const empty = document.getElementById('pal-empty');
    if (empty) {
      empty.hidden = shown > 0;
      empty.textContent = s.empty.replace('{mode}', (mode === 'dark' ? s.dark : s.light).toLowerCase());
    }
    const u = new URL(location.href);
    if (mode === 'all') u.searchParams.delete('mode'); else u.searchParams.set('mode', mode);
    history.replaceState(null, '', u);
  }, [mode, s]);
  return (
    <SegmentedControl label={s.label} showLabel value={mode} onValueChange={(v) => setMode(v as Mode)}
      options={[{ value: 'all', label: s.all }, { value: 'light', label: s.light }, { value: 'dark', label: s.dark }]} />
  );
}
