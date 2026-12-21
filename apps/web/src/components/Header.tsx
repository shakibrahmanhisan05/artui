// S-01 header: ArtUI SiteHeader + the Display menu (Sound · Volume · Motion · Theme · Low-data). Hydrated client:idle
// because the mobile drawer and the Display controls need JS; all strings arrive as props (no copy tables in the bundle).
// The Display menu is a Popover (non-modal dialog), not a DropdownMenu: an APG menu can't hold switches and sliders.
import { useEffect, useState } from 'react';
import { Button, Popover, SegmentedControl, SiteHeader, Slider, Switch, glyphs, type NavItem } from '@tarunno/artui';
import { readPrefs, writePrefs, applyMode, lowDataOn, PREFS_EVENT, type Mode } from '../lib/prefs.ts';
import { resetSitePalette } from '../lib/site-palette.ts';
import { DEFAULT_VOLUME, followDisplay, loadSound, unlockSound } from '../lib/display.ts';
import { BRAND_NAME } from '../config/site.ts';
import { SEARCH_EVENT } from '../lib/search-event.ts';
import { followSound } from '../lib/sound-cues.ts';
import type Dialog from './SearchDialog.tsx';
import type { SearchStrings } from './SearchDialog.tsx';

export interface HeaderStrings {
  brandBy: string; cta: string; other: { label: string; href: string; lang: string }; menu: string; nav: string;
  display: string; sound: string; soundHint: string; volume: string; motion: string; motionAuto: string; motionReduce: string;
  theme: string; light: string; dark: string; system: string; lowData: string; lowDataHint: string; themeReset: string;
  more: { more: string; menu: string; current: string };
  searchButton: string; search: SearchStrings;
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

/** Search (S-01): click, ⌘K / Ctrl K or `/` anywhere outside a field; the 404 page opens it with words filled in. */
const typing = (el: EventTarget | null) => el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

function Search({ s }: { s: HeaderStrings }) {
  const [open, setOpen] = useState(false);
  const [SearchDialog, setDialog] = useState<typeof Dialog>(); // stays mounted after the first open, for the closing motion and focus return
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');
  const [keys, setKeys] = useState('');
  // Not React.lazy: a chunk that can't load (offline, or a tab left open over a deploy) would take the whole header down.
  const show = (q = '', again = false) => {
    setQuery(q);
    setOpen(true);
    import('./SearchDialog.tsx').then((m) => { setDialog(() => m.default); setFailed(false); }, () => {
      if (again && navigator.onLine) location.reload(); // the file is gone: this page is older than the site
      else { setOpen(false); setFailed(true); }
    });
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const combo = (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k';
      if (combo) {
        e.preventDefault();
        if (document.querySelector('dialog.aui-cmdk[open]')) setOpen(false);
        else if (!document.querySelector('dialog[open]')) show();
      } else if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !e.defaultPrevented && !typing(e.target) && !document.querySelector('dialog[open]')) {
        e.preventDefault();
        show();
      }
    };
    const onEvent = (e: Event) => { e.preventDefault(); show((e as CustomEvent<string>).detail); }; // preventDefault = "answered"
    window.addEventListener('keydown', onKey);
    window.addEventListener(SEARCH_EVENT, onEvent);
    setKeys(/Mac|iP(hone|ad|od)/.test(navigator.platform) ? '⌘K' : 'Ctrl K');
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener(SEARCH_EVENT, onEvent); };
  }, []);
  return (
    <>
      <Button variant="ghost" tone="neutral" size="sm" className="site-search" data-keep="" aria-haspopup="dialog" aria-keyshortcuts="Meta+K Control+K /"
        icon={<glyphs.Search size={18} />}
        onClick={() => show()}>
        <span className="site-search__label">{s.searchButton}</span>
        {keys && <kbd className="aui-kbd site-search__keys" aria-hidden="true">{keys}</kbd>}
      </Button>
      {SearchDialog && <SearchDialog open={open} onOpenChange={setOpen} query={query} onQueryChange={setQuery} s={s.search} />}
      {failed && (
        <div className="search-fail" role="alert">
          <p>{s.search.error}</p>
          <Button size="sm" variant="outline" onClick={() => show('', true)}>{s.search.retry}</Button>
          <Button size="sm" variant="ghost" tone="neutral" onClick={() => setFailed(false)}>{s.search.close}</Button>
        </div>
      )}
    </>
  );
}

export default function Header({ items, s }: { items: NavItem[]; s: HeaderStrings }) {
  const [st, setSt] = useState<State>({ mode: 'system', sound: false, volume: DEFAULT_VOLUME, motion: 'auto', lowData: false, custom: false });
  useEffect(() => {
    followDisplay();
    const unsound = followSound(); // the header is on every page, so every ArtUI cue follows the Sound setting
    const sync = () => {
      const p = readPrefs();
      setSt({ mode: p.theme?.mode ?? 'system', sound: p.sound === true, volume: p.volume ?? DEFAULT_VOLUME, motion: p.motion ?? 'auto', lowData: lowDataOn(p), custom: !!p.theme?.palette });
    };
    sync();
    // Palette pages and the Theme Lab write prefs too; keep the menu in step (same page and other tabs).
    const onStorage = (e: StorageEvent) => { if (e.key === 'artui:prefs') sync(); };
    window.addEventListener(PREFS_EVENT, sync);
    window.addEventListener('storage', onStorage);
    return () => { unsound(); window.removeEventListener(PREFS_EVENT, sync); window.removeEventListener('storage', onStorage); };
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
  const reset = () => resetSitePalette();
  const lang = <a className="site-lang aui-link" href={s.other.href} lang={s.other.lang} hrefLang={s.other.lang}>{s.other.label}</a>;
  const display = (
    <Popover label={s.display} placement="bottom-end" width={300} onOpenChange={(open) => { if (open) void loadSound(); }}
      trigger={<Button variant="ghost" size="sm" className="site-display" onPointerEnter={() => void loadSound()}>{s.display}</Button>}>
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
      moreLabels={s.more}
      actions={<><Search s={s} />{display}{lang}<Button href="/agents" size="sm">{s.cta}</Button></>}
      menuFooter={
        <div style={{ display: 'grid', gap: 'var(--aui-s-4)' }}>
          <p className="display-controls__title">{s.display}</p>
          <DisplayControls s={s} st={st} set={set} reset={reset} />
          {lang}
          <Button href="/agents" fullWidth>{s.cta}</Button>
        </div>
      }
      maxWidth="1264px" // 1200 px of content plus its own side padding, so the brand lines up with the page
    />
  );
}
