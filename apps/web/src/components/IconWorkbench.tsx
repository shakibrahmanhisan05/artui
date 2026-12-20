// S-05 Icon detail island (client:idle): large preview, Play, Sound preview, variant/size/stroke/colour controls and
// the Copy tabs (React · JSX · SVG · HTML · Vue · Agent prompt) + Download SVG. The static facts (H1, description,
// tags, Bangla keywords) arrive as `children`, server-rendered between the preview and the tabs. The Articon runtime
// loads lazily after hydration so the page stays inside the S-38 JS budget; until then the static SVG shows.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button, SegmentedControl, Select, Slider, Tabs, ToastProvider, useToast } from '@tarunno/artui';
import { opticalStroke } from '@tarunno/articon';
import { copyText } from '../lib/clipboard.ts';
import { getCount, MIN_SHOWN_COUNT, onFlushed, track } from '../lib/counter.ts';
import { followDisplay, reducedMotion } from '../lib/display.ts';
import { agentPrompt, htmlCode, jsxCode, reactCode, VARIANTS, vueCode, type AgentFacts, type IconVariant } from '../lib/icon-code.ts';

type Live = typeof import('./icons/live.ts');
type Tab = 'react' | 'jsx' | 'svg' | 'html' | 'vue' | 'agent';
const TABS: Tab[] = ['react', 'jsx', 'svg', 'html', 'vue', 'agent'];
const STROKE_VARIANTS: IconVariant[] = ['outline', 'duotone'];
const SESSION = 'artui:icons';

export interface WorkbenchStrings {
  play: string; soundPreview: string; soundHint: string; preview: string;
  variant: string; variants: Record<IconVariant, string>; size: string; stroke: string; strokeNa: string;
  colour: string; colourTheme: string; colourCustom: string; colourPick: string;
  formats: string; tabs: Record<Tab, string>; copy: string; copied: string; copyFail: string; vueNote: string;
  download: string; downloadFail: string; copies: string; unavailable: string;
}
interface Props { name: string; facts: AgentFacts; version: string; svgs: Record<IconVariant, string>; s: WorkbenchStrings; children?: ReactNode }

function Workbench({ name, facts, version, svgs, s, children }: Props) {
  const { toast } = useToast();
  const [variant, setVariant] = useState<IconVariant>('outline');
  const [size, setSize] = useState(32);
  const [stroke, setStroke] = useState(2);
  const [colour, setColour] = useState<'theme' | 'custom'>('theme');
  const [hex, setHex] = useState('');
  const [tab, setTab] = useState<Tab>('react');
  const [narrow, setNarrow] = useState(false);
  const [live, setLive] = useState<{ m: Live; def: import('./icons/live.ts').IconDef } | null>(null);
  const [count, setCount] = useState<number | null>(null);
  const [countState, setCountState] = useState<'loading' | 'ok' | 'down'>('loading');
  const [failed, setFailed] = useState('');
  const [fade, setFade] = useState(0);
  const handle = useRef<import('./icons/live.ts').IconHandle>(null);
  const soundKey = useRef({});
  const stage = useRef<HTMLDivElement>(null);
  const fallback = useRef<HTMLTextAreaElement>(null);
  const key = `icon:${name}:copy`;
  const ready = useRef(false);

  useEffect(() => {
    followDisplay();
    let alive = true;
    // Same controls as /icons (sessionStorage, this tab); ?variant= wins.
    try {
      const saved = JSON.parse(sessionStorage.getItem(SESSION) ?? '{}') as { variant?: IconVariant; size?: number; stroke?: number; colour?: 'theme' | 'custom'; hex?: string };
      if (saved.size) setSize(saved.size);
      if (saved.stroke) setStroke(saved.stroke);
      if (saved.colour) setColour(saved.colour);
      if (saved.hex) setHex(saved.hex);
      if (saved.variant && VARIANTS.includes(saved.variant)) setVariant(saved.variant);
    } catch { /* storage blocked */ }
    const v = new URLSearchParams(location.search).get('variant') as IconVariant | null;
    if (v && VARIANTS.includes(v)) setVariant(v);
    ready.current = true;
    const mq = matchMedia('(max-width: 600px)');
    const f = () => setNarrow(mq.matches);
    f(); mq.addEventListener('change', f);
    import('./icons/live.ts').then((m) => m.loadIcon(name).then((def) => { if (alive && def) setLive({ m, def }); })).catch(() => {});
    const refresh = () => getCount(key).then((n) => { if (alive) { setCount(n); setCountState('ok'); } }).catch(() => alive && setCountState('down'));
    void refresh();
    const off = onFlushed(() => void refresh());
    return () => { alive = false; off(); mq.removeEventListener('change', f); };
  }, [name, key]);

  useEffect(() => {
    if (!ready.current) return;
    try {
      const saved = JSON.parse(sessionStorage.getItem(SESSION) ?? '{}') as Record<string, unknown>;
      sessionStorage.setItem(SESSION, JSON.stringify({ ...saved, variant, size, stroke, colour, hex }));
    } catch { /* storage blocked */ }
    const u = new URL(location.href);
    if (variant === 'outline') u.searchParams.delete('variant'); else u.searchParams.set('variant', variant);
    if (u.href !== location.href) history.replaceState(history.state, '', u);
  }, [variant, size, stroke, colour, hex]);

  useEffect(() => { if (failed) fallback.current?.select(); }, [failed]);

  const strokeOk = STROKE_VARIANTS.includes(variant);
  const sw = strokeOk ? stroke : opticalStroke(size);
  const code: Record<Tab, string> = {
    react: reactCode(facts.component, variant, size),
    jsx: jsxCode(svgs[variant]),
    svg: svgs[variant],
    html: htmlCode(name, variant, version),
    vue: vueCode(name, variant),
    agent: agentPrompt(facts, variant),
  };

  const play = () => {
    if (reducedMotion()) setFade((n) => n + 1); // S-05: the end pose with a 150 ms opacity fade only
    handle.current?.play();
  };
  // S-05: an explicit user action, so it plays once even when global Sound is off; the setting is restored after.
  const previewSound = () => {
    if (!live) return;
    const { m, def } = live;
    m.unlockAudio();
    const go = () => {
      const was = m.getConfig().sound.enabled;
      m.configure({ sound: { enabled: true } });
      const ok = m.playSound(def.sound, soundKey.current);
      m.configure({ sound: { enabled: was } });
      return ok;
    };
    if (!go()) setTimeout(go, 80); // the audio context may still be starting on the very first press
  };
  const onCopy = async () => {
    const text = code[tab];
    if (!(await copyText(text))) { setFailed(text); toast({ title: s.copyFail, tone: 'danger' }); return; }
    setFailed('');
    toast({ title: s.copied, tone: 'success', duration: 2500 });
    track(key);
    setCount((n) => (n === null ? n : n + 1));
  };
  const download = () => {
    try {
      const url = URL.createObjectURL(new Blob([svgs[variant]], { type: 'image/svg+xml' }));
      const a = Object.assign(document.createElement('a'), { href: url, download: `${name}-${variant}.svg` });
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      track(`icon:${name}:download`);
    } catch {
      toast({ title: s.downloadFail, tone: 'danger', duration: 6000 });
    }
  };

  const Icon = live?.m.Icon;
  const colourStyle = colour === 'custom' && hex ? { color: hex } : undefined;
  const tabLabels = TABS.map((v) => ({ value: v, label: s.tabs[v] }));
  const panel = (
    <div className="icon-code">
      <pre className="code-box" tabIndex={0} aria-label={s.tabs[tab]} data-testid="icon-code"><code>{code[tab]}</code></pre>
      {tab === 'vue' && <p className="icon-code__note">{s.vueNote}</p>}
      {failed && <textarea ref={fallback} className="copy-fallback" readOnly rows={4} value={failed} aria-label={s.copy} />}
    </div>
  );

  return (
    <div className="icon-detail">
      {/* H1 first in the DOM (reading order, SEO); on desktop the preview sits in the left column (S-05). */}
      <div className="icon-detail__head">{children}</div>
      <div className="icon-detail__preview">
        <div ref={stage} className="icon-stage" style={{ viewTransitionName: 'icon-glyph', ['--ac-sw' as string]: String(sw), ...colourStyle }} data-fade={fade || undefined} key={fade}>
          {Icon && live ? (
            <Icon ref={handle} icon={live.def} variant={variant} size={120} strokeWidth={sw} animate="hover" onClick={play} />
          ) : (
            <span className="icon-stage__static" dangerouslySetInnerHTML={{ __html: svgs[variant] }} />
          )}
        </div>
        <div className="icon-actions">
          <Button variant="outline" tone="neutral" onClick={play} disabled={!live}>{s.play}</Button>
          <Button variant="outline" tone="neutral" onClick={previewSound} disabled={!live || !live.def.sound.length} aria-describedby="icon-sound-hint">{s.soundPreview}</Button>
        </div>
        <p id="icon-sound-hint" className="icon-actions__hint">{s.soundHint}</p>
        <div className="icon-controls" role="group" aria-label={s.preview}>
          <SegmentedControl label={s.variant} showLabel size="sm" value={variant} onValueChange={(v) => setVariant(v as IconVariant)}
            options={VARIANTS.map((v) => ({ value: v, label: s.variants[v] }))} />
          <Slider label={s.size} min={16} max={64} step={4} value={size} onValueChange={setSize} showValue format={(v) => `${v}px`} />
          <div className="icons-control">
            <Slider label={s.stroke} min={1} max={3} step={0.25} value={stroke} onValueChange={setStroke} showValue disabled={!strokeOk} />
            {!strokeOk && <p className="icons-control__hint">{s.strokeNa}</p>}
          </div>
          <div className="icons-control">
            <SegmentedControl label={s.colour} showLabel size="sm" value={colour}
              onValueChange={(v) => { setColour(v as 'theme' | 'custom'); if (!hex && stage.current) { const m = getComputedStyle(stage.current).color.match(/\d+/g); if (m) setHex('#' + m.slice(0, 3).map((x) => Number(x).toString(16).padStart(2, '0')).join('')); } }}
              options={[{ value: 'theme', label: s.colourTheme }, { value: 'custom', label: s.colourCustom }]} />
            {colour === 'custom' && (
              <label className="icons-colour">
                <span>{s.colourPick}</span>
                <input type="color" value={hex || '#000000'} onChange={(e) => setHex(e.currentTarget.value)} />
                <code>{hex}</code>
              </label>
            )}
          </div>
        </div>
      </div>
      <div className="icon-detail__copy">
        <div className="icon-copy">
          {narrow ? (
            <>
              <Select label={s.formats} hideLabel value={tab} onValueChange={(v) => setTab(v as Tab)} options={tabLabels} />
              {panel}
            </>
          ) : (
            <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
              <Tabs.List label={s.formats}>{tabLabels.map((x) => <Tabs.Trigger key={x.value} value={x.value}>{x.label}</Tabs.Trigger>)}</Tabs.List>
              {TABS.map((v) => <Tabs.Panel key={v} value={v}>{v === tab ? panel : null}</Tabs.Panel>)}
            </Tabs>
          )}
          <div className="icon-actions">
            <Button onClick={onCopy} data-testid="icon-copy">{s.copy} {s.tabs[tab]}</Button>
            <Button variant="outline" tone="neutral" onClick={download} data-testid="icon-download">{s.download}</Button>
          </div>
          <p className="live-count" aria-live="polite">
            {countState === 'ok' && count !== null && count >= MIN_SHOWN_COUNT ? s.copies.replace('{n}', count.toLocaleString('en')) : countState === 'down' ? s.unavailable : ''}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function IconWorkbench(p: Props) {
  return <ToastProvider position="bottom-center"><Workbench {...p} /></ToastProvider>;
}
