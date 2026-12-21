'use client';
import { cloneElement, createContext, forwardRef, isValidElement, useCallback, useContext, useEffect, useId, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cx, fixedOrigin, focusables, inlineKey, isRtl, revealNearest, useAnchor, useControllable, useFocusScope, useIsoLayout, useLayer, useMounted, usePresence, useRoving, type Placement } from '../react/hooks';
import { renderIcon, useCue, useTheme, type IconSource } from '../react/theme';
import * as G from '../react/glyphs';
import { CloseButton } from './buttons';

// ── portal targeting: overlays inside a modal portal into that modal (so they are not inert) ──
const PortalTarget = createContext<HTMLElement | null>(null);
export function OverlayPortal({ children }: { children: ReactNode }) {
  const local = useContext(PortalTarget);
  const theme = useTheme();
  const mounted = useMounted();
  if (!mounted) return null;
  const target = local ?? theme?.portal ?? document.body;
  return createPortal(children, target);
}
export const PortalLayer = OverlayPortal;

const EXIT_MS = 260;

// ── Tooltip ────────────────────────────────────────────────────────────────
/**
 * Tooltip: short, non-essential text. Opens on hover (after `delay`) and immediately on keyboard focus;
 * Escape hides it; linked with aria-describedby (or aria-labelledby when `asLabel` for icon buttons).
 */
export function Tooltip({ content, children, placement = 'top', delay = 450, asLabel = false, disabled }: { content: ReactNode; children: ReactElement<any>; placement?: Placement; delay?: number; asLabel?: boolean; disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLElement | null>(null);
  const tip = useRef<HTMLDivElement>(null);
  const id = useId();
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pos = useAnchor(anchor, tip, open, { placement, offset: 8 });
  useEffect(() => () => clearTimeout(t.current), []);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); } };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [open]);
  if (!isValidElement(children)) return children;
  const show = (now: boolean) => { if (disabled) return; clearTimeout(t.current); t.current = setTimeout(() => setOpen(true), now ? 0 : delay); };
  const hide = () => { clearTimeout(t.current); setOpen(false); };
  const p = children.props as any;
  const child = cloneElement(children as ReactElement<any>, {
    ref: (el: HTMLElement) => { anchor.current = el; const r = (children as any).ref; if (typeof r === 'function') r(el); else if (r) r.current = el; },
    [asLabel ? 'aria-labelledby' : 'aria-describedby']: cx(asLabel ? undefined : p['aria-describedby'], id) || undefined,
    onPointerEnter: (e: any) => { p.onPointerEnter?.(e); if (e.pointerType === 'mouse') show(false); },
    onPointerLeave: (e: any) => { p.onPointerLeave?.(e); hide(); },
    onFocus: (e: any) => { p.onFocus?.(e); if ((e.target as HTMLElement).matches?.(':focus-visible')) show(true); },
    onBlur: (e: any) => { p.onBlur?.(e); hide(); },
    onPointerDown: (e: any) => { p.onPointerDown?.(e); hide(); },
  });
  return (
    <>
      {child}
      {/* Always rendered (hidden) so the accessible description exists before it is shown. */}
      <OverlayPortal>
        <div ref={tip} id={id} role="tooltip" className="aui-tooltip" data-open={open || undefined} data-side={pos.placement.split('-')[0]} style={{ top: pos.top, left: pos.left, visibility: open && pos.ready ? 'visible' : 'hidden' }}>{content}</div>
      </OverlayPortal>
    </>
  );
}

// ── Popover ────────────────────────────────────────────────────────────────
export interface PopoverProps { trigger: ReactElement<any>; children: ReactNode | ((close: () => void) => ReactNode); open?: boolean; defaultOpen?: boolean; onOpenChange?: (o: boolean) => void; placement?: Placement; label?: string; matchWidth?: boolean; className?: string; modal?: boolean; initialFocus?: 'first' | 'container'; width?: string | number; arrow?: boolean }
/** Anchored, non-modal dialog. Trigger gets aria-expanded/controls; focus moves in; Escape/outside closes and returns focus. */
export function Popover({ trigger, children, open, defaultOpen = false, onOpenChange, placement = 'bottom-start', label, matchWidth, className, initialFocus = 'first', width }: PopoverProps) {
  const [o, setO] = useControllable(open, defaultOpen, onOpenChange);
  const anchor = useRef<HTMLElement | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();
  const [mounted, state] = usePresence(o, EXIT_MS);
  const pos = useAnchor(anchor, panel, mounted, { placement, matchWidth });
  const cue = useCue();
  const close = useCallback(() => { setO(false); }, [setO]);
  useLayer(o, (r) => { setO(false); if (r === 'escape') anchor.current?.focus(); }, [panel, anchor]);
  useEffect(() => {
    if (!o) return;
    // Cancelled on close: Escape within the first frame must not let the closing panel steal focus back from the trigger.
    const raf = requestAnimationFrame(() => {
      const p = panel.current; if (!p) return;
      const first = initialFocus === 'first' ? (p.querySelector<HTMLElement>('[data-autofocus]') ?? focusables(p)[0]) : null;
      (first ?? p).focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(raf);
  }, [o, initialFocus]);
  const tp = trigger.props as any;
  return (
    <>
      {cloneElement(trigger, {
        ref: (el: HTMLElement) => { anchor.current = el; },
        'aria-expanded': o, 'aria-controls': o ? id : undefined, 'aria-haspopup': 'dialog',
        onClick: (e: any) => { tp.onClick?.(e); setO(!o); cue(o ? 'close' : 'open', e); },
      })}
      {mounted && (
        <OverlayPortal>
          <div ref={panel} id={id} role="dialog" aria-label={label} tabIndex={-1} className={cx('aui-popover', className)} data-state={state} data-side={pos.placement.split('-')[0]}
            style={{ top: pos.top, left: pos.left, minWidth: pos.minWidth, width, maxHeight: pos.maxHeight, visibility: pos.ready ? 'visible' : 'hidden' }}
            onKeyDown={(e) => { if (e.key === 'Tab') { const f = focusables(panel.current!); if (!f.length || (e.shiftKey ? document.activeElement === f[0] : document.activeElement === f[f.length - 1])) { e.preventDefault(); setO(false); anchor.current?.focus(); } } }}>
            {typeof children === 'function' ? children(close) : children}
          </div>
        </OverlayPortal>
      )}
    </>
  );
}

// ── Menu (DropdownMenu, ContextMenu) ──────────────────────────────────────
export type MenuItem =
  | { type?: 'item'; label: ReactNode; textValue?: string; onSelect?: () => void; href?: string; icon?: IconSource; shortcut?: string; disabled?: boolean; tone?: 'danger'; description?: ReactNode; keepOpen?: boolean }
  | { type: 'checkbox'; label: ReactNode; checked: boolean; onCheckedChange: (c: boolean) => void; disabled?: boolean; shortcut?: string; textValue?: string }
  | { type: 'radio'; label: ReactNode; value: string; group: string; checked: boolean; onSelect: () => void; disabled?: boolean; textValue?: string }
  | { type: 'submenu'; label: ReactNode; icon?: IconSource; items: MenuItem[]; disabled?: boolean; textValue?: string }
  | { type: 'separator' }
  | { type: 'label'; label: ReactNode };

interface MenuListProps { items: MenuItem[]; onClose: (focusTrigger: boolean) => void; label?: string; labelledBy?: string; id?: string; focusFirst?: 'first' | 'last' | false; onEscapeLeft?: () => void; className?: string; style?: React.CSSProperties; listRef?: React.Ref<HTMLDivElement> }
/** role=menu list: arrows, Home/End, typeahead; ArrowRight/Enter opens submenus; ArrowLeft/Escape closes them. */
function MenuList({ items, onClose, label, labelledBy, id, focusFirst = 'first', onEscapeLeft, className, style, listRef }: MenuListProps) {
  const ref = useRef<HTMLDivElement>(null);
  useImperativeHandle(listRef, () => ref.current!);
  const [sub, setSub] = useState<number | null>(null);
  const cue = useCue();
  const onKey = useRoving(ref, { selector: ':scope > [role^=menuitem]', orientation: 'vertical', typeahead: true });
  useLayoutEffect(() => {
    if (!focusFirst) return;
    const list = Array.from(ref.current?.querySelectorAll<HTMLElement>(':scope > [role^=menuitem]:not([aria-disabled=true])') ?? []);
    const el = focusFirst === 'last' ? list[list.length - 1] : list[0];
    if (el) { list.forEach((x) => (x.tabIndex = -1)); el.tabIndex = 0; el.focus({ preventScroll: true }); }
  }, []); // eslint-disable-line
  const activate = (it: MenuItem, i: number, e: React.SyntheticEvent) => {
    if ((it as any).disabled) return;
    if (it.type === 'submenu') { setSub(i); return; }
    if (it.type === 'checkbox') { it.onCheckedChange(!it.checked); cue(it.checked ? 'toggle-off' : 'toggle-on', e); return; }
    if (it.type === 'radio') { it.onSelect(); cue('select', e); return; }
    if (it.type === undefined || it.type === 'item') { cue('tap', e); if (!it.keepOpen) onClose(true); it.onSelect?.(); }
  };
  return (
    <div ref={ref} role="menu" id={id} aria-label={label} aria-labelledby={labelledBy} className={cx('aui-menu', className)} style={style} tabIndex={-1}
      onKeyDown={(e) => {
        const cur = document.activeElement as HTMLElement;
        const i = Number(cur?.dataset.index);
        if (inlineKey(e) === 'ArrowRight' && items[i]?.type === 'submenu') { e.preventDefault(); setSub(i); return; }
        if ((inlineKey(e) === 'ArrowLeft' || e.key === 'Escape') && onEscapeLeft) { e.preventDefault(); e.stopPropagation(); onEscapeLeft(); return; }
        if (e.key === 'Tab') { onClose(false); return; }
        onKey(e);
      }}>
      {items.map((it, i) => {
        if (it.type === 'separator') return <div key={i} role="separator" className="aui-menu__sep" />;
        if (it.type === 'label') return <div key={i} role="presentation" className="aui-menu__label">{it.label}</div>;
        const role = it.type === 'checkbox' ? 'menuitemcheckbox' : it.type === 'radio' ? 'menuitemradio' : 'menuitem';
        const checked = it.type === 'checkbox' || it.type === 'radio' ? it.checked : undefined;
        const isSub = it.type === 'submenu';
        const A: any = (it.type === undefined || it.type === 'item') && it.href ? 'a' : 'div';
        return (
          <A key={i} role={role} tabIndex={-1} data-index={i} href={A === 'a' ? (it as any).href : undefined} aria-disabled={(it as any).disabled || undefined} aria-checked={checked}
            aria-haspopup={isSub ? 'menu' : undefined} aria-expanded={isSub ? sub === i : undefined} data-tone={(it as any).tone} data-text={(it as any).textValue}
            className="aui-menu__item" onClick={(e: React.MouseEvent) => activate(it, i, e)}
            onKeyDown={(e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(it, i, e); } }}
            onPointerEnter={(e: React.PointerEvent) => { if (e.pointerType === 'mouse') { (e.currentTarget as HTMLElement).focus({ preventScroll: true }); if (isSub) setSub(i); else if (sub !== null) setSub(null); } }}>
            <span className="aui-menu__lead" aria-hidden="true">{checked !== undefined ? (checked ? (it.type === 'radio' ? <span className="aui-menu__radio" /> : <G.Check size={16} />) : null) : renderIcon((it as any).icon, { size: 16 })}</span>
            <span className="aui-menu__text"><span>{it.label}</span>{(it as any).description && <span className="aui-menu__desc">{(it as any).description}</span>}</span>
            {(it as any).shortcut && <kbd className="aui-menu__kbd">{(it as any).shortcut}</kbd>}
            {isSub && <G.ChevronRight size={16} className="aui-menu__chev" />}
            {isSub && sub === i && <SubMenu items={(it as any).items} parentIndex={i} onClose={onClose} onBack={() => { setSub(null); (ref.current?.querySelector(`[data-index="${i}"]`) as HTMLElement)?.focus(); }} />}
          </A>
        );
      })}
    </div>
  );
}
function SubMenu({ items, onClose, onBack }: { items: MenuItem[]; parentIndex: number; onClose: (f: boolean) => void; onBack: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [side, setSide] = useState<'right' | 'left'>('right');
  // Opens towards the end of the line (left in right-to-left), and to the other side when there is more room there.
  useLayoutEffect(() => {
    const el = ref.current, p = el?.offsetParent?.getBoundingClientRect(); if (!el || !p) return;
    const w = el.offsetWidth + 8, roomR = window.innerWidth - p.right, roomL = p.left;
    setSide(isRtl(el) ? (w > roomL && roomR > roomL ? 'right' : 'left') : (w > roomR && roomL > roomR ? 'left' : 'right'));
  }, []);
  return <div onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()} className="aui-submenu" data-side={side}><MenuList listRef={ref} items={items} onClose={onClose} onEscapeLeft={onBack} /></div>;
}

export interface DropdownMenuProps { trigger: ReactElement<any>; items: MenuItem[]; label?: string; placement?: Placement; open?: boolean; onOpenChange?: (o: boolean) => void; minWidth?: number | string }
/** Menu button (APG): Enter/Space/ArrowDown open and focus first item, ArrowUp focuses last; Escape returns focus. */
export function DropdownMenu({ trigger, items, label, placement = 'bottom-start', open, onOpenChange, minWidth = 200 }: DropdownMenuProps) {
  const [o, setO] = useControllable(open, false, onOpenChange);
  const [first, setFirst] = useState<'first' | 'last'>('first');
  const anchor = useRef<HTMLElement | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId(), tid = useId();
  const [mounted, state] = usePresence(o, 200);
  const pos = useAnchor(anchor, panel, mounted, { placement });
  const cue = useCue();
  useLayer(o, (r) => { setO(false); if (r === 'escape') anchor.current?.focus(); }, [panel, anchor]);
  const close = (focus: boolean) => { setO(false); if (focus) anchor.current?.focus(); };
  const tp = trigger.props as any;
  return (
    <>
      {cloneElement(trigger, {
        ref: (el: HTMLElement) => { anchor.current = el; }, id: tp.id ?? tid,
        'aria-haspopup': 'menu', 'aria-expanded': o, 'aria-controls': o ? id : undefined,
        onClick: (e: any) => { tp.onClick?.(e); setFirst('first'); setO(!o); cue(o ? 'close' : 'open', e); },
        onKeyDown: (e: any) => { tp.onKeyDown?.(e); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setFirst(e.key === 'ArrowUp' ? 'last' : 'first'); setO(true); } },
      })}
      {mounted && (
        <OverlayPortal>
          <div ref={panel} className="aui-menu-pop" data-state={state} data-side={pos.placement.split('-')[0]} style={{ top: pos.top, left: pos.left, minWidth, maxHeight: pos.maxHeight, visibility: pos.ready ? 'visible' : 'hidden' }}>
            {o && <MenuList id={id} items={items} label={label} labelledBy={label ? undefined : tp.id ?? tid} onClose={close} focusFirst={first} />}
          </div>
        </OverlayPortal>
      )}
    </>
  );
}

/** Context menu: right-click / long-press on the target, plus Shift+F10 or the Menu key when it has focus. */
export function ContextMenu({ items, children, label = 'Context menu' }: { items: MenuItem[]; children: ReactElement<any>; label?: string }) {
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const target = useRef<HTMLElement | null>(null);
  const press = useRef<ReturnType<typeof setTimeout>>(undefined);
  useLayer(!!at, () => { setAt(null); target.current?.focus(); }, [panel]);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  useIsoLayout(() => {
    if (!at || !panel.current) return;
    const r = panel.current.getBoundingClientRect();
    const o = fixedOrigin(panel.current);
    const L = o.clip?.left ?? 0, T = o.clip?.top ?? 0, R = o.clip?.right ?? innerWidth, B = o.clip?.bottom ?? innerHeight;
    setPos({ x: Math.max(L + 8, Math.min(at.x, R - r.width - 8)) - o.x, y: Math.max(T + 8, Math.min(at.y, B - r.height - 8)) - o.y });
  }, [at]);
  const cp = children.props as any;
  return (
    <>
      {cloneElement(children, {
        ref: (el: HTMLElement) => { target.current = el; },
        'aria-haspopup': 'menu',
        onContextMenu: (e: React.MouseEvent) => { e.preventDefault(); setAt({ x: e.clientX, y: e.clientY }); },
        onKeyDown: (e: React.KeyboardEvent) => { cp.onKeyDown?.(e); if ((e.shiftKey && e.key === 'F10') || e.key === 'ContextMenu') { e.preventDefault(); const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); setAt({ x: r.left + 8, y: r.top + 8 }); } },
        onPointerDown: (e: React.PointerEvent) => { cp.onPointerDown?.(e); if (e.pointerType === 'touch') { const { clientX: x, clientY: y } = e; press.current = setTimeout(() => setAt({ x, y }), 520); } },
        onPointerUp: () => clearTimeout(press.current), onPointerMove: () => clearTimeout(press.current),
      })}
      {at && <OverlayPortal><div ref={panel} className="aui-menu-pop" data-state="open" style={{ top: pos.y, left: pos.x }}><MenuList items={items} label={label} onClose={(f) => { setAt(null); if (f) target.current?.focus(); }} /></div></OverlayPortal>}
    </>
  );
}

// ── Dialog family (native <dialog> → top layer, inert background, Escape) ──
export interface DialogProps {
  open?: boolean; defaultOpen?: boolean; onOpenChange?: (o: boolean) => void; title: ReactNode; description?: ReactNode; children?: ReactNode; footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'; role?: 'dialog' | 'alertdialog'; dismissible?: boolean; hideTitle?: boolean; className?: string; initialFocus?: React.RefObject<HTMLElement | null>;
  variant?: 'center' | 'drawer' | 'sheet' | 'fullscreen';
  /** Drawer edge. `end` (default) and `start` follow the reading direction, so a right-to-left page gets its drawer on the left; `left` and `right` stay put. */
  side?: 'start' | 'end' | 'left' | 'right' | 'top' | 'bottom'; closeLabel?: string; hideClose?: boolean; trigger?: ReactElement<any>; bodyClassName?: string; header?: ReactNode;
}
/**
 * Modal dialog built on native <dialog>.showModal(): top layer, inert page, Escape → cancel. Focus moves in
 * at once (no waiting for animation) and returns to the invoker on close. Enter/exit motion is CSS
 * (@starting-style + allow-discrete), with exit shorter than entry; reduced motion leaves a fade.
 */
export const Dialog = forwardRef<HTMLDialogElement, DialogProps>(function Dialog({ open, defaultOpen = false, onOpenChange, title, description, children, footer, size = 'md', role = 'dialog', dismissible = role !== 'alertdialog', hideTitle, className, initialFocus, variant = 'center', side = 'end', closeLabel = 'Close', hideClose, trigger, bodyClassName, header }, ref) {
  const [o, setO] = useControllable(open, defaultOpen, onOpenChange);
  const dlg = useRef<HTMLDialogElement>(null);
  useImperativeHandle(ref, () => dlg.current!);
  const [mounted] = usePresence(o, 420);
  const tid = useId(), did = useId();
  const cue = useCue();
  const opener = useRef<HTMLElement | null>(null);
  const [el, setEl] = useState<HTMLDialogElement | null>(null);
  useIsoLayout(() => {
    const d = dlg.current; if (!d) return;
    if (o && !d.open) {
      try { d.showModal(); } catch { d.setAttribute('open', ''); }
      const target = initialFocus?.current ?? d.querySelector<HTMLElement>('[data-autofocus]') ?? (role === 'alertdialog' ? d.querySelector<HTMLElement>('[data-cancel]') : null) ?? focusables(d.querySelector('.aui-dialog__body') ?? d)[0] ?? d.querySelector<HTMLElement>('.aui-dialog__panel');
      target?.focus({ preventScroll: true });
    } else if (!o && d.open) {
      d.close();
      const back = opener.current;
      if (back && document.contains(back)) back.focus({ preventScroll: true });
    }
  }, [o, mounted, el]);
  const request = (e?: React.SyntheticEvent | Event) => { if (!dismissible) return; setO(false); if (e) cue('close', e as any); };
  // Remember the invoker at the moment of opening, before any element inside the dialog takes focus.
  useIsoLayout(() => { if (o && typeof document !== 'undefined' && !dlg.current?.open) opener.current = document.activeElement as HTMLElement; }, [o]);
  return (
    <>
      {trigger && cloneElement(trigger, { 'aria-haspopup': 'dialog', 'aria-expanded': o, onClick: (e: any) => { (trigger.props as any).onClick?.(e); setO(true); cue('open', e); } })}
      {mounted && (
        <OverlayPortal>
          <dialog ref={(x) => { dlg.current = x; setEl(x); }} role={role === 'alertdialog' ? 'alertdialog' : undefined} aria-modal="true" aria-labelledby={tid} aria-describedby={description ? did : undefined}
            className={cx('aui-dialog', className)} data-variant={variant} data-side={side} data-size={size}
            onCancel={(e) => { e.preventDefault(); request(e); }}
            onClick={(e) => { if (e.target === e.currentTarget) request(e); }}>
            <PortalTarget.Provider value={el}>
              <div className="aui-dialog__panel" tabIndex={-1}>
                {variant === 'sheet' && <div className="aui-sheet__grabber" aria-hidden="true" />}
                <header className="aui-dialog__header">
                  {header ?? (
                    <div className="aui-dialog__titles">
                      <h2 id={tid} className={cx('aui-dialog__title', hideTitle && 'aui-vh')}>{title}</h2>
                      {description && <p id={did} className="aui-dialog__desc">{description}</p>}
                    </div>
                  )}
                  {header && <h2 id={tid} className="aui-vh">{title}</h2>}
                  {!hideClose && dismissible && <CloseButton label={closeLabel} className="aui-dialog__close" onClick={() => request()} />}
                </header>
                {children != null && <div className={cx('aui-dialog__body', bodyClassName)}>{children}</div>}
                {footer && <footer className="aui-dialog__footer">{footer}</footer>}
              </div>
            </PortalTarget.Provider>
          </dialog>
        </OverlayPortal>
      )}
    </>
  );
});
export const Modal = Dialog;

/** Confirm/cancel dialog. Cancel is focused first; confirm shows progress if `onConfirm` returns a promise. */
export function ConfirmDialog({ confirmLabel = 'Confirm', cancelLabel = 'Cancel', onConfirm, tone = 'brand', children, ...p }: Omit<DialogProps, 'footer' | 'role'> & { confirmLabel?: ReactNode; cancelLabel?: ReactNode; onConfirm: () => void | Promise<unknown>; tone?: 'brand' | 'danger' }) {
  const [o, setO] = useControllable(p.open, p.defaultOpen ?? false, p.onOpenChange);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const go = async () => {
    setErr(null);
    try { const r = onConfirm(); if (r && typeof (r as any).then === 'function') { setBusy(true); await r; } setO(false); }
    catch (e) { setErr(e instanceof Error ? e.message : 'Something went wrong. Try again.'); }
    finally { setBusy(false); }
  };
  return (
    <Dialog {...p} open={o} onOpenChange={setO} role={tone === 'danger' ? 'alertdialog' : 'dialog'} dismissible={!busy} size={p.size ?? 'sm'}
      footer={<>
        <button type="button" data-cancel="" className="aui-btn" data-variant="ghost" data-tone="neutral" data-size="md" onClick={() => setO(false)} disabled={busy}><span className="aui-btn__content">{cancelLabel}</span></button>
        <button type="button" className="aui-btn" data-variant="solid" data-tone={tone} data-size="md" aria-busy={busy || undefined} aria-disabled={busy || undefined} onClick={() => !busy && go()}>
          {busy && <span className="aui-btn__spinner" aria-hidden="true"><G.Spinner size={18} /></span>}<span className="aui-btn__content">{confirmLabel}</span>
        </button>
      </>}>
      {children}
      {err && <p className="aui-field__error" role="alert"><G.ErrorCircle size={14} />{err}</p>}
    </Dialog>
  );
}
export const AlertDialog = (p: React.ComponentProps<typeof ConfirmDialog>) => <ConfirmDialog tone="danger" {...p} />;

export const Drawer = forwardRef<HTMLDialogElement, Omit<DialogProps, 'variant'>>(function Drawer({ side = 'end', size = 'md', ...p }, ref) {
  return <Dialog ref={ref} variant="drawer" side={side} size={size} {...p} />;
});
export const RightDrawer = (p: Omit<DialogProps, 'variant' | 'side'>) => <Drawer side="right" {...p} />;
export const LeftDrawer = (p: Omit<DialogProps, 'variant' | 'side'>) => <Drawer side="left" {...p} />;
export const FullScreenDrawer = (p: Omit<DialogProps, 'variant'>) => <Dialog variant="fullscreen" {...p} />;
export const FilterDrawer = Drawer;
export const HelpPanel = Drawer;
export const SettingsPanel = Drawer;
export const InspectorPanel = Drawer;

/**
 * Bottom sheet. Drag the grabber to resize between snap points or past the lowest to dismiss; the grabber
 * is also a button (Enter toggles, ↑/↓ step through snap points) so dragging is never the only way.
 */
export function BottomSheet({ snapPoints = [0.5, 0.92], defaultSnap = 0, children, ...p }: Omit<DialogProps, 'variant' | 'side'> & { snapPoints?: number[]; defaultSnap?: number }) {
  const [o, setO] = useControllable(p.open, p.defaultOpen ?? false, p.onOpenChange);
  const [snap, setSnap] = useState(defaultSnap);
  const [drag, setDrag] = useState<number | null>(null);
  const start = useRef({ y: 0, h: 0 });
  useEffect(() => { if (o) setSnap(defaultSnap); }, [o, defaultSnap]);
  const h = drag ?? snapPoints[snap] * 100;
  const end = () => {
    if (drag === null) return;
    if (drag < snapPoints[0] * 100 * 0.6) { setDrag(null); setO(false); return; }
    let best = 0; snapPoints.forEach((s, i) => { if (Math.abs(s * 100 - drag) < Math.abs(snapPoints[best] * 100 - drag)) best = i; });
    setSnap(best); setDrag(null);
  };
  return (
    <Dialog {...p} open={o} onOpenChange={setO} variant="sheet" side="bottom"
      header={<div className="aui-sheet__head">
        <button type="button" className="aui-sheet__handle" aria-label={snap < snapPoints.length - 1 ? 'Expand sheet' : 'Collapse sheet'}
          onClick={() => setSnap((snap + 1) % snapPoints.length)}
          onKeyDown={(e) => { if (e.key === 'ArrowUp') { e.preventDefault(); setSnap(Math.min(snapPoints.length - 1, snap + 1)); } if (e.key === 'ArrowDown') { e.preventDefault(); if (snap === 0) setO(false); else setSnap(snap - 1); } }}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); start.current = { y: e.clientY, h }; }}
          onPointerMove={(e) => { if (!e.currentTarget.hasPointerCapture(e.pointerId)) return; const dy = e.clientY - start.current.y; if (Math.abs(dy) > 3) setDrag(Math.max(5, Math.min(96, start.current.h - (dy / innerHeight) * 100))); }}
          onPointerUp={end} onPointerCancel={end}><span /></button>
        <h2 className="aui-dialog__title">{p.title}</h2>
      </div>}>
      <div className="aui-sheet__sizer" style={{ ['--sheet-h' as any]: h + 'dvh' }} data-dragging={drag !== null || undefined}>{children}</div>
    </Dialog>
  );
}
export const PeekSheet = (p: React.ComponentProps<typeof BottomSheet>) => <BottomSheet snapPoints={[0.3, 0.6, 0.92]} {...p} />;
export const DraggableSheet = BottomSheet;
export const MobileBottomSheet = BottomSheet;

/** Dialog that becomes a bottom sheet in narrow containers (the content and actions stay the same). */
export function ResponsiveDialog({ breakpoint = 600, ...p }: DialogProps & { breakpoint?: number }) {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => { const m = matchMedia(`(max-width: ${breakpoint}px)`); const f = () => setNarrow(m.matches); f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, [breakpoint]);
  return narrow ? <Dialog {...p} variant="sheet" side="bottom" /> : <Dialog {...p} />;
}

// ── Command palette ───────────────────────────────────────────────────────
export interface Command { id: string; label: string; group?: string; keywords?: string[]; shortcut?: string; icon?: IconSource; onRun: () => void; description?: string }
/** Fuzzy-ish scoring: contiguous prefix > word start > subsequence. Returns -1 when not matched. */
export function scoreCommand(q: string, c: Command): number {
  if (!q) return 0;
  const hay = (c.label + ' ' + (c.keywords ?? []).join(' ')).toLowerCase(); const n = q.toLowerCase();
  if (hay.startsWith(n)) return 100;
  const wi = hay.split(/\s+/).findIndex((w) => w.startsWith(n)); if (wi >= 0) return 80 - wi;
  if (hay.includes(n)) return 60;
  let j = 0; for (const ch of hay) if (ch === n[j]) j++;
  return j === n.length ? 30 : -1;
}
/**
 * Keyboard-first command palette: modal dialog with a combobox (aria-activedescendant) over a grouped
 * listbox. ↑/↓ move, Enter runs, Escape closes; `hotkey` (default ⌘/Ctrl+K) toggles it globally.
 *
 * For your own search (an API, an index), pass `query` + `onQueryChange` and `filter={false}`: `commands` is then
 * shown as given, in the given order. `empty` can hold a loading or error state; `labels` translates the rest.
 */
export function CommandPalette({ commands, open, onOpenChange, query, onQueryChange, filter = true, placeholder = 'Type a command or search…', hotkey = 'k', empty = 'No matching commands', recent, title = 'Command palette', labels }: { commands: Command[]; open?: boolean; onOpenChange?: (o: boolean) => void; query?: string; onQueryChange?: (q: string) => void; filter?: boolean; placeholder?: string; hotkey?: string | false; empty?: ReactNode; recent?: string[]; title?: string; labels?: { list?: string; results?: (n: number) => string } }) {
  const [o, setO] = useControllable(open, false, onOpenChange);
  const [q, setQ] = useControllable(query, '', onQueryChange);
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const id = useId();
  const cue = useCue();
  useEffect(() => {
    if (!hotkey) return;
    const h = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === hotkey) { e.preventDefault(); setO(!o); } };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [hotkey, o, setO]);
  // Opening starts a fresh search, unless the caller holds the query (it may open with one filled in).
  useEffect(() => { if (o) { if (query === undefined) setQ(''); setActive(0); } }, [o]);
  const results = useMemo(() => {
    const scored = commands.map((c) => ({ c, s: filter ? scoreCommand(q, c) : 0 })).filter((x) => x.s >= 0);
    if (!q && recent?.length) scored.forEach((x) => { if (recent.includes(x.c.id)) x.s = 1000 - recent.indexOf(x.c.id); });
    scored.sort((a, b) => b.s - a.s);
    const groups = new Map<string, Command[]>();
    for (const { c, s } of scored) { const g = !q && recent?.includes(c.id) && s >= 900 ? 'Recent' : c.group ?? 'Commands'; groups.set(g, [...(groups.get(g) ?? []), c]); }
    return [...groups.entries()];
  }, [commands, q, recent, filter]);
  const flat = results.flatMap(([, cs]) => cs);
  useEffect(() => { revealNearest(list.current?.querySelector(`[data-i="${active}"]`), 'y'); }, [active]);
  const run = (c: Command, e: React.SyntheticEvent) => { cue('select', e); setO(false); setTimeout(() => c.onRun(), 0); };
  let k = -1;
  return (
    <Dialog open={o} onOpenChange={setO} title={title} hideTitle size="md" className="aui-cmdk" initialFocus={input} hideClose
      header={<div className="aui-cmdk__search"><G.Search size={18} />
        <input ref={input} role="combobox" aria-expanded="true" aria-controls={id} aria-autocomplete="list" aria-activedescendant={flat.length ? `${id}-${active}` : undefined} aria-label={title}
          placeholder={placeholder} value={q} onChange={(e) => { setQ(e.target.value); setActive(0); }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(flat.length - 1, a + 1)); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
            else if (e.key === 'Home' && e.ctrlKey) { setActive(0); } else if (e.key === 'End' && e.ctrlKey) { setActive(flat.length - 1); }
            else if (e.key === 'Enter' && flat[active]) { e.preventDefault(); run(flat[active], e); }
          }} />
        <kbd className="aui-kbd">Esc</kbd></div>}>
      <div ref={list} id={id} role="listbox" aria-label={labels?.list ?? 'Commands'} className="aui-cmdk__list">
        {!flat.length && <div className="aui-cmdk__empty" role="status">{empty}</div>}
        {results.map(([g, cs]) => (
          <div key={g} role="group" aria-labelledby={`${id}-g-${g}`} className="aui-cmdk__group">
            <div id={`${id}-g-${g}`} className="aui-cmdk__glabel" role="presentation">{g}</div>
            {cs.map((c) => { k++; const i = k; return (
              <div key={c.id} id={`${id}-${i}`} data-i={i} role="option" aria-selected={i === active} className="aui-cmdk__item" onPointerMove={() => setActive(i)} onClick={(e) => run(c, e)}>
                <span className="aui-cmdk__icon" aria-hidden="true">{renderIcon(c.icon, { size: 18 })}</span>
                <span className="aui-cmdk__text"><span>{c.label}</span>{c.description && <span className="aui-muted">{c.description}</span>}</span>
                {c.shortcut && <kbd className="aui-kbd">{c.shortcut}</kbd>}
              </div>
            ); })}
          </div>
        ))}
      </div>
      <p className="aui-vh" role="status" aria-live="polite">{q ? (labels?.results?.(flat.length) ?? `${flat.length} result${flat.length === 1 ? '' : 's'}`) : ''}</p>
    </Dialog>
  );
}
export const MobileCommandPanel = CommandPalette;

// ── Lightbox ───────────────────────────────────────────────────────────────
export interface LightboxItem { src?: string; alt: string; caption?: ReactNode; render?: () => ReactNode }
/** Media viewer dialog: ←/→ move, Home/End, counter announced; swipe on touch; controls always visible. */
export function Lightbox({ items, index, onIndexChange, open, onOpenChange, title = 'Image viewer' }: { items: LightboxItem[]; index?: number; onIndexChange?: (i: number) => void; open?: boolean; onOpenChange?: (o: boolean) => void; title?: string }) {
  const [i, setI] = useControllable(index, 0, onIndexChange);
  const [o, setO] = useControllable(open, false, onOpenChange);
  const sx = useRef<number | null>(null);
  const go = (d: number) => setI((i + d + items.length) % items.length);
  const it = items[i];
  return (
    <Dialog open={o} onOpenChange={setO} title={title} hideTitle variant="fullscreen" className="aui-lightbox">
      <div className="aui-lightbox__stage" tabIndex={0} role="region" aria-roledescription="carousel" aria-label={title}
        onKeyDown={(e) => { const k = inlineKey(e); if (k === 'ArrowRight') go(1); else if (k === 'ArrowLeft') go(-1); else if (e.key === 'Home') setI(0); else if (e.key === 'End') setI(items.length - 1); }}
        onPointerDown={(e) => { sx.current = e.clientX; }} onPointerUp={(e) => { if (sx.current !== null) { const d = e.clientX - sx.current; if (Math.abs(d) > 50) go((d < 0) !== isRtl(e.currentTarget) ? 1 : -1); } sx.current = null; }}>
        <figure key={i} className="aui-lightbox__figure" aria-roledescription="slide" aria-label={`${i + 1} of ${items.length}`}>
          {it?.render ? it.render() : <img src={it?.src} alt={it?.alt} draggable={false} />}
          {it?.caption && <figcaption>{it.caption}</figcaption>}
        </figure>
      </div>
      <div className="aui-lightbox__bar">
        <button type="button" className="aui-btn" data-variant="soft" data-tone="neutral" data-shape="round" data-size="md" aria-label="Previous image" onClick={() => go(-1)}><span className="aui-btn__content"><G.ChevronLeft size={20} /></span></button>
        <span className="aui-num" aria-live="polite">{i + 1} / {items.length}</span>
        <button type="button" className="aui-btn" data-variant="soft" data-tone="neutral" data-shape="round" data-size="md" aria-label="Next image" onClick={() => go(1)}><span className="aui-btn__content"><G.ChevronRight size={20} /></span></button>
      </div>
    </Dialog>
  );
}
export const ImageViewer = Lightbox;

// ── Guided tour / coachmark ────────────────────────────────────────────────
export interface TourStep { target: string | (() => HTMLElement | null); title: ReactNode; body: ReactNode; placement?: Placement }
/**
 * Non-blocking guided tour: an anchored dialog per step with a ring around the target, Back/Next/Skip,
 * step count; Escape skips. Steps whose target is missing are skipped, never stranded.
 */
export function GuidedTour({ steps, open, onOpenChange, onFinish, label = 'Product tour' }: { steps: TourStep[]; open?: boolean; onOpenChange?: (o: boolean) => void; onFinish?: () => void; label?: string }) {
  const [o, setO] = useControllable(open, false, onOpenChange);
  const [i, setI] = useState(0);
  const anchor = useRef<HTMLElement | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [, force] = useState(0);
  const step = steps[i];
  useIsoLayout(() => {
    if (!o || !step) return;
    const el = typeof step.target === 'string' ? document.querySelector<HTMLElement>(step.target) : step.target();
    anchor.current?.removeAttribute('data-aui-tour-target');
    if (!el) { if (i < steps.length - 1) setI(i + 1); else setO(false); return; }
    anchor.current = el;
    el.setAttribute('data-aui-tour-target', '');
    el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    force((n) => n + 1);
    return () => el.removeAttribute('data-aui-tour-target');
  }, [o, i]);
  useEffect(() => { if (o) setI(0); }, [o]);
  useEffect(() => { if (o) requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>('[data-primary]')?.focus()); }, [o, i]);
  const pos = useAnchor(anchor, panel, o, { placement: step?.placement ?? 'bottom-start', offset: 12 });
  useLayer(o, () => setO(false), [panel]);
  if (!o || !step) return null;
  const finish = () => { setO(false); onFinish?.(); };
  return (
    <OverlayPortal>
      <div ref={panel} role="dialog" aria-label={label} aria-describedby="aui-tour-body" className="aui-tour" data-side={pos.placement.split('-')[0]} style={{ top: pos.top, left: pos.left, visibility: pos.ready ? 'visible' : 'hidden' }}>
        <p className="aui-tour__count aui-label">Step {i + 1} of {steps.length}</p>
        <h2 className="aui-tour__title">{step.title}</h2>
        <div id="aui-tour-body" className="aui-tour__body">{step.body}</div>
        <div className="aui-tour__actions">
          <button type="button" className="aui-btn" data-variant="text" data-tone="neutral" data-size="sm" onClick={() => setO(false)}><span className="aui-btn__content">Skip tour</span></button>
          <span style={{ flex: 1 }} />
          {i > 0 && <button type="button" className="aui-btn" data-variant="ghost" data-tone="neutral" data-size="sm" onClick={() => setI(i - 1)}><span className="aui-btn__content">Back</span></button>}
          <button type="button" data-primary="" className="aui-btn" data-variant="solid" data-tone="brand" data-size="sm" onClick={() => (i === steps.length - 1 ? finish() : setI(i + 1))}><span className="aui-btn__content">{i === steps.length - 1 ? 'Done' : 'Next'}</span></button>
        </div>
      </div>
    </OverlayPortal>
  );
}
export const SpotlightTour = GuidedTour;
export function Coachmark({ target, title, body, open, onOpenChange, placement }: { target: TourStep['target']; title: ReactNode; body: ReactNode; open?: boolean; onOpenChange?: (o: boolean) => void; placement?: Placement }) {
  return <GuidedTour steps={[{ target, title, body, placement }]} open={open} onOpenChange={onOpenChange} label="Tip" />;
}

/** Non-modal floating panel docked to a viewport corner (inspector, chat, help); Escape closes. */
export function FloatingPanel({ open, onOpenChange, title, children, corner = 'bottom-end', width = 360 }: { open: boolean; onOpenChange: (o: boolean) => void; title: ReactNode; children: ReactNode; corner?: 'bottom-end' | 'bottom-start' | 'top-end'; width?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, state] = usePresence(open, EXIT_MS);
  useLayer(open, (r) => { if (r === 'escape') onOpenChange(false); }, [ref]);
  const tid = useId();
  if (!mounted) return null;
  return (
    <OverlayPortal>
      <section ref={ref} role="dialog" aria-modal="false" aria-labelledby={tid} className="aui-floatpanel" data-corner={corner} data-state={state} style={{ width }}>
        <header className="aui-dialog__header"><h2 id={tid} className="aui-dialog__title">{title}</h2><CloseButton onClick={() => onOpenChange(false)} /></header>
        <div className="aui-dialog__body">{children}</div>
      </section>
    </OverlayPortal>
  );
}
export const SupportPanel = FloatingPanel;

/** Standalone scrim for custom overlays (decorative; click handler optional). */
export const OverlayBackdrop = ({ onClick, open = true }: { onClick?: () => void; open?: boolean }) => <div className="aui-backdrop" data-state={open ? 'open' : 'closed'} aria-hidden="true" onClick={onClick} />;
/** Exposes the focus-trap/restore behaviour used by overlays, for custom surfaces. */
export function FocusScope({ active = true, children, restore = true }: { active?: boolean; children: ReactNode; restore?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusScope(ref, active, { restore });
  return <div ref={ref} style={{ display: 'contents' }}>{children}</div>;
}
