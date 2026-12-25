'use client';
import { createContext, forwardRef, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { cx, fixedOrigin, inlineKey, revealNearest, useControllable, useLayer, useRoving, useWidth, useAnchor, usePresence } from '../react/hooks';
import { LeadIcon, renderIcon, useAnnounce, useCue, type IconSource } from '../react/theme';
import * as G from '../react/glyphs';
import { useIndicator } from './forms';
import { DropdownMenu, OverlayPortal, Tooltip, type MenuItem } from './overlays';
import { Button, ToggleButtonGroup, type ToggleGroupItem } from './buttons';

export interface NavItem {
  label: string; href?: string; current?: boolean; icon?: IconSource; badge?: ReactNode; description?: string; disabled?: boolean;
  onSelect?: (e: React.MouseEvent) => void; children?: NavItem[]; mega?: MegaPanel; id?: string; external?: boolean;
}
export interface MegaPanel { columns: { title: string; items: NavItem[] }[]; featured?: ReactNode; footer?: ReactNode }

const isCurrent = (i: NavItem): boolean => !!i.current || !!i.children?.some(isCurrent) || !!i.mega?.columns.some((c) => c.items.some(isCurrent));

// ── NavLink and friends ────────────────────────────────────────────────────
export const NavLink = forwardRef<HTMLAnchorElement, HTMLAttributes<HTMLAnchorElement> & { item?: NavItem; href?: string; current?: boolean; icon?: IconSource; badge?: ReactNode; size?: 'sm' | 'md'; layout?: 'inline' | 'stack' }>(function NavLink({ item, href, current, icon, badge, children, className, onClick, layout = 'inline', ...r }, ref) {
  const it: NavItem = item ?? { label: String(children ?? ''), href, current, icon, badge };
  const cue = useCue();
  return (
    <a ref={ref} href={it.disabled ? undefined : it.href ?? '#'} aria-current={it.current ? 'page' : undefined} aria-disabled={it.disabled || undefined} data-layout={layout}
      className={cx('aui-navlink', className)} target={it.external ? '_blank' : undefined} rel={it.external ? 'noreferrer' : undefined}
      onClick={(e) => { if (it.disabled) { e.preventDefault(); return; } if (!it.current) cue('navigate', e); it.onSelect?.(e); onClick?.(e); }} {...r}>
      {renderIcon(it.icon, { size: 18, className: 'aui-navlink__icon' })}
      <span className="aui-navlink__label">{children ?? it.label}</span>
      {it.badge != null && <NavBadge>{it.badge}</NavBadge>}
      {it.external && <><G.External size={14} /><span className="aui-vh"> (opens in a new tab)</span></>}
    </a>
  );
});
export const NavBadge = ({ children, tone = 'brand' }: { children: ReactNode; tone?: string }) => <span className="aui-badge aui-navbadge" data-tone={tone} data-size="sm">{children}</span>;
export function NavGroup({ label, children, className }: { label?: ReactNode; children: ReactNode; className?: string }) {
  const id = useId();
  return <div role="group" aria-labelledby={label ? id : undefined} className={cx('aui-navgroup', className)}>{label && <div id={id} className="aui-navgroup__label">{label}</div>}{children}</div>;
}
export const NavSection = NavGroup;

/** Words of the overflow menu ("More", the menu's accessible name, "Current page"), for other languages. */
export interface NavMoreLabels { more?: string; menu?: string; current?: string }

/**
 * Horizontal primary navigation. Items with `children` become disclosure dropdowns (APG disclosure
 * navigation, not role=menu); items with `mega` open a MegaMenu. Priority+ overflow moves items that don't
 * fit into "More". The indicator rests on the current item, follows hover/focus, and returns on leave.
 */
export function NavList({ items, label = 'Main', overflow = true, className, size = 'md', onNavigate, moreLabels }: { items: NavItem[]; label?: string; overflow?: boolean; className?: string; size?: 'sm' | 'md'; onNavigate?: () => void; moreLabels?: NavMoreLabels }) {
  const ul = useRef<HTMLUListElement>(null);
  const wrap = useRef<HTMLElement>(null);
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [fit, setFit] = useState(items.length);
  const widths = useRef<number[]>([]);
  const width = useWidth(wrap);
  useLayoutEffect(() => {
    if (!overflow || !ul.current) return;
    const lis = Array.from(ul.current.querySelectorAll<HTMLElement>(':scope > li[data-i]'));
    if (lis.length === items.length && lis.every((l) => !l.hidden)) widths.current = lis.map((l) => l.offsetWidth);
    if (!widths.current.length) return;
    const gap = 4, more = 84;
    let used = 0, n = 0;
    for (let i = 0; i < widths.current.length; i++) {
      const w = widths.current[i] + gap;
      const reserve = i < widths.current.length - 1 ? more : 0;
      if (used + w + reserve > width && width > 0) break;
      used += w; n++;
    }
    setFit(Math.max(1, n));
  }, [width, items.length, overflow]);
  useEffect(() => { document.fonts?.ready.then(() => { widths.current = []; setFit(items.length); }); }, [items.length]);
  const visible = items.map((it, i) => ({ it, i })).slice(0, fit);
  const hidden = items.map((it, i) => ({ it, i })).slice(fit);
  const curIdx = items.findIndex(isCurrent);
  const indSel = hover !== null ? `li[data-i="${hover}"] > :is(a,button)` : `li[data-i="${curIdx}"] > :is(a,button)`;
  useIndicator(ul as any, indSel, [hover, curIdx, fit, width]);
  return (
    <nav ref={wrap} aria-label={label} className={cx('aui-navlist', className)} data-size={size}>
      <ul ref={ul} onPointerLeave={() => setHover(null)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setHover(null); }}>
        <span className="aui-indicator aui-navlist__ind" aria-hidden="true" data-hovering={hover !== null && hover !== curIdx || undefined} />
        {visible.map(({ it, i }) => (
          <li key={it.id ?? it.label} data-i={i} onPointerEnter={() => setHover(i)} onFocus={() => setHover(i)}>
            {it.children || it.mega ? (
              <NavDisclosure item={it} open={openIdx === i} onOpenChange={(o) => setOpenIdx(o ? i : null)} onNavigate={onNavigate} />
            ) : <NavLink item={it} onClick={onNavigate} />}
          </li>
        ))}
        {hidden.length > 0 && (
          <li data-more="">
            <DropdownMenu label={moreLabels?.menu ?? moreLabels?.more ?? `More ${label.toLowerCase()} links`} placement="bottom-end" items={hidden.flatMap(({ it }) => it.children || it.mega
              ? [{ type: 'label', label: it.label } as MenuItem, ...((it.children ?? it.mega!.columns.flatMap((c) => c.items)).map((c) => ({ label: c.label, href: c.href, icon: c.icon })) as MenuItem[]), { type: 'separator' } as MenuItem]
              : [{ label: it.label, href: it.href, icon: it.icon, description: it.current ? moreLabels?.current ?? 'Current page' : undefined } as MenuItem])}
              trigger={<button type="button" className="aui-navlink aui-navlink--more" data-current={hidden.some(({ it }) => isCurrent(it)) || undefined}><span className="aui-navlink__label">{moreLabels?.more ?? 'More'}</span><G.ChevronDown size={14} /></button>} />
          </li>
        )}
      </ul>
    </nav>
  );
}

/** Disclosure trigger + panel (dropdown or mega). Escape closes and returns focus; focus leaving closes. */
function NavDisclosure({ item, open, onOpenChange, onNavigate }: { item: NavItem; open: boolean; onOpenChange: (o: boolean) => void; onNavigate?: () => void }) {
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();
  const cue = useCue();
  const [mounted, state] = usePresence(open, 220);
  const mega = !!item.mega;
  const pos = useAnchor(btn, panel, mounted && !mega, { placement: 'bottom-start', offset: 10 });
  // A mega panel spans its containing block under the header; measure where that is.
  const [megaTop, setMegaTop] = useState<number | null>(null);
  useLayoutEffect(() => {
    if (!mounted || !mega) return;
    const place = () => { const h = btn.current?.closest('header') ?? btn.current; if (!h) return; setMegaTop(h.getBoundingClientRect().bottom - fixedOrigin(panel.current).y); };
    place(); window.addEventListener('scroll', place, true); window.addEventListener('resize', place);
    return () => { window.removeEventListener('scroll', place, true); window.removeEventListener('resize', place); };
  }, [mounted, mega]);
  useLayer(open, (r) => { onOpenChange(false); if (r === 'escape') btn.current?.focus(); }, [panel, btn]);
  const hoverT = useRef<ReturnType<typeof setTimeout>>(undefined);
  const content = mega ? <MegaMenu panel={item.mega!} label={item.label} onNavigate={() => { onOpenChange(false); onNavigate?.(); }} /> : (
    <ul className="aui-dropnav__list">
      {item.children!.map((c) => (
        <li key={c.label}><a href={c.href ?? '#'} className="aui-dropnav__link" aria-current={c.current ? 'page' : undefined} onClick={(e) => { c.onSelect?.(e); onOpenChange(false); onNavigate?.(); }}>
          {c.icon && <span className="aui-dropnav__icon"><LeadIcon icon={c.icon} size={20} /></span>}
          <span><span className="aui-dropnav__title">{c.label}</span>{c.description && <span className="aui-dropnav__desc">{c.description}</span>}</span>
        </a></li>
      ))}
    </ul>
  );
  return (
    <>
      <button ref={btn} type="button" className="aui-navlink" aria-expanded={open} aria-controls={id} data-current={isCurrent(item) || undefined}
        onClick={(e) => { onOpenChange(!open); cue(open ? 'close' : 'open', e); }}
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') { clearTimeout(hoverT.current); hoverT.current = setTimeout(() => onOpenChange(true), 160); } }}
        onPointerLeave={() => clearTimeout(hoverT.current)}
        onKeyDown={(e) => { if (e.key === 'ArrowDown' && !open) { e.preventDefault(); onOpenChange(true); requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>('a,button')?.focus()); } }}>
        {renderIcon(item.icon, { size: 18 })}<span className="aui-navlink__label">{item.label}</span><G.ChevronDown size={14} className="aui-navlink__chev" />
      </button>
      {mounted && (
        <OverlayPortal>
          <div ref={panel} id={id} className={mega ? 'aui-megamenu-pop' : 'aui-dropnav'} data-state={state}
            style={mega ? { ['--top' as any]: (megaTop ?? 0) + 'px', visibility: megaTop === null ? 'hidden' : 'visible' } : { top: pos.top, left: pos.left, visibility: pos.ready ? 'visible' : 'hidden' }}
            onPointerLeave={(e) => { if (e.pointerType === 'mouse' && !panel.current?.contains(document.activeElement)) { hoverT.current = setTimeout(() => onOpenChange(false), 240); } }}
            onPointerEnter={() => clearTimeout(hoverT.current)}
            onBlur={(e) => { const t = e.relatedTarget as Node | null; if (t && !panel.current?.contains(t) && t !== btn.current) onOpenChange(false); }}
            onKeyDown={(e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { const l = Array.from(panel.current!.querySelectorAll<HTMLElement>('a[href],button')); const i = l.indexOf(document.activeElement as HTMLElement); e.preventDefault(); l[(i + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length]?.focus(); } }}>
            {content}
          </div>
        </OverlayPortal>
      )}
    </>
  );
}
export const DropdownNavigation = NavDisclosure;

/** Multi-column navigation panel with optional featured slot. Rendered by NavList for `mega` items. */
export function MegaMenu({ panel, label, onNavigate }: { panel: MegaPanel; label: string; onNavigate?: () => void }) {
  return (
    <div className="aui-megamenu">
      <div className="aui-megamenu__cols" style={{ ['--n' as any]: panel.columns.length }}>
        {panel.columns.map((c, ci) => (
          <section key={c.title} aria-label={`${label}: ${c.title}`} className="aui-megamenu__col" style={{ ['--i' as any]: ci }}>
            <h3 className="aui-megamenu__title">{c.title}</h3>
            <ul>{c.items.map((it) => <li key={it.label}><a href={it.href ?? '#'} aria-current={it.current ? 'page' : undefined} className="aui-megamenu__link" onClick={(e) => { it.onSelect?.(e); onNavigate?.(); }}>{it.icon && <span className="aui-megamenu__icon">{renderIcon(it.icon, { size: 18 })}</span>}<span><span className="aui-megamenu__name">{it.label}</span>{it.description && <span className="aui-megamenu__desc">{it.description}</span>}</span></a></li>)}</ul>
          </section>
        ))}
      </div>
      {panel.featured && <aside className="aui-megamenu__featured">{panel.featured}</aside>}
      {panel.footer && <div className="aui-megamenu__footer">{panel.footer}</div>}
    </div>
  );
}
export const CategoryMenu = MegaMenu;
export const NavigationMenu = NavList;

/** Vertical nested navigation for drawers and sheets: groups expand in place (disclosure buttons). */
export function NestedNav({ items, label = 'Main', onNavigate }: { items: NavItem[]; label?: string; onNavigate?: () => void }) {
  return <nav aria-label={label} className="aui-nestednav"><ul>{items.map((it) => <NestedNavItem key={it.label} item={it} onNavigate={onNavigate} />)}</ul></nav>;
}
function NestedNavItem({ item, onNavigate, depth = 0 }: { item: NavItem; onNavigate?: () => void; depth?: number }) {
  const kids = item.children ?? item.mega?.columns.flatMap((c) => c.items);
  const [open, setOpen] = useState(isCurrent(item) && !!kids);
  const id = useId();
  if (!kids) return <li><NavLink item={item} className="aui-nestednav__link" style={{ ['--depth' as any]: depth }} onClick={onNavigate} /></li>;
  return (
    <li>
      <button type="button" className="aui-navlink aui-nestednav__link" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} style={{ ['--depth' as any]: depth }} data-current={isCurrent(item) || undefined}>
        {renderIcon(item.icon, { size: 18 })}<span className="aui-navlink__label">{item.label}</span><G.ChevronDown size={16} className="aui-navlink__chev" />
      </button>
      <div id={id} className="aui-collapse" data-open={open || undefined}><div><ul>{kids.map((c) => <NestedNavItem key={c.label} item={c} depth={depth + 1} onNavigate={onNavigate} />)}</ul></div></div>
    </li>
  );
}

// ── Breadcrumbs ────────────────────────────────────────────────────────────
/** Breadcrumb trail (ol + aria-current). Long trails collapse the middle behind an expand button; narrow containers show only the parent. */
export function Breadcrumbs({ items, maxItems = 4, label = 'Breadcrumb', separator = 'chevron' }: { items: { label: string; href?: string }[]; maxItems?: number; label?: string; separator?: 'chevron' | 'slash' }) {
  const [expanded, setExpanded] = useState(false);
  const collapse = !expanded && items.length > maxItems;
  const shown = collapse ? [items[0], null, ...items.slice(-(maxItems - 2))] : items;
  const parent = items[items.length - 2];
  return (
    <nav aria-label={label} className="aui-crumbs" data-sep={separator}>
      <ol>
        {shown.map((c, i) => c === null ? (
          <li key="more"><button type="button" className="aui-crumbs__more" aria-label={`Show ${items.length - maxItems + 1} more`} onClick={() => setExpanded(true)}>…</button></li>
        ) : (
          <li key={c.label + i}>{i === shown.length - 1 ? <span aria-current="page">{c.label}</span> : <a href={c.href ?? '#'}>{c.label}</a>}</li>
        ))}
      </ol>
      {parent && <a className="aui-crumbs__back" href={parent.href ?? '#'}><G.ChevronLeft size={16} />{parent.label}</a>}
    </nav>
  );
}

// ── Pagination ─────────────────────────────────────────────────────────────
export function pageRange(page: number, count: number, siblings = 1): (number | 'gap')[] {
  // Always the same number of slots (first, last, the window around the page, and a gap or page on each side),
  // so the row keeps its width as the page changes and a gap always stands for two or more pages.
  const n = Math.max(1, count), slots = 2 * siblings + 5;
  const run = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  if (n <= slots) return run(1, n);
  if (page <= siblings + 3) return [...run(1, slots - 2), 'gap', n];
  if (page >= n - siblings - 2) return [1, 'gap', ...run(n - slots + 3, n)];
  return [1, 'gap', ...run(page - siblings, page + siblings), 'gap', n];
}
/** Pagination: prev/next + numbered pages with gaps; compact "Page x of y" in narrow containers. */
export function Pagination({ page, defaultPage = 1, count, onPageChange, hrefFor, label = 'Pagination', siblings = 1, variant = 'numbers' }: { page?: number; defaultPage?: number; count: number; onPageChange?: (p: number) => void; hrefFor?: (p: number) => string; label?: string; siblings?: number; variant?: 'numbers' | 'simple' }) {
  const [p, setP] = useControllable(page, defaultPage, onPageChange);
  const cue = useCue();
  const Item = ({ to, children, rel, aria }: { to: number; children: ReactNode; rel?: string; aria?: string }) => {
    const disabled = to < 1 || to > count;
    const cur = to === p && !rel;
    const props = { className: 'aui-page', 'aria-current': cur ? ('page' as const) : undefined, 'aria-label': aria, 'data-rel': rel };
    // A disabled edge keeps its role, so its label stays allowed (a bare <span aria-label> is prohibited ARIA).
    if (disabled) return hrefFor ? <a {...props} role="link" aria-disabled="true" data-disabled="">{children}</a>
      : <button type="button" {...props} disabled data-disabled="">{children}</button>;
    return hrefFor ? <a href={hrefFor(to)} {...props} onClick={(e) => { cue('navigate', e); setP(to); }}>{children}</a>
      : <button type="button" {...props} onClick={(e) => { if (!cur) { cue('navigate', e); setP(to); } }}>{children}</button>;
  };
  return (
    <nav aria-label={label} className="aui-pagination" data-variant={variant}>
      <Item to={p - 1} rel="prev" aria="Previous page"><G.ChevronLeft size={16} /><span className="aui-page__word">Previous</span></Item>
      {variant === 'numbers' && <ul className="aui-pagination__nums">{pageRange(p, count, siblings).map((x, i) => <li key={i}>{x === 'gap' ? <span className="aui-page" data-gap="" aria-hidden="true">…</span> : <Item to={x} aria={`Page ${x}`}>{x}</Item>}</li>)}</ul>}
      <span className="aui-pagination__compact aui-num" aria-live="polite">Page {p} of {count}</span>
      <Item to={p + 1} rel="next" aria="Next page"><span className="aui-page__word">Next</span><G.ChevronRight size={16} /></Item>
    </nav>
  );
}
export const TablePagination = Pagination;

/** Explicit "load more" for feeds: shows progress through the set, a loading state, and an end-of-list message. */
export function InfiniteLoadControl({ loaded, total, loading, onLoadMore, error, onRetry, noun = 'items' }: { loaded: number; total?: number; loading?: boolean; onLoadMore: () => void; error?: string; onRetry?: () => void; noun?: string }) {
  const done = total !== undefined && loaded >= total;
  return (
    <div className="aui-loadmore">
      <p role="status" className="aui-muted aui-num">{done ? `All ${total} ${noun} shown` : total !== undefined ? `Showing ${loaded} of ${total} ${noun}` : `Showing ${loaded} ${noun}`}</p>
      {total !== undefined && <div className="aui-loadmore__bar" aria-hidden="true"><span style={{ width: `${Math.min(100, (loaded / Math.max(1, total)) * 100)}%` }} /></div>}
      {error ? <p className="aui-field__error" role="alert"><G.ErrorCircle size={14} />{error} {onRetry && <button type="button" className="aui-linkbtn" onClick={onRetry}>Retry</button>}</p>
        : !done && <Button variant="outline" tone="neutral" loading={loading} onClick={onLoadMore}>Load more {noun}</Button>}
    </div>
  );
}

// ── Tabs (compound) ────────────────────────────────────────────────────────
interface TabsCtx { value: string; set: (v: string, e?: React.SyntheticEvent) => void; base: string; panels: Record<string, number>; register: (v: string) => () => void; activation: 'auto' | 'manual'; orientation: 'horizontal' | 'vertical'; variant: string }
const TabsContext = createContext<TabsCtx | null>(null);
export interface TabsRootProps { value?: string; defaultValue?: string; onValueChange?: (v: string) => void; activation?: 'auto' | 'manual'; orientation?: 'horizontal' | 'vertical'; variant?: 'underline' | 'pill' | 'block' | 'bracket' | 'recipe'; children: ReactNode; className?: string }
function TabsRoot({ value, defaultValue = '', onValueChange, activation = 'auto', orientation = 'horizontal', variant = 'recipe', children, className }: TabsRootProps) {
  const [v, setV] = useControllable(value, defaultValue, onValueChange);
  const base = useId();
  const cue = useCue();
  // Tabs may be used without panels (e.g. to switch a view): aria-controls only points at panels that exist.
  const [panels, setPanels] = useState<Record<string, number>>({});
  const register = useCallback((x: string) => { setPanels((p) => ({ ...p, [x]: (p[x] ?? 0) + 1 })); return () => setPanels((p) => { const n = { ...p }; if (--n[x] <= 0) delete n[x]; return n; }); }, []);
  const ctx = useMemo(() => ({ value: v, set: (x: string, e?: React.SyntheticEvent) => { if (x !== v) { setV(x); if (e) cue('select', e); } }, base, activation, orientation, variant, panels, register }), [v, setV, base, activation, orientation, variant, cue, panels, register]);
  return <TabsContext.Provider value={ctx}><div className={cx('aui-tabs', className)} data-orientation={orientation} data-variant={variant}>{children}</div></TabsContext.Provider>;
}
/** Tab list: roving focus, auto or manual activation, indicator travels to the selected tab, overflow scrolls. */
function TabsList({ label, children, className, fill }: { label: string; children: ReactNode; className?: string; fill?: boolean }) {
  const t = useContext(TabsContext)!;
  const ref = useRef<HTMLDivElement>(null);
  const onKey = useRoving(ref, { selector: '[role=tab]', orientation: t.orientation, onMove: t.activation === 'auto' ? (el) => t.set(el.dataset.value!) : undefined });
  useIndicator(ref, '[aria-selected=true]', [t.value]);
  useEffect(() => { revealNearest(ref.current?.querySelector('[aria-selected=true]'), 'x'); }, [t.value]);
  return <div ref={ref} role="tablist" aria-label={label} aria-orientation={t.orientation} className={cx('aui-tablist', className)} data-fill={fill || undefined} onKeyDown={onKey}><span className="aui-indicator aui-tablist__ind" aria-hidden="true" />{children}</div>;
}
function TabsTrigger({ value, children, icon, badge, disabled }: { value: string; children: ReactNode; icon?: IconSource; badge?: ReactNode; disabled?: boolean }) {
  const t = useContext(TabsContext)!;
  const sel = t.value === value;
  return (
    <button type="button" role="tab" id={`${t.base}-t-${idPart(value)}`} aria-controls={t.panels[value] ? `${t.base}-p-${idPart(value)}` : undefined} aria-selected={sel} tabIndex={sel ? 0 : -1} data-value={value} disabled={disabled}
      className="aui-tab" onClick={(e) => t.set(value, e)}>
      {renderIcon(icon, { size: 16 })}<span>{children}</span>{badge != null && <span className="aui-badge" data-size="sm" data-tone="neutral">{badge}</span>}
    </button>
  );
}
/** Tab values can be any text ("Theme JSON"); ids cannot contain spaces, so they are made id-safe. */
const idPart = (v: string) => v.replace(/[^A-Za-z0-9_-]/g, (c) => '_' + c.charCodeAt(0).toString(36));
function TabsPanel({ value, children, className, keepMounted }: { value: string; children: ReactNode; className?: string; keepMounted?: boolean }) {
  const t = useContext(TabsContext)!;
  const sel = t.value === value;
  const mounted = sel || !!keepMounted;
  useEffect(() => (mounted ? t.register(value) : undefined), [mounted, value]); // eslint-disable-line
  if (!mounted) return null;
  return <div role="tabpanel" id={`${t.base}-p-${idPart(value)}`} aria-labelledby={`${t.base}-t-${idPart(value)}`} hidden={!sel} tabIndex={0} className={cx('aui-tabpanel', className)}>{children}</div>;
}
export const Tabs = Object.assign(TabsRoot, { Root: TabsRoot, List: TabsList, Trigger: TabsTrigger, Panel: TabsPanel });
export const UnderlineTabs = (p: TabsRootProps) => <TabsRoot variant="underline" {...p} />;
export const PillTabs = (p: TabsRootProps) => <TabsRoot variant="pill" {...p} />;

/** Route-level view switcher (links with aria-current), styled as a segmented track with a travelling thumb. */
export function SegmentedNavigation({ items, label }: { items: NavItem[]; label: string }) {
  const ref = useRef<HTMLUListElement>(null);
  useIndicator(ref as any, '[aria-current=page]', [items.findIndex((i) => i.current)]);
  return <nav aria-label={label}><ul ref={ref} className="aui-segnav"><span className="aui-indicator" aria-hidden="true" />{items.map((i) => <li key={i.label}><NavLink item={i} /></li>)}</ul></nav>;
}

// ── Scroll-spy navigation ──────────────────────────────────────────────────
export interface TocItem { id: string; label: string; level?: number }
/** Tracks which section is in view (IntersectionObserver). Returns the active id. */
export function useScrollSpy(ids: string[], rootMargin = '-20% 0px -70% 0px') {
  const [active, setActive] = useState<string | null>(ids[0] ?? null);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const vis = new Map<string, boolean>();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => vis.set(e.target.id, e.isIntersecting));
      const first = ids.find((id) => vis.get(id));
      if (first) setActive(first);
    }, { rootMargin });
    ids.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [ids.join('|'), rootMargin]); // eslint-disable-line
  return [active, setActive] as const;
}
const jump = (id: string) => {
  const el = document.getElementById(id); if (!el) return;
  el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
  history.replaceState?.(null, '', '#' + id);
};
/** Document outline with the active section marked (aria-current="location") and a travelling marker. */
export function TableOfContents({ items, label = 'On this page', title = 'On this page' }: { items: TocItem[]; label?: string; title?: ReactNode }) {
  const [active, setActive] = useScrollSpy(items.map((i) => i.id));
  const ref = useRef<HTMLOListElement>(null);
  useIndicator(ref as any, '[aria-current=location]', [active]);
  return (
    <nav aria-label={label} className="aui-toc">
      {title && <p className="aui-toc__title">{title}</p>}
      <ol ref={ref}><span className="aui-indicator aui-toc__ind" aria-hidden="true" />
        {items.map((i) => <li key={i.id} style={{ ['--lvl' as any]: (i.level ?? 2) - 2 }}><a href={`#${i.id}`} aria-current={active === i.id ? 'location' : undefined} onClick={(e) => { e.preventDefault(); setActive(i.id); jump(i.id); }}>{i.label}</a></li>)}
      </ol>
    </nav>
  );
}
export const AnchorNavigation = TableOfContents;
/** Horizontal, sticky section navigation; scrolls the active link into view and glides its underline. */
export function StickySectionNav({ items, label = 'Sections', top = '0px' }: { items: TocItem[]; label?: string; top?: string }) {
  const [active, setActive] = useScrollSpy(items.map((i) => i.id));
  const ref = useRef<HTMLUListElement>(null);
  useIndicator(ref as any, '[aria-current=location]', [active]);
  useEffect(() => { revealNearest(ref.current?.querySelector('[aria-current=location]'), 'x'); }, [active]);
  return (
    <nav aria-label={label} className="aui-sectionnav" style={{ top }}>
      <ul ref={ref}><span className="aui-indicator aui-sectionnav__ind" aria-hidden="true" />{items.map((i) => <li key={i.id}><a href={`#${i.id}`} aria-current={active === i.id ? 'location' : undefined} onClick={(e) => { e.preventDefault(); setActive(i.id); jump(i.id); }}>{i.label}</a></li>)}</ul>
    </nav>
  );
}

// ── Stepper ────────────────────────────────────────────────────────────────
export type StepStatus = 'complete' | 'current' | 'upcoming' | 'error';
export interface Step { label: string; description?: ReactNode; status?: StepStatus; optional?: boolean }
/**
 * Process stepper: ordered list, current step aria-current="step", status in text (not colour alone).
 * Completed steps can be revisited via onStepSelect. In narrow containers it becomes "Step n of N" + bar.
 */
export function Stepper({ steps, current, onStepSelect, orientation = 'horizontal', label = 'Progress', allowAhead = false }: { steps: Step[]; current: number; onStepSelect?: (i: number) => void; orientation?: 'horizontal' | 'vertical'; label?: string; allowAhead?: boolean }) {
  const st = (i: number): StepStatus => steps[i].status ?? (i < current ? 'complete' : i === current ? 'current' : 'upcoming');
  const statusText: Record<StepStatus, string> = { complete: 'completed', current: 'current step', upcoming: 'not started', error: 'needs attention' };
  return (
    <nav aria-label={label} className="aui-stepper" data-orientation={orientation} style={{ ['--progress' as any]: steps.length > 1 ? current / (steps.length - 1) : 1 }}>
      <p className="aui-stepper__compact"><span className="aui-label">Step {current + 1} of {steps.length}</span><strong>{steps[current]?.label}</strong><span className="aui-stepper__bar" aria-hidden="true"><span /></span></p>
      <ol>
        {steps.map((s, i) => {
          const status = st(i);
          const can = onStepSelect && (status === 'complete' || status === 'error' || (allowAhead && i !== current));
          const body = (
            <>
              <span className="aui-step__marker" aria-hidden="true">{status === 'complete' ? <G.Check size={14} /> : status === 'error' ? <G.Alert size={14} /> : i + 1}</span>
              <span className="aui-step__text"><span className="aui-step__label">{s.label}{s.optional && <span className="aui-muted"> (optional)</span>}</span>{s.description && <span className="aui-step__desc">{s.description}</span>}<span className="aui-vh">, {statusText[status]}</span></span>
            </>
          );
          return <li key={i} className="aui-step" data-status={status} aria-current={status === 'current' ? 'step' : undefined}>{can ? <button type="button" className="aui-step__btn" onClick={() => onStepSelect!(i)}>{body}</button> : <div className="aui-step__btn">{body}</div>}</li>;
        })}
      </ol>
    </nav>
  );
}
export const ProgressStepper = Stepper;
export const ResponsiveStepper = Stepper;
export const CheckoutStepper = Stepper;

// ── Back links ─────────────────────────────────────────────────────────────
export const BackLink = ({ href, children, ...r }: HTMLAttributes<HTMLAnchorElement> & { href: string }) => <a href={href} className="aui-backlink" {...r}><G.ArrowLeft size={16} /><span>{children}</span></a>;
/** Goes back in history when the previous page is on this site; otherwise navigates to `fallbackHref`. */
export function BackButton({ fallbackHref = '/', children = 'Back', onBack }: { fallbackHref?: string; children?: ReactNode; onBack?: () => void }) {
  return <Button variant="ghost" tone="neutral" icon={<G.ArrowLeft />} onClick={() => {
    if (onBack) return onBack();
    const same = typeof document !== 'undefined' && document.referrer && new URL(document.referrer).origin === location.origin;
    if (same && history.length > 1) history.back(); else location.href = fallbackHref;
  }}>{children}</Button>;
}

// ── Switchers ──────────────────────────────────────────────────────────────
export interface LocaleOption { value: string; label: string; short?: string; lang?: string; href?: string }
/** Locale / currency / region switcher: menu button with radio items; each language option carries its own `lang`. */
export function LocaleSwitcher({ options, value, onValueChange, label, icon, showLabel = false }: { options: LocaleOption[]; value: string; onValueChange: (v: string) => void; label: string; icon?: IconSource; showLabel?: boolean }) {
  const cur = options.find((o) => o.value === value);
  return (
    <DropdownMenu label={label} placement="bottom-end" items={options.map((o) => ({ type: 'radio', group: label, value: o.value, checked: o.value === value, label: <span lang={o.lang}>{o.label}</span>, textValue: o.label, onSelect: () => onValueChange(o.value) }))}
      trigger={<button type="button" className="aui-switcher">{renderIcon(icon, { size: 16 })}<span className="aui-vh">{label}: {cur?.label}</span><span aria-hidden="true">{showLabel ? cur?.label : cur?.short ?? cur?.label}</span><G.ChevronDown size={14} /></button>} />
  );
}
export const LanguageSwitcher = (p: Omit<React.ComponentProps<typeof LocaleSwitcher>, 'label'> & { label?: string }) => <LocaleSwitcher label="Language" {...p} />;
export const CurrencySwitcher = (p: Omit<React.ComponentProps<typeof LocaleSwitcher>, 'label'> & { label?: string }) => <LocaleSwitcher label="Currency" {...p} />;
export const RegionSwitcher = (p: Omit<React.ComponentProps<typeof LocaleSwitcher>, 'label'> & { label?: string }) => <LocaleSwitcher label="Region" showLabel {...p} />;

/** Table/grid/list/board view selector. Labels collapse to icons in narrow containers (names stay accessible). */
export function ViewSwitcher({ views, value, onValueChange, label = 'View' }: { views: ToggleGroupItem[]; value?: string; onValueChange?: (v: string) => void; label?: string }) {
  return <div className="aui-viewswitch"><ToggleButtonGroup label={label} items={views.map((v) => ({ ...v, ariaLabel: typeof v.label === 'string' ? v.label : v.ariaLabel }))} value={value} defaultValue={views[0]?.value} onValueChange={onValueChange} size="sm" /></div>;
}

/** Active filters as removable chips with "Clear all"; removals are announced. */
export function FilterChipsBar({ filters, onRemove, onClear, label = 'Active filters' }: { filters: { id: string; label: ReactNode; text?: string }[]; onRemove: (id: string) => void; onClear?: () => void; label?: string }) {
  const announce = useAnnounce();
  const ref = useRef<HTMLUListElement>(null);
  if (!filters.length) return null;
  return (
    <div className="aui-filterbar" role="region" aria-label={label}>
      <ul ref={ref}>
        {filters.map((f, i) => (
          <li key={f.id}><span className="aui-chip" data-removable="">{f.label}<button type="button" className="aui-chip__remove" aria-label={`Remove filter: ${f.text ?? (typeof f.label === 'string' ? f.label : f.id)}`}
            onClick={() => { onRemove(f.id); announce(`Removed filter ${f.text ?? (typeof f.label === 'string' ? f.label : '')}`); requestAnimationFrame(() => (ref.current?.querySelectorAll<HTMLElement>('.aui-chip__remove')[Math.max(0, i - 1)] ?? ref.current?.parentElement?.querySelector<HTMLElement>('.aui-filterbar__clear'))?.focus()); }}><G.Close size={12} /></button></span></li>
        ))}
      </ul>
      {onClear && <button type="button" className="aui-linkbtn aui-filterbar__clear" onClick={() => { onClear(); announce('All filters cleared'); }}>Clear all</button>}
    </div>
  );
}

/** Bulk action bar: appears from the bottom edge when items are selected; count is announced. */
export function SelectionActionBar({ count, noun = 'item', onClear, children, position = 'sticky' }: { count: number; noun?: string; onClear: () => void; children: ReactNode; position?: 'sticky' | 'fixed' | 'static' }) {
  const [mounted, state] = usePresence(count > 0, 220);
  const last = useRef(count);
  if (count > 0) last.current = count;
  if (!mounted) return <div role="status" className="aui-vh">{count === 0 ? '' : ''}</div>;
  return (
    <div className="aui-selbar" data-state={state} data-position={position} role="region" aria-label="Selection actions">
      <span role="status" className="aui-selbar__count aui-num"><strong>{last.current}</strong> {noun}{last.current === 1 ? '' : 's'} selected</span>
      <div className="aui-selbar__actions">{children}</div>
      <button type="button" className="aui-btn" data-variant="ghost" data-tone="neutral" data-size="sm" onClick={onClear}><span className="aui-btn__content">Clear selection</span></button>
    </div>
  );
}
export const BulkActionBar = SelectionActionBar;

/**
 * Toolbar (APG): one tab stop, arrows move between controls. With `overflow`, controls that don't fit are
 * moved into a "More" menu (provide `overflowItems` mirroring them as menu items).
 */
export function Toolbar({ label, children, className, orientation = 'horizontal', overflowItems }: { label: string; children: ReactNode; className?: string; orientation?: 'horizontal' | 'vertical'; overflowItems?: MenuItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const onKey = useRoving(ref, { selector: ':scope > :is(button, a, [role=button], [data-tb-item]), :scope > [role=group] > :is(button,a), :scope > .aui-tb-more > button', orientation });
  return (
    <div ref={ref} role="toolbar" aria-label={label} aria-orientation={orientation} className={cx('aui-toolbar', className)} data-orientation={orientation} onKeyDown={onKey}>
      {children}
      {overflowItems && <span className="aui-tb-more"><DropdownMenu label={`More ${label.toLowerCase()}`} placement="bottom-end" items={overflowItems} trigger={<button type="button" className="aui-btn" data-variant="ghost" data-tone="neutral" data-size="sm" data-icon-only="" aria-label="More tools"><span className="aui-btn__content"><G.More size={18} /></span></button>} /></span>}
    </div>
  );
}
export const ResponsiveToolbar = Toolbar;
export const OverflowToolbar = Toolbar;
export const EditorToolbar = Toolbar;
export const MobileToolbar = ({ className, ...p }: React.ComponentProps<typeof Toolbar>) => <Toolbar className={cx('aui-toolbar--scroll', className)} {...p} />;
export function ToolbarSeparator() { return <span role="separator" aria-orientation="vertical" className="aui-toolbar__sep" />; }

/** Floating toolbar anchored to an element or a selection rect (e.g. text formatting). */
export function ContextToolbar({ open, anchor, getRect, label, children }: { open: boolean; anchor?: React.RefObject<HTMLElement | null>; getRect?: () => DOMRect | null; label: string; children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  const virtual = useRef<HTMLElement | null>(null);
  if (getRect && !anchor) virtual.current = { getBoundingClientRect: () => getRect() ?? new DOMRect() } as any;
  const pos = useAnchor(anchor ?? virtual, panel, open, { placement: 'top', offset: 8 });
  const [mounted, state] = usePresence(open, 160);
  if (!mounted) return null;
  return <OverlayPortal><div ref={panel} className="aui-ctxtoolbar" data-state={state} style={{ top: pos.top, left: pos.left, visibility: pos.ready ? 'visible' : 'hidden' }}><Toolbar label={label}>{children}</Toolbar></div></OverlayPortal>;
}

// ── Tree (APG treeview) ────────────────────────────────────────────────────
export interface TreeNode { id: string; label: ReactNode; textValue?: string; icon?: IconSource; href?: string; children?: TreeNode[]; meta?: ReactNode; disabled?: boolean }
/**
 * Tree view / tree navigation. ↑/↓ move; → expands or enters; ← collapses or goes to parent; Home/End;
 * * expands siblings; typeahead; Enter/Space selects (or follows `href`). Single tab stop.
 */
export function TreeView({ nodes, label, expanded, defaultExpanded = [], onExpandedChange, selected, defaultSelected, onSelect, navigation = false, className }: { nodes: TreeNode[]; label: string; expanded?: string[]; defaultExpanded?: string[]; onExpandedChange?: (ids: string[]) => void; selected?: string; defaultSelected?: string; onSelect?: (id: string, node: TreeNode) => void; navigation?: boolean; className?: string }) {
  const [exp, setExp] = useControllable(expanded, defaultExpanded, onExpandedChange);
  const [sel, setSel] = useControllable<string | undefined>(selected, defaultSelected, onSelect ? (id) => { const n = find(nodes, id!); if (n) onSelect(id!, n); } : undefined);
  const [focus, setFocus] = useState<string | undefined>(sel ?? nodes[0]?.id);
  const ref = useRef<HTMLUListElement>(null);
  const buf = useRef({ s: '', t: 0 });
  const cue = useCue();
  const visible = useMemo(() => { const out: { n: TreeNode; parent?: string; level: number }[] = []; const walk = (ns: TreeNode[], level: number, parent?: string) => ns.forEach((n) => { out.push({ n, parent, level }); if (n.children && exp.includes(n.id)) walk(n.children, level + 1, n.id); }); walk(nodes, 1); return out; }, [nodes, exp]);
  const focusId = (id: string) => { setFocus(id); const q = () => ref.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`); const el = q(); if (el) el.focus(); else requestAnimationFrame(() => q()?.focus()); };
  const toggle = (id: string, open?: boolean) => { const isOpen = exp.includes(id); const next = open ?? !isOpen; if (next !== isOpen) setExp(next ? [...exp, id] : exp.filter((x) => x !== id)); };
  const onKey = (e: React.KeyboardEvent) => {
    const i = visible.findIndex((v) => v.n.id === focus); if (i < 0) return;
    const v = visible[i];
    const k = inlineKey(e);
    if (k === 'ArrowDown' && i < visible.length - 1) focusId(visible[i + 1].n.id);
    else if (k === 'ArrowUp' && i > 0) focusId(visible[i - 1].n.id);
    else if (k === 'ArrowRight') { if (v.n.children) { if (!exp.includes(v.n.id)) toggle(v.n.id, true); else focusId(v.n.children[0].id); } }
    else if (k === 'ArrowLeft') { if (v.n.children && exp.includes(v.n.id)) toggle(v.n.id, false); else if (v.parent) focusId(v.parent); }
    else if (k === 'Home') focusId(visible[0].n.id);
    else if (k === 'End') focusId(visible[visible.length - 1].n.id);
    else if (k === '*') { const sibs = visible.filter((x) => x.parent === v.parent && x.n.children).map((x) => x.n.id); setExp([...new Set([...exp, ...sibs])]); }
    else if (k === 'Enter' || k === ' ') { if (v.n.href && navigation && k === 'Enter') return; setSel(v.n.id); cue('select', e); if (v.n.children && !navigation) toggle(v.n.id); }
    else if (k.length === 1 && /\S/.test(k)) {
      const now = Date.now(); buf.current.s = now - buf.current.t > 600 ? k.toLowerCase() : buf.current.s + k.toLowerCase(); buf.current.t = now;
      const text = (x: TreeNode) => (x.textValue ?? (typeof x.label === 'string' ? x.label : '')).toLowerCase();
      const j = [...visible.slice(i + 1), ...visible.slice(0, i)].find((x) => text(x.n).startsWith(buf.current.s));
      if (j) focusId(j.n.id); else return;
    } else return;
    e.preventDefault();
  };
  const render = (ns: TreeNode[], level: number): ReactNode => ns.map((n, idx) => {
    const open = exp.includes(n.id);
    const A: any = n.href && navigation ? 'a' : 'div';
    return (
      <li key={n.id} role="none">
        <A role="treeitem" data-id={n.id} href={A === 'a' ? n.href : undefined} tabIndex={focus === n.id ? 0 : -1} aria-level={level} aria-setsize={ns.length} aria-posinset={idx + 1}
          aria-expanded={n.children ? open : undefined} aria-selected={navigation ? undefined : sel === n.id} aria-current={navigation && sel === n.id ? 'page' : undefined} aria-disabled={n.disabled || undefined}
          className="aui-tree__item" style={{ ['--lvl' as any]: level - 1 }}
          onClick={(e: React.MouseEvent) => { setFocus(n.id); if (n.disabled) return; setSel(n.id); cue('select', e); if (n.children) toggle(n.id); }}>
          <span className="aui-tree__twisty" aria-hidden="true">{n.children ? <G.ChevronRight size={14} /> : null}</span>
          {renderIcon(n.icon, { size: 16, className: 'aui-tree__icon' })}
          <span className="aui-tree__label">{n.label}</span>
          {n.meta != null && <span className="aui-tree__meta">{n.meta}</span>}
        </A>
        {n.children && <div className="aui-collapse" data-open={open || undefined}><div><ul role="group">{open && render(n.children, level + 1)}</ul></div></div>}
      </li>
    );
  });
  const tree = <ul ref={ref} role="tree" aria-label={label} className={cx('aui-tree', className)} onKeyDown={onKey}>{render(nodes, 1)}</ul>;
  return navigation ? <nav aria-label={label}>{tree}</nav> : tree;
}
function find(ns: TreeNode[], id: string): TreeNode | undefined { for (const n of ns) { if (n.id === id) return n; const c = n.children && find(n.children, id); if (c) return c; } }
export const TreeNavigation = (p: React.ComponentProps<typeof TreeView>) => <TreeView navigation {...p} />;
export const NestedList = TreeView;
export const FileExplorer = TreeView;
export const TreeSelect = TreeView;

// ── Sidebar ────────────────────────────────────────────────────────────────
interface SidebarCtx { collapsed: boolean }
const SidebarContext = createContext<SidebarCtx>({ collapsed: false });
export interface SidebarProps { label?: string; header?: ReactNode; footer?: ReactNode; children?: ReactNode; sections?: { label?: string; items: NavItem[] }[]; collapsible?: boolean; collapsed?: boolean; defaultCollapsed?: boolean; onCollapsedChange?: (c: boolean) => void; variant?: 'default' | 'floating' | 'inset' | 'mini'; width?: string; className?: string; onNavigate?: () => void }
/**
 * Vertical navigation. Data (`sections`) or compound (SidebarGroup/SidebarItem/SidebarSubmenu). Collapsible
 * to an icon rail: width transitions once, labels become tooltips, submenus open as flyouts.
 */
export function Sidebar({ label = 'Sidebar', header, footer, children, sections, collapsible, collapsed, defaultCollapsed = false, onCollapsedChange, variant = 'default', width, className, onNavigate }: SidebarProps) {
  const [c, setC] = useControllable(collapsed, defaultCollapsed || variant === 'mini', onCollapsedChange);
  const isC = variant === 'mini' ? true : c;
  return (
    <SidebarContext.Provider value={{ collapsed: isC }}>
      <aside className={cx('aui-sidebar', className)} data-variant={variant} data-collapsed={isC || undefined} style={width ? { ['--sb-w' as any]: width } : undefined}>
        {(header || collapsible) && (
          <div className="aui-sidebar__header">
            <div className="aui-sidebar__brand">{header}</div>
            {collapsible && variant !== 'mini' && <button type="button" className="aui-sidebar__toggle" aria-expanded={!isC} aria-label={isC ? 'Expand sidebar' : 'Collapse sidebar'} onClick={() => setC(!c)}><G.ChevronLeft size={16} /></button>}
          </div>
        )}
        <nav aria-label={label} className="aui-sidebar__nav">
          {sections?.map((s, i) => <SidebarGroup key={i} label={s.label}>{s.items.map((it) => it.children ? <SidebarSubmenu key={it.label} item={it} onNavigate={onNavigate} /> : <SidebarItem key={it.label} item={it} onClick={onNavigate} />)}</SidebarGroup>)}
          {children}
        </nav>
        {footer && <div className="aui-sidebar__footer">{footer}</div>}
      </aside>
    </SidebarContext.Provider>
  );
}
export const CollapsibleSidebar = (p: SidebarProps) => <Sidebar collapsible {...p} />;
export const MiniSidebar = (p: SidebarProps) => <Sidebar variant="mini" {...p} />;
export const FloatingSidebar = (p: SidebarProps) => <Sidebar variant="floating" {...p} />;
export const InsetSidebar = (p: SidebarProps) => <Sidebar variant="inset" {...p} />;
export const NestedSidebar = Sidebar;
export function SidebarGroup({ label, children }: { label?: ReactNode; children: ReactNode }) {
  const { collapsed } = useContext(SidebarContext);
  const id = useId();
  return <div className="aui-sidebar__group" role={label ? 'group' : undefined} aria-labelledby={label ? id : undefined}>{label && <div id={id} className="aui-sidebar__glabel" data-hidden={collapsed || undefined}>{label}</div>}<ul>{children}</ul></div>;
}
export function SidebarItem({ item, onClick }: { item: NavItem; onClick?: () => void }) {
  const { collapsed } = useContext(SidebarContext);
  const link = <NavLink item={item} className="aui-sidebar__link" onClick={onClick} aria-label={collapsed ? item.label + (item.badge != null ? `, ${item.badge}` : '') + (item.external ? ' (opens in a new tab)' : '') : undefined} />;
  return <li>{collapsed ? <Tooltip content={item.label} placement="right" asLabel={false}>{link}</Tooltip> : link}</li>;
}
export function SidebarSubmenu({ item, onNavigate }: { item: NavItem; onNavigate?: () => void }) {
  const { collapsed } = useContext(SidebarContext);
  const [open, setOpen] = useState(isCurrent(item));
  const id = useId();
  if (collapsed) {
    return <li><DropdownMenu label={item.label} placement="right-start" items={[{ type: 'label', label: item.label }, ...item.children!.map((c) => ({ label: c.label, href: c.href, icon: c.icon, description: c.current ? 'Current page' : undefined }))]}
      trigger={<button type="button" className="aui-navlink aui-sidebar__link" aria-label={item.label} data-current={isCurrent(item) || undefined}>{renderIcon(item.icon, { size: 18, className: 'aui-navlink__icon' })}<span className="aui-navlink__label">{item.label}</span></button>} /></li>;
  }
  return (
    <li>
      <button type="button" className="aui-navlink aui-sidebar__link" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} data-current={isCurrent(item) && !open || undefined}>
        {renderIcon(item.icon, { size: 18, className: 'aui-navlink__icon' })}<span className="aui-navlink__label">{item.label}</span><G.ChevronDown size={16} className="aui-navlink__chev" />
      </button>
      <div id={id} className="aui-collapse" data-open={open || undefined}><div><ul className="aui-sidebar__sub">{item.children!.map((c) => <li key={c.label}><NavLink item={c} className="aui-sidebar__link" onClick={onNavigate} /></li>)}</ul></div></div>
    </li>
  );
}
export const SidebarFooter = ({ children }: { children: ReactNode }) => <div className="aui-sidebar__footer">{children}</div>;

/** Compact icon-first rail: icon above label, active marker glides vertically. */
export function NavigationRail({ items, label = 'Main', header, footer }: { items: NavItem[]; label?: string; header?: ReactNode; footer?: ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);
  useIndicator(ref as any, '[aria-current=page] .aui-navlink__icon', [items.findIndex((i) => i.current)]);
  return (
    <aside className="aui-rail">
      {header && <div className="aui-rail__header">{header}</div>}
      <nav aria-label={label}><ul ref={ref}><span className="aui-indicator aui-rail__ind" aria-hidden="true" />{items.map((i) => <li key={i.label}><NavLink item={i} layout="stack" /></li>)}</ul></nav>
      {footer && <div className="aui-rail__footer">{footer}</div>}
    </aside>
  );
}
/** Vertical toolbar of tools for the current content (toggle buttons, one tab stop). */
export function ContextualRail({ label, tools, value, onValueChange }: { label: string; tools: { value: string; label: string; icon: IconSource }[]; value?: string | null; onValueChange?: (v: string | null) => void }) {
  const [v, setV] = useControllable<string | null>(value, null, onValueChange);
  return (
    <Toolbar label={label} orientation="vertical" className="aui-ctxrail">
      {tools.map((t) => <Tooltip key={t.value} content={t.label} placement="left"><button type="button" className="aui-btn" data-variant="ghost" data-tone="neutral" data-size="md" data-icon-only="" aria-label={t.label} aria-pressed={v === t.value} data-pressed={v === t.value || undefined} onClick={() => setV(v === t.value ? null : t.value)}><span className="aui-btn__content">{renderIcon(t.icon, { size: 20 })}</span></button></Tooltip>)}
    </Toolbar>
  );
}

export { isCurrent as isNavItemCurrent };
