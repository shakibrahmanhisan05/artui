// S-05 minimum: preview (static SVG first, then the animated Articon icon), Play, Copy React with toast,
// and the live copy counter `icon:{name}:copy` (Convex). Hydrated client:idle (S-05 "controls island hydrates on idle").
import { useEffect, useRef, useState } from 'react';
import { loadIcon, type IconDef } from '@tarunno/articon';
import { Icon, type IconHandle } from '@tarunno/articon/react';
import { Button, ToastProvider, useToast } from '@tarunno/artui';
import { copyText } from '../lib/clipboard.ts';
import { getCount, MIN_SHOWN_COUNT, trackEvent } from '../lib/counter.ts';

export interface PreviewStrings { play: string; copy: string; copied: string; copyFail: string; copies: string; unavailable: string; codeLabel: string }
interface Props { name: string; svg: string; reactCode: string; s: PreviewStrings }

function Preview({ name, svg, reactCode, s }: Props) {
  const toast = useToast();
  const [def, setDef] = useState<IconDef | null>(null);
  const [count, setCount] = useState<number | null>(null);
  const [live, setLive] = useState<'loading' | 'ok' | 'down'>('loading');
  const [failed, setFailed] = useState(false);
  const handle = useRef<IconHandle>(null);
  const fallback = useRef<HTMLTextAreaElement>(null);
  const key = `icon:${name}:copy`;

  useEffect(() => {
    let alive = true;
    loadIcon(name as Parameters<typeof loadIcon>[0]).then((d) => alive && d && setDef(d)).catch(() => {});
    getCount(key).then((n) => { if (alive) { setCount(n); setLive('ok'); } }).catch(() => alive && setLive('down'));
    return () => { alive = false; };
  }, [name, key]);

  useEffect(() => { if (failed) fallback.current?.select(); }, [failed]);

  const onCopy = async () => {
    const ok = await copyText(reactCode);
    if (!ok) { setFailed(true); toast.toast({ title: s.copyFail, tone: 'danger' }); return; }
    setFailed(false);
    toast.toast({ title: s.copied, tone: 'success', duration: 2500 });
    try { await trackEvent(key); setCount(await getCount(key)); setLive('ok'); } catch { setLive('down'); }
  };

  return (
    <div>
      <div className="icon-stage" style={{ viewTransitionName: 'icon-glyph' }}>
        {def ? <Icon ref={handle} icon={def} size={120} animate="hover" onClick={() => handle.current?.play()} /> : <span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: svg }} />}
      </div>
      <div className="icon-actions">
        <Button variant="outline" onClick={() => handle.current?.play()} disabled={!def}>{s.play}</Button>
        <Button onClick={onCopy}>{s.copy}</Button>
      </div>
      {/* Focusable so keyboard users can scroll it sideways at 390 px (WCAG 2.1.1). */}
      <pre className="code-box" tabIndex={0} aria-label={s.codeLabel}><code>{reactCode}</code></pre>
      {failed && <textarea ref={fallback} className="copy-fallback" readOnly rows={3} value={reactCode} aria-label={s.copy} />}
      <p className="live-count" aria-live="polite">
        {live === 'ok' && count !== null && count >= MIN_SHOWN_COUNT ? `${count.toLocaleString('en')} ${s.copies}` : live === 'down' ? s.unavailable : ''}
      </p>
    </div>
  );
}

export default function IconPreview(p: Props) {
  return <ToastProvider position="bottom-center"><Preview {...p} /></ToastProvider>;
}
