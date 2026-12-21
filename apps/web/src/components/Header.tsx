// S-01 header: ArtUI SiteHeader + the Display menu (Sound · Volume · Motion · Theme · Low-data). Hydrated client:idle
// because the mobile drawer and the Display controls need JS; all strings arrive as props (no copy tables in the bundle).
// The Display menu is a Popover (non-modal dialog), not a DropdownMenu: an APG menu can't hold switches and sliders.
import { useEffect, useState } from 'react';
import { Button, Popover, SegmentedControl, SiteHeader, Slider, Switch, type NavItem } from '@tarunno/artui';
import { unlockAudio } from '@tarunno/articon';
import { readPrefs, writePrefs, applyMode, lowDataOn, PREFS_EVENT, type Mode } from '../lib/prefs.ts';
import { resetSitePalette } from '../lib/site-palette.ts';
import { DEFAULT_VOLUME, followDisplay } from '../lib/display.ts';
import { BRAND_NAME } from '../config/site.ts';

export interface HeaderStrings {
  brandBy: string; cta: string; other: { label: string; href: string; lang: string }; menu: string; nav: string;
  display: string; sound: string; soundHint: string; volume: string; motion: string; motionAuto: string; motionReduce: string;
  theme: string; light: string; dark: string; system: string; lowData: string; lowDataHint: string; themeReset: string;
}

interface State { mode: Mode; sound: boolean; volume: number; motion: 'auto' | 'reduce'; lowData: boolean; custom: boolean }

function DisplayControls({ s, st, set, reset }: { s: HeaderStrings; st: State; set: (p: Partial<State>) => void; reset: () => void }) {
  return (
    <div className="display-controls">
      <Switch label={s.sound} description={s.soundHint} checked={st.sound} onCheckedChange={(on) => set({ sound: on })} />
      {st.sound && (
        <Slider label={s.volume} min={0} max={100} step={5} value={st.volume} onValueChange={(v) => set({ volume: v })} showValue format={(v) => `${v}%`} />
      )}
      <SegmentedControl label={s.motion} showLabel size="sm" fullWidth value={st.motion} onValueChange={(v) => set({ motion: v as State['motion'] })}
        options={[{ value: 'auto', label: s.motionAuto }, { value: 'reduce', label: s.motionReduce }]} />
      <SegmentedControl label={s.theme} showLabel size="sm" fullWidth value={st.mode} onValueChange={(v) => set({ mode: v as Mode })}
        options={[{ value: 'light', label: s.light }, { value: 'dark', label: s.dark }, { value: 'system', label: s.system }]} />
      <Switch label={s.lowData} description={s.lowDataHint} checked={st.lowData} onCheckedChange={(on) => set({ lowData: on })} />
      {/* lab.site.applied promises "Reset it any time from Display": shown only while a tried palette or lab theme styles the site. */}
      {st.custom && <Button variant="outline" tone="neutral" size="sm" onClick={reset}>{s.themeReset}</Button>}
    </div>
  );
}

export default function Header({ items, s }: { items: NavItem[]; s: HeaderStrings }) {
  const [st, setSt] = useState<State>({ mode: 'system', sound: false, volume: DEFAULT_VOLUME, motion: 'auto', lowData: false, custom: false });
  useEffect(() => {
    followDisplay();
    const sync = () => {
      const p = readPrefs();
      setSt({ mode: p.theme?.mode ?? 'system', sound: p.sound === true, volume: p.volume ?? DEFAULT_VOLUME, motion: p.motion ?? 'auto', lowData: lowDataOn(p), custom: !!p.theme?.palette });
    };
    sync();
    // Palette pages and the Theme Lab write prefs too; keep the menu in step (same page and other tabs).
    const onStorage = (e: StorageEvent) => { if (e.key === 'artui:prefs') sync(); };
    window.addEventListener(PREFS_EVENT, sync);
    window.addEventListener('storage', onStorage);
    return () => { window.removeEventListener(PREFS_EVENT, sync); window.removeEventListener('storage', onStorage); };
  }, []);
  const set = (patch: Partial<State>) => {
    const next = { ...st, ...patch };
    setSt(next);
    if (patch.mode) applyMode(patch.mode);
    // Turning Sound on is a user gesture: resume the AudioContext now so the next icon press can play (AC-S01-4).
    if (patch.sound) unlockAudio();
    writePrefs({
      sound: next.sound, volume: next.volume, motion: next.motion, lowData: next.lowData,
      theme: { ...(readPrefs().theme ?? {}), mode: next.mode },
    });
  };
  const reset = () => resetSitePalette();
  const lang = <a className="site-lang aui-link" href={s.other.href} lang={s.other.lang} hrefLang={s.other.lang}>{s.other.label}</a>;
  const display = (
    <Popover label={s.display} placement="bottom-end" width={300} trigger={<Button variant="ghost" size="sm" className="site-display">{s.display}</Button>}>
      <DisplayControls s={s} st={st} set={set} reset={reset} />
    </Popover>
  );
  return (
    <SiteHeader
      brand={
        <a className="site-brand" href="/">
          <span className="site-brand__word">{BRAND_NAME}</span>
          <span className="site-brand__by">{s.brandBy}</span>
        </a>
      }
      items={items}
      label={s.nav}
      menuLabel={s.menu}
      actions={<>{display}{lang}<Button href="/agents" size="sm">{s.cta}</Button></>}
      menuFooter={
        <div style={{ display: 'grid', gap: 'var(--aui-s-4)' }}>
          <p className="display-controls__title">{s.display}</p>
          <DisplayControls s={s} st={st} set={set} reset={reset} />
          {lang}
          <Button href="/agents" fullWidth>{s.cta}</Button>
        </div>
      }
      maxWidth="1200px"
    />
  );
}
