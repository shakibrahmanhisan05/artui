'use client';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { cx, inlineKey, isRtl, useControllable, useEvent } from '../react/hooks';
import { useCue } from '../react/theme';
import * as G from '../react/glyphs';
import { Slider } from './forms';
import { DropdownMenu } from './overlays';

// ── Avatars & images ───────────────────────────────────────────────────────
const initials = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('');
const hue = (s: string) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 8; return h + 1; };
export interface AvatarProps { name: string; src?: string; size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number; status?: 'online' | 'away' | 'busy' | 'offline'; shape?: 'circle' | 'square'; decorative?: boolean }
/** Avatar: image with initials fallback (deterministic data colour); status shown as a dot + text label. */
export function Avatar({ name, src, size = 'md', status, shape = 'circle', decorative }: AvatarProps) {
  const [err, setErr] = useState(false);
  const px = typeof size === 'number' ? size : { xs: 24, sm: 32, md: 40, lg: 56, xl: 80 }[size];
  return (
    <span className="aui-avatar" data-shape={shape} style={{ width: px, height: px, fontSize: px * 0.4, ['--av' as any]: `var(--aui-c-data-${hue(name)})` }} role={decorative ? undefined : 'img'} aria-label={decorative ? undefined : `${name}${status ? `, ${status}` : ''}`} aria-hidden={decorative || undefined}>
      {src && !err ? <img src={src} alt="" onError={() => setErr(true)} /> : <span aria-hidden="true">{initials(name)}</span>}
      {status && <span className="aui-avatar__status" data-status={status} aria-hidden="true" />}
    </span>
  );
}
export const PresenceIndicator = ({ status, label }: { status: AvatarProps['status']; label?: string }) => <span className="aui-presence"><span className="aui-avatar__status" data-status={status} aria-hidden="true" style={{ position: 'static' }} />{label ?? status}</span>;
/** Overlapping avatars with an overflow count; the group has one accessible summary. */
export function AvatarGroup({ people, max = 4, size = 'sm' }: { people: { name: string; src?: string }[]; max?: number; size?: AvatarProps['size'] }) {
  const shown = people.slice(0, max), rest = people.length - shown.length;
  return <span className="aui-avatargroup" role="img" aria-label={`${people.slice(0, 3).map((p) => p.name).join(', ')}${people.length > 3 ? ` and ${people.length - 3} more` : ''}`}>{shown.map((p) => <Avatar key={p.name} {...p} size={size} decorative />)}{rest > 0 && <span className="aui-avatar aui-avatar--more" aria-hidden="true" style={{ width: typeof size === 'number' ? size : undefined }}>+{rest}</span>}</span>;
}
/**
 * Generated, original placeholder art (no stock imagery): a deterministic composition of theme data
 * colours. Decorative by default; give `label` when it stands in for meaningful content.
 */
export type PlaceholderMotif = 'landscape' | 'object' | 'portrait' | 'interior' | 'texture' | 'shapes' | 'waves' | 'grid' | 'sun';
/**
 * Stand-in art for missing images. Tone-on-tone in the theme's own neutrals with a little of the brand's
 * warmth and a film grain — it reads as a deliberate photograph-shaped space, never as decoration in colours
 * the palette doesn't have. Motifs: landscape, object, portrait, interior, texture (older names still work).
 */
export function ImagePlaceholder({ seed = 'artui', ratio = '4 / 3', label, motif = 'landscape', className }: { seed?: string; ratio?: string; label?: string; motif?: PlaceholderMotif; className?: string }) {
  const fid = 'g' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const h = [...seed].reduce((a, c) => (a * 33 + c.charCodeAt(0)) >>> 0, 5381);
  const r = (n: number) => ((h >>> (n * 3)) % 100) / 100;
  const kind = ({ shapes: 'object', waves: 'landscape', sun: 'landscape', grid: 'interior' } as Record<string, string>)[motif] ?? motif;
  // Tonal steps: darker toward the theme's dark ink, lighter toward its light ink, warmed by a trace of brand.
  const tone = (k: number) => `color-mix(in oklab, var(--aui-c-surface-sunken), var(--aui-c-on-light) ${k}%)`;
  const light = (k: number) => `color-mix(in oklab, var(--aui-c-surface), var(--aui-c-on-dark) ${k}%)`;
  const warm = (k: number) => `color-mix(in oklab, var(--aui-c-surface-sunken), var(--aui-c-brand) ${k}%)`;
  const ridge = (base: number, amp: number, ph: number) => { let d = 'M0 300'; for (let x = 0; x <= 400; x += 20) d += ` L${x} ${(base + Math.sin(x / 70 + ph) * amp + Math.sin(x / 23 + ph * 2) * amp * 0.25).toFixed(1)}`; return d + ' L400 300 Z'; };
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className={cx('aui-placeholder', className)} data-motif={kind} style={{ aspectRatio: ratio }} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <defs>
        <linearGradient id={fid + 'a'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: warm(9) }} /><stop offset="1" style={{ stopColor: light(10) }} /></linearGradient>
        <radialGradient id={fid + 'b'} cx="0.5" cy="0.5" r="0.5"><stop offset="0" style={{ stopColor: light(55) }} /><stop offset="1" style={{ stopColor: light(55), stopOpacity: 0 }} /></radialGradient>
        <filter id={fid + 'n'} x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
      </defs>
      <rect width="400" height="300" fill={`url(#${fid}a)`} />
      {kind === 'landscape' && <>
        <circle cx={90 + r(1) * 220} cy={70 + r(2) * 50} r={70} fill={`url(#${fid}b)`} />
        <circle cx={90 + r(1) * 220} cy={70 + r(2) * 50} r={16 + r(3) * 10} style={{ fill: light(60) }} />
        <path d={ridge(150 + r(4) * 30, 18, r(5) * 6)} style={{ fill: tone(12) }} />
        <path d={ridge(195 + r(6) * 20, 14, r(7) * 6)} style={{ fill: tone(24) }} />
        <path d={ridge(245, 8, r(8) * 6)} style={{ fill: tone(38) }} />
      </>}
      {kind === 'object' && <>
        <rect y="205" width="400" height="95" style={{ fill: tone(8) }} />
        <ellipse cx="200" cy="236" rx={80 + r(2) * 20} ry="10" style={{ fill: tone(30) }} opacity=".55" />
        {h % 3 === 0 && <><rect x="168" y="96" width="64" height="140" rx="14" style={{ fill: tone(42) }} /><rect x="186" y="74" width="28" height="30" rx="5" style={{ fill: tone(50) }} /><rect x="176" y="120" width="10" height="96" rx="5" style={{ fill: light(28) }} opacity=".6" /></>}
        {h % 3 === 1 && <><path d="M140 150 L200 122 L260 150 L260 232 L140 232 Z" style={{ fill: tone(36) }} /><path d="M140 150 L200 122 L260 150 L200 178 Z" style={{ fill: light(22) }} /><path d="M200 178 L260 150 L260 232 L200 232 Z" style={{ fill: tone(46) }} /></>}
        {h % 3 === 2 && <><path d="M128 176 Q200 262 272 176 Z" style={{ fill: tone(40) }} /><ellipse cx="200" cy="176" rx="72" ry="13" style={{ fill: tone(52) }} /><ellipse cx="200" cy="174" rx="60" ry="8" style={{ fill: tone(30) }} /></>}
      </>}
      {kind === 'portrait' && <>
        <circle cx="200" cy="128" r="52" style={{ fill: tone(36) }} />
        <path d="M96 300 C 104 214, 296 214, 304 300 Z" style={{ fill: tone(44) }} />
        <path d="M152 104 C 160 70, 240 70, 248 104" style={{ fill: 'none', stroke: light(30), strokeWidth: 6, strokeLinecap: 'round' }} opacity=".5" />
      </>}
      {kind === 'interior' && <>
        <rect y="218" width="400" height="82" style={{ fill: tone(16) }} />
        <rect x={60 + r(1) * 80} y="40" width="120" height="150" style={{ fill: light(40) }} />
        <path d={`M${60 + r(1) * 80} 40 h120 v150 h-120 Z M${120 + r(1) * 80} 40 v150 M${60 + r(1) * 80} 115 h120`} style={{ fill: 'none', stroke: tone(28), strokeWidth: 5 }} />
        <path d={`M${60 + r(1) * 80} 218 h120 l70 82 h-200 Z`} style={{ fill: light(30) }} opacity=".55" />
        <rect x={250 + r(3) * 60} y="168" width="70" height="8" style={{ fill: tone(46) }} /><rect x={258 + r(3) * 60} y="176" width="6" height="44" style={{ fill: tone(46) }} /><rect x={306 + r(3) * 60} y="176" width="6" height="44" style={{ fill: tone(46) }} />
      </>}
      {kind === 'texture' && Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${-60 + i * 30} 300 L${60 + i * 30} 0`} style={{ stroke: i % 2 ? tone(14) : light(20), strokeWidth: 14 }} />)}
      <rect width="400" height="300" filter={`url(#${fid}n)`} opacity="0.07" />
    </svg>
  );
}
/** Image with explicit ratio, lazy loading, fade-in on load and a placeholder while loading or on error. */
export function Image({ src, alt, ratio = '16 / 9', fit = 'cover', caption, rounded = true, placeholderSeed }: { src?: string; alt: string; ratio?: string; fit?: 'cover' | 'contain'; caption?: ReactNode; rounded?: boolean; placeholderSeed?: string }) {
  const [state, setState] = useState<'loading' | 'loaded' | 'error'>(src ? 'loading' : 'error');
  const img = <span className="aui-image" data-state={state} data-rounded={rounded || undefined} style={{ aspectRatio: ratio }}>
    {state !== 'loaded' && <ImagePlaceholder seed={placeholderSeed ?? alt} ratio={ratio} label={state === 'error' ? alt : undefined} />}
    {src && state !== 'error' && <img src={src} alt={alt} loading="lazy" decoding="async" style={{ objectFit: fit }} onLoad={() => setState('loaded')} onError={() => setState('error')} />}
  </span>;
  return caption ? <figure className="aui-figure">{img}<figcaption>{caption}</figcaption></figure> : img;
}
export const ResponsiveImage = Image;

// ── Carousel (APG) ─────────────────────────────────────────────────────────
export interface CarouselProps { label: string; slides: { id: string; content: ReactNode; label?: string }[]; perView?: number; autoplay?: number | false; loop?: boolean; showDots?: boolean; thumbnails?: ReactNode[]; className?: string; index?: number; onIndexChange?: (i: number) => void }
/**
 * Carousel (APG pattern): previous/next buttons, slide picker, "n of N" labels, swipe/scroll-snap, and
 * keyboard. Autoplay is off by default; when on, it has a visible pause control, pauses on hover/focus,
 * and never runs under reduced motion.
 */
export function Carousel({ label, slides, perView = 1, autoplay = false, loop = false, showDots = true, thumbnails, className, index, onIndexChange }: CarouselProps) {
  const [i, setI] = useControllable(index, 0, onIndexChange);
  const [playing, setPlaying] = useState(!!autoplay);
  const [hold, setHold] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const id = useId();
  const cue = useCue();
  const max = Math.max(0, slides.length - perView);
  const go = useEvent((n: number, smooth = true) => {
    const k = loop ? (n + max + 1) % (max + 1) : Math.max(0, Math.min(max, n));
    setI(k);
    const el = track.current?.children[k] as HTMLElement | undefined;
    const t = track.current;
    // Measured on screen so it works both ways: right-to-left scrolls towards negative scrollLeft.
    if (el && t) t.scrollTo({ left: t.scrollLeft + (isRtl(t) ? el.getBoundingClientRect().right - t.getBoundingClientRect().right : el.getBoundingClientRect().left - t.getBoundingClientRect().left), behavior: smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto' });
  });
  useEffect(() => { if (!playing || hold || !autoplay || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const t = setInterval(() => go(i + 1 > max ? 0 : i + 1), autoplay); return () => clearInterval(t); }, [playing, hold, autoplay, i, max, go]);
  useEffect(() => {
    const el = track.current; if (!el) return;
    let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const w = (el.firstElementChild as HTMLElement)?.offsetWidth || 1; const k = Math.round(Math.abs(el.scrollLeft) / (w + parseFloat(getComputedStyle(el).columnGap || '0'))); if (k !== i) setI(Math.max(0, Math.min(max, k))); }); };
    el.addEventListener('scroll', on, { passive: true });
    return () => el.removeEventListener('scroll', on);
  }, [i, max, setI]);
  return (
    <section className={cx('aui-carousel', className)} aria-roledescription="carousel" aria-label={label} onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setHold(false); }}>
      <div className="aui-carousel__controls">
        {autoplay && <button type="button" className="aui-carousel__btn" aria-label={playing ? 'Stop automatic slide show' : 'Start automatic slide show'} onClick={() => setPlaying(!playing)}>{playing ? <G.Pause size={14} /> : <G.Play size={14} />}</button>}
        <button type="button" className="aui-carousel__btn" aria-controls={id} aria-label="Previous slide" disabled={!loop && i === 0} onClick={(e) => { go(i - 1); cue('navigate', e); }}><G.ChevronLeft size={18} /></button>
        <button type="button" className="aui-carousel__btn" aria-controls={id} aria-label="Next slide" disabled={!loop && i >= max} onClick={(e) => { go(i + 1); cue('navigate', e); }}><G.ChevronRight size={18} /></button>
      </div>
      <div id={id} ref={track} className="aui-carousel__track" tabIndex={0} role="group" aria-label={`${label}: slides`} aria-live={playing && !hold ? 'off' : 'polite'} style={{ ['--per' as any]: perView }}
        onKeyDown={(e) => { const k = inlineKey(e); if (k === 'ArrowRight') { e.preventDefault(); go(i + 1); } if (k === 'ArrowLeft') { e.preventDefault(); go(i - 1); } }}>
        {slides.map((s, k) => <div key={s.id} role="group" aria-roledescription="slide" aria-label={s.label ?? `${k + 1} of ${slides.length}`} className="aui-carousel__slide" inert={k < i || k >= i + perView ? true : undefined}>{s.content}</div>)}
      </div>
      {showDots && !thumbnails && max > 0 && <div className="aui-carousel__dots" role="group" aria-label="Choose slide">{Array.from({ length: max + 1 }, (_, k) => <button key={k} type="button" aria-label={`Slide ${k + 1}`} aria-current={k === i || undefined} onClick={() => go(k)} />)}</div>}
      {thumbnails && <div className="aui-carousel__thumbs" role="group" aria-label="Choose slide">{thumbnails.map((t, k) => <button key={k} type="button" aria-label={`Slide ${k + 1}`} aria-current={k === i || undefined} onClick={() => go(k)}>{t}</button>)}</div>}
    </section>
  );
}
export const ImageCarousel = Carousel; export const SliderCarousel = Carousel; export const CardCarousel = (p: CarouselProps) => <Carousel perView={3} {...p} />; export const ProductGallery = Carousel; export const PropertyGallery = Carousel;
export const LogoCarousel = CardCarousel;
export const ThumbnailStrip = ({ items, current, onSelect, label = 'Thumbnails' }: { items: ReactNode[]; current: number; onSelect: (i: number) => void; label?: string }) => <div className="aui-carousel__thumbs" role="group" aria-label={label}>{items.map((t, k) => <button key={k} type="button" aria-label={`Item ${k + 1}`} aria-current={k === current || undefined} onClick={() => onSelect(k)}>{t}</button>)}</div>;
export const ThumbnailNavigation = ThumbnailStrip;
export function MasonryGallery({ items, min = '220px' }: { items: { id: string; content: ReactNode }[]; min?: string }) { return <ul className="aui-masonry aui-gallery" style={{ ['--min' as any]: min }}>{items.map((i) => <li key={i.id}>{i.content}</li>)}</ul>; }
export const ImageGallery = MasonryGallery;

/** Before/after comparison with a keyboard-operable divider (role=slider). */
export function BeforeAfterSlider({ before, after, label = 'Before and after comparison', beforeLabel = 'Before', afterLabel = 'After', defaultValue = 50, ratio = '16 / 9' }: { before: ReactNode; after: ReactNode; label?: string; beforeLabel?: string; afterLabel?: string; defaultValue?: number; ratio?: string }) {
  const [v, setV] = useState(defaultValue);
  const ref = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState(false);
  const at = (x: number) => { const b = ref.current!.getBoundingClientRect(); setV(Math.max(0, Math.min(100, ((x - b.left) / b.width) * 100))); };
  return (
    <div ref={ref} className="aui-beforeafter" style={{ aspectRatio: ratio, ['--v' as any]: `${v}%` }} onPointerDown={(e) => { setDrag(true); at(e.clientX); (e.target as Element).setPointerCapture?.(e.pointerId); }} onPointerMove={(e) => drag && at(e.clientX)} onPointerUp={() => setDrag(false)}>
      <div className="aui-beforeafter__after">{after}<span className="aui-beforeafter__tag" data-side="end">{afterLabel}</span></div>
      <div className="aui-beforeafter__before">{before}<span className="aui-beforeafter__tag">{beforeLabel}</span></div>
      <div className="aui-beforeafter__handle" role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v)} aria-valuetext={`${Math.round(v)}% ${beforeLabel.toLowerCase()}`}
        onKeyDown={(e) => { const d = e.key === 'ArrowLeft' ? -2 : e.key === 'ArrowRight' ? 2 : e.key === 'PageDown' ? -10 : e.key === 'PageUp' ? 10 : 0; if (d) { e.preventDefault(); setV((x) => Math.max(0, Math.min(100, x + d))); } if (e.key === 'Home') setV(0); if (e.key === 'End') setV(100); }}><span><G.ChevronLeft size={14} /><G.ChevronRight size={14} /></span></div>
    </div>
  );
}
export const CompareViewer = BeforeAfterSlider;

// ── Media player controls (bind to a real HTMLMediaElement) ────────────────
const fmtT = (s: number) => !isFinite(s) ? '0:00' : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export function useMediaState(ref: React.RefObject<HTMLMediaElement | null>) {
  const [st, set] = useState({ playing: false, time: 0, duration: 0, volume: 1, muted: false, rate: 1, buffered: 0 });
  useEffect(() => {
    const m = ref.current; if (!m) return;
    const u = () => set({ playing: !m.paused, time: m.currentTime, duration: m.duration || 0, volume: m.volume, muted: m.muted, rate: m.playbackRate, buffered: m.buffered.length ? m.buffered.end(m.buffered.length - 1) : 0 });
    const evs = ['play', 'pause', 'timeupdate', 'durationchange', 'volumechange', 'ratechange', 'progress', 'loadedmetadata', 'ended'];
    evs.forEach((e) => m.addEventListener(e, u)); u();
    return () => evs.forEach((e) => m.removeEventListener(e, u));
  }, [ref]);
  return st;
}
/** Play/pause button whose label reflects state; the icon morphs between play and pause. */
export const PlayButton = ({ playing, onToggle, size = 44, label }: { playing: boolean; onToggle: () => void; size?: number; label?: string }) => <button type="button" className="aui-playbtn" style={{ width: size, height: size }} aria-label={label ?? (playing ? 'Pause' : 'Play')} onClick={onToggle}>{playing ? <G.Pause size={size * 0.42} /> : <G.Play size={size * 0.42} />}</button>;
/** Scrubber (role=slider) with buffered range; arrows ±5 s, PageUp/Down ±30 s. */
export function ProgressScrubber({ time, duration, buffered = 0, onSeek, label = 'Seek' }: { time: number; duration: number; buffered?: number; onSeek: (t: number) => void; label?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState(false);
  const at = (x: number) => { const b = ref.current!.getBoundingClientRect(); onSeek(Math.max(0, Math.min(duration, ((x - b.left) / b.width) * duration))); };
  const p = duration ? time / duration : 0;
  return (
    <div ref={ref} className="aui-scrubber" role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={Math.round(duration)} aria-valuenow={Math.round(time)} aria-valuetext={`${fmtT(time)} of ${fmtT(duration)}`}
      style={{ ['--p' as any]: p, ['--b' as any]: duration ? buffered / duration : 0 }} data-dragging={drag || undefined}
      onKeyDown={(e) => { const d = { ArrowRight: 5, ArrowLeft: -5, PageUp: 30, PageDown: -30 }[e.key as 'ArrowRight']; if (d) { e.preventDefault(); onSeek(Math.max(0, Math.min(duration, time + d))); } if (e.key === 'Home') onSeek(0); if (e.key === 'End') onSeek(duration); }}
      onPointerDown={(e) => { setDrag(true); at(e.clientX); e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={(e) => drag && at(e.clientX)} onPointerUp={() => setDrag(false)}>
      <span className="aui-scrubber__buf" /><span className="aui-scrubber__fill" /><span className="aui-scrubber__thumb" />
    </div>
  );
}
export const TimelineScrubber = ProgressScrubber;
export function VolumeControl({ volume, muted, onVolume, onMute }: { volume: number; muted: boolean; onVolume: (v: number) => void; onMute: (m: boolean) => void }) {
  return (
    <div className="aui-volume">
      <button type="button" className="aui-carousel__btn" aria-pressed={muted} aria-label="Mute" onClick={() => onMute(!muted)}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Z" fill="currentColor" />{muted ? <path d="m17 9 4 6M21 9l-4 6" /> : <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />}</svg></button>
      <Slider label="Volume" hideLabel showValue={false} value={Math.round((muted ? 0 : volume) * 100)} onValueChange={(v) => { onVolume(v / 100); if (v > 0 && muted) onMute(false); }} format={(v) => `${v}%`} />
    </div>
  );
}
export const PlaybackRateMenu = ({ rate, onRate, rates = [0.75, 1, 1.25, 1.5, 2] }: { rate: number; onRate: (r: number) => void; rates?: number[] }) => <DropdownMenu label="Playback speed" placement="top-end" items={rates.map((r) => ({ type: 'radio', group: 'rate', value: String(r), checked: r === rate, label: `${r}×`, onSelect: () => onRate(r) }))} trigger={<button type="button" className="aui-carousel__btn aui-num" aria-label={`Playback speed, ${rate}×`} style={{ width: 'auto', padding: '0 8px' }}>{rate}×</button>} />;
/**
 * Audio player bound to a real <audio> element (src required). All controls are native buttons/sliders;
 * no autoplay. Pass `transcript` to show a toggleable transcript panel.
 */
export function AudioPlayer({ src, title, subtitle, artwork, transcript, compact }: { src: string; title: ReactNode; subtitle?: ReactNode; artwork?: ReactNode; transcript?: ReactNode; compact?: boolean }) {
  const a = useRef<HTMLAudioElement>(null);
  const s = useMediaState(a);
  const [showT, setShowT] = useState(false);
  const id = useId();
  return (
    <div className="aui-player" data-compact={compact || undefined}>
      <audio ref={a} src={src} preload="metadata" />
      {artwork && <div className="aui-player__art">{artwork}</div>}
      <div className="aui-player__main">
        <div className="aui-player__meta"><p className="aui-player__title">{title}</p>{subtitle && <p className="aui-player__sub">{subtitle}</p>}</div>
        <div className="aui-player__row">
          <PlayButton playing={s.playing} onToggle={() => (s.playing ? a.current!.pause() : void a.current!.play())} />
          <span className="aui-player__time aui-num">{fmtT(s.time)}</span>
          <ProgressScrubber time={s.time} duration={s.duration} buffered={s.buffered} onSeek={(t) => { a.current!.currentTime = t; }} />
          <span className="aui-player__time aui-num">{fmtT(s.duration)}</span>
          {!compact && <PlaybackRateMenu rate={s.rate} onRate={(r) => { a.current!.playbackRate = r; }} />}
          {!compact && <VolumeControl volume={s.volume} muted={s.muted} onVolume={(v) => { a.current!.volume = v; }} onMute={(m) => { a.current!.muted = m; }} />}
          {transcript && <button type="button" className="aui-carousel__btn" style={{ width: 'auto', padding: '0 10px' }} aria-expanded={showT} aria-controls={id} onClick={() => setShowT(!showT)}>Transcript</button>}
        </div>
        {transcript && <div id={id} className="aui-collapse" data-open={showT || undefined}><div><div className="aui-player__transcript">{transcript}</div></div></div>}
      </div>
    </div>
  );
}
export const MediaPlayer = AudioPlayer; export const MiniPlayer = (p: React.ComponentProps<typeof AudioPlayer>) => <AudioPlayer compact {...p} />; export const BottomPlayerBar = MiniPlayer; export const VoiceMessage = MiniPlayer;
export const TranscriptPanel = ({ children }: { children: ReactNode }) => <div className="aui-player__transcript">{children}</div>;
/** Static waveform from sample data (bars); progress overlay when `progress` given. Decorative unless labelled. */
export function Waveform({ samples, progress, label, height = 40 }: { samples: number[]; progress?: number; label?: string; height?: number }) {
  const max = Math.max(...samples.map(Math.abs), 1e-6);
  return <div className="aui-waveform" style={{ height, ['--p' as any]: progress ?? 0 }} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>{samples.map((s, i) => <span key={i} data-played={progress !== undefined && i / samples.length < progress || undefined} style={{ height: `${Math.max(8, (Math.abs(s) / max) * 100)}%` }} />)}</div>;
}
