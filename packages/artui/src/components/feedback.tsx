'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { cx, usePresence } from '../react/hooks';
import { LeadIcon, renderIcon, useCue, type IconSource } from '../react/theme';
import * as G from '../react/glyphs';
import { CloseButton, type Tone } from './buttons';
import { useMounted } from '../react/hooks';

const TONE_ICON: Record<string, ReactNode> = { info: <G.Info />, success: <G.CheckCircle />, warning: <G.Alert />, danger: <G.ErrorCircle />, neutral: <G.Info />, brand: <G.Info />, accent: <G.Info /> };
const TONE_WORD: Record<string, string> = { info: 'Information', success: 'Success', warning: 'Warning', danger: 'Error', neutral: 'Note', brand: 'Note', accent: 'Note' };

// ── Alert ──────────────────────────────────────────────────────────────────
export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> { tone?: Tone; title?: ReactNode; icon?: IconSource | false; actions?: ReactNode; onDismiss?: () => void; variant?: 'inline' | 'banner' | 'page' | 'subtle'; live?: 'polite' | 'assertive' | 'off' }
/** Message with a tone word for screen readers (never colour alone). Live only when it appears dynamically (`live`). */
export function Alert({ tone = 'info', title, icon, actions, onDismiss, variant = 'inline', live = 'off', children, className, ...r }: AlertProps) {
  const role = live === 'assertive' ? 'alert' : live === 'polite' ? 'status' : undefined;
  return (
    <div role={role} className={cx('aui-alert', className)} data-tone={tone} data-variant={variant} {...r}>
      {icon !== false && <span className="aui-alert__icon" aria-hidden="true">{icon ? renderIcon(icon, { size: 20 }) : TONE_ICON[tone]}</span>}
      <div className="aui-alert__body">
        <span className="aui-vh">{TONE_WORD[tone]}: </span>
        {title && <p className="aui-alert__title">{title}</p>}
        {children && <div className="aui-alert__text">{children}</div>}
        {actions && <div className="aui-alert__actions">{actions}</div>}
      </div>
      {onDismiss && <CloseButton size="sm" label="Dismiss" className="aui-alert__close" onClick={onDismiss} />}
    </div>
  );
}
export const InlineAlert = (p: AlertProps) => <Alert variant="inline" {...p} />;
export const AlertBanner = (p: AlertProps) => <Alert variant="banner" {...p} />;
export const PageAlert = (p: AlertProps) => <Alert variant="page" {...p} />;
export const CalloutCard = (p: AlertProps) => <Alert variant="subtle" {...p} />;
export const NoticeCard = CalloutCard;
export const InlineSuccess = ({ children }: { children: ReactNode }) => <p className="aui-inlinemsg" data-tone="success" role="status"><G.CheckCircle size={14} />{children}</p>;
export const InlineError = ({ children }: { children: ReactNode }) => <p className="aui-inlinemsg" data-tone="danger" role="alert"><G.ErrorCircle size={14} />{children}</p>;
export const InlineWarning = ({ children }: { children: ReactNode }) => <p className="aui-inlinemsg" data-tone="warning" role="status"><G.Alert size={14} />{children}</p>;
export const ValidationMessage = InlineError;

// ── Toasts ─────────────────────────────────────────────────────────────────
export interface ToastOptions { id?: string; title: ReactNode; description?: ReactNode; tone?: Tone; duration?: number | null; action?: { label: string; onAction: () => void }; icon?: IconSource; dismissible?: boolean; cue?: boolean }
interface ToastItem extends ToastOptions { id: string; createdAt: number; closing?: boolean }
interface ToastApi { toast: (o: ToastOptions) => string; dismiss: (id: string) => void; update: (id: string, o: Partial<ToastOptions>) => void; promise: <T>(p: Promise<T>, m: { loading: ReactNode; success: ReactNode | ((v: T) => ReactNode); error: ReactNode | ((e: unknown) => ReactNode) }) => Promise<T> }
const ToastCtx = createContext<ToastApi | null>(null);
export const useToast = () => { const c = useContext(ToastCtx); if (!c) throw new Error('useToast must be used inside <ToastProvider>'); return c; };

/**
 * Toast provider + viewport. Toasts enter from one consistent edge, stack (newest nearest the edge), pause
 * while hovered or focused, never time out when they carry an action shorter than 10 s, and are announced
 * via role=status (danger via role=alert). F6/Alt+T moves focus to the viewport.
 */
export function ToastProvider({ children, position = 'bottom-end', max = 4, defaultDuration = 5000, label = 'Notifications' }: { children: ReactNode; position?: 'bottom-end' | 'bottom-start' | 'bottom-center' | 'top-end' | 'top-center'; max?: number; defaultDuration?: number; label?: string }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const [paused, setPaused] = useState(false);
  const timers = useRef(new Map<string, { t: ReturnType<typeof setTimeout>; left: number; start: number }>());
  const vp = useRef<HTMLDivElement>(null);
  const cueFn = useCue();
  const remove = useCallback((id: string) => {
    setItems((xs) => xs.map((x) => (x.id === id ? { ...x, closing: true } : x)));
    setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), 220);
    const tm = timers.current.get(id); if (tm) clearTimeout(tm.t); timers.current.delete(id);
  }, []);
  const schedule = useCallback((id: string, ms: number) => {
    const tm = timers.current.get(id); if (tm) clearTimeout(tm.t);
    timers.current.set(id, { t: setTimeout(() => remove(id), ms), left: ms, start: Date.now() });
  }, [remove]);
  const api = useMemo<ToastApi>(() => {
    const toast = (o: ToastOptions) => {
      const id = o.id ?? Math.random().toString(36).slice(2);
      const duration = o.duration === undefined ? (o.action ? Math.max(10000, defaultDuration) : o.tone === 'danger' ? null : defaultDuration) : o.duration;
      setItems((xs) => [...xs.filter((x) => x.id !== id), { ...o, id, duration, createdAt: Date.now() }].slice(-max));
      if (duration) schedule(id, duration);
      if (o.cue !== false && (o.tone === 'success' || o.tone === 'danger')) cueFn(o.tone === 'success' ? 'success' : 'error', undefined, 'toast');
      return id;
    };
    return {
      toast, dismiss: remove,
      update: (id, o) => { setItems((xs) => xs.map((x) => (x.id === id ? { ...x, ...o } : x))); if (o.duration) schedule(id, o.duration); },
      promise: async (p, m) => {
        const id = toast({ title: m.loading, tone: 'neutral', duration: null, icon: <G.Spinner />, cue: false });
        try { const v = await p; setItems((xs) => xs.map((x) => (x.id === id ? { ...x, title: typeof m.success === 'function' ? (m.success as any)(v) : m.success, tone: 'success', icon: undefined } : x))); schedule(id, defaultDuration); return v; }
        catch (e) { setItems((xs) => xs.map((x) => (x.id === id ? { ...x, title: typeof m.error === 'function' ? (m.error as any)(e) : m.error, tone: 'danger', icon: undefined, dismissible: true } : x))); throw e; }
      },
    };
  }, [defaultDuration, max, remove, schedule, cueFn]);
  useEffect(() => {
    timers.current.forEach((tm, id) => {
      if (paused) { clearTimeout(tm.t); tm.left -= Date.now() - tm.start; }
      else { tm.start = Date.now(); tm.t = setTimeout(() => remove(id), Math.max(1200, tm.left)); }
    });
  }, [paused, remove]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.altKey && e.key.toLowerCase() === 't') || e.key === 'F6') { if (vp.current?.firstElementChild) { e.preventDefault(); vp.current.focus(); } } };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);
  return (
    <ToastCtx.Provider value={api}>
      {children}
      <section aria-label={`${label} (Alt+T)`} className="aui-toasts" data-position={position}>
        <div ref={vp} className="aui-toasts__list" tabIndex={-1} onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setPaused(false); }}>
          {items.map((t) => <ToastView key={t.id} item={t} onDismiss={() => remove(t.id)} />)}
        </div>
      </section>
    </ToastCtx.Provider>
  );
}
export const ToastViewport = ToastProvider;
export const ToastStack = ToastProvider;
function ToastView({ item, onDismiss }: { item: ToastItem; onDismiss: () => void }) {
  const tone = item.tone ?? 'neutral';
  return (
    <div className="aui-toast" data-tone={tone} data-state={item.closing ? 'closed' : 'open'} role={tone === 'danger' ? 'alert' : 'status'} aria-atomic="true">
      <span className="aui-toast__icon" aria-hidden="true">{item.icon ? renderIcon(item.icon, { size: 18 }) : tone !== 'neutral' ? TONE_ICON[tone] : null}</span>
      <div className="aui-toast__body"><p className="aui-toast__title">{item.title}</p>{item.description && <p className="aui-toast__desc">{item.description}</p>}</div>
      {item.action && <ToastAction onClick={() => { item.action!.onAction(); onDismiss(); }}>{item.action.label}</ToastAction>}
      {item.dismissible !== false && <CloseButton size="sm" label="Dismiss notification" className="aui-toast__close" onClick={onDismiss} />}
    </div>
  );
}
/** A single toast, shown in place (for previews, docs, or a custom toast region). Use ToastProvider + useToast for real notifications. */
export function Toast({ title, description, tone = 'neutral', action, onDismiss, icon }: { title: ReactNode; description?: ReactNode; tone?: Tone; action?: { label: string; onAction: () => void }; onDismiss?: () => void; icon?: IconSource }) {
  return <div className="aui-toast-solo"><ToastView item={{ id: 'solo', title, description, tone, action, icon, dismissible: !!onDismiss } as ToastItem} onDismiss={() => onDismiss?.()} /></div>;
}
export const ToastAction = ({ children, onClick }: { children: ReactNode; onClick: () => void }) => <button type="button" className="aui-toast__action" onClick={onClick}>{children}</button>;
/** Snackbar: a single short message at the bottom edge with at most one action (e.g. Undo). */
export function Snackbar({ open, message, action, onClose, duration = 6000 }: { open: boolean; message: ReactNode; action?: { label: string; onAction: () => void }; onClose: () => void; duration?: number }) {
  const [mounted, state] = usePresence(open, 200);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { if (!open) return; t.current = setTimeout(onClose, duration); return () => clearTimeout(t.current); }, [open, duration, onClose]);
  if (!mounted) return null;
  return (
    <div className="aui-snackbar" data-state={state} role="status" onPointerEnter={() => clearTimeout(t.current)} onPointerLeave={() => { t.current = setTimeout(onClose, 2500); }}>
      <span>{message}</span>
      {action && <ToastAction onClick={() => { action.onAction(); onClose(); }}>{action.label}</ToastAction>}
      <CloseButton size="sm" label="Dismiss" onClick={onClose} className="aui-toast__close" />
    </div>
  );
}
export const UndoSnackbar = (p: Omit<React.ComponentProps<typeof Snackbar>, 'action'> & { onUndo: () => void }) => <Snackbar {...p} action={{ label: 'Undo', onAction: p.onUndo }} />;

// ── Badges, tags, chips ────────────────────────────────────────────────────
export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> { tone?: Tone; variant?: 'soft' | 'solid' | 'outline' | 'recipe'; size?: 'sm' | 'md'; icon?: IconSource; dot?: boolean }
export function Badge({ tone = 'neutral', variant = 'recipe', size = 'md', icon, dot, children, className, ...r }: BadgeProps) {
  return <span className={cx('aui-badge', className)} data-tone={tone} data-variant={variant} data-size={size} {...r}>{dot && <span className="aui-dot" aria-hidden="true" />}{renderIcon(icon, { size: size === 'sm' ? 12 : 14 })}{children}</span>;
}
export const Label = Badge;
export const CategoryLabel = Badge;
export type StatusKind = 'active' | 'inactive' | 'pending' | 'success' | 'warning' | 'error' | 'info' | 'draft' | 'archived';
const STATUS: Record<StatusKind, { tone: Tone; text: string }> = { active: { tone: 'success', text: 'Active' }, inactive: { tone: 'neutral', text: 'Inactive' }, pending: { tone: 'warning', text: 'Pending' }, success: { tone: 'success', text: 'Complete' }, warning: { tone: 'warning', text: 'Attention' }, error: { tone: 'danger', text: 'Failed' }, info: { tone: 'info', text: 'Info' }, draft: { tone: 'neutral', text: 'Draft' }, archived: { tone: 'neutral', text: 'Archived' } };
/** Status label: dot + text (text always present; colour is secondary). */
export const StatusBadge = ({ status, children, ...r }: Omit<BadgeProps, 'tone'> & { status: StatusKind }) => <Badge tone={STATUS[status].tone} dot {...r}>{children ?? STATUS[status].text}</Badge>;
export const StatusPill = (p: React.ComponentProps<typeof StatusBadge>) => <StatusBadge className="aui-badge--pill" {...p} />;
/** Count badge; caps at `max` ("99+"), hides at 0 unless `showZero`; label gives the full meaning. */
export function CountBadge({ count, max = 99, label, tone = 'danger', showZero }: { count: number; max?: number; label?: string; tone?: Tone; showZero?: boolean }) {
  if (!count && !showZero) return null;
  return <span className="aui-badge aui-countbadge" data-tone={tone} data-variant="solid" data-size="sm" aria-label={label ? `${count} ${label}` : undefined}>{count > max ? `${max}+` : count}</span>;
}
export const NotificationBadge = CountBadge;
/** Small presence/unread dot positioned on its child; always paired with an accessible label. */
export function NotificationDot({ children, label, show = true, tone = 'danger' }: { children: ReactNode; label: string; show?: boolean; tone?: Tone }) {
  return <span className="aui-notifdot">{children}{show && <><span className="aui-notifdot__dot" data-tone={tone} aria-hidden="true" /><span className="aui-vh">{label}</span></>}</span>;
}
export const AvatarBadge = NotificationDot;
export interface TagProps extends HTMLAttributes<HTMLSpanElement> { onRemove?: () => void; removeLabel?: string; tone?: Tone; icon?: IconSource; href?: string }
export function Tag({ onRemove, removeLabel, tone = 'neutral', icon, href, children, className, ...r }: TagProps) {
  const inner = <>{renderIcon(icon, { size: 14 })}<span>{children}</span></>;
  return (
    <span className={cx('aui-tag', className)} data-tone={tone} {...r}>
      {href ? <a href={href}>{inner}</a> : inner}
      {onRemove && <button type="button" className="aui-chip__remove" aria-label={removeLabel ?? `Remove ${typeof children === 'string' ? children : 'tag'}`} onClick={onRemove}><G.Close size={12} /></button>}
    </span>
  );
}
export const Chip = Tag;
export const TagList = ({ tags, label = 'Tags' }: { tags: { label: string; href?: string }[]; label?: string }) => <ul className="aui-taglist" aria-label={label}>{tags.map((t) => <li key={t.label}><Tag href={t.href}>{t.label}</Tag></li>)}</ul>;

// ── Progress ───────────────────────────────────────────────────────────────
export interface ProgressProps { value?: number | null; max?: number; label: string; showValue?: boolean; tone?: Tone; size?: 'sm' | 'md' | 'lg'; valueText?: string; className?: string; segments?: number; /** Keep the label for assistive tech only, when a heading next to the bar already says it. */ hideLabel?: boolean }
/** Linear progress. Determinate shows real progress; `value=null` is a calm indeterminate sweep (never a fake %). */
export function ProgressBar({ value = null, max = 100, label, showValue = true, tone = 'brand', size = 'md', valueText, className, segments, hideLabel }: ProgressProps) {
  const pct = value === null ? null : Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className={cx('aui-progress', className)} data-tone={tone} data-size={size}>
      {!(hideLabel && !showValue) && <div className="aui-progress__top">{!hideLabel && <span className="aui-progress__label">{label}</span>}{showValue && pct !== null && <span className="aui-progress__value aui-num" aria-hidden="true">{valueText ?? Math.round(pct) + '%'}</span>}</div>}
      <div className="aui-progress__track" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value ?? undefined} aria-valuetext={valueText} data-indeterminate={pct === null || undefined} data-segments={segments}>
        <span className="aui-progress__fill" style={pct !== null ? { transform: `scaleX(${pct / 100})` } : undefined} />
        {segments && <span className="aui-progress__segs" style={{ ['--n' as any]: segments }} aria-hidden="true" />}
      </div>
    </div>
  );
}
export const UploadProgress = ProgressBar;
/** Circular progress (ring). Same honesty rules as ProgressBar; center slot for a value or icon. */
export function ProgressRing({ value = null, max = 100, label, size = 48, thickness = 4, tone = 'brand', children, showValue }: Omit<ProgressProps, 'size'> & { size?: number; thickness?: number; children?: ReactNode }) {
  const r = (size - thickness) / 2, c = 2 * Math.PI * r;
  const pct = value === null ? null : Math.min(1, Math.max(0, value / max));
  return (
    <span className="aui-ring" data-tone={tone} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value ?? undefined} data-indeterminate={pct === null || undefined} style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={thickness} className="aui-ring__track" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={thickness} strokeLinecap="round" className="aui-ring__fill" strokeDasharray={c} strokeDashoffset={pct === null ? c * 0.72 : c * (1 - pct)} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      {(children || (showValue && pct !== null)) && <span className="aui-ring__center aui-num">{children ?? Math.round(pct! * 100) + '%'}</span>}
    </span>
  );
}
export const CircularProgress = ProgressRing;
export const ProgressChart = ProgressRing;
/** Discrete progress through N steps (dots/segments) with text. */
export function StepProgress({ current, total, label = 'Progress' }: { current: number; total: number; label?: string }) {
  return (
    <div className="aui-stepprogress" role="progressbar" aria-label={label} aria-valuemin={1} aria-valuemax={total} aria-valuenow={current} aria-valuetext={`Step ${current} of ${total}`}>
      <span className="aui-stepprogress__segs" aria-hidden="true">{Array.from({ length: total }, (_, i) => <span key={i} data-on={i < current || undefined} data-current={i === current - 1 || undefined} />)}</span>
      <span className="aui-stepprogress__text aui-num" aria-hidden="true">{current} / {total}</span>
    </div>
  );
}
/** Indeterminate spinner with an accessible label (status) unless decorative. */
export function Spinner({ size = 20, label = 'Loading', decorative, className }: { size?: number; label?: string; decorative?: boolean; className?: string }) {
  return <span className={cx('aui-spinner', className)} role={decorative ? undefined : 'status'} aria-hidden={decorative || undefined}><G.Spinner size={size} />{!decorative && <span className="aui-vh">{label}</span>}</span>;
}
export const ButtonSpinner = (p: { size?: number }) => <Spinner decorative size={p.size ?? 16} />;

// ── Skeletons ──────────────────────────────────────────────────────────────
/** Placeholder shapes while content loads. Shimmer is calm and stops under reduced motion; the region is aria-busy. */
export const Skeleton = ({ width, height = '1em', radius, className, style }: { width?: string | number; height?: string | number; radius?: string; className?: string; style?: React.CSSProperties }) => <span aria-hidden="true" className={cx('aui-skeleton', className)} style={{ width, height, borderRadius: radius, ...style }} />;
export function SkeletonText({ lines = 3, label = 'Loading content' }: { lines?: number; label?: string }) {
  return <div className="aui-skeleton-text" aria-busy="true" aria-label={label} role="status">{Array.from({ length: lines }, (_, i) => <Skeleton key={i} width={i === lines - 1 ? '62%' : '100%'} />)}</div>;
}
export function SkeletonCard({ media = true, label = 'Loading' }: { media?: boolean; label?: string }) {
  return <div className="aui-skeleton-card" role="status" aria-busy="true" aria-label={label}>{media && <Skeleton height={140} radius="var(--aui-r-md)" />}<Skeleton width="40%" height="0.8em" /><Skeleton width="85%" height="1.2em" /><Skeleton width="70%" /></div>;
}
export function SkeletonTable({ rows = 5, cols = 4, label = 'Loading table' }: { rows?: number; cols?: number; label?: string }) {
  return <div className="aui-skeleton-table" role="status" aria-busy="true" aria-label={label} style={{ ['--cols' as any]: cols }}>{Array.from({ length: rows * cols }, (_, i) => <Skeleton key={i} width={i % cols === 0 ? '80%' : `${50 + ((i * 37) % 40)}%`} />)}</div>;
}
export const TableLoadingState = SkeletonTable;

// ── States ─────────────────────────────────────────────────────────────────
export interface EmptyStateProps { title: ReactNode; description?: ReactNode; icon?: IconSource; illustration?: ReactNode; actions?: ReactNode; tone?: Tone; size?: 'sm' | 'md' | 'lg'; headingLevel?: 2 | 3 | 4; className?: string }
/** Empty/error/success states: say what happened and offer the next action. */
export function EmptyState({ title, description, icon, illustration, actions, tone = 'neutral', size = 'md', headingLevel = 3, className }: EmptyStateProps) {
  const H = `h${headingLevel}` as 'h3';
  return (
    <div className={cx('aui-empty', className)} data-tone={tone} data-size={size}>
      {illustration ?? (icon && <span className="aui-empty__icon" aria-hidden="true"><LeadIcon icon={icon} size={size === 'sm' ? 26 : 36} /></span>)}
      <H className="aui-empty__title">{title}</H>
      {description && <p className="aui-empty__desc">{description}</p>}
      {actions && <div className="aui-empty__actions">{actions}</div>}
    </div>
  );
}
export const ErrorState = (p: EmptyStateProps) => <EmptyState tone="danger" icon={p.icon ?? <G.ErrorCircle />} {...p} />;
export const SuccessState = (p: EmptyStateProps) => <EmptyState tone="success" icon={p.icon ?? <G.CheckCircle />} {...p} />;
export const OfflineState = (p: Partial<EmptyStateProps>) => <EmptyState tone="warning" icon={<G.Alert />} title="You're offline" description="Changes are saved on this device and will sync when you reconnect." {...p} />;
export const MaintenanceState = (p: Partial<EmptyStateProps>) => <EmptyState tone="info" icon={<G.Clock />} title="Down for scheduled maintenance" description="We'll be back shortly. Your data is safe." {...p} />;
export const TableEmptyState = EmptyState;
export const TableErrorState = ErrorState;
export const CartEmptyState = EmptyState;

// ── Status indicators ──────────────────────────────────────────────────────
export function ConnectionStatus({ online }: { online?: boolean }) {
  const mounted = useMounted();
  const [on, setOn] = useState(true);
  useEffect(() => { if (online !== undefined) return; const f = () => setOn(navigator.onLine); f(); addEventListener('online', f); addEventListener('offline', f); return () => { removeEventListener('online', f); removeEventListener('offline', f); }; }, [online]);
  const v = online ?? on;
  return <span className="aui-statusline" data-tone={v ? 'success' : 'warning'} role="status"><span className="aui-dot" aria-hidden="true" />{mounted ? (v ? 'Online' : 'Offline') : 'Online'}</span>;
}
export function SyncStatus({ state, lastSynced }: { state: 'synced' | 'syncing' | 'error' | 'paused'; lastSynced?: Date }) {
  const text = { synced: `Synced${lastSynced ? ' ' + relTime(lastSynced) : ''}`, syncing: 'Syncing…', error: 'Sync failed', paused: 'Sync paused' }[state];
  return <span className="aui-statusline" data-tone={state === 'synced' ? 'success' : state === 'error' ? 'danger' : 'neutral'} role="status">{state === 'syncing' ? <G.Spinner size={14} /> : <span className="aui-dot" aria-hidden="true" />}{text}</span>;
}
export function UploadStatus({ state, name }: { state: 'queued' | 'uploading' | 'done' | 'error'; name: string }) {
  return <span className="aui-statusline" data-tone={state === 'done' ? 'success' : state === 'error' ? 'danger' : 'neutral'} role="status">{state === 'uploading' ? <G.Spinner size={14} /> : state === 'done' ? <G.Check size={14} /> : state === 'error' ? <G.ErrorCircle size={14} /> : <span className="aui-dot" aria-hidden="true" />}{name} — {{ queued: 'waiting', uploading: 'uploading', done: 'uploaded', error: 'failed' }[state]}</span>;
}
export function relTime(d: Date, now = Date.now()) {
  const s = Math.round((d.getTime() - now) / 1000);
  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
  const a = Math.abs(s);
  return a < 45 ? rtf.format(Math.round(s), 'second') : a < 2700 ? rtf.format(Math.round(s / 60), 'minute') : a < 79200 ? rtf.format(Math.round(s / 3600), 'hour') : rtf.format(Math.round(s / 86400), 'day');
}
/** "Live" marker for real-time content. Pulse is the one allowed loop (it marks live state); static under reduced motion. */
export const LiveIndicator = ({ label = 'Live' }: { label?: string }) => <span className="aui-live" data-tone="danger"><span className="aui-dot" data-pulse="" aria-hidden="true" />{label}</span>;
export const PulseIndicator = ({ tone = 'success', label }: { tone?: Tone; label: string }) => <span className="aui-live" data-tone={tone}><span className="aui-dot" data-pulse="" aria-hidden="true" /><span className="aui-vh">{label}</span></span>;
/** Countdown to a real time; announces only at meaningful thresholds (not every second). */
export function Countdown({ to, onEnd, label = 'Time remaining', compact }: { to: Date; onEnd?: () => void; label?: string; compact?: boolean }) {
  const mounted = useMounted();
  const [now, setNow] = useState(Date.now());
  const left = Math.max(0, to.getTime() - now);
  useEffect(() => { if (left <= 0) { onEnd?.(); return; } const t = setTimeout(() => setNow(Date.now()), 1000); return () => clearTimeout(t); }, [now]); // eslint-disable-line
  const parts = [Math.floor(left / 864e5), Math.floor(left / 36e5) % 24, Math.floor(left / 6e4) % 60, Math.floor(left / 1e3) % 60];
  const names = ['days', 'hours', 'minutes', 'seconds'];
  const milestone = left > 0 && (left / 1000) % 60 < 1 && Math.floor(left / 6e4) % 5 === 0;
  return (
    <div className="aui-countdown-block" data-compact={compact || undefined}>
      <span className="aui-vh">{label}</span>
      <span className="aui-countdown-block__units" aria-hidden="true">{parts.map((v, i) => (i === 0 && v === 0) ? null : <span key={i} className="aui-countdown-block__unit"><span className="aui-num">{mounted ? String(v).padStart(2, '0') : '--'}</span><span className="aui-label">{names[i]}</span></span>)}</span>
      <span className="aui-vh" aria-live="polite">{milestone ? `${Math.ceil(left / 6e4)} minutes remaining` : left === 0 ? 'Time is up' : ''}</span>
    </div>
  );
}
/** Stopwatch/elapsed timer (controlled run state), tabular figures. */
export function Timer({ running, startedAt, label = 'Elapsed time' }: { running: boolean; startedAt?: number; label?: string }) {
  const [now, setNow] = useState(Date.now());
  const [base] = useState(() => startedAt ?? Date.now());
  useEffect(() => { if (!running) return; const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, [running]);
  const s = Math.max(0, Math.floor((now - base) / 1000));
  return <span className="aui-timer aui-num" role="timer" aria-label={label}>{String(Math.floor(s / 3600)).padStart(2, '0')}:{String(Math.floor(s / 60) % 60).padStart(2, '0')}:{String(s % 60).padStart(2, '0')}</span>;
}
export const ExamTimer = Countdown;
/** Covers a region while it loads; content stays in place underneath (aria-busy on the region). */
export function LoadingOverlay({ active, label = 'Loading', children }: { active: boolean; label?: string; children: ReactNode }) {
  return <div className="aui-loadingoverlay" aria-busy={active || undefined}>{children}{active && <div className="aui-loadingoverlay__veil"><Spinner label={label} size={28} /></div>}</div>;
}
export const PageLoader = ({ label = 'Loading page' }: { label?: string }) => <div className="aui-pageloader"><Spinner label={label} size={32} /></div>;
/** Celebrates real completion; motion is a single short entrance. */
export function CompletionBanner({ title, description, actions, tone = 'success' }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; tone?: Tone }) {
  return <div className="aui-completion" data-tone={tone} role="status"><span className="aui-completion__mark" aria-hidden="true"><G.Check size={22} /></span><div><p className="aui-completion__title">{title}</p>{description && <p className="aui-muted">{description}</p>}</div>{actions && <div className="aui-completion__actions">{actions}</div>}</div>;
}
export const MilestoneNotice = CompletionBanner;
export function ResultSummary({ items }: { items: { label: ReactNode; value: ReactNode; tone?: Tone }[] }) {
  return <dl className="aui-resultsum">{items.map((i, k) => <div key={k} data-tone={i.tone}><dt>{i.label}</dt><dd className="aui-num">{i.value}</dd></div>)}</dl>;
}
