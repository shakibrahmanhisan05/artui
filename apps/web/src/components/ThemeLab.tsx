// S-16 Theme Lab island (client:load). Controls on the left (≤600 px: a BottomSheet opened from "Theme controls"; ArtUI's
// sheet is modal, so the spec's always-visible 120 px peek would block the page — see OPEN-QUESTIONS lab_peek), the preview on
// the right: "Component sheet" = the shared demo frame in sheet mode, driven by the full ThemeConfig over postMessage;
// "Template" = a listed template's preview page in the same kind of frame, driven the same way (only offered when the
// registry lists templates);
// "This site" = the theme's tokens applied site-wide (kept across pages, cleared by reset). Exports at the bottom.
import { useEffect, useMemo, useRef, useState } from 'react';
import { BottomSheet, Button, Combobox, SegmentedControl, Select, Slider, ToastProvider, useToast } from '@tarunno/artui';
import { copyText } from '../lib/clipboard.ts';
import { readPrefs, writePrefs } from '../lib/prefs.ts';
import { applySiteTheme, resetSitePalette, sitePalette } from '../lib/site-palette.ts';
import { DEFAULTS, DENSITIES, INTENSITIES, PACKS, PERSONALITIES, SOUNDS, decodeShare, encodeShare, type LabState } from '../lib/theme-lab-state.ts';

// The theme engine (resolve, palettes, packs) loads right after hydration rather than with the page (S-38 JS budget).
type Engine = typeof import('../lib/theme-lab.ts');
let enginePromise: Promise<Engine> | null = null;
const loadEngine = () => (enginePromise ??= import('../lib/theme-lab.ts'));

export interface LabPalette { slug: string; name: string; strip: string[] }
export type LabStrings = Record<
  'palette' | 'shuffle' | 'mode' | 'light' | 'dark' | 'system' | 'pack' | 'motion' | 'intensity' | 'density' | 'sound' | 'volume' |
  'target' | 'sheet' | 'site' | 'exJson' | 'exCss' | 'exTailwind' | 'exShare' | 'copied' | 'fail' | 'invalid' | 'reduced' |
  'contrast' | 'applied' | 'reset' | 'controls' | 'frame' | 'notifications' | 'siteBody' | 'exportGroup' | 'template' | 'templateFrame',
  string
>;
export interface LabTemplate { slug: string; name: string }
type Target = 'sheet' | 'template' | 'site';
interface Props { palettes: LabPalette[]; templates: LabTemplate[]; s: LabStrings }

export default function ThemeLab(props: Props) {
  return <ToastProvider label={props.s.notifications}><Lab {...props} /></ToastProvider>;
}

function Lab({ palettes, templates, s }: Props) {
  const { toast } = useToast();
  const [st, setSt] = useState<LabState>(DEFAULTS);
  const [target, setTarget] = useState<Target>('sheet');
  const [tpl, setTpl] = useState(templates[0]?.slug ?? '');
  const [narrow, setNarrow] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [dark, setDark] = useState(false);
  const [ready, setReady] = useState(false);
  const [onSite, setOnSite] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const slugs = useMemo(() => palettes.map((p) => p.slug), [palettes]);

  useEffect(() => {
    const q = new URL(location.href).searchParams;
    const t = q.get('t');
    const pal = q.get('palette');
    if (t) {
      const decoded = decodeShare(t, slugs);
      if (decoded) setSt(decoded); else toast({ title: s.invalid, tone: 'warning' });
    } else if (pal && slugs.includes(pal)) setSt((v) => ({ ...v, palette: pal }));
    setOnSite(!!sitePalette());
    const mqN = matchMedia('(max-width: 600px)');
    const mqR = matchMedia('(prefers-reduced-motion: reduce)');
    const mqD = matchMedia('(prefers-color-scheme: dark)');
    const f = () => { setNarrow(mqN.matches); setReduced(mqR.matches || readPrefs().motion === 'reduce'); setDark(mqD.matches); };
    f();
    for (const m of [mqN, mqR, mqD]) m.addEventListener('change', f);
    const on = (e: MessageEvent) => { if (e.origin === location.origin && e.source === frame.current?.contentWindow && e.data?.type === 'artui-demo-ready') setReady(true); };
    addEventListener('message', on);
    return () => { for (const m of [mqN, mqR, mqD]) m.removeEventListener('change', f); removeEventListener('message', on); };
  }, []);

  // A new frame (sheet, or another template) must announce itself again before it gets the theme.
  useEffect(() => { if (target !== 'site') setReady(false); }, [target, tpl]);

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
  const opt = (xs: readonly string[]) => xs.map((x) => ({ value: x, label: x }));

  const controls = (
    <div className="lab-controls">
      <div className="lab-row">
        <Combobox label={s.palette} value={st.palette} onValueChange={(v) => v && set('palette', v)}
          options={palettes.map((p) => ({ value: p.slug, label: p.name, textValue: p.name, meta: <span className="lab-strip" aria-hidden="true">{p.strip.map((c, i) => <span key={i} style={{ background: c }} />)}</span> }))} />
        <Button variant="outline" tone="neutral" onClick={shuffle}>{s.shuffle}</Button>
      </div>
      <SegmentedControl label={s.mode} showLabel value={st.mode} onValueChange={(v) => set('mode', v as LabState['mode'])}
        options={[{ value: 'light', label: s.light }, { value: 'dark', label: s.dark }, { value: 'system', label: s.system }]} />
      <Select label={s.pack} value={st.pack} onValueChange={(v) => set('pack', v as LabState['pack'])} options={opt(PACKS)} />
      <Select label={s.motion} value={st.personality} onValueChange={(v) => set('personality', v as LabState['personality'])} options={opt(PERSONALITIES)} />
      <SegmentedControl label={s.intensity} showLabel value={st.intensity} onValueChange={(v) => set('intensity', v as LabState['intensity'])} options={opt(INTENSITIES)} />
      <SegmentedControl label={s.density} showLabel value={st.density} onValueChange={(v) => set('density', v as LabState['density'])} options={opt(DENSITIES)} />
      <SegmentedControl label={s.sound} showLabel value={st.sound} onValueChange={(v) => set('sound', v as LabState['sound'])} options={opt(SOUNDS)} />
      <Slider label={s.volume} min={0} max={1} step={0.05} value={st.volume} onValueChange={(v) => set('volume', v)} showValue format={(v) => `${Math.round(v * 100)}%`} disabled={st.sound === 'silent'} />
    </div>
  );

  return (
    <div className="lab">
      {narrow ? (
        <BottomSheet title={s.controls} open={sheetOpen} onOpenChange={setSheetOpen} snapPoints={[0.6, 0.92]} defaultSnap={0}
          trigger={<Button variant="outline" tone="neutral" className="lab-open">{s.controls}</Button>}>
          {controls}
        </BottomSheet>
      ) : <aside className="lab-panel" aria-label={s.controls}>{controls}</aside>}
      <div className="lab-main">
        <div className="lab-bar">
          <SegmentedControl label={s.target} showLabel value={target} onValueChange={(v) => setTarget(v as Target)}
            options={[{ value: 'sheet', label: s.sheet }, ...(templates.length ? [{ value: 'template', label: s.template }] : []), { value: 'site', label: s.site }]} />
          {target === 'template' && (
            <Select label={s.template} value={tpl} onValueChange={setTpl} options={templates.map((x) => ({ value: x.slug, label: x.name }))} />
          )}
          {(onSite || target === 'site') && (
            <Button variant="ghost" tone="neutral" onClick={() => { resetSitePalette(); setOnSite(false); setTarget('sheet'); }}>{s.reset}</Button>
          )}
        </div>
        {reduced && <p className="lab-note" role="note">{s.reduced}</p>}
        {ratio < 4.5 && <p className="lab-warn" role="status">{s.contrast.replace('{ratio}', ratio.toFixed(1))}</p>}
        {target === 'sheet' && <iframe ref={frame} className="lab-frame" src="/frame/component?sheet=1" title={s.frame} />}
        {target === 'template' && (
          <iframe key={tpl} ref={frame} className="lab-frame" src={`/templates/${tpl}/preview`}
            title={s.templateFrame.replace('{name}', templates.find((x) => x.slug === tpl)?.name ?? tpl)} />
        )}
        {target === 'site' && <p className="lab-site-note">{s.siteBody}</p>}
        <div className="lab-export" role="group" aria-label={s.exportGroup}>
          <Button variant="outline" tone="neutral" onClick={() => copy((e) => e.exportJSON(st))}>{s.exJson}</Button>
          <Button variant="outline" tone="neutral" onClick={() => copy((e) => e.exportCSS(st))}>{s.exCss}</Button>
          <Button variant="outline" tone="neutral" onClick={() => copy((e) => e.tailwindTheme(st))}>{s.exTailwind}</Button>
          <Button onClick={() => copy(shareURL)}>{s.exShare}</Button>
        </div>
      </div>
    </div>
  );
}
