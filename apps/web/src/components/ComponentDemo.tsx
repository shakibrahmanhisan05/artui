// S-08 Live demo panel (client:visible): toolbar (palette Select 68, mode toggle, style-pack Select 15, Reset) driving
// the shared demo frame (/frame/component) over postMessage. Starts from the site theme (the user's tried palette if
// any, else the site palette for the current mode). @390 the toolbar collapses into a "Theme" Popover.
import { useEffect, useRef, useState } from 'react';
import { Button, Popover, SegmentedControl, Select, Skeleton } from '@tarunno/artui';
import { readPrefs } from '../lib/prefs.ts';

export interface DemoStrings { demo: string; theme: string; reset: string; palette: string; mode: string; light: string; dark: string; pack: string; frame: string; error: string }
interface Props { name: string; demo: string; palettes: { slug: string; name: string }[]; packs: string[]; site: { light: string; dark: string }; s: DemoStrings }
type Mode = 'light' | 'dark';

function siteDefaults(site: Props['site']) {
  const dark = document.documentElement.dataset.mode === 'dark' || (document.documentElement.dataset.mode === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  const mode: Mode = dark ? 'dark' : 'light';
  return { mode, palette: readPrefs().theme?.palette ?? site[mode], pack: 'clean-minimal' };
}

export default function ComponentDemo({ name, demo, palettes, packs, site, s }: Props) {
  const [st, setSt] = useState<{ mode: Mode; palette: string; pack: string } | null>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [h, setH] = useState(240);
  const [narrow, setNarrow] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const d = siteDefaults(site);
    setSt(d);
    setSrc(`/frame/component?${new URLSearchParams({ name: demo, ...d })}`);
    const mq = matchMedia('(max-width: 600px)');
    const f = () => setNarrow(mq.matches);
    f(); mq.addEventListener('change', f);
    const on = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.source !== frame.current?.contentWindow) return;
      if (e.data?.type === 'artui-demo-ready') setReady(true);
      if (e.data?.type === 'artui-demo-size') setH(Math.max(240, e.data.h));
      if (e.data?.type === 'artui-demo-error') setFailed(true);
    };
    addEventListener('message', on);
    return () => { removeEventListener('message', on); mq.removeEventListener('change', f); };
  }, []);
  useEffect(() => {
    if (st && ready) frame.current?.contentWindow?.postMessage({ type: 'artui-demo', ...st }, location.origin);
  }, [st, ready]);

  const set = (patch: Partial<NonNullable<typeof st>>) => setSt((v) => (v ? { ...v, ...patch } : v));
  const tools = st && (
    <div className="comp-demo__tools">
      <Select size="sm" label={s.palette} value={st.palette} onValueChange={(palette) => set({ palette })} options={palettes.map((p) => ({ value: p.slug, label: p.name }))} />
      <SegmentedControl size="sm" label={s.mode} value={st.mode} onValueChange={(mode) => set({ mode: mode as Mode })} options={[{ value: 'light', label: s.light }, { value: 'dark', label: s.dark }]} />
      <Select size="sm" label={s.pack} value={st.pack} onValueChange={(pack) => set({ pack })} options={packs.map((p) => ({ value: p, label: p }))} />
      <Button size="sm" variant="ghost" tone="neutral" onClick={() => setSt(siteDefaults(site))}>{s.reset}</Button>
    </div>
  );
  return (
    <div className="comp-demo">
      <div className="comp-demo__bar">
        {narrow ? (
          <Popover label={s.theme} trigger={<Button size="sm" variant="outline" tone="neutral">{s.theme}</Button>}>{tools}</Popover>
        ) : tools}
      </div>
      <div className="comp-demo__stage" style={{ minHeight: 240 }}>
        {!ready && !failed && <Skeleton height={240} className="comp-demo__skeleton" />}
        {failed && <p className="comp-demo__error" role="status">{s.error}</p>}
        {src && <iframe ref={frame} className="comp-demo__frame" src={src} title={s.frame} loading="lazy" style={{ height: h, visibility: ready && !failed ? 'visible' : 'hidden' }} />}
      </div>
    </div>
  );
}
