'use client';
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cx, inlineKey, isRtl, useControllable, useEvent } from '../react/hooks';
import { useCue } from '../react/theme';
import * as G from '../react/glyphs';
import { Slider } from './forms';
import { DropdownMenu } from './overlays';
import { TOY_ART, type ToyArt } from './toy-art';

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
export const PresenceIndicator = ({ status, label }: { status: AvatarProps['status']; label?: string }) => <span className="aui-presence"><span className="aui-avatar__status" data-status={status} aria-hidden="true" style={{ position: 'static' }} />{label ?? (status ? status[0].toUpperCase() + status.slice(1) : null)}</span>;
/** Overlapping avatars with an overflow count; the group has one accessible summary. */
export function AvatarGroup({ people, max = 4, size = 'sm' }: { people: { name: string; src?: string }[]; max?: number; size?: AvatarProps['size'] }) {
  const shown = people.slice(0, max), rest = people.length - shown.length;
  return <span className="aui-avatargroup" role="img" aria-label={`${people.slice(0, 3).map((p) => p.name).join(', ')}${people.length > 3 ? ` and ${people.length - 3} more` : ''}`}>{shown.map((p) => <Avatar key={p.name} {...p} size={size} decorative />)}{rest > 0 && <span className="aui-avatar aui-avatar--more" aria-hidden="true" style={{ width: typeof size === 'number' ? size : undefined }}>+{rest}</span>}</span>;
}
/**
 * Stand-in art for missing images: one solid Articon shape, cut from thick board, standing on a coloured floor. It is drawn from
 * the theme's own roles, so a palette recolours it, and `seed` picks the shape: a product called "Clay mug" gets a mug.
 * Decorative by default; give `label` when it stands in for meaningful content. Motifs: landscape, object, portrait, interior,
 * texture (older names still work).
 */
export type PlaceholderMotif = 'landscape' | 'object' | 'portrait' | 'interior' | 'texture' | 'shapes' | 'waves' | 'grid' | 'sun';
const SHELF: Record<string, ToyArt[]> = {
  object: ['coffee', 'shirt', 'backpack', 'headphones', 'watch', 'gem', 'camera', 'shoppingBag', 'cake', 'apple'],
  landscape: ['mountain', 'trees', 'ship', 'tent', 'mountainSnow', 'moon'], interior: ['sofa', 'lamp', 'armchair', 'bed', 'house'], portrait: ['user'], texture: ['leaf', 'sprout'],
};
const WORDS: [RegExp, ToyArt][] = [
  [/mug|cup|coffee|tea|milk/i, 'coffee'], [/shirt|jacket|shell|layer|linen|wool|vest|towel|kids|rain/i, 'shirt'], [/bag|tote/i, 'shoppingBag'], [/pack|trail|camp/i, 'backpack'], [/lamp|candle|light/i, 'lamp'],
  [/book|note|read|lesson|course/i, 'book'], [/bike|wheel|ride/i, 'bike'], [/watch|clock/i, 'watch'], [/sound|audio|podcast|music/i, 'headphones'], [/cake|bread|bakery/i, 'cake'], [/fruit|apple|soap|wax/i, 'apple'],
  [/harbou?r|sea|boat|ferry|river/i, 'ship'], [/hill|mountain|valley/i, 'mountain'], [/wood|forest|field|tree/i, 'trees'], [/winter|snow/i, 'mountainSnow'], [/tent/i, 'tent'], [/chair/i, 'armchair'], [/sofa|room/i, 'sofa'], [/home|house|property/i, 'house'],
];
// ground, toy: always two roles that stand apart.
const PAIRS = [['var(--aui-c-accent)', 'var(--aui-c-brand)'], ['var(--aui-c-brand)', 'var(--aui-c-accent)'], ['color-mix(in oklab, var(--aui-c-surface) 76%, var(--aui-c-brand))', 'var(--aui-c-accent2)'], ['var(--aui-c-accent2)', 'var(--aui-c-surface-elevated)'], ['var(--aui-c-text)', 'var(--aui-c-accent)'], ['color-mix(in oklab, var(--aui-c-surface) 62%, var(--aui-c-accent))', 'var(--aui-c-brand)']];
export function ImagePlaceholder({ seed = 'artui', ratio = '4 / 3', label, motif = 'landscape', className }: { seed?: string; ratio?: string; label?: string; motif?: PlaceholderMotif; className?: string }) {
  const id = 't' + useId().replace(/[^a-zA-Z0-9]/g, '');
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 0x5bd1e995); h = (h ^ (h >>> 13)) >>> 0; // seeds one letter apart must not look alike
  const kind = ({ shapes: 'object', waves: 'landscape', sun: 'landscape', grid: 'interior' } as Record<string, string>)[motif] ?? motif;
  const shelf = SHELF[kind] ?? SHELF.object!;
  const art = (kind !== 'portrait' && WORDS.find(([re]) => re.test(seed))?.[1]) || shelf[h % shelf.length]!;
  const [ground, toy] = PAIRS[(h >>> 7) % PAIRS.length]!;
  return (
    <span className={cx('aui-toy aui-placeholder', className)} data-motif={kind} style={{ aspectRatio: ratio, '--ground': ground, '--toy': toy } as CSSProperties} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <span className="aui-toy__shade" />
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: TOY_ART[art].replaceAll('@id', id) }} />
    </span>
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
