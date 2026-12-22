'use client';
import { Fragment, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { cx, inlineKey, useControllable, useWidth } from '../react/hooks';
import { renderIcon, useAnnounce, useCue, type IconSource } from '../react/theme';
import * as G from '../react/glyphs';
import { DropdownMenu } from './overlays';
import { Checkbox } from './forms';
import { EmptyState, ErrorState, SkeletonTable } from './feedback';
import { Pagination } from './navparts';
import { Button } from './buttons';

// ── List ───────────────────────────────────────────────────────────────────
export interface ListItemData { id: string; title: ReactNode; description?: ReactNode; leading?: ReactNode; trailing?: ReactNode; meta?: ReactNode; href?: string; onSelect?: () => void; selected?: boolean; unread?: boolean; disabled?: boolean }
/** List of rows. Rows with href/onSelect are links/buttons (whole row target); others are static. */
export function List({ items, label, variant = 'divided', dense, className }: { items: ListItemData[]; label?: string; variant?: 'divided' | 'cards' | 'plain'; dense?: boolean; className?: string }) {
  return <ul className={cx('aui-list', className)} aria-label={label} data-variant={variant} data-dense={dense || undefined}>{items.map((i) => <ListItem key={i.id} item={i} />)}</ul>;
}
export function ListItem({ item }: { item: ListItemData }) {
  const inner = <>
    {item.leading && <span className="aui-list__lead">{item.leading}</span>}
    <span className="aui-list__main"><span className="aui-list__title">{item.unread && <span className="aui-dot" data-tone="brand" aria-label="Unread" role="img" />}{item.title}</span>{item.description && <span className="aui-list__desc">{item.description}</span>}</span>
    {item.meta && <span className="aui-list__meta">{item.meta}</span>}
    {item.trailing && <span className="aui-list__trail">{item.trailing}</span>}
  </>;
  return (
    <li className="aui-list__item" data-selected={item.selected || undefined} data-unread={item.unread || undefined}>
      {item.href ? <a href={item.href} className="aui-list__row" aria-current={item.selected ? 'page' : undefined}>{inner}</a>
        : item.onSelect ? <button type="button" className="aui-list__row" aria-pressed={item.selected} disabled={item.disabled} onClick={item.onSelect}>{inner}</button>
          : <div className="aui-list__row">{inner}</div>}
    </li>
  );
}
export const ContactList = List; export const ConversationList = List; export const MilestoneList = List; export const HistoryList = List;

// ── DataTable ──────────────────────────────────────────────────────────────
export interface Column<T> { id: string; header: ReactNode; cell: (row: T) => ReactNode; sortValue?: (row: T) => string | number | Date; align?: 'start' | 'end' | 'center'; width?: string; hideable?: boolean; defaultHidden?: boolean; isRowHeader?: boolean; numeric?: boolean; mobileLabel?: string; /** Below this table width (px) the column leaves the row; tapping the row (or its button) shows it. */ hideBelow?: number }
export type SortState = { id: string; dir: 'asc' | 'desc' } | null;
export interface DataTableProps<T> {
  columns: Column<T>[]; rows: T[]; getRowId: (r: T) => string; caption: ReactNode; hideCaption?: boolean;
  sort?: SortState; defaultSort?: SortState; onSortChange?: (s: SortState) => void;
  selectable?: boolean; selected?: string[]; onSelectedChange?: (ids: string[]) => void;
  expandable?: (row: T) => ReactNode; density?: 'compact' | 'comfortable' | 'spacious'; stickyHeader?: boolean; maxHeight?: string;
  loading?: boolean; error?: ReactNode; onRetry?: () => void; empty?: ReactNode; toolbar?: ReactNode; pageSize?: number;
  /** Below this container width rows render as labelled cards (MobileDataCard). */ cardBreakpoint?: number; columnMenu?: boolean; onRowClick?: (r: T) => void; striped?: boolean;
}
/**
 * Data table on native <table> semantics: sortable headers (aria-sort, button in th), row selection with a
 * select-all tri-state checkbox, expandable rows, column visibility, sticky header, density, pagination,
 * and a card layout in narrow containers. Loading/empty/error states keep the table frame.
 */
export function DataTable<T>(p: DataTableProps<T>) {
  const { columns, rows, getRowId, caption, hideCaption, selectable, expandable, density = 'comfortable', stickyHeader = true, maxHeight, loading, error, onRetry, empty, toolbar, pageSize, cardBreakpoint = 640, columnMenu = true, onRowClick, striped } = p;
  const [sort, setSort] = useControllable<SortState>(p.sort, p.defaultSort ?? null, p.onSortChange);
  const [sel, setSel] = useControllable(p.selected, [] as string[], p.onSelectedChange);
  const [hidden, setHidden] = useState(() => columns.filter((c) => c.defaultHidden).map((c) => c.id));
  const [open, setOpen] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const wrap = useRef<HTMLDivElement>(null);
  const width = useWidth(wrap);
  const cards = width > 0 && width < cardBreakpoint;
  const announce = useAnnounce();
  const cue = useCue();
  const vis = columns.filter((c) => !hidden.includes(c.id));
  const sorted = useMemo(() => {
    if (!sort) return rows;
    const c = columns.find((x) => x.id === sort.id); if (!c?.sortValue) return rows;
    const m = sort.dir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => { const x = c.sortValue!(a), y = c.sortValue!(b); return (x < y ? -1 : x > y ? 1 : 0) * m; });
  }, [rows, sort, columns]);
  const pages = pageSize ? Math.max(1, Math.ceil(sorted.length / pageSize)) : 1;
  useEffect(() => { if (page > pages) setPage(pages); }, [pages, page]);
  const shown = pageSize ? sorted.slice((page - 1) * pageSize, page * pageSize) : sorted;
  const ids = shown.map(getRowId);
  const allSel = ids.length > 0 && ids.every((i) => sel.includes(i)), someSel = ids.some((i) => sel.includes(i));
  const toggleSort = (c: Column<T>, e: React.MouseEvent) => {
    const next: SortState = !sort || sort.id !== c.id ? { id: c.id, dir: 'asc' } : sort.dir === 'asc' ? { id: c.id, dir: 'desc' } : null;
    setSort(next); cue('select', e);
    announce(next ? `Sorted by ${typeof c.header === 'string' ? c.header : c.id}, ${next.dir === 'asc' ? 'ascending' : 'descending'}` : 'Sort cleared');
  };
  // Columns that leave the row on a narrow table; the row then opens to show them (with any expandable content).
  const narrow = width > 0 ? vis.filter((c) => c.hideBelow && width < c.hideBelow && !c.isRowHeader) : [];
  const cols = narrow.length ? vis.filter((c) => !narrow.includes(c)) : vis;
  const more = narrow.length ? (r: T) => <><dl className="aui-kv">{narrow.map((c) => <div key={c.id}><dt>{c.mobileLabel ?? c.header}</dt><dd>{c.cell(r)}</dd></div>)}</dl>{expandable?.(r)}</> : expandable;
  const colCount = cols.length + (selectable ? 1 : 0) + (more ? 1 : 0);
  const state = loading ? 'loading' : error ? 'error' : !rows.length ? 'empty' : 'ok';
  return (
    <div className="aui-datatable" data-density={density}>
      {(toolbar || columnMenu) && (
        <div className="aui-tabletoolbar">
          <div className="aui-tabletoolbar__start">{toolbar}</div>
          {columnMenu && columns.some((c) => c.hideable !== false) && (
            <DropdownMenu label="Columns" placement="bottom-end" items={columns.filter((c) => c.hideable !== false && !c.isRowHeader).map((c) => ({ type: 'checkbox', label: c.header, textValue: typeof c.header === 'string' ? c.header : c.id, checked: !hidden.includes(c.id), onCheckedChange: (on: boolean) => setHidden(on ? hidden.filter((h) => h !== c.id) : [...hidden, c.id]) }))}
              trigger={<Button size="sm" variant="ghost" tone="neutral">Columns</Button>} />
          )}
        </div>
      )}
      <div ref={wrap} className="aui-tablewrap" tabIndex={0} role="region" aria-label={typeof caption === 'string' ? caption : 'Table'} style={{ maxHeight }} data-sticky={stickyHeader || undefined}>
        {cards && state === 'ok' ? (
          <ul className="aui-datacards" aria-label={typeof caption === 'string' ? caption : undefined}>
            {shown.map((r) => { const id = getRowId(r); const head = vis.find((c) => c.isRowHeader) ?? vis[0]; return (
              <li key={id} className="aui-datacard" data-selected={sel.includes(id) || undefined}>
                <div className="aui-datacard__head">{selectable && <Checkbox label={<span className="aui-vh">Select row</span>} checked={sel.includes(id)} onCheckedChange={(c) => setSel(c ? [...sel, id] : sel.filter((x) => x !== id))} />}<strong>{head.cell(r)}</strong></div>
                <dl className="aui-kv">{vis.filter((c) => c !== head).map((c) => <div key={c.id}><dt>{c.mobileLabel ?? c.header}</dt><dd>{c.cell(r)}</dd></div>)}</dl>
                {expandable && <details className="aui-datacard__more"><summary>Details</summary>{expandable(r)}</details>}
              </li>
            ); })}
          </ul>
        ) : (
          <table className="aui-table" data-striped={striped || undefined} aria-busy={loading || undefined} aria-rowcount={pageSize ? sorted.length + 1 : undefined}>
            <caption className={hideCaption ? 'aui-vh' : undefined}>{caption}</caption>
            <thead><tr>
              {selectable && <th scope="col" className="aui-table__check"><Checkbox label={<span className="aui-vh">Select all rows on this page</span>} checked={allSel} indeterminate={someSel && !allSel} onCheckedChange={(c) => setSel(c ? [...new Set([...sel, ...ids])] : sel.filter((x) => !ids.includes(x)))} /></th>}
              {more && <th scope="col" className="aui-table__exp"><span className="aui-vh">Expand</span></th>}
              {cols.map((c) => {
                const s = sort?.id === c.id ? sort.dir : null;
                return (
                  <th key={c.id} scope="col" style={{ width: c.width }} data-align={c.align ?? (c.numeric ? 'end' : 'start')} aria-sort={c.sortValue ? (s === 'asc' ? 'ascending' : s === 'desc' ? 'descending' : 'none') : undefined}>
                    {c.sortValue ? <button type="button" className="aui-table__sort" data-dir={s ?? undefined} onClick={(e) => toggleSort(c, e)}>{c.header}<span className="aui-table__sorticon" aria-hidden="true">{s === 'asc' ? <G.ArrowUp size={13} /> : s === 'desc' ? <G.ArrowDown size={13} /> : <G.ChevronDown size={13} />}</span></button> : c.header}
                  </th>
                );
              })}
            </tr></thead>
            <tbody>
              {state === 'loading' && <tr><td colSpan={colCount} className="aui-table__state"><SkeletonTable rows={Math.min(5, pageSize ?? 5)} cols={Math.min(4, vis.length)} /></td></tr>}
              {state === 'error' && <tr><td colSpan={colCount} className="aui-table__state"><ErrorState size="sm" title="Couldn't load this data" description={error} actions={onRetry && <Button variant="outline" tone="neutral" onClick={onRetry}>Try again</Button>} /></td></tr>}
              {state === 'empty' && <tr><td colSpan={colCount} className="aui-table__state">{empty ?? <EmptyState size="sm" title="Nothing here yet" description="Rows you add will appear here." />}</td></tr>}
              {state === 'ok' && shown.map((r, n) => {
                const id = getRowId(r); const isSel = sel.includes(id); const isOpen = open.includes(id);
                const toggle = () => setOpen(isOpen ? open.filter((x) => x !== id) : [...open, id]);
                const rowClick = onRowClick ?? (narrow.length ? toggle : undefined);
                return (
                  <Fragment key={id}>
                    <tr data-selected={isSel || undefined} aria-selected={selectable ? isSel : undefined} data-clickable={rowClick ? '' : undefined} style={{ ['--i' as any]: Math.min(n, 12) }} onClick={rowClick ? (e) => { if (!(e.target as Element).closest('button,a,input,label')) (onRowClick ? onRowClick(r) : toggle()); } : undefined}>
                      {selectable && <td className="aui-table__check"><Checkbox label={<span className="aui-vh">Select row</span>} checked={isSel} onCheckedChange={(c) => setSel(c ? [...sel, id] : sel.filter((x) => x !== id))} /></td>}
                      {more && <td className="aui-table__exp"><button type="button" className="aui-table__expbtn" aria-expanded={isOpen} aria-controls={`${id}-x`} aria-label={isOpen ? 'Collapse row details' : 'Expand row details'} onClick={toggle}><G.ChevronRight size={16} /></button></td>}
                      {cols.map((c) => c.isRowHeader ? <th key={c.id} scope="row" data-align={c.align ?? 'start'}>{c.cell(r)}</th> : <td key={c.id} data-align={c.align ?? (c.numeric ? 'end' : 'start')} className={c.numeric ? 'aui-num' : undefined}>{c.cell(r)}</td>)}
                    </tr>
                    {more && isOpen && <tr id={`${id}-x`} className="aui-table__detail"><td colSpan={colCount}><div className="aui-table__detailbody">{more(r)}</div></td></tr>}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
      {pageSize && state === 'ok' && pages > 1 && <div className="aui-table__foot"><span className="aui-muted aui-num">{(page - 1) * pageSize + 1}–{Math.min(page * pageSize, sorted.length)} of {sorted.length}</span><Pagination count={pages} page={page} onPageChange={setPage} label="Table pages" /></div>}
    </div>
  );
}
export const SortableTable = DataTable; export const FilterableTable = DataTable; export const ExpandableTable = DataTable;
export const TableToolbar = ({ children }: { children: ReactNode }) => <div className="aui-tabletoolbar">{children}</div>;
export const ColumnVisibilityMenu = DropdownMenu;

// ── Timeline / feed ────────────────────────────────────────────────────────
export interface TimelineEvent { id: string; title: ReactNode; time?: Date | string; description?: ReactNode; icon?: IconSource; tone?: 'brand' | 'neutral' | 'success' | 'warning' | 'danger' | 'info'; actor?: ReactNode; status?: 'done' | 'current' | 'upcoming' }
/** Vertical timeline (ordered list) with machine-readable times; status of each event in text. */
export function Timeline({ events, label = 'Timeline', relative }: { events: TimelineEvent[]; label?: string; relative?: boolean }) {
  return (
    <ol className="aui-timeline" aria-label={label}>
      {events.map((e) => {
        const d = typeof e.time === 'string' ? new Date(e.time) : e.time;
        return (
          <li key={e.id} className="aui-timeline__item" data-tone={e.tone ?? 'neutral'} data-status={e.status}>
            <span className="aui-timeline__marker" aria-hidden="true">{e.icon ? renderIcon(e.icon, { size: 14 }) : e.status === 'done' ? <G.Check size={12} /> : null}</span>
            <div className="aui-timeline__body">
              <p className="aui-timeline__title">{e.actor && <strong>{e.actor} </strong>}{e.title}{e.status && <span className="aui-vh"> ({e.status === 'done' ? 'completed' : e.status === 'current' ? 'in progress' : 'not started'})</span>}</p>
              {d && !isNaN(d.getTime()) && <time className="aui-timeline__time" dateTime={d.toISOString()}>{relative ? rel(d) : d.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</time>}
              {e.description && <div className="aui-timeline__desc">{e.description}</div>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
const rel = (d: Date) => { const s = Math.round((d.getTime() - Date.now()) / 1000), a = Math.abs(s), f = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' }); return a < 60 ? f.format(s, 'second') : a < 3600 ? f.format(Math.round(s / 60), 'minute') : a < 86400 ? f.format(Math.round(s / 3600), 'hour') : f.format(Math.round(s / 86400), 'day'); };
export const ActivityTimeline = Timeline; export const AuditLog = Timeline; export const ReleaseTimeline = Timeline; export const VisitTimeline = Timeline; export const OrderTracking = Timeline; export const DeliveryTracker = Timeline; export const ToolExecutionTimeline = Timeline; export const RequestTimeline = Timeline;
/** Activity / notification feed with unread markers, grouped by day, and "mark all read". */
export function ActivityFeed({ items, onMarkAllRead, label = 'Activity' }: { items: (ListItemData & { date: Date })[]; onMarkAllRead?: () => void; label?: string }) {
  const groups = useMemo(() => { const m = new Map<string, typeof items>(); items.forEach((i) => { const k = i.date.toDateString(); m.set(k, [...(m.get(k) ?? []), i]); }); return [...m.entries()]; }, [items]);
  const unread = items.filter((i) => i.unread).length;
  return (
    <section className="aui-feed" aria-label={label}>
      <div className="aui-feed__head"><p className="aui-muted aui-num" role="status">{unread ? `${unread} unread` : 'All caught up'}</p>{onMarkAllRead && unread > 0 && <button type="button" className="aui-linkbtn" onClick={onMarkAllRead}>Mark all as read</button>}</div>
      {groups.map(([day, list]) => <div key={day} className="aui-feed__group"><h3 className="aui-feed__day">{new Date(day).toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}</h3><List items={list} /></div>)}
    </section>
  );
}
export const NotificationFeed = ActivityFeed; export const CommentFeed = ActivityFeed;

// ── Kanban ─────────────────────────────────────────────────────────────────
export interface KanbanCardData { id: string; title: ReactNode; textValue: string; meta?: ReactNode; tags?: ReactNode }
export interface KanbanColumnData { id: string; title: string; cards: KanbanCardData[]; limit?: number }
/**
 * Kanban board. Cards move by drag (native DnD) or keyboard: focus a card, press Space to pick up,
 * ←/→ to change column, ↑/↓ to change position, Space to drop, Escape to cancel. Moves are announced.
 */
export function KanbanBoard({ columns, onChange, label = 'Board', renderCard }: { columns: KanbanColumnData[]; onChange: (c: KanbanColumnData[]) => void; label?: string; renderCard?: (c: KanbanCardData) => ReactNode }) {
  const [held, setHeld] = useState<{ id: string; origin: KanbanColumnData[] } | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const board = useRef<HTMLDivElement>(null);
  const announce = useAnnounce();
  const cue = useCue();
  const locate = (cols: KanbanColumnData[], id: string) => { for (let c = 0; c < cols.length; c++) { const i = cols[c].cards.findIndex((k) => k.id === id); if (i >= 0) return { c, i }; } return null; };
  const moveTo = (id: string, c: number, i: number) => {
    const cols = columns.map((x) => ({ ...x, cards: [...x.cards] }));
    const from = locate(cols, id); if (!from) return;
    const [card] = cols[from.c].cards.splice(from.i, 1);
    const ci = Math.max(0, Math.min(cols.length - 1, c));
    cols[ci].cards.splice(Math.max(0, Math.min(cols[ci].cards.length, i)), 0, card);
    onChange(cols);
    announce(`${card.textValue}: ${cols[ci].title}, position ${Math.min(cols[ci].cards.length, i + 1)} of ${cols[ci].cards.length}`);
    requestAnimationFrame(() => board.current?.querySelector<HTMLElement>(`[data-card="${CSS.escape(id)}"]`)?.focus());
  };
  return (
    <div ref={board} className="aui-kanban" role="group" aria-label={label} aria-describedby="aui-kanban-help">
      <p id="aui-kanban-help" className="aui-vh">To move a card, focus it and press Space, then use arrow keys, and press Space again to drop.</p>
      {columns.map((col, ci) => {
        const over_ = col.limit !== undefined && col.cards.length > col.limit;
        return (
          <section key={col.id} className="aui-kanban__col" aria-label={`${col.title}, ${col.cards.length} cards`} data-over={over === col.id || undefined}
            onDragOver={(e) => { e.preventDefault(); setOver(col.id); }} onDragLeave={() => setOver(null)}
            onDrop={(e) => { e.preventDefault(); setOver(null); if (dragId) { const cards = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[data-card]')); const idx = cards.findIndex((el) => e.clientY < el.getBoundingClientRect().top + el.offsetHeight / 2); moveTo(dragId, ci, idx < 0 ? col.cards.length : idx); cue('drop', e); } setDragId(null); }}>
            <header className="aui-kanban__head"><h3>{col.title}</h3><span className="aui-badge" data-tone={over_ ? 'warning' : 'neutral'} data-size="sm">{col.cards.length}{col.limit !== undefined && ` / ${col.limit}`}</span>{over_ && <span className="aui-vh">over limit</span>}</header>
            <ul className="aui-kanban__list">
              {col.cards.map((k, i) => (
                <li key={k.id}>
                  <div className="aui-kanban__card" data-card={k.id} tabIndex={0} draggable role="button" aria-roledescription="draggable card" aria-pressed={held?.id === k.id} data-held={held?.id === k.id || undefined} data-dragging={dragId === k.id || undefined}
                    onDragStart={(e) => { setDragId(k.id); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', k.textValue); }} onDragEnd={() => setDragId(null)}
                    onKeyDown={(e) => {
                      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (held) { setHeld(null); cue('drop', e); announce(`${k.textValue} dropped in ${col.title}`); } else { setHeld({ id: k.id, origin: columns }); cue('tap', e); announce(`${k.textValue} picked up in ${col.title}. Use arrow keys to move.`); } }
                      else if (held?.id === k.id) {
                        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const to = ci + (inlineKey(e) === 'ArrowRight' ? 1 : -1); if (to >= 0 && to < columns.length) moveTo(k.id, to, Math.min(i, columns[to].cards.length)); }
                        else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); moveTo(k.id, ci, i + (e.key === 'ArrowDown' ? 1 : -1)); }
                        else if (e.key === 'Escape') { e.preventDefault(); onChange(held.origin); setHeld(null); announce('Move cancelled'); }
                      }
                    }} onBlur={() => { if (held?.id === k.id) setTimeout(() => { if (!board.current?.contains(document.activeElement)) setHeld(null); }, 0); }}>
                    {renderCard ? renderCard(k) : <><p className="aui-kanban__title">{k.title}</p>{k.tags && <div className="aui-kanban__tags">{k.tags}</div>}{k.meta && <div className="aui-kanban__meta">{k.meta}</div>}</>}
                  </div>
                </li>
              ))}
              {!col.cards.length && <li className="aui-kanban__empty">No cards</li>}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
export const ApplicantPipeline = KanbanBoard;

// ── Agenda / week schedule ─────────────────────────────────────────────────
export interface AgendaEvent { id: string; title: ReactNode; start: Date; end: Date; location?: ReactNode; tone?: string; href?: string }
/** Agenda: events grouped by day with time ranges as <time>; the accessible default for schedules. */
export function AgendaView({ events, label = 'Agenda', emptyText = 'No events scheduled' }: { events: AgendaEvent[]; label?: string; emptyText?: ReactNode }) {
  const days = useMemo(() => { const m = new Map<string, AgendaEvent[]>(); [...events].sort((a, b) => +a.start - +b.start).forEach((e) => { const k = e.start.toDateString(); m.set(k, [...(m.get(k) ?? []), e]); }); return [...m.entries()]; }, [events]);
  const t = (d: Date) => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  if (!events.length) return <EmptyState size="sm" title={emptyText} />;
  return (
    <div className="aui-agenda" role="region" aria-label={label}>
      {days.map(([k, es]) => (
        <section key={k} className="aui-agenda__day" aria-labelledby={`ag-${k.replace(/\W/g, '')}`}>
          <h3 id={`ag-${k.replace(/\W/g, '')}`} className="aui-agenda__date"><span className="aui-num">{new Date(k).getDate()}</span><span>{new Date(k).toLocaleDateString([], { weekday: 'short', month: 'short' })}</span></h3>
          <ul>{es.map((e) => <li key={e.id} className="aui-agenda__event" data-tone={e.tone}><span className="aui-agenda__time aui-num"><time dateTime={e.start.toISOString()}>{t(e.start)}</time>–<time dateTime={e.end.toISOString()}>{t(e.end)}</time></span><span className="aui-agenda__title">{e.href ? <a href={e.href}>{e.title}</a> : e.title}</span>{e.location && <span className="aui-agenda__loc">{e.location}</span>}</li>)}</ul>
        </section>
      ))}
    </div>
  );
}
export const EventSchedule = AgendaView; export const EsportsSchedule = AgendaView;
/** Week grid (days × hours) for scanning load; events are positioned by time and also listed in AgendaView for screen readers. */
export function WeekCalendar({ events, weekStart, startHour = 8, endHour = 18, label = 'Week' }: { events: AgendaEvent[]; weekStart: Date; startHour?: number; endHour?: number; label?: string }) {
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(weekStart); d.setDate(d.getDate() + i); return d; });
  const span = endHour - startHour;
  return (
    <div className="aui-week" role="region" aria-label={label}>
      <div className="aui-week__grid" aria-hidden="true" style={{ ['--rows' as any]: span }}>
        <div className="aui-week__corner" />
        {days.map((d) => <div key={+d} className="aui-week__dayhead"><span>{d.toLocaleDateString([], { weekday: 'short' })}</span><strong className="aui-num">{d.getDate()}</strong></div>)}
        <div className="aui-week__hours">{Array.from({ length: span }, (_, h) => <span key={h} className="aui-num">{new Date(2000, 0, 1, startHour + h).toLocaleTimeString([], { hour: 'numeric' })}</span>)}</div>
        {days.map((d) => (
          <div key={+d} className="aui-week__col">
            {events.filter((e) => e.start.toDateString() === d.toDateString()).map((e) => {
              const top = ((e.start.getHours() + e.start.getMinutes() / 60 - startHour) / span) * 100, h = ((+e.end - +e.start) / 36e5 / span) * 100;
              return <div key={e.id} className="aui-week__event" data-tone={e.tone ?? 'brand'} style={{ top: `${top}%`, height: `${Math.max(h, 4)}%` }}><strong>{e.title}</strong><span className="aui-num">{e.start.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span></div>;
            })}
          </div>
        ))}
      </div>
      <div className="aui-vh"><AgendaView events={events} label={`${label} (list)`} /></div>
    </div>
  );
}
export const ScheduleGrid = WeekCalendar; export const AvailabilityCalendar = WeekCalendar;

// ── JSON / diff viewers ────────────────────────────────────────────────────
/** Collapsible JSON tree (keyboard: buttons toggle nodes), type-coloured values, copy path on demand. */
export function JsonViewer({ value, label = 'JSON', defaultDepth = 1 }: { value: unknown; label?: string; defaultDepth?: number }) {
  return <div className="aui-json" dir="ltr" role="region" aria-label={label} tabIndex={0}><JsonNode k={null} v={value} depth={0} open={defaultDepth} /></div>;
}
function JsonNode({ k, v, depth, open, label }: { k: string | null; v: unknown; depth: number; open: number; label?: string }) {
  const [o, setO] = useState(depth < open);
  const isObj = v !== null && typeof v === 'object';
  const key = k !== null && <span className="aui-json__key">{JSON.stringify(k)}: </span>;
  if (!isObj) return <div className="aui-json__row" style={{ ['--d' as any]: depth }}>{key}<span className="aui-json__v" data-t={v === null ? 'null' : typeof v}>{JSON.stringify(v)}</span></div>;
  const entries = Array.isArray(v) ? v.map((x, i) => [String(i), x] as const) : Object.entries(v as object);
  const br = Array.isArray(v) ? ['[', ']'] : ['{', '}'];
  return (
    <div className="aui-json__node">
      <div className="aui-json__row" style={{ ['--d' as any]: depth }}><button type="button" className="aui-json__toggle" aria-expanded={o} onClick={() => setO(!o)} aria-label={`${o ? 'Collapse' : 'Expand'} ${label ?? k ?? 'root'}`}><G.ChevronRight size={12} /></button>{key}<span className="aui-json__br">{br[0]}</span>{!o && <span className="aui-json__sum">{entries.length} {Array.isArray(v) ? 'items' : 'keys'}{br[1]}</span>}</div>
      {o && <>{entries.map(([ck, cv]) => <JsonNode key={ck} k={Array.isArray(v) ? null : ck} label={Array.isArray(v) ? `${k ?? 'list'} item ${Number(ck) + 1}` : undefined} v={cv} depth={depth + 1} open={open} />)}<div className="aui-json__row" style={{ ['--d' as any]: depth }}><span className="aui-json__br">{br[1]}</span></div></>}
    </div>
  );
}
export const RawDataViewer = JsonViewer; export const DataInspector = JsonViewer; export const SchemaViewer = JsonViewer; export const ResponseViewer = JsonViewer;
/** Line diff (LCS) with +/− markers in text, not colour alone. */
export function DiffViewer({ before, after, label = 'Changes' }: { before: string; after: string; label?: string }) {
  const rows = useMemo(() => diffLines(before.split('\n'), after.split('\n')), [before, after]);
  const add = rows.filter((r) => r.t === '+').length, del = rows.filter((r) => r.t === '-').length;
  return (
    <figure className="aui-diff aui-code" aria-label={label}>
      <figcaption className="aui-code__bar"><span>{label}</span><span className="aui-num"><span className="aui-diff__add">+{add}</span> <span className="aui-diff__del">−{del}</span></span></figcaption>
      <pre className="aui-code__pre" dir="ltr" tabIndex={0} role="region" aria-label="Changes" data-lines=""><code>{rows.map((r, i) => <span key={i} className="aui-code__line aui-diff__line" data-t={r.t}><span className="aui-code__ln" aria-hidden="true">{r.t === ' ' ? '' : r.t}</span><span className="aui-vh">{r.t === '+' ? 'added: ' : r.t === '-' ? 'removed: ' : ''}</span>{r.s}{'\n'}</span>)}</code></pre>
    </figure>
  );
}
export function diffLines(a: string[], b: string[]) {
  const n = a.length, m = b.length, dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out: { t: ' ' | '+' | '-'; s: string }[] = []; let i = 0, j = 0;
  while (i < n && j < m) { if (a[i] === b[j]) { out.push({ t: ' ', s: a[i] }); i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) out.push({ t: '-', s: a[i++] }); else out.push({ t: '+', s: b[j++] }); }
  while (i < n) out.push({ t: '-', s: a[i++] }); while (j < m) out.push({ t: '+', s: b[j++] });
  return out;
}
/** Master/detail: list on one side, detail on the other; in narrow containers shows one at a time with a Back link. */
export function MasterDetailList({ items, renderDetail, label = 'Items', selected, onSelect }: { items: ListItemData[]; renderDetail: (id: string) => ReactNode; label?: string; selected?: string | null; onSelect?: (id: string | null) => void }) {
  const [sel, setSel] = useControllable<string | null>(selected, null, onSelect);
  const wrap = useRef<HTMLDivElement>(null);
  const narrow = useWidth(wrap) < 720;
  const id = useId();
  return (
    <div ref={wrap} className="aui-masterdetail" data-narrow={narrow || undefined} data-has-sel={sel ? '' : undefined}>
      {(!narrow || !sel) && <div className="aui-masterdetail__list"><List label={label} items={items.map((i) => ({ ...i, selected: i.id === sel, onSelect: () => setSel(i.id) }))} /></div>}
      {(!narrow || sel) && <div className="aui-masterdetail__detail" id={id} tabIndex={-1}>{narrow && <button type="button" className="aui-backlink" onClick={() => setSel(null)}><G.ArrowLeft size={16} />Back to {label.toLowerCase()}</button>}{sel ? renderDetail(sel) : <EmptyState size="sm" title="Select an item" description="Details appear here." />}</div>}
    </div>
  );
}
