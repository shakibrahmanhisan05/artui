// S-16 Theme Lab island (client:load), v2 (PRESS-IT.md §6.7). Every control is a key or chip with a human name. Desktop: the
// controls in a column that scrolls with the page, the preview beside them filling the screen and staying in view (one scroll
// bar; the export keys sit with the controls and never cover the preview). Phone: the preview on top, one row of chips below,
// each opening a short sheet with that group's keys. Preview targets: "Component sheet" = the shared demo frame in sheet mode,
// driven by the full ThemeConfig over postMessage; "Template" = a listed template's preview page driven the same way; "This
// site" = the theme's tokens applied site-wide (kept across pages, cleared by reset).
import { useEffect, useMemo, useRef, useState, type ReactNode, type SyntheticEvent } from 'react';
import { Combobox, Select, Slider, ToastProvider, useToast } from '@tarunno/artui';
import Key from './site/Key.tsx';
import { copyText } from '../lib/clipboard.ts';
import { readPrefs, writePrefs } from '../lib/prefs.ts';
import { applySiteTheme, resetSitePalette, sitePalette } from '../lib/site-palette.ts';
import { DEFAULTS, DENSITIES, INTENSITIES, PERSONALITIES, SOUNDS, decodeShare, encodeShare, type LabState } from '../lib/theme-lab-state.ts';

// The theme engine (resolve, palettes, packs) loads right after hydration rather than with the page (S-38 JS budget).
type Engine = typeof import('../lib/theme-lab.ts');
let enginePromise: Promise<Engine> | null = null;
const loadEngine = () => (enginePromise ??= import('../lib/theme-lab.ts'));

export interface LabPalette { slug: string; name: string; strip: string[] }
export interface LabOption { value: string; label: string }
export type LabStrings = Record<
  'palette' | 'shuffle' | 'mode' | 'light' | 'dark' | 'system' | 'pack' | 'motion' | 'intensity' | 'density' | 'sound' | 'volume' |
  'target' | 'sheet' | 'site' | 'exJson' | 'exCss' | 'exTailwind' | 'exShare' | 'copied' | 'fail' | 'invalid' | 'reduced' |
  'contrast' | 'chipExport' | 'applied' | 'reset' | 'controls' | 'frame' | 'notifications' | 'siteBody' | 'exportGroup' | 'template' | 'templateFrame' |
  'h1' | 'intro' | 'close' | 'chip',
  string
>;
export interface LabTemplate { slug: string; name: string }
type Target = 'sheet' | 'template' | 'site';
type Group = 'palette' | 'mode' | 'style' | 'motion' | 'density' | 'sound' | 'export';
interface Props { palettes: LabPalette[]; templates: LabTemplate[]; packs: LabOption[]; names: Record<string, string>; s: LabStrings }

export default function ThemeLab(props: Props) {
  return <ToastProvider label={props.s.notifications}><Lab {...props} /></ToastProvider>;
}

/** A row of radio keys: the chosen key stays down (styles/keys.css `.ix-radio`). */
function Keys({ name, legend, value, options, onPick }: { name: string; legend: string; value: string; options: LabOption[]; onPick: (v: string) => void }) {
  return (
    <fieldset className="lab-group">
      <legend>{legend}</legend>
      <div className="ix-radios">
        {options.map((o) => (
          <label key={o.value} className="key ix-radio" data-tone="plain">
            <input className="aui-vh" type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onPick(o.value)} />
            <span className="key__top"><span className="key__label">{o.label}</span></span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Lab({ palettes, templates, packs, names, s }: Props) {
  const { toast } = useToast();
  const [st, setSt] = useState<LabState>(DEFAULTS);
  const [target, setTarget] = useState<Target>('sheet');
  const [tpl, setTpl] = useState(templates[0]?.slug ?? '');
  const [narrow, setNarrow] = useState(false);
  const [open, setOpen] = useState<Group | null>(null);
  const [reduced, setReduced] = useState(false);
  const [dark, setDark] = useState(false);
  const [ready, setReady] = useState(false);
  const [onSite, setOnSite] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  // One scroll bar (PRESS-IT §6.7): the preview fills the screen and still scrolls by wheel, touch and keys, but its own bar
  // is hidden so it never stands beside the page's. Both previews are same-origin.
  const hideBar = (f: HTMLIFrameElement | null) => { const root = f?.contentDocument?.documentElement; if (root) root.style.scrollbarWidth = 'none'; };
  const oneBar = (e: SyntheticEvent<HTMLIFrameElement>) => hideBar(e.currentTarget);
  const sheetRef = useRef<HTMLDivElement>(null);
  const chipFor = useRef<HTMLButtonElement | null>(null);
  const slugs = useMemo(() => palettes.map((p) => p.slug), [palettes]);
  const opts = (xs: readonly string[]) => xs.map((x) => ({ value: x, label: names[x] ?? x }));

  useEffect(() => {
    const q = new URL(location.href).searchParams;
    const t = q.get('t');
    const pal = q.get('palette');
    if (t) {
      const decoded = decodeShare(t, slugs);
      if (decoded) setSt(decoded); else toast({ title: s.invalid, tone: 'warning' });
    } else if (pal && slugs.includes(pal)) setSt((v) => ({ ...v, palette: pal }));
    setOnSite(!!sitePalette());
    const mqN = matchMedia('(max-width: 1023px)');
    const mqR = matchMedia('(prefers-reduced-motion: reduce)');
    const mqD = matchMedia('(prefers-color-scheme: dark)');
    const f = () => { setNarrow(mqN.matches); setReduced(mqR.matches || readPrefs().motion === 'reduce'); setDark(mqD.matches); };
    f();
    for (const m of [mqN, mqR, mqD]) m.addEventListener('change', f);
    const on = (e: MessageEvent) => { if (e.origin === location.origin && e.source === frame.current?.contentWindow && e.data?.type === 'artui-demo-ready') { hideBar(frame.current); setReady(true); } };
    addEventListener('message', on);
    return () => { for (const m of [mqN, mqR, mqD]) m.removeEventListener('change', f); removeEventListener('message', on); };
  }, []);

  // A new frame (sheet, or another template) must announce itself again before it gets the theme.
  useEffect(() => { if (target !== 'site') setReady(false); }, [target, tpl]);
  // Leaving the phone layout closes any open sheet.
  useEffect(() => { if (!narrow) setOpen(null); }, [narrow]);
  // An open sheet takes focus; Esc closes it and focus returns to its chip.
  useEffect(() => {
    if (!open) return;
    const g = sheetRef.current?.querySelector(`[data-g="${open}"]`);
    (g?.querySelector<HTMLElement>('input:checked') ?? g?.querySelector<HTMLElement>('input, button'))?.focus();
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [open]);

  const [engine, setEngine] = useState<Engine | null>(null);
  useEffect(() => { void loadEngine().then(setEngine); }, []);
  const previewDark = st.mode === 'dark' || (st.mode === 'system' && dark);
  const ratio = useMemo(() => { if (!engine) return 21; try { return engine.textContrast(st, previewDark); } catch { return 21; } }, [engine, st, previewDark]);

  // Drive the sheet: reduced motion wins over the chosen personality; sound plays only when global Sound is on (S-16).
  useEffect(() => {
    if (!ready || !engine) return;
    const cfg = engine.toConfig(st);
    cfg.motion = { ...cfg.motion, preference: reduced ? 'reduced' : 'auto' };
    if (!readPrefs().sound) cfg.sound = { ...cfg.sound, policy: 'silent' };
    frame.current?.contentWindow?.postMessage({ type: 'artui-theme', config: cfg }, location.origin);
  }, [engine, st, ready, reduced]);

  // "This site" keeps following the controls while selected.
  useEffect(() => {
    if (target !== 'site' || !engine) return;
    try {
      applySiteTheme(engine.siteCSS(st), st.palette);
      if (st.mode !== readPrefs().theme?.mode) { writePrefs({ theme: { ...readPrefs().theme, mode: st.mode } }); document.documentElement.dataset.mode = st.mode; }
      if (!onSite) { toast({ title: s.applied, tone: 'success' }); setOnSite(true); }
    } catch { toast({ title: s.fail, tone: 'danger' }); }
  }, [engine, st, target]);

  const set = <K extends keyof LabState>(k: K, v: LabState[K]) => setSt((x) => ({ ...x, [k]: v }));
  const copy = async (make: (e: Engine) => string) => {
    try { const ok = await copyText(make(await loadEngine())); toast({ title: ok ? s.copied : s.fail, tone: ok ? 'success' : 'danger', duration: 3000 }); }
    catch { toast({ title: s.fail, tone: 'danger' }); }
  };
  const shareURL = () => `${location.origin}/theme-lab?t=${encodeShare(st)}`;
  const shuffle = () => {
    const others = slugs.filter((x) => x !== st.palette);
    set('palette', others[Math.floor(Math.random() * others.length)]!);
  };
  function close(): void { setOpen(null); chipFor.current?.focus(); }

  const modeOpts = [{ value: 'light', label: s.light }, { value: 'dark', label: s.dark }, { value: 'system', label: s.system }];
  const targetOpts = [{ value: 'sheet', label: s.sheet }, ...(templates.length ? [{ value: 'template', label: s.template }] : []), { value: 'site', label: s.site }];
  const palName = palettes.find((p) => p.slug === st.palette)?.name ?? st.palette;
  const label = (o: LabOption[], v: string) => o.find((x) => x.value === v)?.label ?? v;

  const groups: Record<Group, { title: string; value: string; body: ReactNode }> = {
    palette: {
      title: s.palette, value: palName,
      body: (
        <div className="lab-group lab-pal">
          <Combobox label={s.palette} value={st.palette} onValueChange={(v) => v && set('palette', v)}
            options={palettes.map((p) => ({ value: p.slug, label: p.name, textValue: p.name, meta: <span className="lab-strip" aria-hidden="true">{p.strip.map((c, i) => <span key={i} style={{ background: c }} />)}</span> }))} />
          <Key tone="plain" size={44} wide onClick={shuffle}><span className="key__label">{s.shuffle}</span></Key>
        </div>
      ),
    },
    mode: { title: s.mode, value: label(modeOpts, st.mode), body: <Keys name="lab-mode" legend={s.mode} value={st.mode} options={modeOpts} onPick={(v) => set('mode', v as LabState['mode'])} /> },
    style: { title: s.pack, value: label(packs, st.pack), body: <Keys name="lab-pack" legend={s.pack} value={st.pack} options={packs} onPick={(v) => set('pack', v as LabState['pack'])} /> },
    motion: {
      title: s.motion, value: `${names[st.personality] ?? st.personality} · ${names[st.intensity] ?? st.intensity}`,
      body: (
        <>
          <Keys name="lab-motion" legend={s.motion} value={st.personality} options={opts(PERSONALITIES)} onPick={(v) => set('personality', v as LabState['personality'])} />
          <Keys name="lab-intensity" legend={s.intensity} value={st.intensity} options={opts(INTENSITIES)} onPick={(v) => set('intensity', v as LabState['intensity'])} />
        </>
      ),
    },
    density: { title: s.density, value: names[st.density] ?? st.density, body: <Keys name="lab-density" legend={s.density} value={st.density} options={opts(DENSITIES)} onPick={(v) => set('density', v as LabState['density'])} /> },
    sound: {
      title: s.sound, value: names[st.sound] ?? st.sound,
      body: (
        <>
          <Keys name="lab-sound" legend={s.sound} value={st.sound} options={opts(SOUNDS)} onPick={(v) => set('sound', v as LabState['sound'])} />
          <div className="lab-group">
            <Slider label={s.volume} min={0} max={1} step={0.05} value={st.volume} onValueChange={(v) => set('volume', v)} showValue format={(v) => `${Math.round(v * 100)}%`} disabled={st.sound === 'silent'} />
          </div>
        </>
      ),
    },
    export: {
      title: s.exportGroup, value: s.chipExport,
      body: (
        <div className="lab-group lab-export" role="group" aria-label={s.exportGroup}>
          <Key tone="plain" size={44} wide onClick={() => copy((e) => e.exportJSON(st))}><span className="key__label">{s.exJson}</span></Key>
          <Key tone="plain" size={44} wide onClick={() => copy((e) => e.exportCSS(st))}><span className="key__label">{s.exCss}</span></Key>
          <Key tone="plain" size={44} wide onClick={() => copy((e) => e.tailwindTheme(st))}><span className="key__label">{s.exTailwind}</span></Key>
          <Key tone="primary" size={44} wide onClick={() => copy(shareURL)}><span className="key__label">{s.exShare}</span></Key>
        </div>
      ),
    },
  };

  // A chip's name is its own text, "Mode: System" (lab.chip.label), so what is seen is what is said. The colon is inline and
  // zero-size (a hidden absolute span would make Chrome read "Mode : System"); the two lines are flex items, which give the space.
  const chipSep = s.chip.slice(s.chip.indexOf('{group}') + '{group}'.length, s.chip.indexOf('{value}'));
  const chips: [Group, string, string][] = (Object.keys(groups) as Group[]).map((g) => [g, groups[g].title, groups[g].value]);

  return (
    <div className="lab" data-lab data-open={open ?? undefined}>
      <header className="lab-head">
        <h1>{s.h1}</h1>
        <p>{s.intro}</p>
      </header>
      <section className="lab-panel" id="lab-panel" ref={sheetRef} aria-label={open ? undefined : s.controls}
        role={open ? 'dialog' : undefined} aria-modal={open ? false : undefined} aria-labelledby={open ? 'lab-sheet-h' : undefined}>
        <div className="lab-sheet__bar">
          <h2 id="lab-sheet-h">{open ? groups[open].title : s.controls}</h2>
          <Key tone="plain" size={40} wide data-close onClick={close}><span className="key__label">{s.close}</span></Key>
        </div>
        {(Object.keys(groups) as Group[]).map((g) => (
          <div key={g} className="lab-g" data-g={g} data-on={open === g || undefined}>{groups[g].body}</div>
        ))}
      </section>
      <div className="lab-main">
        <div className="lab-bar">
          <Keys name="lab-target" legend={s.target} value={target} options={targetOpts} onPick={(v) => setTarget(v as Target)} />
          {target === 'template' && (
            <div className="lab-tpl"><Select label={s.template} value={tpl} onValueChange={setTpl} options={templates.map((x) => ({ value: x.slug, label: x.name }))} /></div>
          )}
          {(onSite || target === 'site') && (
            <Key tone="plain" size={40} wide onClick={() => { resetSitePalette(); setOnSite(false); setTarget('sheet'); }}><span className="key__label">{s.reset}</span></Key>
          )}
        </div>
        {reduced && <p className="lab-note" role="note">{s.reduced}</p>}
        {ratio < 4.5 && <p className="lab-warn" role="status">{s.contrast.replace('{ratio}', ratio.toFixed(1))}</p>}
        {target === 'sheet' && <iframe ref={frame} className="lab-frame" src="/frame/component?sheet=1" title={s.frame} onLoad={oneBar} />}
        {target === 'template' && (
          <iframe key={tpl} ref={frame} className="lab-frame" src={`/templates/${tpl}/preview`} onLoad={oneBar}
            title={s.templateFrame.replace('{name}', templates.find((x) => x.slug === tpl)?.name ?? tpl)} />
        )}
        {target === 'site' && <p className="lab-site-note">{s.siteBody}</p>}
      </div>
      <div className="lab-chips" role="group" aria-label={s.controls}>
        {chips.map(([g, title, value]) => (
          <button key={g} type="button" className="key lab-chip" data-tone="plain" aria-expanded={open === g} aria-controls="lab-panel"
            onClick={(e) => { chipFor.current = e.currentTarget; setOpen(open === g ? null : g); }}>
            <span className="key__top"><span className="lab-chip__g">{title}<span className="lab-chip__sep">{chipSep.trim()}</span></span><span className="lab-chip__v">{value}</span></span>
          </button>
        ))}
      </div>
    </div>
  );
}
