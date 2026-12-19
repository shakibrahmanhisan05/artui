/**
 * Media components completing the catalogue: cropper, image editor toolbar, avatar editing and upload,
 * media upload preview, panorama viewer, product image zoom, live audio level, voice mode, generated image
 * card, and the standalone carousel / playback controls.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type ReactNode } from 'react';
import { useControllable } from '../react/hooks';
import { useAnnounce, useCue } from '../react/theme';
import * as G from '../react/glyphs';
import { Button, DownloadButton, IconButton } from './buttons';
import { Slider, TextField } from './forms';
import { Dialog, DropdownMenu, Popover } from './overlays';
import { Toolbar } from './navparts';
import { ProgressBar, StatusBadge, InlineError } from './feedback';
import { Avatar, PlayButton } from './media';
import { useLevel } from './more-inputs';

// ── Cropper ─────────────────────────────────────────────────────────────────
export interface CropState { x: number; y: number; zoom: number; rotation: number; flipH: boolean }
export const DEFAULT_CROP: CropState = { x: 0, y: 0, zoom: 1, rotation: 0, flipH: false };
export interface CropperHandle { toBlob: (size?: number, type?: string) => Promise<Blob> }
const loadImg = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = rej; i.src = src; });
/**
 * Crop, zoom, rotate and flip an image inside a fixed crop window. Drag or use the arrow keys to move the
 * image, + and − (or the slider) to zoom. `ref.toBlob()` renders the crop in the browser.
 */
export const Cropper = forwardRef<CropperHandle, { src: string; aspect?: number; round?: boolean; value?: CropState; defaultValue?: CropState; onValueChange?: (c: CropState) => void; filter?: string; label?: string; height?: number }>(function Cropper({ src, aspect = 1, round, value, defaultValue = DEFAULT_CROP, onValueChange, filter, label = 'Crop area', height = 300 }, ref) {
  const [c, setC] = useControllable(value, defaultValue, onValueChange);
  const stage = useRef<HTMLDivElement>(null);
  const [nat, setNat] = useState<{ w: number; h: number } | null>(null);
  const [box, setBox] = useState({ w: 400, h: height });
  const drag = useRef<{ x: number; y: number; cx: number; cy: number } | null>(null);
  useEffect(() => { const el = stage.current; if (!el) return; const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight })); ro.observe(el); return () => ro.disconnect(); }, []);
  const cw = Math.min(box.w - 32, (box.h - 32) * aspect), ch = cw / aspect;
  const rot = ((c.rotation % 360) + 360) % 360, swap = rot === 90 || rot === 270;
  const iw = nat ? (swap ? nat.h : nat.w) : 1, ih = nat ? (swap ? nat.w : nat.h) : 1;
  const base = Math.max(cw / iw, ch / ih), s = base * c.zoom;
  const lim = { x: Math.max(0, (iw * s - cw) / 2), y: Math.max(0, (ih * s - ch) / 2) };
  const clamp = (n: CropState): CropState => ({ ...n, x: Math.max(-lim.x, Math.min(lim.x, n.x)), y: Math.max(-lim.y, Math.min(lim.y, n.y)) });
  const set = (p: Partial<CropState>) => setC(clamp({ ...c, ...p }));
  useImperativeHandle(ref, () => ({
    async toBlob(size = 512, type = 'image/png') {
      const img = await loadImg(src);
      const k = size / cw; const out = document.createElement('canvas'); out.width = size; out.height = Math.round(size / aspect);
      const g = out.getContext('2d')!;
      if (filter) g.filter = filter;
      g.translate(out.width / 2 + c.x * k, out.height / 2 + c.y * k); g.rotate((c.rotation * Math.PI) / 180); g.scale((c.flipH ? -1 : 1) * s * k, s * k);
      g.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      return new Promise<Blob>((res, rej) => out.toBlob((b) => (b ? res(b) : rej(new Error('Crop failed'))), type, 0.92));
    },
  }), [src, c, cw, s, aspect, filter]);
  return (
    <div className="aui-cropper">
      <div ref={stage} className="aui-cropper__stage" style={{ height }} tabIndex={0} role="group" aria-label={`${label}. Arrow keys move the image, plus and minus zoom.`} aria-describedby={undefined}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, cx: c.x, cy: c.y }; }}
        onPointerMove={(e) => { const d = drag.current; if (d) set({ x: d.cx + e.clientX - d.x, y: d.cy + e.clientY - d.y }); }}
        onPointerUp={() => { drag.current = null; }}
        onWheel={(e) => { set({ zoom: Math.max(1, Math.min(4, c.zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08))) }); }}
        onKeyDown={(e) => {
          const st = e.shiftKey ? 40 : 8;
          const m: Record<string, Partial<CropState>> = { ArrowLeft: { x: c.x - st }, ArrowRight: { x: c.x + st }, ArrowUp: { y: c.y - st }, ArrowDown: { y: c.y + st }, '+': { zoom: Math.min(4, c.zoom + 0.1) }, '=': { zoom: Math.min(4, c.zoom + 0.1) }, '-': { zoom: Math.max(1, c.zoom - 0.1) } };
          if (m[e.key]) { e.preventDefault(); set(m[e.key]); }
        }}>
        <img src={src} alt="" draggable={false} onLoad={(e) => setNat({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
          style={{ width: nat?.w, height: nat?.h, filter, transform: `translate(-50%, -50%) translate(${c.x}px, ${c.y}px) rotate(${c.rotation}deg) scale(${(c.flipH ? -1 : 1) * s}, ${s})` }} />
        <div className="aui-cropper__window" data-round={round || undefined} style={{ width: cw, height: ch }} aria-hidden="true"><span /><span /></div>
      </div>
      <Slider label="Zoom" min={1} max={4} step={0.05} largeStep={0.5} value={c.zoom} onValueChange={(zoom) => set({ zoom })} format={(v) => `${Math.round(v * 100)}%`} />
    </div>
  );
});

// ── Image editor toolbar ────────────────────────────────────────────────────
export interface ImageAdjust { brightness: number; contrast: number; saturation: number }
export const adjustFilter = (a: ImageAdjust) => `brightness(${a.brightness}%) contrast(${a.contrast}%) saturate(${a.saturation}%)`;
/** APG toolbar for an image editor: rotate, flip, zoom, adjustments and reset. Drives a Cropper's state. */
export function ImageEditorToolbar({ crop, onCrop, adjust, onAdjust, onReset, label = 'Image tools' }: { crop: CropState; onCrop: (c: CropState) => void; adjust?: ImageAdjust; onAdjust?: (a: ImageAdjust) => void; onReset?: () => void; label?: string }) {
  return (
    <Toolbar label={label} className="aui-imgtools">
      <IconButton label="Rotate left" icon={<G.Rotate style={{ transform: 'scaleX(-1)' }} />} variant="ghost" tone="neutral" onClick={() => onCrop({ ...crop, rotation: crop.rotation - 90, x: 0, y: 0 })} />
      <IconButton label="Rotate right" icon={<G.Rotate />} variant="ghost" tone="neutral" onClick={() => onCrop({ ...crop, rotation: crop.rotation + 90, x: 0, y: 0 })} />
      <IconButton label="Flip horizontally" icon={<G.FlipH />} variant="ghost" tone="neutral" aria-pressed={crop.flipH} onClick={() => onCrop({ ...crop, flipH: !crop.flipH })} />
      <span className="aui-toolbar__sep" role="separator" />
      <IconButton label="Zoom out" icon={<G.ZoomOut />} variant="ghost" tone="neutral" disabled={crop.zoom <= 1} onClick={() => onCrop({ ...crop, zoom: Math.max(1, crop.zoom - 0.25) })} />
      <span className="aui-imgtools__zoom aui-num" aria-live="polite">{Math.round(crop.zoom * 100)}%</span>
      <IconButton label="Zoom in" icon={<G.ZoomIn />} variant="ghost" tone="neutral" disabled={crop.zoom >= 4} onClick={() => onCrop({ ...crop, zoom: Math.min(4, crop.zoom + 0.25) })} />
      {adjust && onAdjust && <>
        <span className="aui-toolbar__sep" role="separator" />
        <Popover label="Adjust" trigger={<Button size="sm" variant="ghost" tone="neutral">Adjust</Button>}>
          <div className="aui-stack" style={{ minWidth: 240 }}>
            <Slider label="Brightness" min={50} max={150} value={adjust.brightness} onValueChange={(brightness) => onAdjust({ ...adjust, brightness })} format={(v) => `${v}%`} />
            <Slider label="Contrast" min={50} max={150} value={adjust.contrast} onValueChange={(contrast) => onAdjust({ ...adjust, contrast })} format={(v) => `${v}%`} />
            <Slider label="Saturation" min={0} max={200} value={adjust.saturation} onValueChange={(saturation) => onAdjust({ ...adjust, saturation })} format={(v) => `${v}%`} />
          </div>
        </Popover>
      </>}
      {onReset && <Button size="sm" variant="ghost" tone="neutral" onClick={onReset}>Reset</Button>}
    </Toolbar>
  );
}

// ── Avatar editor / uploader ────────────────────────────────────────────────
/** Dialog to crop a photo into a round avatar. Saves a square PNG rendered in the browser. */
export function AvatarEditor({ open, onOpenChange, src, onSave, size = 400, title = 'Edit photo' }: { open: boolean; onOpenChange: (o: boolean) => void; src: string; onSave: (blob: Blob, url: string) => void; size?: number; title?: string }) {
  const [crop, setCrop] = useState<CropState>(DEFAULT_CROP);
  const ref = useRef<CropperHandle>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (open) setCrop(DEFAULT_CROP); }, [open, src]);
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={title} description="Drag to position your photo. Use the slider or + and − to zoom." size="md"
      footer={<><Button variant="ghost" tone="neutral" onClick={() => onOpenChange(false)}>Cancel</Button><Button loading={busy} onClick={async () => { setBusy(true); try { const b = await ref.current!.toBlob(size); onSave(b, URL.createObjectURL(b)); onOpenChange(false); } finally { setBusy(false); } }}>Save photo</Button></>}>
      <div className="aui-stack">
        <Cropper ref={ref} src={src} aspect={1} round value={crop} onValueChange={setCrop} label="Photo crop" height={280} />
        <ImageEditorToolbar crop={crop} onCrop={setCrop} onReset={() => setCrop(DEFAULT_CROP)} label="Photo tools" />
      </div>
    </Dialog>
  );
}
/** Current avatar with Upload / Change and Remove. A new photo opens the AvatarEditor before it is used. */
export function AvatarUploader({ name, src, onChange, onRemove, size = 'xl', maxBytes = 10e6 }: { name: string; src?: string; onChange: (blob: Blob, url: string) => void; onRemove?: () => void; size?: 'lg' | 'xl' | number; maxBytes?: number }) {
  const [pending, setPending] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const announce = useAnnounce();
  return (
    <div className="aui-avatarup">
      <Avatar name={name} src={src} size={size} />
      <div className="aui-stack" style={{ ['--gap' as any]: 'var(--aui-s-2)' }}>
        <div className="aui-inline" style={{ ['--gap' as any]: 'var(--aui-s-2)' }}>
          <Button size="sm" variant="outline" tone="neutral" icon={<G.Upload />} onClick={() => input.current?.click()}>{src ? 'Change photo' : 'Upload photo'}</Button>
          {src && onRemove && <Button size="sm" variant="ghost" tone="danger" onClick={() => { onRemove(); announce('Photo removed'); }}>Remove</Button>}
        </div>
        <p className="aui-muted aui-avatarup__hint">JPEG or PNG, up to {Math.round(maxBytes / 1e6)} MB.</p>
        {err && <InlineError>{err}</InlineError>}
      </div>
      <input ref={input} type="file" accept="image/*" className="aui-vh" tabIndex={-1} aria-hidden="true" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; if (!f.type.startsWith('image/')) return setErr('Choose an image file.'); if (f.size > maxBytes) return setErr('That photo is too large.'); setErr(null); setPending(URL.createObjectURL(f)); }} />
      {pending && <AvatarEditor open={!!pending} onOpenChange={(o) => { if (!o) setPending(null); }} src={pending} onSave={(b, u) => { onChange(b, u); announce('Photo updated'); }} />}
    </div>
  );
}

// ── Media upload preview ────────────────────────────────────────────────────
export interface MediaUpload { id: string; name: string; kind: 'image' | 'video' | 'audio' | 'file'; url?: string; size?: number; /** 0–1 */ progress?: number; status: 'uploading' | 'done' | 'error'; error?: string; alt?: string }
/** Uploaded media with thumbnails, progress and a required alt-text field for every image. */
export function MediaUploadPreview({ items, onAltChange, onRemove, onRetry, label = 'Attached media', requireAlt }: { items: MediaUpload[]; onAltChange?: (id: string, alt: string) => void; onRemove?: (id: string) => void; onRetry?: (id: string) => void; label?: string; /** Show an error for images without alt text (e.g. after the person tries to post). */ requireAlt?: boolean }) {
  const Icon = { image: G.Picture, video: G.Video, audio: G.Mic, file: G.File };
  return (
    <ul className="aui-mediaup" aria-label={label}>
      {items.map((m) => {
        const I = Icon[m.kind];
        return (
          <li key={m.id} className="aui-mediaup__item" data-status={m.status}>
            <span className="aui-mediaup__thumb">{m.kind === 'image' && m.url ? <img src={m.url} alt="" /> : <I size={22} />}</span>
            <div className="aui-mediaup__body">
              <p className="aui-mediaup__name">{m.name}{m.size !== undefined && <span className="aui-muted aui-num"> · {m.size > 1e6 ? (m.size / 1e6).toFixed(1) + ' MB' : Math.round(m.size / 1e3) + ' KB'}</span>}</p>
              {m.status === 'uploading' && <ProgressBar label={`Uploading ${m.name}`} hideLabel value={m.progress == null ? null : m.progress * 100} size="sm" />}
              {m.status === 'error' && <InlineError>{m.error ?? 'Upload failed.'}</InlineError>}
              {m.kind === 'image' && m.status !== 'error' && onAltChange && <TextField label="Alt text" size="sm" value={m.alt ?? ''} onChange={(e) => onAltChange(m.id, e.target.value)} placeholder="Describe the image for people who can't see it" hint={!m.alt ? 'Recommended: a short description helps people using screen readers.' : undefined} error={m.status === 'done' && requireAlt && !m.alt ? 'Add a description before posting' : undefined} />}
            </div>
            <div className="aui-mediaup__actions">
              {m.status === 'error' && onRetry && <Button size="sm" variant="outline" tone="neutral" onClick={() => onRetry(m.id)}>Retry</Button>}
              {onRemove && <IconButton label={`Remove ${m.name}`} icon={<G.Close />} size="sm" variant="ghost" tone="neutral" onClick={() => onRemove(m.id)} />}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

// ── Panorama viewer ─────────────────────────────────────────────────────────
/**
 * Wide (cylindrical) panorama viewer: drag, arrow keys or the buttons pan around 360°, with a compass.
 * No WebGL; the image wraps horizontally. Reduced motion turns off glide.
 */
export function PanoramaViewer({ src, label, height = 280, fov = 90, defaultHeading = 0 }: { src: string; label: string; height?: number; fov?: number; defaultHeading?: number }) {
  const [h, setH] = useState(defaultHeading);
  const [w, setW] = useState(600);
  const el = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; h: number } | null>(null);
  useEffect(() => { const e = el.current; if (!e) return; const ro = new ResizeObserver(() => setW(e.clientWidth)); ro.observe(e); return () => ro.disconnect(); }, []);
  const panW = (w * 360) / fov;
  const norm = (d: number) => ((d % 360) + 360) % 360;
  const dir = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(norm(h) / 45) % 8];
  return (
    <figure className="aui-pano">
      <div ref={el} className="aui-pano__view" style={{ height, backgroundImage: `url("${src}")`, backgroundSize: `${panW}px 100%`, backgroundPositionX: `${-(norm(h) / 360) * panW}px` }}
        tabIndex={0} role="img" aria-label={`${label}. Facing ${dir}. Use the left and right arrow keys to look around.`}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { x: e.clientX, h }; }}
        onPointerMove={(e) => { if (drag.current) setH(drag.current.h - ((e.clientX - drag.current.x) / w) * fov); }}
        onPointerUp={() => { drag.current = null; }}
        onKeyDown={(e) => { const d = { ArrowLeft: -15, ArrowRight: 15, PageUp: -90, PageDown: 90 }[e.key]; if (d) { e.preventDefault(); setH(h + d); } else if (e.key === 'Home') { e.preventDefault(); setH(0); } }} />
      <figcaption className="aui-pano__bar">
        <IconButton label="Look left" icon={<G.ChevronLeft />} size="sm" variant="ghost" tone="neutral" onClick={() => setH(h - 30)} />
        <span className="aui-pano__compass" aria-hidden="true"><span style={{ transform: `rotate(${-norm(h)}deg)` }}>N</span></span>
        <span className="aui-num" aria-live="polite">{Math.round(norm(h))}° {dir}</span>
        <IconButton label="Look right" icon={<G.ChevronRight />} size="sm" variant="ghost" tone="neutral" onClick={() => setH(h + 30)} />
        <span className="aui-pano__label">{label}</span>
      </figcaption>
    </figure>
  );
}

// ── Product image zoom ──────────────────────────────────────────────────────
/** Image that magnifies where you point. Click, Enter or Space toggles zoom; arrow keys pan while zoomed. */
export function ProductImageZoom({ src, alt, zoom = 2.5, ratio = '1 / 1' }: { src: string; alt: string; zoom?: number; ratio?: string }) {
  const [on, setOn] = useState(false);
  const [p, setP] = useState({ x: 50, y: 50 });
  const at = (e: React.PointerEvent<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect(); setP({ x: Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)), y: Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100)) }); };
  return (
    <div className="aui-pzoom" style={{ aspectRatio: ratio }}>
      <button type="button" className="aui-pzoom__btn" aria-pressed={on} aria-label={`Zoom: ${alt}`} data-on={on || undefined}
        onClick={(e) => { at(e as any); setOn(!on); }} onPointerMove={(e) => { if (e.pointerType === 'mouse') { at(e); } }} onPointerLeave={(e) => { if (e.pointerType === 'mouse') setOn(false); }} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setOn(true); }}
        onKeyDown={(e) => { if (!on) return; const d = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key]; if (d) { e.preventDefault(); setP({ x: Math.max(0, Math.min(100, p.x + d[0])), y: Math.max(0, Math.min(100, p.y + d[1])) }); } else if (e.key === 'Escape') setOn(false); }}>
        <img src={src} alt={alt} draggable={false} style={on ? { transform: `scale(${zoom})`, transformOrigin: `${p.x}% ${p.y}%` } : undefined} />
      </button>
      <span className="aui-pzoom__hint" aria-hidden="true">{on ? 'Move to explore · click to zoom out' : 'Hover or click to zoom'}</span>
    </div>
  );
}

// ── Audio level ─────────────────────────────────────────────────────────────
/** Live input level as bars: from a MediaStream (via an AnalyserNode) or a `level` you supply (0–1). A meter for assistive tech. */
export function AudioWaveIndicator({ stream, level: given, bars = 5, label = 'Microphone level', active = true }: { stream?: MediaStream | null; level?: number; bars?: number; label?: string; active?: boolean }) {
  const measured = useLevel(stream && active ? stream : null);
  const level = given ?? measured;
  return (
    <span className="aui-wave" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level * 100)} data-active={active || undefined}>
      {Array.from({ length: bars }, (_, i) => { const mid = (bars - 1) / 2, k = 1 - Math.abs(i - mid) / (mid + 1); return <span key={i} style={{ transform: `scaleY(${Math.max(0.15, Math.min(1, level * (0.6 + k)))})` }} />; })}
    </span>
  );
}

// ── Voice mode ──────────────────────────────────────────────────────────────
export type VoiceState = 'idle' | 'connecting' | 'listening' | 'thinking' | 'speaking' | 'denied' | 'unsupported';
/**
 * Hands-free voice conversation control. Asks for the microphone only when started, shows who is talking
 * (you / the assistant) in text, offers mute and end, and keeps an optional transcript one click away.
 * Your app drives `state` while the assistant thinks and speaks.
 */
export function VoiceModeControl({ state, onStart, onEnd, muted, onMutedChange, transcript, assistantName = 'Assistant' }: { state: VoiceState; onStart: (stream: MediaStream | null) => void; onEnd: () => void; muted?: boolean; onMutedChange?: (m: boolean) => void; transcript?: ReactNode; assistantName?: string }) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [perm, setPerm] = useState<'ok' | 'denied' | 'unsupported'>('ok');
  const [showT, setShowT] = useState(false);
  const cue = useCue();
  useEffect(() => () => stream?.getTracks().forEach((t) => t.stop()), [stream]);
  useEffect(() => { stream?.getAudioTracks().forEach((t) => (t.enabled = !muted)); }, [muted, stream]);
  const start = async (e: React.MouseEvent) => {
    cue('open', e);
    if (!navigator.mediaDevices?.getUserMedia) { setPerm('unsupported'); return; }
    try { const s = await navigator.mediaDevices.getUserMedia({ audio: true }); setStream(s); setPerm('ok'); onStart(s); }
    catch (err) { setPerm((err as DOMException)?.name === 'NotAllowedError' ? 'denied' : 'unsupported'); }
  };
  const st: VoiceState = perm !== 'ok' ? perm : state;
  const text: Record<VoiceState, string> = { idle: 'Voice mode is off', connecting: 'Connecting…', listening: muted ? 'Muted — unmute to talk' : 'Listening…', thinking: `${assistantName} is thinking…`, speaking: `${assistantName} is speaking`, denied: 'Microphone access was blocked. Allow it in your browser settings to talk.', unsupported: 'Voice input isn’t available in this browser.' };
  const live = st === 'listening' || st === 'thinking' || st === 'speaking' || st === 'connecting';
  return (
    <section className="aui-voice" data-state={st} aria-label="Voice mode">
      <div className="aui-voice__orb" aria-hidden="true"><span /><AudioWaveIndicator stream={stream} active={st === 'listening' && !muted} bars={7} /></div>
      <p className="aui-voice__status" role="status">{text[st]}</p>
      <div className="aui-voice__bar">
        {!live && st !== 'denied' && st !== 'unsupported' && <Button size="lg" shape="pill" icon={<G.Mic />} onClick={start}>Start voice mode</Button>}
        {live && <>
          <IconButton label="Mute microphone" aria-pressed={!!muted} icon={<G.Mic />} variant="outline" tone="neutral" shape="round" size="lg" onClick={() => onMutedChange?.(!muted)} />
          <Button size="lg" shape="pill" tone="danger" icon={<G.Close />} onClick={(e) => { stream?.getTracks().forEach((t) => t.stop()); setStream(null); cue('close', e); onEnd(); }}>End</Button>
          {transcript && <Button size="lg" variant="ghost" tone="neutral" aria-expanded={showT} onClick={() => setShowT(!showT)}>Transcript</Button>}
        </>}
      </div>
      {showT && transcript && <div className="aui-voice__transcript" role="log" aria-label="Transcript">{transcript}</div>}
    </section>
  );
}

// ── Generated image card ────────────────────────────────────────────────────
/** One image generation: queued, generating (with a progressive preview and real progress), done, or failed. */
export function GeneratedImageCard({ prompt, status, progress, preview, src, onRegenerate, onRetry, downloadName = 'image.png', ratio = '1 / 1' }: { prompt: string; status: 'queued' | 'generating' | 'done' | 'failed'; progress?: number; preview?: string; src?: string; onRegenerate?: () => void; onRetry?: () => void; downloadName?: string; ratio?: string }) {
  return (
    <figure className="aui-genimg" data-status={status} aria-busy={status === 'generating' || status === 'queued' || undefined}>
      <div className="aui-genimg__frame" style={{ aspectRatio: ratio }}>
        {status === 'done' && src && <img src={src} alt={prompt} />}
        {status === 'generating' && preview && <img src={preview} alt="" className="aui-genimg__preview" />}
        {(status === 'queued' || (status === 'generating' && !preview)) && <span className="aui-genimg__shimmer" aria-hidden="true" />}
        {status === 'failed' && <span className="aui-genimg__fail"><G.Alert size={24} />Couldn’t generate this image</span>}
        <span className="aui-genimg__badge">{status === 'queued' ? <StatusBadge status="pending">Queued</StatusBadge> : status === 'generating' ? <StatusBadge status="info">Generating</StatusBadge> : status === 'failed' ? <StatusBadge status="error">Failed</StatusBadge> : null}</span>
      </div>
      {status === 'generating' && <ProgressBar label="Generating image" value={progress == null ? null : progress * 100} size="sm" />}
      <figcaption className="aui-genimg__cap">
        <p className="aui-genimg__prompt">{prompt}</p>
        <div className="aui-inline" style={{ ['--gap' as any]: 'var(--aui-s-2)' }}>
          {status === 'done' && src && <DownloadButton size="sm" variant="outline" tone="neutral" href={src} download={downloadName} icon={<G.Download />}>Download</DownloadButton>}
          {status === 'done' && onRegenerate && <Button size="sm" variant="ghost" tone="neutral" icon={<G.Refresh />} onClick={onRegenerate}>Regenerate</Button>}
          {status === 'failed' && onRetry && <Button size="sm" onClick={onRetry}>Try again</Button>}
        </div>
      </figcaption>
    </figure>
  );
}

// ── Standalone carousel and playback controls ───────────────────────────────
/** Previous / next buttons (and optional pause) for any carousel or slider you build. */
export function CarouselControls({ index, count, onIndexChange, loop, controls, playing, onPlayingChange, label = 'Slides' }: { index: number; count: number; onIndexChange: (i: number) => void; loop?: boolean; controls?: string; playing?: boolean; onPlayingChange?: (p: boolean) => void; label?: string }) {
  const cue = useCue();
  return (
    <div className="aui-carousel__controls" role="group" aria-label={`${label} controls`}>
      {onPlayingChange && <button type="button" className="aui-carousel__btn" aria-pressed={!!playing} aria-label="Automatic slide show" onClick={() => onPlayingChange(!playing)}>{playing ? <G.Pause size={14} /> : <G.Play size={14} />}</button>}
      <button type="button" className="aui-carousel__btn" aria-controls={controls} aria-label="Previous slide" disabled={!loop && index <= 0} onClick={(e) => { onIndexChange((index - 1 + count) % count); cue('navigate', e); }}><G.ChevronLeft size={18} /></button>
      <span className="aui-num aui-carousel__count" aria-live="polite">{index + 1} / {count}</span>
      <button type="button" className="aui-carousel__btn" aria-controls={controls} aria-label="Next slide" disabled={!loop && index >= count - 1} onClick={(e) => { onIndexChange((index + 1) % count); cue('navigate', e); }}><G.ChevronRight size={18} /></button>
    </div>
  );
}
/** Slide dots: each is a 24px target with aria-current on the visible slide. */
export const CarouselIndicators = ({ index, count, onIndexChange, label = 'Choose slide' }: { index: number; count: number; onIndexChange: (i: number) => void; label?: string }) => (
  <div className="aui-carousel__dots aui-carousel__dots--static" role="group" aria-label={label}>{Array.from({ length: count }, (_, k) => <button key={k} type="button" aria-label={`Slide ${k + 1}`} aria-current={k === index || undefined} onClick={() => onIndexChange(k)} />)}</div>
);
/** Play/pause with skip back and forward, bound to any <audio> or <video> element. */
export function PlaybackControls({ media, skip = 10, label = 'Playback' }: { media: React.RefObject<HTMLMediaElement | null>; skip?: number; label?: string }) {
  const [playing, setPlaying] = useState(false);
  useEffect(() => { const m = media.current; if (!m) return; const u = () => setPlaying(!m.paused); m.addEventListener('play', u); m.addEventListener('pause', u); u(); return () => { m.removeEventListener('play', u); m.removeEventListener('pause', u); }; }, [media]);
  const by = (d: number) => { const m = media.current; if (m) m.currentTime = Math.max(0, Math.min(m.duration || 0, m.currentTime + d)); };
  return (
    <div className="aui-playctl" role="group" aria-label={label}>
      <button type="button" className="aui-carousel__btn" aria-label={`Back ${skip} seconds`} onClick={() => by(-skip)}><span className="aui-playctl__skip">−{skip}</span></button>
      <PlayButton playing={playing} onToggle={() => { const m = media.current; if (!m) return; if (m.paused) void m.play(); else m.pause(); }} size={40} />
      <button type="button" className="aui-carousel__btn" aria-label={`Forward ${skip} seconds`} onClick={() => by(skip)}><span className="aui-playctl__skip">+{skip}</span></button>
    </div>
  );
}
/** Captions on/off plus track choice for a <video>'s text tracks. */
export function CaptionsControl({ media, label = 'Captions' }: { media: React.RefObject<HTMLMediaElement | null>; label?: string }) {
  const [tracks, setTracks] = useState<{ i: number; label: string }[]>([]);
  const [on, setOn] = useState<number | null>(null);
  useEffect(() => { const m = media.current; if (!m) return; const read = () => setTracks(Array.from(m.textTracks).map((t, i) => ({ i, label: t.label || t.language || `Track ${i + 1}` }))); read(); m.textTracks.addEventListener?.('addtrack', read); return () => m.textTracks.removeEventListener?.('addtrack', read); }, [media]);
  const pick = (i: number | null) => { const m = media.current; if (!m) return; Array.from(m.textTracks).forEach((t, k) => (t.mode = k === i ? 'showing' : 'disabled')); setOn(i); };
  if (tracks.length <= 1) return <button type="button" className="aui-carousel__btn" aria-pressed={on !== null} aria-label={label} disabled={!tracks.length} onClick={() => pick(on === null ? 0 : null)}><G.Captions size={16} /></button>;
  return <DropdownMenu label={label} trigger={<button type="button" className="aui-carousel__btn" aria-label={label}><G.Captions size={16} /></button>} items={[{ type: 'radio', label: 'Off', value: 'off', group: 'cc', checked: on === null, onSelect: () => pick(null) }, ...tracks.map((t) => ({ type: 'radio' as const, label: t.label, value: String(t.i), group: 'cc', checked: on === t.i, onSelect: () => pick(t.i) }))]} />;
}
/** Full-screen toggle for any element (usually the player). Hidden where the browser doesn't allow it. */
export function FullscreenControl({ target, label = 'Full screen' }: { target: React.RefObject<HTMLElement | null>; label?: string }) {
  const [on, setOn] = useState(false);
  const [ok, setOk] = useState(true);
  useEffect(() => { setOk(!!document.fullscreenEnabled); const u = () => setOn(!!document.fullscreenElement); document.addEventListener('fullscreenchange', u); return () => document.removeEventListener('fullscreenchange', u); }, []);
  if (!ok) return null;
  return <button type="button" className="aui-carousel__btn" aria-pressed={on} aria-label={label} onClick={() => (document.fullscreenElement ? void document.exitFullscreen() : void target.current?.requestFullscreen?.())}><G.Expand size={16} /></button>;
}
/** Picture-in-picture toggle for a <video>; not rendered where PiP is unavailable. */
export function PictureInPictureControl({ video, label = 'Picture in picture' }: { video: React.RefObject<HTMLVideoElement | null>; label?: string }) {
  const [on, setOn] = useState(false);
  const [ok, setOk] = useState(false);
  const announce = useAnnounce();
  useEffect(() => {
    const v = video.current; if (!v) return;
    // Only offer it when the browser supports it and the media actually has a picture.
    const check = () => setOk(!!(document as any).pictureInPictureEnabled && !(v as any).disablePictureInPicture && (v.videoWidth > 0 || !!v.srcObject));
    const a = () => setOn(true), b = () => setOn(false);
    check(); v.addEventListener('loadedmetadata', check); v.addEventListener('enterpictureinpicture', a); v.addEventListener('leavepictureinpicture', b);
    return () => { v.removeEventListener('loadedmetadata', check); v.removeEventListener('enterpictureinpicture', a); v.removeEventListener('leavepictureinpicture', b); };
  }, [video]);
  if (!ok) return null;
  return <button type="button" className="aui-carousel__btn" aria-pressed={on} aria-label={label} onClick={() => { const d = document as any; if (d.pictureInPictureElement) void d.exitPictureInPicture(); else (video.current as any)?.requestPictureInPicture?.().catch(() => announce('Picture in picture isn’t available for this video.')); }}><G.Pip size={16} /></button>;
}

