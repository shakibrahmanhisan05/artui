'use client';
import { useContext, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ShellNav } from '../react/shell';
import { cx, inlineKey, useControllable, useIsoLayout } from '../react/hooks';
import { renderIcon, useAnnounce, useCue, type IconSource } from '../react/theme';
import * as G from '../react/glyphs';
import { Button, CloseButton, IconButton } from './buttons';
import { Drawer, DropdownMenu, type MenuItem } from './overlays';
import { NavLink, NavList, NestedNav, type NavItem, type NavMoreLabels } from './navparts';
import { useIndicator } from './forms';
import { useMounted } from '../react/hooks';

/** Nearest scrollable ancestor (or window). Headers listen there so they also work inside app panes. */
export function scrollParent(el: Element | null): HTMLElement | Window {
  let p = el?.parentElement ?? null;
  while (p) { const s = getComputedStyle(p); if (/(auto|scroll)/.test(s.overflowY) && p.scrollHeight > p.clientHeight + 1) return p; p = p.parentElement; }
  return window;
}
const top = (s: HTMLElement | Window) => (s instanceof Window ? s.scrollY : s.scrollTop);

// ── Notice bars ────────────────────────────────────────────────────────────
export interface NoticeBarProps { children: ReactNode; tone?: 'brand' | 'neutral' | 'info' | 'success' | 'warning' | 'danger' | 'accent'; icon?: IconSource; action?: ReactNode; dismissible?: boolean; onDismiss?: () => void; persistKey?: string; persist?: 'session' | 'local'; align?: 'center' | 'start'; className?: string; role?: 'status' | 'alert' | 'region'; label?: string }
/**
 * Full-width message bar. Dismissal can persist per session/device (persistKey). Rendered as a labelled
 * region (not a live region) unless `role="status"|"alert"` is requested for dynamic messages.
 */
export function NoticeBar({ children, tone = 'brand', icon, action, dismissible, onDismiss, persistKey, persist = 'session', align = 'center', className, role = 'region', label = 'Announcement' }: NoticeBarProps) {
  const store = () => (typeof window === 'undefined' ? null : persist === 'local' ? localStorage : sessionStorage);
  const [hidden, setHidden] = useState(false);
  useIsoLayout(() => { if (persistKey && store()?.getItem('aui-dismiss:' + persistKey)) setHidden(true); }, [persistKey]);
  if (hidden) return null;
  return (
    <div role={role} aria-label={role === 'region' ? label : undefined} className={cx('aui-noticebar', className)} data-tone={tone} data-align={align}>
      <div className="aui-noticebar__inner">
        {renderIcon(icon, { size: 18 })}
        <div className="aui-noticebar__text">{children}</div>
        {action && <div className="aui-noticebar__action">{action}</div>}
      </div>
      {dismissible && <CloseButton size="sm" label="Dismiss announcement" className="aui-noticebar__close" onClick={() => { setHidden(true); if (persistKey) try { store()?.setItem('aui-dismiss:' + persistKey, '1'); } catch { /* storage unavailable */ } onDismiss?.(); }} />}
    </div>
  );
}
export const AnnouncementBar = NoticeBar;
export const PromoBar = (p: NoticeBarProps) => <NoticeBar tone="accent" label="Promotion" {...p} />;
export const DismissibleNoticeBar = (p: NoticeBarProps) => <NoticeBar dismissible {...p} />;
export const MaintenanceBar = (p: NoticeBarProps & { window?: { start: Date; end: Date } }) => (
  <NoticeBar tone="warning" label="Maintenance" icon={p.icon ?? <G.Clock />} {...p}>
    {p.children}{p.window && <> <time dateTime={p.window.start.toISOString()}>{p.window.start.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</time>–<time dateTime={p.window.end.toISOString()}>{p.window.end.toLocaleTimeString([], { timeStyle: 'short' })}</time></>}
  </NoticeBar>
);
export type ServiceState = 'operational' | 'degraded' | 'partial-outage' | 'major-outage' | 'maintenance';
const SERVICE: Record<ServiceState, { tone: NoticeBarProps['tone']; text: string }> = { operational: { tone: 'success', text: 'All systems operational' }, degraded: { tone: 'warning', text: 'Degraded performance' }, 'partial-outage': { tone: 'warning', text: 'Partial outage' }, 'major-outage': { tone: 'danger', text: 'Major outage' }, maintenance: { tone: 'info', text: 'Scheduled maintenance' } };
export function SystemStatusBar({ state, detail, href }: { state: ServiceState; detail?: ReactNode; href?: string }) {
  const s = SERVICE[state];
  return <NoticeBar tone={s.tone} role="status" icon={<span className="aui-dot" data-pulse={state !== 'operational' || undefined} />} action={href ? <a href={href}>Status page</a> : undefined}><strong>{s.text}</strong>{detail && <> — {detail}</>}</NoticeBar>;
}

/** Cookie / privacy notice with equal-weight accept and reject and a preferences entry point. */
export function CookieNoticeBar({ onAccept, onReject, onPreferences, policyHref, children, persistKey = 'cookie-consent' }: { onAccept: () => void; onReject: () => void; onPreferences?: () => void; policyHref?: string; children?: ReactNode; persistKey?: string }) {
  const [hidden, setHidden] = useState(false);
  useIsoLayout(() => { try { if (localStorage.getItem('aui-dismiss:' + persistKey)) setHidden(true); } catch { /* */ } }, [persistKey]);
  if (hidden) return null;
  const done = (fn: () => void, v: string) => { try { localStorage.setItem('aui-dismiss:' + persistKey, v); } catch { /* */ } setHidden(true); fn(); };
  return (
    <section aria-label="Cookie preferences" className="aui-cookiebar">
      <p className="aui-cookiebar__text">{children ?? 'We use cookies to keep you signed in and, with your permission, to measure how the site is used.'} {policyHref && <a href={policyHref}>Cookie policy</a>}</p>
      <div className="aui-cookiebar__actions">
        {onPreferences && <Button variant="text" tone="neutral" size="sm" onClick={onPreferences}>Preferences</Button>}
        <Button variant="outline" tone="neutral" size="sm" onClick={() => done(onReject, 'rejected')}>Reject optional</Button>
        <Button variant="solid" tone="neutral" size="sm" onClick={() => done(onAccept, 'accepted')}>Accept all</Button>
      </div>
    </section>
  );
}

/** Small top row for contact, locale and store links. Groups wrap; secondary group hides on narrow screens. */
export function UtilityBar({ start, end, label = 'Utility' }: { start?: ReactNode; end?: ReactNode; label?: string }) {
  return <div role="region" aria-label={label} className="aui-utilitybar"><div className="aui-utilitybar__start">{start}</div><div className="aui-utilitybar__end">{end}</div></div>;
}
/** Compact trust row: real metrics and/or customer names. Scrolls horizontally on narrow screens (no marquee). */
export function SocialProofBar({ items, label = 'Trusted by' }: { items: ReactNode[]; label?: ReactNode }) {
  return <div className="aui-proofbar"><span className="aui-proofbar__label">{label}</span><ul>{items.map((x, i) => <li key={i}>{x}</li>)}</ul></div>;
}
/**
 * Countdown to a real deadline. Updates each second (each minute when > 1 day away), shows the exact end
 * time, never resets or loops, and switches to `endedText` once the deadline passes (no false urgency).
 */
export function CountdownBar({ deadline, children, endedText = 'This offer has ended', tone = 'neutral', action }: { deadline: Date; children: ReactNode; endedText?: ReactNode; tone?: NoticeBarProps['tone']; action?: ReactNode }) {
  const mounted = useMounted();
  const [now, setNow] = useState(() => Date.now());
  const left = Math.max(0, deadline.getTime() - now);
  useEffect(() => { if (left <= 0) return; const t = setInterval(() => setNow(Date.now()), left > 864e5 ? 60000 : 1000); return () => clearInterval(t); }, [left > 864e5, left <= 0]); // eslint-disable-line
  const d = Math.floor(left / 864e5), h = Math.floor(left / 36e5) % 24, m = Math.floor(left / 6e4) % 60, s = Math.floor(left / 1e3) % 60;
  return (
    <NoticeBar tone={left > 0 ? tone : 'neutral'} label="Countdown" action={left > 0 ? action : undefined}>
      {left > 0 ? <>{children} <span className="aui-countdown aui-num" aria-hidden="true">{mounted ? (d > 0 ? `${d}d ${h}h ${m}m` : `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`) : '—'}</span>
        <span className="aui-vh">Ends {deadline.toLocaleString()}</span></> : endedText}
    </NoticeBar>
  );
}
/** Thin progress line for route loads or reading. Determinate when `value` is given; otherwise a calm indeterminate sweep. */
export function TopProgressBar({ value, active = true, label = 'Loading' }: { value?: number; active?: boolean; label?: string }) {
  if (!active) return null;
  return <div className="aui-topprogress" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value !== undefined ? Math.round(value * 100) : undefined} data-indeterminate={value === undefined || undefined}><span style={value !== undefined ? { transform: `scaleX(${Math.min(1, Math.max(0, value))})` } : undefined} /></div>;
}
export const RouteProgress = TopProgressBar;

// ── Site header family ─────────────────────────────────────────────────────
export interface SiteHeaderProps {
  brand: ReactNode; items?: NavItem[]; actions?: ReactNode; mobileActions?: ReactNode;
  layout?: 'standard' | 'centered' | 'split' | 'minimal';
  position?: 'static' | 'sticky' | 'fixed' | 'hide-on-scroll';
  appearance?: 'solid' | 'glass' | 'transparent' | 'recipe';
  /** For appearance="transparent": the tone of the imagery beneath, so text stays readable. */
  overlay?: 'dark' | 'light';
  floating?: boolean; secondaryItems?: NavItem[]; label?: string; className?: string;
  /** Content placed below the main row (category bar, search row). */
  below?: ReactNode; /** Edge the mobile menu opens from: `end` (default) and `start` follow the reading direction. */ menuSide?: 'start' | 'end' | 'left' | 'right'; menuFooter?: ReactNode; menuLabel?: string; search?: ReactNode; maxWidth?: string;
  /** Words of the "More" menu that takes the links that don't fit, for other languages. */
  moreLabels?: NavMoreLabels;
}
/**
 * Canonical responsive site header. Layouts are structurally different grids (not flags on one row).
 * Scroll states change only when the threshold is crossed; hide-on-scroll never hides while focus or a
 * menu is inside the header. Below the container breakpoint the nav moves into a drawer.
 */
export function SiteHeader({ brand, items = [], actions, mobileActions, layout = 'standard', position = 'sticky', appearance = 'recipe', overlay = 'dark', floating, secondaryItems, label = 'Main', className, below, menuSide = 'end', menuFooter, menuLabel = 'Menu', search, maxWidth, moreLabels }: SiteHeaderProps) {
  const ref = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const src = scrollParent(ref.current);
    let last = top(src), raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = top(src);
        setScrolled((s) => (s !== y > 8 ? y > 8 : s));
        if (position === 'hide-on-scroll') {
          const h = ref.current?.offsetHeight ?? 64;
          const focusInside = ref.current?.contains(document.activeElement) || !!document.querySelector('.aui-megamenu-pop, .aui-dropnav');
          if (y > last + 4 && y > h && !focusInside) setHidden(true); else if (y < last - 4 || y <= h) setHidden(false);
        }
        last = y;
      });
    };
    on();
    src.addEventListener('scroll', on, { passive: true });
    return () => { src.removeEventListener('scroll', on); cancelAnimationFrame(raf); };
  }, [position]);
  const half = Math.ceil(items.length / 2);
  const nav = (its: NavItem[], l = label) => <NavList items={its} label={l} moreLabels={moreLabels} />;
  const menuBtn = <IconButton className="aui-header__menu" label={menuLabel} icon={<G.Menu />} aria-expanded={menu} aria-haspopup="dialog" onClick={() => setMenu(true)} />;
  const row = layout === 'centered' ? (
    <>
      <div className="aui-header__start">{menuBtn}{nav(items.slice(0, half), label)}</div>
      <div className="aui-header__brand">{brand}</div>
      <div className="aui-header__end">{nav(items.slice(half), label + ' (continued)')}{actions}</div>
    </>
  ) : layout === 'split' ? (
    <>
      <div className="aui-header__brand">{brand}</div>
      <div className="aui-header__nav">{nav(items)}</div>
      <div className="aui-header__end">{secondaryItems && <NavList items={secondaryItems} label="Secondary" size="sm" />}{actions}{menuBtn}</div>
    </>
  ) : layout === 'minimal' ? (
    <>
      <div className="aui-header__brand">{brand}</div>
      <div className="aui-header__end">{actions}<IconButton className="aui-header__menu" data-always="" label={menuLabel} icon={<G.Menu />} aria-expanded={menu} aria-haspopup="dialog" onClick={() => setMenu(true)} /></div>
    </>
  ) : (
    <>
      <div className="aui-header__brand">{brand}</div>
      <div className="aui-header__nav">{nav(items)}</div>
      {search && <div className="aui-header__search">{search}</div>}
      <div className="aui-header__end">{actions}{menuBtn}</div>
    </>
  );
  return (
    <>
      <header ref={ref} className={cx('aui-header', className)} data-layout={layout} data-position={position} data-appearance={appearance} data-overlay={appearance === 'transparent' ? overlay : undefined}
        data-scrolled={scrolled || undefined} data-hidden={hidden || undefined} data-floating={floating || undefined} style={maxWidth ? { ['--hdr-max' as any]: maxWidth } : undefined}>
        <div className="aui-header__bar"><div className="aui-header__row">{row}</div>{below && <div className="aui-header__below">{below}</div>}</div>
      </header>
      <Drawer open={menu} onOpenChange={setMenu} side={menuSide} size="sm" title={menuLabel} className="aui-mobilenav"
        header={<div className="aui-mobilenav__head">{brand}</div>}>
        {mobileActions && <div className="aui-mobilenav__actions">{mobileActions}</div>}
        <NestedNav items={[...items, ...(secondaryItems ?? [])]} label={label} onNavigate={() => setMenu(false)} />
        {menuFooter && <div className="aui-mobilenav__footer">{menuFooter}</div>}
      </Drawer>
    </>
  );
}
export const TopNavbar = (p: SiteHeaderProps) => <SiteHeader layout="standard" {...p} />;
export const CenteredNavbar = (p: SiteHeaderProps) => <SiteHeader layout="centered" {...p} />;
export const SplitNavbar = (p: SiteHeaderProps) => <SiteHeader layout="split" {...p} />;
export const MinimalNavbar = (p: SiteHeaderProps) => <SiteHeader layout="minimal" {...p} />;
export const TransparentHeroNavbar = (p: SiteHeaderProps) => <SiteHeader appearance="transparent" position="fixed" {...p} />;
export const StickyNavbar = (p: SiteHeaderProps) => <SiteHeader position="sticky" {...p} />;
export const FixedNavbar = (p: SiteHeaderProps) => <SiteHeader position="fixed" {...p} />;
export const HideOnScrollNavbar = (p: SiteHeaderProps) => <SiteHeader position="hide-on-scroll" {...p} />;
export const FloatingNavbar = (p: SiteHeaderProps) => <SiteHeader floating position="sticky" {...p} />;
export const GlassNavbar = (p: SiteHeaderProps) => <SiteHeader appearance="glass" {...p} />;
export const MegaNavbar = SiteHeader;
/** Fixed offset helper: reserves space equal to a fixed header's height. */
export const HeaderOffset = ({ height = 'var(--aui-header-h, 64px)' }: { height?: string }) => <div aria-hidden="true" style={{ height }} />;

/** Store header: utility row, brand + prominent search + account/wishlist/cart, then a category row. */
export function CommerceNavbar({ brand, categories, search, account, cartCount = 0, onCart, wishlistCount, utility, position = 'sticky' }: { brand: ReactNode; categories: NavItem[]; search: ReactNode; account?: ReactNode; cartCount?: number; onCart?: () => void; wishlistCount?: number; utility?: ReactNode; position?: SiteHeaderProps['position'] }) {
  const prev = useRef(cartCount);
  const [bump, setBump] = useState(false);
  useEffect(() => { if (cartCount > prev.current) { setBump(true); const t = setTimeout(() => setBump(false), 400); return () => clearTimeout(t); } prev.current = cartCount; }, [cartCount]);
  return (
    <>
      {utility}
      <SiteHeader className="aui-header--commerce" position={position} brand={brand} items={categories} label="Shop categories" search={<div className="aui-header__wide-search">{search}</div>}
        actions={<>
          {account}
          {wishlistCount !== undefined && <Button variant="ghost" tone="neutral" className="aui-header__act"><span>Saved</span><span className="aui-badge" data-size="sm" data-tone="neutral" aria-hidden="true">{wishlistCount}</span><span className="aui-vh">, {wishlistCount} item{wishlistCount === 1 ? '' : 's'}</span></Button>}
          <Button variant="soft" tone="neutral" onClick={onCart} className="aui-header__cart" data-bump={bump || undefined}>
            <span className="aui-header__cart-label">Cart</span><span className="aui-badge" data-size="sm" data-tone="brand" data-variant="solid" aria-hidden="true">{cartCount}</span><span className="aui-vh">, {cartCount} item{cartCount === 1 ? '' : 's'}</span>
          </Button>
        </>}
        below={<div className="aui-header__mobile-search">{search}</div>} />
    </>
  );
}

/** Application top bar: sidebar toggle (narrow), breadcrumbs/title, search or command trigger, actions, profile. */
export function DashboardTopbar({ title, breadcrumbs, search, actions, profile, onMenu, sticky = true }: { title?: ReactNode; breadcrumbs?: ReactNode; search?: ReactNode; actions?: ReactNode; profile?: ReactNode; onMenu?: () => void; sticky?: boolean }) {
  const shell = useContext(ShellNav);
  const menu = onMenu ?? shell.openNav;
  return (
    <header className="aui-topbar" data-sticky={sticky || undefined}>
      {menu && <IconButton className="aui-topbar__menu" label="Open navigation" icon={<G.Menu />} onClick={menu} />}
      <div className="aui-topbar__title">{breadcrumbs}{title && <h1 className="aui-topbar__h">{title}</h1>}</div>
      {search && <div className="aui-topbar__search">{search}</div>}
      <div className="aui-topbar__end">{actions}{profile}</div>
    </header>
  );
}
/** Document/workspace bar: back, inline-renamable title, save status, collaborators, share and overflow. */
export function WorkspaceTopbar({ title, onRename, status, collaborators, share, menu, back }: { title: string; onRename?: (t: string) => void; status?: ReactNode; collaborators?: ReactNode; share?: ReactNode; menu?: MenuItem[]; back?: ReactNode }) {
  const [editing, setEditing] = useState(false);
  const [v, setV] = useState(title);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => setV(title), [title]);
  useEffect(() => { if (editing) input.current?.select(); }, [editing]);
  const commit = () => { setEditing(false); const t = v.trim(); if (t && t !== title) onRename?.(t); else setV(title); };
  return (
    <header className="aui-topbar aui-workbar">
      {back}
      <div className="aui-workbar__title">
        {editing ? <input ref={input} className="aui-workbar__input" aria-label="Document title" value={v} onChange={(e) => setV(e.target.value)} onBlur={commit} onKeyDown={(e) => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') { setV(title); setEditing(false); } }} />
          : <h1 className="aui-topbar__h">{onRename ? <button type="button" className="aui-workbar__name" onClick={() => setEditing(true)} aria-label={`${title}, rename`}>{title}</button> : title}</h1>}
        {status}
      </div>
      <div className="aui-topbar__end">{collaborators}{share}{menu && <DropdownMenu label="Document actions" placement="bottom-end" items={menu} trigger={<IconButton label="More actions" icon={<G.More />} />} />}</div>
    </header>
  );
}
/** Search-led header: brand, a large search field, and secondary links. */
export function SearchHeader({ brand, search, links, actions }: { brand: ReactNode; search: ReactNode; links?: NavItem[]; actions?: ReactNode }) {
  return (
    <header className="aui-searchheader">
      <div className="aui-searchheader__row"><div className="aui-header__brand">{brand}</div><div className="aui-searchheader__search">{search}</div><div className="aui-header__end">{actions}</div></div>
      {links && <NavList items={links} label="Sections" size="sm" />}
    </header>
  );
}
/** Compact mobile header: leading control, centred title, up to two trailing actions; safe-area aware. */
export function MobileHeader({ title, leading, trailing, large, subtitle }: { title: ReactNode; leading?: ReactNode; trailing?: ReactNode; large?: boolean; subtitle?: ReactNode }) {
  return (
    <header className="aui-mobileheader" data-large={large || undefined}>
      <div className="aui-mobileheader__row"><div className="aui-mobileheader__lead">{leading}</div>{large ? <span /> : <h1 className="aui-mobileheader__title">{title}</h1>}<div className="aui-mobileheader__trail">{trailing}</div></div>
      {large && <div className="aui-mobileheader__large"><h1>{title}</h1>{subtitle && <p className="aui-muted">{subtitle}</p>}</div>}
    </header>
  );
}
export const MobileHeaderBar = MobileHeader;
export const MobileMenuHeader = ({ brand, onClose }: { brand: ReactNode; onClose: () => void }) => <div className="aui-mobilenav__head">{brand}<CloseButton onClick={onClose} /></div>;

// ── Mobile & bottom bars ───────────────────────────────────────────────────
/** Mobile primary navigation (3–5 destinations). Labels always visible; marker glides to the active item. */
export function BottomNavigationBar({ items, label = 'Primary', position = 'fixed', variant = 'bar' }: { items: NavItem[]; label?: string; position?: 'fixed' | 'sticky' | 'static'; variant?: 'bar' | 'floating' }) {
  const ref = useRef<HTMLUListElement>(null);
  useIndicator(ref as any, '[aria-current=page] .aui-navlink__icon', [items.findIndex((i) => i.current)]);
  return (
    <nav aria-label={label} className="aui-bottomnav" data-position={position} data-variant={variant}>
      <ul ref={ref} style={{ ['--n' as any]: items.length }}><span className="aui-indicator aui-bottomnav__ind" aria-hidden="true" />{items.map((i) => <li key={i.label}><NavLink item={i} layout="stack" /></li>)}</ul>
    </nav>
  );
}
export const FloatingBottomBar = (p: React.ComponentProps<typeof BottomNavigationBar>) => <BottomNavigationBar variant="floating" {...p} />;
/** Tab-based bottom bar for switching views within one screen (tablist semantics; arrows move). */
export function MobileTabBar({ tabs, value, onValueChange, label = 'Views' }: { tabs: { value: string; label: string; icon?: IconSource; badge?: ReactNode }[]; value?: string; onValueChange?: (v: string) => void; label?: string }) {
  const [v, setV] = useControllable(value, tabs[0]?.value, onValueChange);
  const ref = useRef<HTMLDivElement>(null);
  const cue = useCue();
  useIndicator(ref, '[aria-selected=true] .aui-navlink__icon', [v]);
  return (
    <div className="aui-bottomnav" data-position="static" data-variant="bar">
      <div ref={ref} role="tablist" aria-label={label} className="aui-bottomnav__tabs" style={{ ['--n' as any]: tabs.length }}
        onKeyDown={(e) => { const i = tabs.findIndex((t) => t.value === v); const k = inlineKey(e), d = k === 'ArrowRight' ? 1 : k === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); const n = tabs[(i + d + tabs.length) % tabs.length]; setV(n.value); ref.current?.querySelector<HTMLElement>(`[data-value="${n.value}"]`)?.focus(); } }}>
        <span className="aui-indicator aui-bottomnav__ind" aria-hidden="true" />
        {tabs.map((t) => <button key={t.value} type="button" role="tab" data-value={t.value} aria-selected={v === t.value} tabIndex={v === t.value ? 0 : -1} className="aui-navlink" data-layout="stack" onClick={(e) => { if (v !== t.value) { setV(t.value); cue('select', e); } }}>
          {renderIcon(t.icon, { size: 22, className: 'aui-navlink__icon' })}<span className="aui-navlink__label">{t.label}</span>{t.badge != null && <span className="aui-badge aui-navbadge" data-size="sm" data-tone="danger" data-variant="solid">{t.badge}</span>}
        </button>)}
      </div>
    </div>
  );
}
/** Persistent contextual actions at the bottom edge (label + up to three actions). */
export function BottomActionBar({ children, label, summary, position = 'sticky' }: { children: ReactNode; label: string; summary?: ReactNode; position?: 'sticky' | 'fixed' | 'static' }) {
  return <div role="region" aria-label={label} className="aui-bottombar" data-position={position}>{summary && <div className="aui-bottombar__summary">{summary}</div>}<div className="aui-bottombar__actions">{children}</div></div>;
}
export const StickyMobileFooter = BottomActionBar;
/** Sticky checkout row: total (with a disclosure for the breakdown) + primary action. */
export function BottomCheckoutBar({ total, detail, action, label = 'Checkout' }: { total: ReactNode; detail?: ReactNode; action: ReactNode; label?: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div role="region" aria-label={label} className="aui-bottombar aui-checkoutbar" data-position="sticky">
      {detail && <div id={id} className="aui-collapse" data-open={open || undefined}><div><div className="aui-checkoutbar__detail">{detail}</div></div></div>}
      <div className="aui-checkoutbar__row">
        <div className="aui-checkoutbar__total">{detail ? <button type="button" className="aui-checkoutbar__toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}><span className="aui-label">Total</span><span className="aui-checkoutbar__amount aui-num">{total}</span><G.ChevronUp size={16} /></button> : <><span className="aui-label">Total</span><span className="aui-checkoutbar__amount aui-num">{total}</span></>}</div>
        {action}
      </div>
    </div>
  );
}
/** Floating group of frequent actions (toolbar semantics), anchored bottom-end above safe areas. */
export function MobileActionDock({ actions, label = 'Quick actions', position = 'fixed' }: { actions: { label: string; icon: IconSource; onSelect: () => void; primary?: boolean }[]; label?: string; position?: 'fixed' | 'static' }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} role="toolbar" aria-label={label} className="aui-dock" data-position={position}
      onKeyDown={(e) => { const l = Array.from(ref.current!.querySelectorAll<HTMLElement>('button')); const i = l.indexOf(document.activeElement as HTMLElement); const k = inlineKey(e), d = k === 'ArrowRight' ? 1 : k === 'ArrowLeft' ? -1 : 0; if (d && i >= 0) { e.preventDefault(); l[(i + d + l.length) % l.length].focus(); } }}>
      {actions.map((a, i) => <IconButton key={a.label} label={a.label} icon={a.icon} variant={a.primary ? 'solid' : 'ghost'} tone={a.primary ? 'brand' : 'neutral'} shape="round" tabIndex={i === 0 ? 0 : -1} onClick={a.onSelect} />)}
    </div>
  );
}
/** Mobile search: a compact field that enters a focus mode (full-width, Cancel) with optional suggestions. */
export function MobileSearchBar({ placeholder = 'Search', onSearch, suggestions, label = 'Search' }: { placeholder?: string; onSearch: (q: string) => void; suggestions?: (q: string) => string[]; label?: string }) {
  const [focus, setFocus] = useState(false);
  const [q, setQ] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const list = suggestions && q ? suggestions(q).slice(0, 6) : [];
  const submit = (e: FormEvent) => { e.preventDefault(); onSearch(q); input.current?.blur(); setFocus(false); };
  return (
    <form role="search" className="aui-msearch" data-focus={focus || undefined} onSubmit={submit}>
      <div className="aui-msearch__row">
        <div className="aui-input" data-size="md"><span className="aui-input__icon"><G.Search size={18} /></span><input ref={input} className="aui-input__control" type="search" aria-label={label} placeholder={placeholder} value={q} enterKeyHint="search" onFocus={() => setFocus(true)} onChange={(e) => setQ(e.target.value)} /></div>
        {focus && <button type="button" className="aui-linkbtn aui-msearch__cancel" onClick={() => { setQ(''); setFocus(false); input.current?.blur(); }}>Cancel</button>}
      </div>
      {focus && list.length > 0 && <ul className="aui-msearch__list" aria-label="Suggestions">{list.map((s) => <li key={s}><button type="button" onClick={() => { setQ(s); onSearch(s); setFocus(false); }}><G.Search size={14} />{s}</button></li>)}</ul>}
    </form>
  );
}
export const MobileSearchOverlay = MobileSearchBar;
export const MobileOverflowMenu = ({ items, label = 'More actions' }: { items: MenuItem[]; label?: string }) => <DropdownMenu label={label} placement="bottom-end" items={items} trigger={<IconButton label={label} icon={<G.MoreV />} />} />;
/** Pads its content by the device safe-area insets on the chosen edges. */
export const SafeAreaBar = ({ edges = ['bottom'], children, className }: { edges?: ('top' | 'bottom' | 'left' | 'right')[]; children: ReactNode; className?: string }) => <div className={cx('aui-safearea', className)} data-edges={edges.join(' ')}>{children}</div>;
export const SafeAreaInset = SafeAreaBar;
/** Navigation shown in a bottom sheet (mobile "more" destinations). */
export function BottomSheetNavigation({ items, open, onOpenChange, title = 'More' }: { items: NavItem[]; open: boolean; onOpenChange: (o: boolean) => void; title?: string }) {
  return <Drawer open={open} onOpenChange={onOpenChange} side="bottom" title={title} className="aui-sheetnav"><NestedNav items={items} label={title} onNavigate={() => onOpenChange(false)} /></Drawer>;
}
export const MobileNavigationDrawer = ({ items, open, onOpenChange, brand }: { items: NavItem[]; open: boolean; onOpenChange: (o: boolean) => void; brand?: ReactNode }) => <Drawer open={open} onOpenChange={onOpenChange} side="start" size="sm" title="Navigation" header={brand}><NestedNav items={items} onNavigate={() => onOpenChange(false)} /></Drawer>;

// ── Footers ────────────────────────────────────────────────────────────────
export interface FooterGroup { title: string; links: { label: string; href: string; external?: boolean }[] }
/** Link group; in narrow containers it becomes a disclosure so long footers stay scannable. */
export function FooterLinkGroup({ group, collapsible = true }: { group: FooterGroup; collapsible?: boolean }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <nav aria-labelledby={id + 'h'} className="aui-footgroup" data-collapsible={collapsible || undefined}>
      <h2 id={id + 'h'} className="aui-footgroup__title"><span className="aui-footgroup__static">{group.title}</span>
        {collapsible && <button type="button" className="aui-footgroup__toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>{group.title}<G.ChevronDown size={16} /></button>}</h2>
      <ul id={id} data-open={open || undefined}>{group.links.map((l) => <li key={l.label}><a href={l.href} target={l.external ? '_blank' : undefined} rel={l.external ? 'noreferrer' : undefined}>{l.label}{l.external && <><G.External size={12} /><span className="aui-vh"> (opens in a new tab)</span></>}</a></li>)}</ul>
    </nav>
  );
}
export const FooterNavigation = ({ groups }: { groups: FooterGroup[] }) => <div className="aui-footer__groups">{groups.map((g) => <FooterLinkGroup key={g.title} group={g} />)}</div>;
/** Newsletter form: validates the address, shows a success state in place, announces the result. */
export function FooterNewsletter({ title = 'Get the newsletter', description, onSubscribe, buttonLabel = 'Subscribe', successText = "You're subscribed. Check your inbox to confirm." }: { title?: ReactNode; description?: ReactNode; onSubscribe: (email: string) => Promise<void> | void; buttonLabel?: string; successText?: ReactNode }) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [err, setErr] = useState('');
  const id = useId();
  const announce = useAnnounce();
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setErr('Enter an email address like name@example.com'); setState('error'); return; }
    setErr(''); setState('loading');
    try { await onSubscribe(email); setState('done'); announce(typeof successText === 'string' ? successText : 'Subscribed'); } catch { setErr("We couldn't subscribe you. Try again."); setState('error'); }
  };
  return (
    <section className="aui-newsletter" aria-labelledby={id}>
      <h2 id={id} className="aui-newsletter__title">{title}</h2>
      {description && <p className="aui-muted">{description}</p>}
      {state === 'done' ? <p className="aui-inlinemsg" data-tone="success" role="status"><G.CheckCircle size={16} />{successText}</p> : (
        <form className="aui-newsletter__form" onSubmit={submit} noValidate>
          <label htmlFor={id + 'e'} className="aui-vh">Email address</label>
          <div className="aui-input" data-invalid={!!err || undefined}><input id={id + 'e'} className="aui-input__control" type="email" autoComplete="email" placeholder="you@example.com" value={email} aria-invalid={!!err || undefined} aria-describedby={err ? id + 'x' : undefined} onChange={(e) => setEmail(e.target.value)} /></div>
          <Button type="submit" loading={state === 'loading'}>{buttonLabel}</Button>
          {err && <p id={id + 'x'} className="aui-field__error" role="alert"><G.ErrorCircle size={14} />{err}</p>}
        </form>
      )}
    </section>
  );
}
export const NewsletterBlock = FooterNewsletter;
/** Social profile links. Visible text names (icons optional, decorative) — no platform logos are bundled. */
export function SocialLinks({ links, label = 'Social', iconOnly }: { links: { label: string; href: string; icon?: IconSource }[]; label?: string; iconOnly?: boolean }) {
  return <ul className="aui-social" aria-label={label}>{links.map((l) => <li key={l.label}><a href={l.href} target="_blank" rel="noreferrer me" aria-label={iconOnly ? `${l.label} (opens in a new tab)` : undefined}>{renderIcon(l.icon, { size: 18 })}{!iconOnly && <><span>{l.label}</span><span className="aui-vh"> (opens in a new tab)</span></>}</a></li>)}</ul>;
}
/** `label` names the links list for screen readers and `formatNumber` prints the year (e.g. Bangla digits on a Bangla page). */
export function LegalBar({ owner, year = new Date().getFullYear(), links = [], end, label = 'Legal', formatNumber = String }: { owner: string; year?: number; links?: { label: string; href: string }[]; end?: ReactNode; label?: string; formatNumber?: (n: number) => string }) {
  return <div className="aui-legalbar"><p>© {formatNumber(year)} {owner}</p>{links.length > 0 && <ul aria-label={label}>{links.map((l) => <li key={l.label}><a href={l.href}>{l.label}</a></li>)}</ul>}{end && <div className="aui-legalbar__end">{end}</div>}</div>;
}
export interface SiteFooterProps { variant?: 'standard' | 'minimal' | 'mega' | 'commerce' | 'app'; brand?: ReactNode; tagline?: ReactNode; groups?: FooterGroup[]; newsletter?: ReactNode; social?: ReactNode; legal?: ReactNode; extra?: ReactNode; status?: ReactNode; trust?: ReactNode; className?: string; motif?: boolean }
/** Footer system. Variants are distinct structures: minimal (one row), standard, mega, commerce, app. */
export function SiteFooter({ variant = 'standard', brand, tagline, groups = [], newsletter, social, legal, extra, status, trust, className, motif }: SiteFooterProps) {
  if (variant === 'minimal') return <footer className={cx('aui-footer', className)} data-variant="minimal"><div className="aui-container aui-footer__min">{brand}{legal}{social}</div></footer>;
  if (variant === 'app') return <footer className={cx('aui-footer', className)} data-variant="app"><div className="aui-footer__app">{status}<ul className="aui-footer__applinks">{groups.flatMap((g) => g.links).map((l) => <li key={l.label}><a href={l.href}>{l.label}</a></li>)}</ul>{legal}</div></footer>;
  return (
    <footer className={cx('aui-footer', motif && 'aui-motif', className)} data-variant={variant}>
      <div className="aui-container">
        {variant === 'commerce' && trust && <div className="aui-footer__trust">{trust}</div>}
        <div className="aui-footer__main">
          <div className="aui-footer__brand">{brand}{tagline && <p className="aui-muted">{tagline}</p>}{variant !== 'mega' && social}</div>
          <FooterNavigation groups={groups} />
          {variant === 'mega' && newsletter && <div className="aui-footer__news">{newsletter}{social}</div>}
        </div>
        {extra}
        <div className="aui-footer__legal">{legal}</div>
      </div>
    </footer>
  );
}
export const MinimalFooter = (p: SiteFooterProps) => <SiteFooter variant="minimal" {...p} />;
export const MegaFooter = (p: SiteFooterProps) => <SiteFooter variant="mega" {...p} />;
export const CommerceFooter = (p: SiteFooterProps) => <SiteFooter variant="commerce" {...p} />;
export const AppFooter = (p: SiteFooterProps) => <SiteFooter variant="app" {...p} />;


