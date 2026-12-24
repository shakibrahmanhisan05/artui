// The Display settings (S-01: Sound · Volume · Motion · Theme · Low-data) for the static header: React loads when the
// panel or the phone menu's "Display settings" row is first opened. Several mounts stay in step through prefs events.
// ArtUI controls inside a plain popover: an APG menu can't hold switches and sliders.
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, SegmentedControl, Slider, Switch } from '@tarunno/artui';
import { BRAND_EVERY_SECONDS, BRAND_LABEL, BRAND_ORDER, type BrandId } from '../../config/brand.ts';
import { BRAND_EVENT, brandKept, brandNow, brandsOn, keepBrand, wear } from '../../lib/brand.ts';
import { readPrefs, writePrefs, applyMode, lowDataOn, PREFS_EVENT, type Mode } from '../../lib/prefs.ts';
import { resetSitePalette } from '../../lib/site-palette.ts';
import { DEFAULT_VOLUME, unlockSound } from '../../lib/display.ts';

export interface DisplayStrings {
  sound: string; soundHint: string; volume: string; motion: string; motionAuto: string; motionReduce: string;
  theme: string; light: string; dark: string; system: string; lowData: string; lowDataHint: string; themeReset: string; look?: string; lookAuto?: string; lookAutoHint?: string;
}
interface State { mode: Mode; sound: boolean; volume: number; motion: 'auto' | 'reduce'; lowData: boolean; custom: boolean; brand: BrandId; kept: boolean }

const current = (): State => {
  const p = readPrefs();
  return { mode: p.theme?.mode ?? 'system', sound: p.sound === true, volume: p.volume ?? DEFAULT_VOLUME, motion: p.motion ?? 'auto', lowData: lowDataOn(p), custom: !!p.theme?.palette, brand: brandNow(), kept: brandKept() };
};

function DisplayControls({ s }: { s: DisplayStrings }) {
  const [st, setSt] = useState<State>(current);
  useEffect(() => {
    // The sound key, palette pages and the Theme Lab write prefs too; keep in step (same page and other tabs).
    const sync = () => setSt(current());
    const onStorage = (e: StorageEvent) => { if (e.key === 'artui:prefs') sync(); };
    window.addEventListener(PREFS_EVENT, sync);
    window.addEventListener(BRAND_EVENT, sync);
    window.addEventListener('storage', onStorage);
    return () => { window.removeEventListener(PREFS_EVENT, sync); window.removeEventListener(BRAND_EVENT, sync); window.removeEventListener('storage', onStorage); };
  }, []);
  const set = (patch: Partial<State>) => {
    const next = { ...st, ...patch };
    setSt(next);
    if (patch.mode) applyMode(patch.mode);
    // Turning Sound on is a user gesture: resume the AudioContext now so the next icon press can play (AC-S01-4).
    if (patch.sound) unlockSound();
    writePrefs({
      sound: next.sound, volume: next.volume, motion: next.motion, lowData: next.lowData,
      theme: { ...(readPrefs().theme ?? {}), mode: next.mode },
    });
  };
  return (
    <>
      <Switch label={s.sound} description={s.soundHint} checked={st.sound} onCheckedChange={(on) => set({ sound: on })} />
      {st.sound && (
        <Slider label={s.volume} min={0} max={100} step={5} value={st.volume} onValueChange={(v) => set({ volume: v })} showValue format={(v) => `${v}%`} />
      )}
      <SegmentedControl label={s.motion} showLabel size="sm" fullWidth value={st.motion} onValueChange={(v) => set({ motion: v as State['motion'] })}
        options={[{ value: 'auto', label: s.motionAuto }, { value: 'reduce', label: s.motionReduce }]} />
      <SegmentedControl label={s.theme} showLabel size="sm" fullWidth value={st.mode} onValueChange={(v) => set({ mode: v as Mode })}
        options={[{ value: 'light', label: s.light }, { value: 'dark', label: s.dark }, { value: 'system', label: s.system }]} />
      {/* The site's look (BRAND.md §4): choosing one keeps it, the switch lets it change by itself again. */}
      {s.look && brandsOn() && (
        <SegmentedControl label={s.look} showLabel size="sm" fullWidth value={st.custom ? '' : st.brand} onValueChange={(v) => void wear(v as BrandId, 'visitor')}
          options={BRAND_ORDER.map((id) => ({ value: id, label: BRAND_LABEL[id] }))} />
      )}
      {s.look && brandsOn() && BRAND_EVERY_SECONDS > 0 && <Switch label={s.lookAuto} description={s.lookAutoHint} checked={!st.kept} disabled={st.lowData || st.custom} onCheckedChange={(on) => keepBrand(!on)} />}
      <Switch label={s.lowData} description={s.lowDataHint} checked={st.lowData} onCheckedChange={(on) => set({ lowData: on })} />
      {/* lab.site.applied promises "Reset it any time from Display": shown only while a tried palette or lab theme styles the site. */}
      {st.custom && <Button variant="outline" tone="neutral" size="sm" onClick={() => resetSitePalette()}>{s.themeReset}</Button>}
    </>
  );
}

const mounted = new WeakSet<Element>();
export function mountDisplay(el: HTMLElement, s: DisplayStrings): void {
  if (mounted.has(el)) return;
  mounted.add(el);
  createRoot(el).render(<DisplayControls s={s} />);
}
