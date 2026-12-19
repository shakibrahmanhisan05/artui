'use client';
import { forwardRef, useEffect, useRef, useState, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cx, useControllable, useLayer, useRoving } from '../react/hooks';
import { renderIcon, useAnnounce, useCue, type IconSource } from '../react/theme';
import type { Cue } from '../core/sound/bus';
import * as G from '../react/glyphs';

export type Tone = 'brand' | 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';
export type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type ButtonVariant = 'solid' | 'soft' | 'outline' | 'ghost' | 'text' | 'link';
export type ActionStatus = 'idle' | 'loading' | 'success' | 'error';
export type SoundProp = 'inherit' | 'off' | Cue;

export interface ButtonOwnProps {
  variant?: ButtonVariant; tone?: Tone; size?: Size;
  icon?: IconSource; iconEnd?: IconSource;
  /** Animate the icon slot (Articon contract). Defaults to hover+focus+press via the host button. */
  iconAnimate?: unknown;
  loading?: boolean; status?: ActionStatus; statusLabel?: string;
  fullWidth?: boolean; shape?: 'default' | 'pill' | 'square' | 'round';
  /** UI cue on press: 'inherit' (theme default 'tap'), 'off', or a specific cue. */
  sound?: SoundProp;
  /** When the icon (e.g. Articon) should own the sound instead of ArtUI. */
  soundSource?: 'component' | 'icon';
  motion?: 'auto' | 'full' | 'reduced' | 'none';
  href?: string;
}
export type ButtonProps = ButtonOwnProps & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> & { type?: 'button' | 'submit' | 'reset'; target?: string; rel?: string };

const ICON_PX: Record<Size, number> = { xs: 14, sm: 16, md: 18, lg: 20, xl: 22 };

/**
 * Button. Native <button> (or <a href> for navigation). Loading keeps the label in layout so width never
 * jumps; status success/error swaps the leading slot for a confirmation glyph and announces it politely.
 */
export const Button = forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>(function Button(
  { variant = 'solid', tone = 'brand', size = 'md', icon, iconEnd, iconAnimate, loading, status = loading ? 'loading' : 'idle', statusLabel, fullWidth, shape = 'default', sound = 'inherit', soundSource = 'component', motion, href, className, children, onClick, disabled, type = 'button', ...rest }, ref) {
  const cue = useCue();
  const announce = useAnnounce();
  const busy = status === 'loading';
  const prev = useRef(status);
  useEffect(() => {
    if (prev.current !== status && (status === 'success' || status === 'error') && statusLabel) announce(statusLabel, status === 'error' ? 'assertive' : 'polite');
    prev.current = status;
  }, [status, statusLabel, announce]);
  const px = ICON_PX[size];
  const iconOwnsSound = soundSource === 'icon';
  const lead = status === 'success' ? <span className="aui-icon aui-btn__status" aria-hidden="true"><G.Check size={px} /></span>
    : status === 'error' ? <span className="aui-icon aui-btn__status" aria-hidden="true"><G.Close size={px} /></span>
    : renderIcon(icon, { size: px, animate: iconAnimate, silent: !iconOwnsSound });
  const handle = (e: React.MouseEvent<any>) => {
    if (busy || disabled) { e.preventDefault(); return; }
    if (!iconOwnsSound && sound !== 'off') cue(sound === 'inherit' ? 'tap' : sound, e);
    onClick?.(e as any);
  };
  const common = {
    className: cx('aui-btn', className), 'data-variant': variant, 'data-tone': tone, 'data-size': size, 'data-shape': shape,
    'data-status': status !== 'idle' ? status : undefined, 'data-full': fullWidth || undefined, 'data-icon-only': !children && !!(icon || iconEnd) || undefined,
    'data-aui-motion': motion, 'data-aui-sound': sound === 'off' ? 'off' : undefined, 'aria-busy': busy || undefined, onClick: handle,
  };
  const inner = (
    <>
      {busy && <span className="aui-btn__spinner" aria-hidden="true"><G.Spinner size={px} /></span>}
      <span className="aui-btn__content">
        {lead}
        {children != null && <span className="aui-btn__label">{children}</span>}
        {renderIcon(iconEnd, { size: px, animate: iconAnimate, silent: !iconOwnsSound, className: 'aui-btn__end' })}
      </span>
      {busy && <span className="aui-vh">Loading</span>}
    </>
  );
  if (href !== undefined) {
    const aDisabled = disabled || busy;
    return <a ref={ref as any} href={aDisabled ? undefined : href} role={aDisabled ? 'link' : undefined} aria-disabled={aDisabled || undefined} {...common} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>{inner}</a>;
  }
  // aria-disabled while busy keeps focus on the control (disabled would drop it mid-action).
  return <button ref={ref as any} type={type} disabled={disabled} aria-disabled={busy || undefined} {...common} {...rest}>{inner}</button>;
});

const preset = (name: string, p: Partial<ButtonProps>) => {
  const C = forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>((props, ref) => <Button ref={ref} {...p} {...props} />);
  C.displayName = name;
  return C;
};
export const PrimaryButton = preset('PrimaryButton', { variant: 'solid' });
export const SecondaryButton = preset('SecondaryButton', { variant: 'soft' });
export const TertiaryButton = preset('TertiaryButton', { variant: 'ghost' });
export const OutlineButton = preset('OutlineButton', { variant: 'outline' });
export const GhostButton = preset('GhostButton', { variant: 'ghost' });
export const TextButton = preset('TextButton', { variant: 'text' });
export const LinkButton = preset('LinkButton', { variant: 'link' });
export const DestructiveButton = preset('DestructiveButton', { tone: 'danger' });
export const SuccessButton = preset('SuccessButton', { tone: 'success' });
export const WarningButton = preset('WarningButton', { tone: 'warning' });
export const IconTextButton = Button;
export const LoadingButton = Button;

export interface IconButtonProps extends Omit<ButtonProps, 'children' | 'iconEnd'> { label: string; icon: IconSource; /** Show the label as a tooltip-like hint on hover/focus. */ hint?: boolean }
/** Icon-only button. `label` is required and becomes the accessible name. */
export const IconButton = forwardRef<HTMLButtonElement | HTMLAnchorElement, IconButtonProps>(function IconButton({ label, variant = 'ghost', tone = 'neutral', shape = 'square', hint = false, className, ...r }, ref) {
  return <Button ref={ref} aria-label={label} variant={variant} tone={tone} shape={shape} className={cx('aui-iconbtn', hint && 'aui-hint', className)} data-hint={hint ? label : undefined} {...r} />;
});
export const CloseButton = forwardRef<HTMLButtonElement | HTMLAnchorElement, Partial<IconButtonProps>>(function CloseButton({ label = 'Close', icon, sound = 'off', ...r }, ref) {
  return <IconButton ref={ref} label={label} icon={icon ?? <G.Close />} sound={sound} {...r} />;
});

/** Joined group of related actions. role=group + label; geometry joins via CSS. */
export function ButtonGroup({ label, attached = true, orientation = 'horizontal', className, children, ...r }: React.HTMLAttributes<HTMLDivElement> & { label: string; attached?: boolean; orientation?: 'horizontal' | 'vertical' }) {
  return <div role="group" aria-label={label} className={cx('aui-btngroup', className)} data-attached={attached || undefined} data-orientation={orientation} {...r}>{children}</div>;
}

/** Two-state toggle (aria-pressed). The label must not change with state. */
export const ToggleButton = forwardRef<HTMLButtonElement, Omit<ButtonProps, 'onChange'> & { pressed?: boolean; defaultPressed?: boolean; onPressedChange?: (p: boolean) => void }>(function ToggleButton({ pressed, defaultPressed = false, onPressedChange, variant = 'outline', tone = 'neutral', onClick, sound = 'inherit', ...r }, ref) {
  const [on, setOn] = useControllable(pressed, defaultPressed, onPressedChange);
  return <Button ref={ref as any} aria-pressed={on} data-pressed={on || undefined} variant={variant} tone={tone} sound={sound === 'inherit' ? (on ? 'toggle-off' : 'toggle-on') : sound} onClick={(e) => { setOn(!on); onClick?.(e); }} {...r} />;
});

export interface ToggleGroupItem { value: string; label: ReactNode; icon?: IconSource; disabled?: boolean; /** Accessible name when label is visually hidden */ ariaLabel?: string }
/**
 * Toggle button group. type="single" behaves like a radio group (one value, arrows move + select).
 * type="multiple" is a toolbar of independent toggles (aria-pressed).
 */
export function ToggleButtonGroup(props: { label: string; items: ToggleGroupItem[]; type?: 'single' | 'multiple'; value?: string | string[]; defaultValue?: string | string[]; onValueChange?: (v: any) => void; size?: Size; iconOnly?: boolean; className?: string; allowEmpty?: boolean }) {
  const { label, items, type = 'single', size = 'md', iconOnly, className, allowEmpty = false } = props;
  const [val, setVal] = useControllable<string | string[]>(props.value, props.defaultValue ?? (type === 'single' ? items[0]?.value ?? '' : []), props.onValueChange);
  const ref = useRef<HTMLDivElement>(null);
  const cue = useCue();
  const sel = (v: string) => type === 'single' ? val === v : (val as string[]).includes(v);
  const activeIndex = type === 'single' ? items.findIndex((i) => i.value === val) : undefined;
  const onKey = useRoving(ref, { selector: '[data-tg-item]', activeIndex, onMove: type === 'single' ? (el) => { setVal(el.dataset.value!); } : undefined });
  const toggle = (v: string, e: React.MouseEvent) => {
    if (type === 'single') { if (val === v && allowEmpty) setVal(''); else if (val !== v) { setVal(v); cue('select', e); } }
    else { const arr = val as string[]; const on = arr.includes(v); setVal(on ? arr.filter((x) => x !== v) : [...arr, v]); cue(on ? 'toggle-off' : 'toggle-on', e); }
  };
  return (
    <div ref={ref} role={type === 'single' ? 'radiogroup' : 'toolbar'} aria-label={label} className={cx('aui-togglegroup', className)} data-size={size} onKeyDown={onKey}>
      {items.map((it) => (
        <button key={it.value} type="button" data-tg-item="" data-value={it.value} disabled={it.disabled}
          role={type === 'single' ? 'radio' : undefined} aria-checked={type === 'single' ? sel(it.value) : undefined} aria-pressed={type === 'multiple' ? sel(it.value) : undefined}
          aria-label={iconOnly ? it.ariaLabel ?? (typeof it.label === 'string' ? it.label : undefined) : it.ariaLabel}
          data-selected={sel(it.value) || undefined} className="aui-togglegroup__item" onClick={(e) => toggle(it.value, e)}>
          {renderIcon(it.icon, { size: ICON_PX[size] })}
          {!iconOnly && <span>{it.label}</span>}
        </button>
      ))}
    </div>
  );
}

/** Floating action button. `label` always names it; `extended` shows the label (ExtendedFab). */
export const FloatingActionButton = forwardRef<HTMLButtonElement, Omit<ButtonProps, 'children'> & { label: string; extended?: boolean; position?: 'bottom-end' | 'bottom-start' | 'bottom-center' | 'static' }>(function FloatingActionButton({ label, extended, position = 'bottom-end', icon, className, size = 'lg', ...r }, ref) {
  return <Button ref={ref as any} icon={icon ?? <G.Plus />} size={size} aria-label={extended ? undefined : label} className={cx('aui-fab', className)} data-position={position} data-extended={extended || undefined} shape={extended ? 'pill' : 'round'} {...r}>{extended ? label : undefined}</Button>;
});
export const ExtendedFab = forwardRef<HTMLButtonElement, React.ComponentProps<typeof FloatingActionButton>>((p, ref) => <FloatingActionButton ref={ref} extended {...p} />);
ExtendedFab.displayName = 'ExtendedFab';

export interface SpeedDialAction { label: string; icon: IconSource; onSelect: () => void }
/** FAB that discloses a small menu of related actions (menu button pattern, labels always visible). */
export function SpeedDial({ label, actions, icon, position = 'bottom-end', direction = 'up' }: { label: string; actions: SpeedDialAction[]; icon?: IconSource; position?: 'bottom-end' | 'bottom-start' | 'static'; direction?: 'up' | 'left' }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useLayer(open, () => { setOpen(false); trigger.current?.focus(); }, [root]);
  const onKey = useRoving(root, { selector: '[role=menuitem]', orientation: 'vertical' });
  useEffect(() => { if (open) root.current?.querySelector<HTMLElement>('[role=menuitem]')?.focus(); }, [open]);
  const id = useRef('sd' + Math.random().toString(36).slice(2, 8)).current;
  return (
    <div ref={root} className="aui-speeddial" data-position={position} data-direction={direction} data-open={open || undefined}>
      <ul role="menu" id={id} aria-label={label} className="aui-speeddial__menu" hidden={!open} onKeyDown={onKey}>
        {actions.map((a, i) => (
          <li key={a.label} role="none" style={{ ['--i' as any]: i }}>
            <button type="button" role="menuitem" tabIndex={-1} className="aui-speeddial__item" onClick={() => { setOpen(false); a.onSelect(); trigger.current?.focus(); }}>
              <span className="aui-speeddial__label">{a.label}</span>
              <span className="aui-speeddial__icon">{renderIcon(a.icon, { size: 18 })}</span>
            </button>
          </li>
        ))}
      </ul>
      <Button ref={trigger as any} className="aui-fab" data-position="static" shape="round" size="lg" aria-label={label} aria-haspopup="menu" aria-expanded={open} aria-controls={id} icon={icon ?? <G.Plus />} sound={open ? 'close' : 'open'} onClick={() => setOpen(!open)} />
    </div>
  );
}

async function writeClipboard(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    try { const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok; } catch { return false; }
  }
}
/** Copies text; confirms visually (check + "Copied"), via the live region, and optionally with a cue. */
export const CopyButton = forwardRef<HTMLButtonElement, Omit<ButtonProps, 'onCopy' | 'value'> & { value: string | (() => string); copiedLabel?: string; onCopy?: (ok: boolean) => void; iconOnly?: boolean; label?: string }>(function CopyButton({ value, copiedLabel = 'Copied', label = 'Copy', onCopy, iconOnly, children, variant = 'ghost', tone = 'neutral', size = 'sm', icon, ...r }, ref) {
  const [st, setSt] = useState<ActionStatus>('idle');
  const cue = useCue();
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  const go = async (e: React.MouseEvent) => {
    const ev = e.nativeEvent;
    const ok = await writeClipboard(typeof value === 'function' ? value() : value);
    setSt(ok ? 'success' : 'error');
    cue(ok ? 'success' : 'error', ev, 'copy');
    onCopy?.(ok);
    clearTimeout(t.current);
    t.current = setTimeout(() => setSt('idle'), 1600);
  };
  const text = st === 'success' ? copiedLabel : st === 'error' ? 'Copy failed' : children ?? label;
  return <Button ref={ref as any} variant={variant} tone={tone} size={size} status={st} statusLabel={st === 'error' ? 'Copy failed' : copiedLabel} icon={icon ?? <G.Copy />} sound="off" aria-label={iconOnly ? (st === 'idle' ? label : String(text)) : undefined} onClick={go} {...r}>{iconOnly ? undefined : text}</Button>;
});

export const DownloadButton = forwardRef<HTMLAnchorElement, ButtonProps & { href: string; download?: string | boolean }>(function DownloadButton({ download = true, children = 'Download', ...r }, ref) {
  return <Button ref={ref as any} {...({ download: download === true ? '' : download } as any)} {...r}>{children}</Button>;
});
/** Opens the native file chooser; returns the files. Use FileDropzone for drag-and-drop. */
export function UploadButton({ accept, multiple, onFiles, children = 'Upload', ...r }: ButtonProps & { accept?: string; multiple?: boolean; onFiles: (f: File[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  return <><Button {...r} onClick={() => input.current?.click()}>{children}</Button><input ref={input} type="file" hidden accept={accept} multiple={multiple} onChange={(e) => { onFiles(Array.from(e.target.files ?? [])); e.target.value = ''; }} /></>;
}
export const PrintButton = (p: ButtonProps) => <Button variant="outline" tone="neutral" onClick={() => window.print()} {...p}>{p.children ?? 'Print'}</Button>;
/** Uses the Web Share API when present; otherwise copies the URL and says so. */
export function ShareButton({ url, title, text, children = 'Share', ...r }: ButtonProps & { url: string; title?: string; text?: string }) {
  const [st, setSt] = useState<ActionStatus>('idle');
  const go = async () => {
    if (typeof navigator !== 'undefined' && (navigator as any).share) { try { await navigator.share({ url, title, text }); } catch { /* cancelled */ } return; }
    setSt((await writeClipboard(url)) ? 'success' : 'error');
    setTimeout(() => setSt('idle'), 1600);
  };
  return <Button variant="outline" tone="neutral" status={st} statusLabel={st === 'success' ? 'Link copied' : 'Could not copy link'} onClick={go} {...r}>{st === 'success' ? 'Link copied' : children}</Button>;
}
export const RetryButton = (p: ButtonProps) => <Button variant="outline" tone="neutral" {...p}>{p.children ?? 'Try again'}</Button>;
export const RefreshButton = (p: ButtonProps) => <Button variant="ghost" tone="neutral" {...p}>{p.children ?? 'Refresh'}</Button>;
export const CancelButton = (p: ButtonProps) => <Button variant="ghost" tone="neutral" sound="off" {...p}>{p.children ?? 'Cancel'}</Button>;

/**
 * Two-step inline confirmation for consequential actions. First press arms the action (label changes to
 * the confirm wording and focus stays); second press within `timeout` confirms; Escape or blur disarms.
 */
export function ConfirmAction({ children, confirmLabel = 'Confirm', onConfirm, timeout = 4000, tone = 'danger', ...r }: Omit<ButtonProps, 'onClick'> & { confirmLabel?: ReactNode; onConfirm: () => void; timeout?: number }) {
  const [armed, setArmed] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  const announce = useAnnounce();
  useEffect(() => () => clearTimeout(t.current), []);
  const disarm = () => { setArmed(false); clearTimeout(t.current); };
  return (
    <Button tone={tone} variant={armed ? 'solid' : 'outline'} data-armed={armed || undefined} sound={armed ? 'delete' : 'tap'}
      onKeyDown={(e) => { if (e.key === 'Escape' && armed) { e.stopPropagation(); disarm(); } }} onBlur={disarm}
      onClick={() => { if (armed) { disarm(); onConfirm(); } else { setArmed(true); announce('Press again to confirm'); t.current = setTimeout(disarm, timeout); } }} {...r}>
      {armed ? confirmLabel : children}
    </Button>
  );
}
