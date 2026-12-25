/**
 * Data components completing the catalogue: virtualised and editable tables, data grid, table primitives,
 * row selection, responsive table mode, sortable grid, Gantt chart, roadmap, Sankey diagram, chart export,
 * database browser, attendance grid, kanban parts, and analytics compositions.
 */
import { useMemo, useRef, useState, type ReactNode } from 'react';
import { cx, inlineKey, useControllable, useWidth } from '../react/hooks';
import { useAnnounce, useCue } from '../react/theme';
import * as G from '../react/glyphs';
import { Button, IconButton } from './buttons';
import { Checkbox, SegmentedControl, Switch, TextField, NativeSelect } from './forms';
import { DropdownMenu } from './overlays';
import { DateRangePicker, type DateRange } from './pickers';
import { DataTable, type Column } from './data';
import { ChartContainer, KpiGrid, ReportHeader } from './charts';
import { StatCard } from './surfaces';
import { ContentSection } from './layout';
import { Badge, StatusBadge, type StatusKind } from './feedback';
import { ReorderableGrid } from './more-inputs';

// ── Table primitives ────────────────────────────────────────────────────────
/** A header cell with an optional sort button and the matching aria-sort. Use inside your own <table className="aui-table">. */
export function TableHeader({ children, sort, onSort, numeric, isRowHeader, width }: { children: ReactNode; sort?: 'ascending' | 'descending' | 'none'; onSort?: () => void; numeric?: boolean; isRowHeader?: boolean; width?: string }) {
  return (
    <th scope={isRowHeader ? 'row' : 'col'} aria-sort={onSort ? sort ?? 'none' : undefined} data-numeric={numeric || undefined} style={{ width }}>
      {onSort ? <button type="button" className="aui-table__sort" onClick={onSort}>{children}<span className="aui-table__sorticon" data-dir={sort} aria-hidden="true"><G.ChevronDown size={14} /></span></button> : children}
    </th>
  );
}
/** A body cell; numeric cells right-align with tabular figures. */
export const TableCell = ({ children, numeric, colSpan }: { children: ReactNode; numeric?: boolean; colSpan?: number }) => <td data-numeric={numeric || undefined} className={numeric ? 'aui-num' : undefined} colSpan={colSpan}>{children}</td>;

/** Selection summary for a paginated table: page selection, “Select all N”, and Clear. Announces changes. */
export function RowSelection({ selected, pageCount, total, allSelected, onSelectAll, onClear, noun = 'row' }: { selected: number; pageCount: number; total: number; allSelected?: boolean; onSelectAll: () => void; onClear: () => void; noun?: string }) {
  const announce = useAnnounce();
  if (!selected) return null;
  const plural = (n: number) => `${n.toLocaleString()} ${noun}${n === 1 ? '' : 's'}`;
  return (
    <div className="aui-rowsel" role="status">
      <span>{allSelected ? `All ${plural(total)} are selected.` : `${plural(selected)} selected${selected === pageCount && total > pageCount ? ' on this page' : ''}.`}</span>
      {!allSelected && selected === pageCount && total > pageCount && <button type="button" className="aui-linkbtn" onClick={() => { onSelectAll(); announce(`All ${plural(total)} selected`); }}>Select all {plural(total)}</button>}
      <button type="button" className="aui-linkbtn" onClick={() => { onClear(); announce('Selection cleared'); }}>Clear selection</button>
    </div>
  );
}

/** One record as a labelled card — the row layout DataTable uses in narrow containers, available on its own. */
export function MobileDataCard({ title, fields, actions, selected, onSelectedChange, status }: { title: ReactNode; fields: { label: ReactNode; value: ReactNode }[]; actions?: ReactNode; selected?: boolean; onSelectedChange?: (s: boolean) => void; status?: ReactNode }) {
  return (
    <article className="aui-datacard" data-selected={selected || undefined}>
      <div className="aui-datacard__head">{onSelectedChange && <Checkbox label={<span className="aui-vh">Select</span>} checked={!!selected} onCheckedChange={onSelectedChange} />}<strong>{title}</strong>{status && <span style={{ marginLeft: 'auto' }}>{status}</span>}</div>
      <dl className="aui-kv">{fields.map((f, i) => <div key={i}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl>
      {actions && <div className="aui-datacard__actions">{actions}</div>}
    </article>
  );
}

/** Shows a real <table> when there is room and labelled cards below `breakpoint` (container width), from the same columns and rows. */
export function ResponsiveTableMode<T>({ columns, rows, getRowId, caption, breakpoint = 560 }: { columns: Column<T>[]; rows: T[]; getRowId: (r: T) => string; caption: ReactNode; breakpoint?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const w = useWidth(ref);
  const cards = w > 0 && w < breakpoint;
  const head = columns.find((c) => c.isRowHeader) ?? columns[0];
  return (
    <div ref={ref} className="aui-rtm" data-mode={cards ? 'cards' : 'table'}>
      {cards ? (
        <ul className="aui-datacards" aria-label={typeof caption === 'string' ? caption : undefined}>
          {rows.map((r) => <li key={getRowId(r)}><MobileDataCard title={head.cell(r)} fields={columns.filter((c) => c !== head).map((c) => ({ label: c.mobileLabel ?? c.header, value: c.cell(r) }))} /></li>)}
        </ul>
      ) : (
        <div className="aui-tablewrap"><table className="aui-table"><caption>{caption}</caption>
          <thead><tr>{columns.map((c) => <TableHeader key={c.id} numeric={c.numeric}>{c.header}</TableHeader>)}</tr></thead>
          <tbody>{rows.map((r) => <tr key={getRowId(r)}>{columns.map((c) => (c.isRowHeader ? <th key={c.id} scope="row">{c.cell(r)}</th> : <TableCell key={c.id} numeric={c.numeric}>{c.cell(r)}</TableCell>))}</tr>)}</tbody>
        </table></div>
      )}
    </div>
  );
}

// ── Virtualised table ───────────────────────────────────────────────────────
/**
 * A real <table> that renders only the rows in view (plus overscan), so 100 000 rows scroll smoothly.
 * aria-rowcount / aria-rowindex keep the full size known to assistive tech.
 */
export function VirtualizedTable<T>({ columns, rows, getRowId, caption, rowHeight = 40, height = 400, overscan = 8 }: { columns: Column<T>[]; rows: T[]; getRowId: (r: T) => string; caption: ReactNode; rowHeight?: number; height?: number; overscan?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(0);
  const first = Math.max(0, Math.floor(top / rowHeight) - overscan);
  const count = Math.ceil(height / rowHeight) + overscan * 2;
  const slice = rows.slice(first, first + count);
  const after = Math.max(0, rows.length - first - slice.length);
  return (
    <div ref={box} className="aui-tablewrap aui-vtable" style={{ maxHeight: height }} tabIndex={0} role="region" aria-label={typeof caption === 'string' ? `${caption}, ${rows.length.toLocaleString()} rows` : 'Table'} onScroll={(e) => setTop(e.currentTarget.scrollTop)}>
      <table className="aui-table" aria-rowcount={rows.length + 1} style={{ ['--aui-row-h' as any]: `${rowHeight}px` }}>
        <caption className="aui-vh">{caption}</caption>
        <thead data-sticky=""><tr aria-rowindex={1}>{columns.map((c) => <TableHeader key={c.id} numeric={c.numeric} width={c.width}>{c.header}</TableHeader>)}</tr></thead>
        <tbody>
          {first > 0 && <tr aria-hidden="true" style={{ height: first * rowHeight }}><td colSpan={columns.length} /></tr>}
          {slice.map((r, k) => <tr key={getRowId(r)} aria-rowindex={first + k + 2}>{columns.map((c) => (c.isRowHeader ? <th key={c.id} scope="row">{c.cell(r)}</th> : <TableCell key={c.id} numeric={c.numeric}>{c.cell(r)}</TableCell>))}</tr>)}
          {after > 0 && <tr aria-hidden="true" style={{ height: after * rowHeight }}><td colSpan={columns.length} /></tr>}
        </tbody>
      </table>
    </div>
  );
}

// ── Editable table (APG grid) ───────────────────────────────────────────────
export interface EditColumn<T> { id: keyof T & string; header: string; type?: 'text' | 'number' | 'select'; options?: string[]; width?: string; validate?: (v: unknown, row: T) => string | null; readOnly?: boolean; format?: (v: unknown) => ReactNode }
/**
 * Spreadsheet-style table on the APG grid pattern. Arrow keys move between cells, Enter or F2 edits, typing
 * starts editing, Enter saves, Escape cancels, Tab moves on. Invalid values are explained in the cell.
 */
export function EditableTable<T extends Record<string, any>>({ columns, rows, onRowsChange, getRowId, caption, onAddRow, onDeleteRow, readOnly }: { columns: EditColumn<T>[]; rows: T[]; onRowsChange?: (rows: T[]) => void; getRowId: (r: T) => string; caption: ReactNode; onAddRow?: () => void; onDeleteRow?: (id: string) => void; readOnly?: boolean }) {
  const [cur, setCur] = useState({ r: 0, c: 0 });
  const [edit, setEdit] = useState<{ value: string } | null>(null);
  const [err, setErr] = useState<Record<string, string>>({});
  const grid = useRef<HTMLTableElement>(null);
  const announce = useAnnounce();
  const cols = columns.length + (onDeleteRow && !readOnly ? 1 : 0);
  const focus = (r: number, c: number) => { setCur({ r, c }); requestAnimationFrame(() => grid.current?.querySelector<HTMLElement>(`[data-cell="${r}-${c}"]`)?.focus()); };
  const commit = (move?: [number, number]) => {
    if (!edit) return;
    const col = columns[cur.c], row = rows[cur.r];
    const v: unknown = col.type === 'number' ? (edit.value.trim() === '' ? null : Number(edit.value)) : edit.value;
    const msg = col.type === 'number' && edit.value.trim() !== '' && Number.isNaN(v) ? 'Enter a number' : col.validate?.(v, row) ?? null;
    const key = `${getRowId(row)}:${col.id}`;
    if (msg) { setErr({ ...err, [key]: msg }); announce(`${col.header}: ${msg}`); return; }
    const { [key]: _, ...rest } = err; setErr(rest);
    onRowsChange?.(rows.map((x, i) => (i === cur.r ? { ...x, [col.id]: v } : x)));
    setEdit(null);
    if (move) focus(Math.max(0, Math.min(rows.length - 1, cur.r + move[0])), Math.max(0, Math.min(columns.length - 1, cur.c + move[1]))); else focus(cur.r, cur.c);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (edit) {
      if (e.key === 'Enter') { e.preventDefault(); commit([1, 0]); }
      else if (e.key === 'Escape') { e.preventDefault(); setEdit(null); focus(cur.r, cur.c); }
      else if (e.key === 'Tab') { e.preventDefault(); commit([0, e.shiftKey ? -1 : 1]); }
      return;
    }
    const m: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    const mk = inlineKey(e);
    if (m[mk]) { e.preventDefault(); focus(Math.max(0, Math.min(rows.length - 1, cur.r + m[mk][0])), Math.max(0, Math.min(cols - 1, cur.c + m[mk][1]))); return; }
    if (e.key === 'Home') { e.preventDefault(); focus(e.ctrlKey ? 0 : cur.r, 0); return; }
    if (e.key === 'End') { e.preventDefault(); focus(e.ctrlKey ? rows.length - 1 : cur.r, cols - 1); return; }
    const col = columns[cur.c];
    if (!col || readOnly || col.readOnly) return;
    if (e.key === 'Enter' || e.key === 'F2') { e.preventDefault(); setEdit({ value: String(rows[cur.r][col.id] ?? '') }); }
    else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && col.type !== 'select') { e.preventDefault(); setEdit({ value: e.key }); }
    else if ((e.key === 'Delete' || e.key === 'Backspace') && col.type !== 'select') { e.preventDefault(); onRowsChange?.(rows.map((x, i) => (i === cur.r ? { ...x, [col.id]: col.type === 'number' ? null : '' } : x))); }
  };
  return (
    <div className="aui-etable">
      <div className="aui-tablewrap">
        <table ref={grid} role="grid" className="aui-table aui-etable__grid" aria-rowcount={rows.length + 1} aria-colcount={cols} onKeyDown={onKey} aria-describedby={readOnly ? undefined : 'aui-etable-help'}>
          <caption>{caption}</caption>
          <thead><tr>{columns.map((c) => <th key={c.id} scope="col" style={{ width: c.width }} data-numeric={c.type === 'number' || undefined}>{c.header}</th>)}{onDeleteRow && !readOnly && <th scope="col"><span className="aui-vh">Actions</span></th>}</tr></thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={getRowId(row)}>
                {columns.map((col, c) => {
                  const active = cur.r === r && cur.c === c, key = `${getRowId(row)}:${col.id}`, v = row[col.id], e = err[key];
                  return (
                    <td key={col.id} role="gridcell" data-cell={`${r}-${c}`} tabIndex={active && !edit ? 0 : -1} aria-readonly={readOnly || col.readOnly || undefined} aria-invalid={e ? true : undefined} data-numeric={col.type === 'number' || undefined} data-editing={active && edit ? '' : undefined}
                      onClick={() => setCur({ r, c })} onDoubleClick={() => { if (!readOnly && !col.readOnly) { setCur({ r, c }); setEdit({ value: String(v ?? '') }); } }}>
                      {active && edit ? (
                        col.type === 'select'
                          ? <select autoFocus className="aui-etable__input" value={edit.value} aria-label={col.header} onChange={(ev) => setEdit({ value: ev.target.value })} onBlur={() => commit()}>{col.options?.map((o) => <option key={o}>{o}</option>)}</select>
                          : <input autoFocus className="aui-etable__input" aria-label={col.header} inputMode={col.type === 'number' ? 'decimal' : undefined} value={edit.value} onChange={(ev) => setEdit({ value: ev.target.value })} onBlur={() => commit()} onFocus={(ev) => { const t = ev.target; requestAnimationFrame(() => t.setSelectionRange(t.value.length, t.value.length)); }} />
                      ) : <span className="aui-etable__value">{col.format ? col.format(v) : v === null || v === undefined || v === '' ? <span className="aui-muted">—</span> : String(v)}</span>}
                      {e && <span className="aui-etable__err" role="alert">{e}</span>}
                    </td>
                  );
                })}
                {onDeleteRow && !readOnly && <td role="gridcell" data-cell={`${r}-${columns.length}`} tabIndex={cur.r === r && cur.c === columns.length ? 0 : -1}><IconButton label={`Delete row ${r + 1}`} icon={<G.Close />} size="xs" variant="ghost" tone="neutral" tabIndex={-1} onClick={() => onDeleteRow(getRowId(row))} onKeyDown={() => {}} /></td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!readOnly && <p id="aui-etable-help" className="aui-vh">Arrow keys move between cells. Press Enter or start typing to edit, Enter to save, Escape to cancel.</p>}
      {onAddRow && !readOnly && <Button size="sm" variant="ghost" tone="neutral" icon={<G.Plus />} onClick={() => { onAddRow(); announce('Row added'); requestAnimationFrame(() => focus(rows.length, 0)); }}>Add row</Button>}
    </div>
  );
}
/** Read-only spreadsheet grid: the EditableTable keyboard model (cell-by-cell arrows, Home/End) without editing. */
export const DataGrid = <T extends Record<string, any>>(p: Omit<React.ComponentProps<typeof EditableTable<T>>, 'readOnly' | 'onRowsChange' | 'onAddRow' | 'onDeleteRow'>) => <EditableTable<T> {...p} readOnly />;

// ── Sortable grid ───────────────────────────────────────────────────────────
/** A grid of cards you can reorder by dragging, by keyboard (lift and move), or with visible “earlier / later” buttons. Positions are numbered. */
export function SortableGrid<T>({ items, getId, getLabel, render, onReorder, columns = 3, label = 'Sortable grid' }: { items: T[]; getId: (t: T) => string; getLabel: (t: T) => string; render: (t: T) => ReactNode; onReorder: (items: T[]) => void; columns?: number; label?: string }) {
  const announce = useAnnounce();
  const move = (i: number, d: number) => { const j = i + d; if (j < 0 || j >= items.length) return; const a = [...items]; [a[i], a[j]] = [a[j], a[i]]; onReorder(a); announce(`${getLabel(items[i])} moved to position ${j + 1}`); };
  return (
    <ReorderableGrid items={items} getId={getId} getLabel={getLabel} onReorder={onReorder} columns={columns} label={label}
      render={(it) => { const i = items.indexOf(it); return (
        <div className="aui-sgrid__card">
          <span className="aui-sgrid__pos aui-num" aria-hidden="true">{i + 1}</span>
          <div className="aui-sgrid__body">{render(it)}</div>
          <div className="aui-sgrid__moves">
            <IconButton label={`Move ${getLabel(it)} earlier`} icon={<G.ChevronLeft />} size="xs" variant="ghost" tone="neutral" disabled={i === 0} onClick={(e) => { e.stopPropagation(); move(i, -1); }} />
            <IconButton label={`Move ${getLabel(it)} later`} icon={<G.ChevronRight />} size="xs" variant="ghost" tone="neutral" disabled={i === items.length - 1} onClick={(e) => { e.stopPropagation(); move(i, 1); }} />
          </div>
        </div>
      ); }} />
  );
}

// ── Gantt chart ─────────────────────────────────────────────────────────────
export interface GanttTask { id: string; label: string; start: Date; end: Date; progress?: number; dependsOn?: string[]; group?: string; milestone?: boolean; tone?: 'brand' | 'success' | 'warning' | 'danger' | 'neutral' }
const DAY = 864e5;
const dayStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
/**
 * Tasks on a time scale with progress, milestones, dependency arrows and a today line. Every bar is a
 * button with its dates and progress in words, and “Show table” gives the same schedule as a table.
 */
export function GanttChart({ title, tasks, onTaskClick, today = new Date(), scale = 'day', locale }: { title: ReactNode; tasks: GanttTask[]; onTaskClick?: (t: GanttTask) => void; today?: Date; scale?: 'day' | 'week'; locale?: string }) {
  const [hover, setHover] = useState<string | null>(null);
  const from = dayStart(new Date(Math.min(...tasks.map((t) => +t.start)) - DAY));
  const to = dayStart(new Date(Math.max(...tasks.map((t) => +t.end)) + 2 * DAY));
  const span = (+to - +from) / DAY;
  const pct = (d: Date) => ((+dayStart(d) - +from) / DAY / span) * 100;
  const ticks: Date[] = [];
  for (let d = new Date(from); d <= to; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + (scale === 'week' ? 7 : 1))) ticks.push(d);
  const fmt = (d: Date) => d.toLocaleDateString(locale, { month: 'short', day: 'numeric' });
  const rowOf = Object.fromEntries(tasks.map((t, i) => [t.id, i]));
  const ROW = 36;
  const links = tasks.flatMap((t) => (t.dependsOn ?? []).filter((d) => rowOf[d] !== undefined).map((d) => ({ from: tasks[rowOf[d]], to: t })));
  // The first day carries its month ("Dec 18"), about three days wide: the next two day numbers would print into it.
  const showTick = (i: number) => scale === 'week' || ((span <= 21 || i % Math.ceil(span / 14) === 0) && (i === 0 || i >= 3));
  return (
    <ChartContainer title={title} className="aui-gantt" summary={`${tasks.length} tasks from ${fmt(from)} to ${fmt(to)}`}
      table={{ columns: ['Task', 'Start', 'End', 'Progress', 'Depends on'], rows: tasks.map((t) => [t.label, fmt(t.start), fmt(t.end), t.progress !== undefined ? `${Math.round(t.progress * 100)}%` : '—', (t.dependsOn ?? []).map((d) => tasks[rowOf[d]]?.label).join(', ') || '—']) }}>
      <div className="aui-gantt__wrap">
        <ul className="aui-gantt__labels" aria-hidden="true" style={{ paddingTop: 28 }}>{tasks.map((t) => <li key={t.id} style={{ height: ROW }} data-hover={hover === t.id || undefined}>{t.label}</li>)}</ul>
        <div className="aui-gantt__plot">
          <div className="aui-gantt__ticks" aria-hidden="true">{ticks.map((d, i) => <span key={+d} style={{ left: `${pct(d)}%` }} data-weekend={scale === 'day' && (d.getDay() === 0 || d.getDay() === 6) || undefined}>{showTick(i) ? (scale === 'week' || d.getDate() === 1 || i === 0 ? fmt(d) : d.getDate()) : ''}</span>)}</div>
          <div className="aui-gantt__rows" style={{ height: tasks.length * ROW }}>
            {+today >= +from && +today <= +to && <span className="aui-gantt__today" style={{ left: `${pct(today)}%` }}><span className="aui-vh">Today</span></span>}
            <svg className="aui-gantt__links" aria-hidden="true" preserveAspectRatio="none" viewBox={`0 0 100 ${tasks.length * ROW}`}>
              {links.map(({ from: a, to: b }) => { const x1 = pct(a.end), y1 = rowOf[a.id] * ROW + ROW / 2, x2 = pct(b.start), y2 = rowOf[b.id] * ROW + ROW / 2; return <path key={a.id + b.id} d={`M${x1} ${y1} H${Math.max(x1 + 0.8, x2 - 0.8)} V${y2} H${x2}`} vectorEffect="non-scaling-stroke" />; })}
            </svg>
            {tasks.map((t, i) => {
              const l = pct(t.start), w = Math.max(t.milestone ? 0 : 0.8, pct(t.end) - l);
              const text = `${t.label}: ${fmt(t.start)} to ${fmt(t.end)}${t.progress !== undefined ? `, ${Math.round(t.progress * 100)}% done` : ''}${t.dependsOn?.length ? `, after ${t.dependsOn.map((d) => tasks[rowOf[d]]?.label).join(' and ')}` : ''}`;
              return (
                <button key={t.id} type="button" className="aui-gantt__bar" data-milestone={t.milestone || undefined} data-tone={t.tone ?? 'brand'} aria-label={text}
                  style={{ top: i * ROW + 7, left: `${l}%`, width: t.milestone ? undefined : `${w}%` }} onClick={() => onTaskClick?.(t)} onPointerEnter={() => setHover(t.id)} onPointerLeave={() => setHover(null)} onFocus={() => setHover(t.id)} onBlur={() => setHover(null)}>
                  {!t.milestone && t.progress !== undefined && <span className="aui-gantt__progress" style={{ width: `${t.progress * 100}%` }} />}
                  {!t.milestone && <span className="aui-gantt__barlabel">{t.label}</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </ChartContainer>
  );
}

// ── Roadmap ─────────────────────────────────────────────────────────────────
export interface RoadmapItem { id: string; lane: string; title: string; start: number; span?: number; status: 'done' | 'in-progress' | 'planned' | 'at-risk'; detail?: ReactNode }
const RM_STATUS: Record<RoadmapItem['status'], { label: string; kind: StatusKind }> = { done: { label: 'Done', kind: 'success' }, 'in-progress': { label: 'In progress', kind: 'info' }, planned: { label: 'Planned', kind: 'draft' }, 'at-risk': { label: 'At risk', kind: 'warning' } };
/** Themes (lanes) across periods with items spanning periods. Switch to a Now / Next / Later list on narrow screens or by choice. */
export function Roadmap({ title, periods, lanes, items, currentPeriod = 0, view: viewProp }: { title: ReactNode; periods: string[]; lanes: string[]; items: RoadmapItem[]; currentPeriod?: number; view?: 'timeline' | 'list' }) {
  const ref = useRef<HTMLDivElement>(null);
  const w = useWidth(ref);
  const [view, setView] = useState<'timeline' | 'list'>(viewProp ?? 'timeline');
  const v = w > 0 && w < 640 ? 'list' : view;
  const bucket = (it: RoadmapItem) => (it.start + (it.span ?? 1) - 1 < currentPeriod ? 'Done' : it.start <= currentPeriod ? 'Now' : it.start === currentPeriod + 1 ? 'Next' : 'Later');
  return (
    <section ref={ref} className="aui-roadmap" aria-label={typeof title === 'string' ? title : 'Roadmap'}>
      <header className="aui-roadmap__head"><h3>{title}</h3>{!(w > 0 && w < 640) && <SegmentedControl label="View" size="sm" value={view} onValueChange={(x) => setView(x as 'timeline' | 'list')} options={[{ value: 'timeline', label: 'Timeline' }, { value: 'list', label: 'Now / Next / Later' }]} />}</header>
      {v === 'timeline' ? (
        <div className="aui-roadmap__grid" role="table" aria-label="Roadmap timeline" style={{ ['--n' as any]: periods.length }}>
          <div role="row" className="aui-roadmap__row aui-roadmap__row--head"><span role="columnheader" className="aui-vh">Theme</span>{periods.map((p, i) => <span key={p} role="columnheader" data-current={i === currentPeriod || undefined}>{p}</span>)}</div>
          {lanes.map((lane) => (
            <div key={lane} role="row" className="aui-roadmap__row">
              <span role="rowheader" className="aui-roadmap__lane">{lane}</span>
              <div role="cell" className="aui-roadmap__track">
                {items.filter((it) => it.lane === lane).map((it) => (
                  <article key={it.id} className="aui-roadmap__item" data-status={it.status} style={{ gridColumn: `${it.start + 1} / span ${it.span ?? 1}` }} tabIndex={0} aria-label={`${it.title}, ${periods[it.start]}${(it.span ?? 1) > 1 ? ` to ${periods[it.start + (it.span ?? 1) - 1]}` : ''}, ${RM_STATUS[it.status].label}`}>
                    <p className="aui-roadmap__title">{it.title}</p><StatusBadge status={RM_STATUS[it.status].kind}>{RM_STATUS[it.status].label}</StatusBadge>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="aui-roadmap__cols">
          {['Now', 'Next', 'Later', 'Done'].map((b) => { const list = items.filter((it) => bucket(it) === b); return list.length ? (
            <section key={b} className="aui-roadmap__col" aria-label={b}><h4>{b} <Badge size="sm" tone="neutral">{list.length}</Badge></h4>
              <ul>{list.map((it) => <li key={it.id} className="aui-roadmap__item" data-status={it.status}><p className="aui-roadmap__title">{it.title}</p><p className="aui-muted">{it.lane} · {periods[it.start]}</p><StatusBadge status={RM_STATUS[it.status].kind}>{RM_STATUS[it.status].label}</StatusBadge></li>)}</ul>
            </section>) : null; })}
        </div>
      )}
    </section>
  );
}

// ── Sankey ──────────────────────────────────────────────────────────────────
export interface SankeyNode { id: string; label: string }
export interface SankeyLink { source: string; target: string; value: number }
/** Lays out a Sankey: columns by longest path from the sources, nodes sized by throughput, links as bands. */
export function sankeyLayout(nodes: SankeyNode[], links: SankeyLink[], width: number, height: number, nodeW = 14, gap = 14) {
  const col: Record<string, number> = {};
  const incoming = (id: string) => links.filter((l) => l.target === id);
  const depth = (id: string, seen = new Set<string>()): number => { if (col[id] !== undefined) return col[id]; if (seen.has(id)) return 0; seen.add(id); const ins = incoming(id); return (col[id] = ins.length ? Math.max(...ins.map((l) => depth(l.source, seen) + 1)) : 0); };
  nodes.forEach((n) => depth(n.id));
  const maxCol = Math.max(0, ...Object.values(col));
  const through = (id: string) => Math.max(links.filter((l) => l.source === id).reduce((a, l) => a + l.value, 0), links.filter((l) => l.target === id).reduce((a, l) => a + l.value, 0));
  const cols = Array.from({ length: maxCol + 1 }, (_, c) => nodes.filter((n) => col[n.id] === c));
  const k = Math.min(...cols.map((list) => (height - gap * (list.length - 1)) / Math.max(1, list.reduce((a, n) => a + through(n.id), 0))));
  const pos: Record<string, { x: number; y: number; h: number; outY: number; inY: number }> = {};
  cols.forEach((list, c) => {
    const total = list.reduce((a, n) => a + through(n.id) * k, 0) + gap * (list.length - 1);
    let y = (height - total) / 2;
    list.forEach((n) => { const h = Math.max(2, through(n.id) * k); pos[n.id] = { x: maxCol ? (c / maxCol) * (width - nodeW) : 0, y, h, outY: y, inY: y }; y += h + gap; });
  });
  const bands = [...links].sort((a, b) => pos[a.source].y - pos[b.source].y || pos[a.target].y - pos[b.target].y).map((l) => {
    const s = pos[l.source], t = pos[l.target], w = l.value * k;
    const y0 = s.outY + w / 2, y1 = t.inY + w / 2; s.outY += w; t.inY += w;
    const x0 = s.x + nodeW, x1 = t.x, mx = (x0 + x1) / 2;
    return { link: l, w, d: `M${x0} ${y0} C${mx} ${y0} ${mx} ${y1} ${x1} ${y1}` };
  });
  return { pos, bands, nodeW, col };
}
/** Flows between stages (budget, traffic, energy). Links are focusable and read their value; “Show table” lists every flow. */
export function SankeyDiagram({ title, nodes, links, height = 320, format = (v: number) => v.toLocaleString() }: { title: ReactNode; nodes: SankeyNode[]; links: SankeyLink[]; height?: number; format?: (v: number) => string }) {
  const ref = useRef<HTMLDivElement>(null);
  const w = Math.max(320, useWidth(ref) || 640);
  const padR = 120;
  const L = useMemo(() => sankeyLayout(nodes, links, w - padR, height - 16), [nodes, links, w, height]);
  const [on, setOn] = useState<string | null>(null);
  const label = (id: string) => nodes.find((n) => n.id === id)?.label ?? id;
  const idx = Object.fromEntries(nodes.map((n, i) => [n.id, i]));
  return (
    <ChartContainer title={title} className="aui-sankey" summary={`${links.length} flows between ${nodes.length} stages`}
      table={{ columns: ['From', 'To', 'Value'], rows: links.map((l) => [label(l.source), label(l.target), format(l.value)]) }}>
      <div ref={ref} className="aui-sankey__wrap">
        <svg width={w} height={height} viewBox={`0 0 ${w} ${height}`} role="group" aria-label="Flows">
          <g transform="translate(0 8)">
            {L.bands.map((b, i) => { const key = b.link.source + '>' + b.link.target; return (
              <path key={key} d={b.d} className="aui-sankey__link" data-i={(idx[b.link.source] % 8) + 1} data-dim={on && on !== key && !key.includes(on) ? '' : undefined} strokeWidth={Math.max(1, b.w)} tabIndex={0} role="img"
                aria-label={`${label(b.link.source)} to ${label(b.link.target)}: ${format(b.link.value)}`} onFocus={() => setOn(key)} onBlur={() => setOn(null)} onPointerEnter={() => setOn(key)} onPointerLeave={() => setOn(null)}>
                <title>{`${label(b.link.source)} → ${label(b.link.target)}: ${format(b.link.value)}`}</title>
              </path>
            ); void i; })}
            {nodes.map((n) => { const p = L.pos[n.id]; if (!p) return null; const right = p.x + L.nodeW + 6 < w - padR / 2 || L.col[n.id] === 0; return (
              <g key={n.id} onPointerEnter={() => setOn(n.id)} onPointerLeave={() => setOn(null)}>
                <rect x={p.x} y={p.y} width={L.nodeW} height={p.h} rx={2} className="aui-sankey__node" data-i={(idx[n.id] % 8) + 1} />
                <text x={right ? p.x + L.nodeW + 6 : p.x - 6} y={p.y + p.h / 2} dominantBaseline="middle" textAnchor={right ? 'start' : 'end'} className="aui-sankey__label">{n.label}</text>
              </g>
            ); })}
          </g>
        </svg>
        {/* Under 480 px (press-it) the flows read as a list with bars; the picture above is hidden there, never both. */}
        <ol className="aui-sankey__list">{[...links].sort((x, y) => y.value - x.value).map((l) => (
          <li key={l.source + '>' + l.target} style={{ ['--c' as any]: `var(--aui-c-data-${(idx[l.source] % 8) + 1})`, ['--w' as any]: l.value / Math.max(1, ...links.map((k) => k.value)) }}>
            <span className="aui-sankey__flow">{label(l.source)}<G.ArrowRight size={14} aria-hidden="true" /><span className="aui-vh"> to </span>{label(l.target)}</span>
            <span className="aui-num">{format(l.value)}</span>
            <span className="aui-sankey__bar" aria-hidden="true" />
          </li>
        ))}</ol>
      </div>
    </ChartContainer>
  );
}

// ── Chart export ────────────────────────────────────────────────────────────
const saveBlob = (blob: Blob, name: string) => { const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
/** Serialises an SVG with its computed colours and fonts inlined, so the file looks like the screen. */
export function svgToString(svg: SVGSVGElement) {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  const src = svg.querySelectorAll('*'), dst = clone.querySelectorAll('*');
  src.forEach((el, i) => { const cs = getComputedStyle(el); (dst[i] as SVGElement).setAttribute('style', ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'opacity', 'font-family', 'font-size', 'font-weight'].map((p) => `${p}:${cs.getPropertyValue(p)}`).join(';')); });
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const r = svg.getBoundingClientRect(); clone.setAttribute('width', String(r.width)); clone.setAttribute('height', String(r.height));
  return new XMLSerializer().serializeToString(clone);
}
/** Download a chart as SVG, PNG or CSV, or copy its data. Works on any chart that renders an <svg>. */
export function ChartExportMenu({ target, data, filename = 'chart', label = 'Export' }: { target: React.RefObject<HTMLElement | null>; data?: { columns: string[]; rows: (string | number)[][] }; filename?: string; label?: string }) {
  const announce = useAnnounce();
  const svg = () => target.current?.querySelector('svg') as SVGSVGElement | null;
  const csv = () => data ? [data.columns, ...data.rows].map((r) => r.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(',')).join('\n') : '';
  const png = async () => {
    const s = svg(); if (!s) return;
    const str = svgToString(s); const img = new Image(); const r = s.getBoundingClientRect(); const k = 2;
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(str); });
    const c = document.createElement('canvas'); c.width = r.width * k; c.height = r.height * k; const g = c.getContext('2d')!;
    g.fillStyle = getComputedStyle(target.current!).backgroundColor || 'white'; g.fillRect(0, 0, c.width, c.height); g.scale(k, k); g.drawImage(img, 0, 0);
    c.toBlob((b) => b && saveBlob(b, `${filename}.png`), 'image/png');
  };
  return (
    <DropdownMenu label={label} trigger={<Button size="sm" variant="outline" tone="neutral" icon={<G.Download />}>{label}</Button>} items={[
      { label: 'Download SVG', onSelect: () => { const s = svg(); if (s) { saveBlob(new Blob([svgToString(s)], { type: 'image/svg+xml' }), `${filename}.svg`); announce('SVG downloaded'); } }, disabled: false },
      { label: 'Download PNG', onSelect: () => { void png().then(() => announce('PNG downloaded')); } },
      ...(data ? [{ label: 'Download CSV', onSelect: () => { saveBlob(new Blob([csv()], { type: 'text/csv' }), `${filename}.csv`); announce('CSV downloaded'); } }, { label: 'Copy data', onSelect: () => { void navigator.clipboard?.writeText(csv()).then(() => announce('Data copied'), () => announce('Couldn’t copy')); } }] : []),
    ]} />
  );
}

// ── Database table browser ──────────────────────────────────────────────────
export interface DbTable { name: string; columns: { name: string; type: string; key?: boolean }[]; rows: Record<string, unknown>[] }
/** Tables on the left, rows on the right (virtualised), with column types, a filter and row counts. */
export function DatabaseTableBrowser({ tables, defaultTable, height = 420 }: { tables: DbTable[]; defaultTable?: string; height?: number }) {
  const [cur, setCur] = useState(defaultTable ?? tables[0]?.name);
  const [q, setQ] = useState('');
  const t = tables.find((x) => x.name === cur) ?? tables[0];
  const rows = useMemo(() => (q.trim() ? t.rows.filter((r) => Object.values(r).some((v) => String(v).toLowerCase().includes(q.trim().toLowerCase()))) : t.rows), [t, q]);
  const cols: Column<Record<string, unknown>>[] = t.columns.map((c, i) => ({ id: c.name, isRowHeader: i === 0, numeric: /int|num|real|dec|float/i.test(c.type), header: <span className="aui-dbb__col">{c.key && <G.Lock size={12} aria-label="Primary key" />}{c.name}<span className="aui-dbb__type">{c.type}</span></span>, cell: (r) => (r[c.name] === null ? <span className="aui-muted">NULL</span> : String(r[c.name])) }));
  return (
    <div className="aui-dbb" style={{ height }}>
      <nav className="aui-dbb__tables" aria-label="Tables">
        <p className="aui-cmdk__glabel">Tables</p>
        <ul>{tables.map((x) => <li key={x.name}><button type="button" aria-current={x.name === t.name || undefined} onClick={() => { setCur(x.name); setQ(''); }}><span className="aui-num">{x.name}</span><span className="aui-muted aui-num">{x.rows.length.toLocaleString()}</span></button></li>)}</ul>
      </nav>
      <section className="aui-dbb__main" aria-label={`${t.name} rows`}>
        <div className="aui-dbb__bar"><TextField label="Filter rows" hideLabel size="sm" type="search" placeholder={`Filter ${t.name}`} value={q} onChange={(e) => setQ(e.target.value)} leadingIcon={<G.Search />} /><span className="aui-muted aui-num" role="status">{rows.length.toLocaleString()} of {t.rows.length.toLocaleString()} rows</span></div>
        <VirtualizedTable caption={t.name} columns={cols} rows={rows} getRowId={(r) => String(r[t.columns[0].name])} height={height - 64} rowHeight={34} />
      </section>
    </div>
  );
}

// ── Attendance grid ─────────────────────────────────────────────────────────
export type AttendanceMark = 'present' | 'absent' | 'late' | 'excused' | null;
const MARKS: { v: Exclude<AttendanceMark, null>; short: string; label: string }[] = [{ v: 'present', short: 'P', label: 'Present' }, { v: 'absent', short: 'A', label: 'Absent' }, { v: 'late', short: 'L', label: 'Late' }, { v: 'excused', short: 'E', label: 'Excused' }];
/**
 * People × sessions on the APG grid pattern. Arrow keys move; P, A, L, E or Space set a mark; Delete clears.
 * Every mark is a letter as well as a colour, and each row totals attendance.
 */
export function AttendanceGrid({ people, sessions, value, onValueChange, caption = 'Attendance' }: { people: { id: string; name: string }[]; sessions: { id: string; label: string }[]; value: Record<string, AttendanceMark>; onValueChange: (v: Record<string, AttendanceMark>) => void; caption?: ReactNode }) {
  const [cur, setCur] = useState({ r: 0, c: 0 });
  const ref = useRef<HTMLTableElement>(null);
  const cue = useCue();
  const key = (p: string, s: string) => `${p}:${s}`;
  const set = (r: number, c: number, m: AttendanceMark, e?: React.SyntheticEvent) => { onValueChange({ ...value, [key(people[r].id, sessions[c].id)]: m }); if (e) cue('select', e); };
  const focus = (r: number, c: number) => { setCur({ r, c }); requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>(`[data-cell="${r}-${c}"]`)?.focus()); };
  const cycle = (m: AttendanceMark): AttendanceMark => (m === null ? 'present' : MARKS[(MARKS.findIndex((x) => x.v === m) + 1) % MARKS.length].v);
  return (
    <div className="aui-attend">
      <div className="aui-tablewrap">
        <table ref={ref} role="grid" className="aui-table aui-attend__grid" aria-describedby="aui-attend-help"
          onKeyDown={(e) => {
            const m: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
            const mk = inlineKey(e);
            if (m[mk]) { e.preventDefault(); return focus(Math.max(0, Math.min(people.length - 1, cur.r + m[mk][0])), Math.max(0, Math.min(sessions.length - 1, cur.c + m[mk][1]))); }
            const k = MARKS.find((x) => x.short === e.key.toUpperCase());
            if (k) { e.preventDefault(); set(cur.r, cur.c, k.v, e); }
            else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); set(cur.r, cur.c, cycle(value[key(people[cur.r].id, sessions[cur.c].id)] ?? null), e); }
            else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); set(cur.r, cur.c, null); }
          }}>
          <caption>{caption}</caption>
          <thead><tr><th scope="col">Name</th>{sessions.map((s) => <th key={s.id} scope="col">{s.label}</th>)}<th scope="col" data-numeric="">Attended</th></tr></thead>
          <tbody>
            {people.map((p, r) => {
              const got = sessions.filter((s) => ['present', 'late'].includes(value[key(p.id, s.id)] ?? '')).length;
              return (
                <tr key={p.id}><th scope="row">{p.name}</th>
                  {sessions.map((s, c) => { const m = value[key(p.id, s.id)] ?? null, info = MARKS.find((x) => x.v === m); return (
                    <td key={s.id} role="gridcell" data-cell={`${r}-${c}`} tabIndex={cur.r === r && cur.c === c ? 0 : -1} className="aui-attend__cell" data-mark={m ?? undefined} aria-label={`${p.name}, ${s.label}: ${info?.label ?? 'not marked'}`}
                      onClick={(e) => { setCur({ r, c }); set(r, c, cycle(m), e); }}>
                      <span aria-hidden="true">{info?.short ?? '·'}</span>
                    </td>
                  ); })}
                  <td className="aui-num" data-numeric="">{got}/{sessions.length}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p id="aui-attend-help" className="aui-attend__legend">{MARKS.map((m) => <span key={m.v} data-mark={m.v}><b>{m.short}</b> {m.label}</span>)}<span className="aui-muted">Arrow keys move · P A L E set · Space cycles · Delete clears</span></p>
    </div>
  );
}

// ── Kanban parts ────────────────────────────────────────────────────────────
/** A column of a board (title, count, WIP limit) for custom boards; KanbanBoard uses the same look. */
export const KanbanColumn = ({ title, count, limit, children }: { title: string; count: number; limit?: number; children: ReactNode }) => {
  const over = limit !== undefined && count > limit;
  return (
    <section className="aui-kanban__col" aria-label={`${title}, ${count} cards`}>
      <header className="aui-kanban__head"><h3>{title}</h3><span className="aui-badge" data-tone={over ? 'warning' : 'neutral'} data-size="sm">{count}{limit !== undefined && ` / ${limit}`}</span>{over && <span className="aui-vh">Over the limit of {limit}</span>}</header>
      <ul className="aui-kanban__list">{children}</ul>
    </section>
  );
};
/** A board card: title, tags, meta. Pass onOpen to make it a button. */
export const KanbanCard = ({ title, tags, meta, onOpen }: { title: ReactNode; tags?: ReactNode; meta?: ReactNode; onOpen?: () => void }) => {
  const body = <><p className="aui-kanban__title">{title}</p>{tags && <div className="aui-kanban__tags">{tags}</div>}{meta && <div className="aui-kanban__meta">{meta}</div>}</>;
  return <li>{onOpen ? <button type="button" className="aui-kanban__card aui-kanban__card--btn" onClick={onOpen}>{body}</button> : <div className="aui-kanban__card">{body}</div>}</li>;
};

// ── Chart parts and analytics compositions ──────────────────────────────────
/** The chart tooltip box, for custom charts: a title and labelled values with series swatches. */
export const ChartTooltip = ({ title, rows, x, y, flip }: { title: ReactNode; rows: { label: ReactNode; value: ReactNode; series?: number }[]; x?: number; y?: number; flip?: boolean }) => (
  <div className="aui-chart__tip" role="status" data-flip={flip || undefined} style={x !== undefined ? { left: x, top: y } : { position: 'static', translate: 'none' }}>
    <strong>{title}</strong>{rows.map((r, i) => <span key={i}>{r.series !== undefined && <i className="aui-legend__sw" style={{ background: `var(--aui-c-data-${(r.series % 8) + 1})` }} />}{r.label}<b className="aui-num" style={{ marginLeft: 'auto' }}>{r.value}</b></span>)}
  </div>
);
/** Controls row for a chart: time range, comparison and an optional extra action. */
export function ChartControls({ range, onRange, ranges = ['7d', '30d', '90d', '12m'], compare, onCompare, extra }: { range: string; onRange: (r: string) => void; ranges?: string[]; compare?: boolean; onCompare?: (c: boolean) => void; extra?: ReactNode }) {
  return (
    <div className="aui-chartctl" role="group" aria-label="Chart controls">
      <SegmentedControl label="Time range" size="sm" value={range} onValueChange={onRange} options={ranges.map((r) => ({ value: r, label: r }))} />
      {onCompare && <Switch label="Compare with previous period" size="sm" checked={!!compare} onCheckedChange={onCompare} />}
      {extra}
    </div>
  );
}
/** Filters for analytics views: date range, segment and comparison. */
export function MetricFilter({ range, onRange, segments, segment, onSegment, compare, onCompare }: { range: DateRange; onRange: (r: DateRange) => void; segments: { value: string; label: string }[]; segment: string; onSegment: (s: string) => void; compare?: boolean; onCompare?: (c: boolean) => void }) {
  return (
    <div className="aui-metricfilter" role="group" aria-label="Filters">
      <DateRangePicker label="Date range" value={range} onValueChange={onRange} />
      <NativeSelect label="Segment" value={segment} onChange={(e) => onSegment(e.target.value)} options={segments} />
      {onCompare && <Switch label="Compare to previous period" checked={!!compare} onCheckedChange={onCompare} />}
    </div>
  );
}
/** Report heading, KPI row and a grid of charts — the frame of an analytics page. */
export const AnalyticsDashboard = ({ title, period, actions, kpis, children }: { title: ReactNode; period?: ReactNode; actions?: ReactNode; kpis: React.ComponentProps<typeof StatCard>[]; children?: ReactNode }) => (
  <section className="aui-analytics" aria-label={typeof title === 'string' ? title : 'Analytics'}>
    <ReportHeader title={title} period={period} actions={actions} />
    <KpiGrid min="200px">{kpis.map((k, i) => <StatCard key={i} {...k} />)}</KpiGrid>
    {children && <div className="aui-analytics__charts">{children}</div>}
  </section>
);
/** A report section: heading, the finding in one sentence, the chart, and notes. */
export const ReportSection = ({ title, finding, children, notes, id }: { title: ReactNode; finding: ReactNode; children: ReactNode; notes?: ReactNode; id?: string }) => (
  <ContentSection id={id} title={title} container={false} pad={0} className="aui-reportsec">
    <p className="aui-reportsec__finding">{finding}</p>
    {children}
    {notes && <p className="aui-muted aui-reportsec__notes">{notes}</p>}
  </ContentSection>
);

// ── Student roster ──────────────────────────────────────────────────────────
export interface Student { id: string; name: string; studentId: string; program: string; attendance: number; status: 'active' | 'on-leave' | 'withdrawn'; email?: string }
/** A class roster: search, attendance with a warning below the threshold, status, and email. */
export function StudentRoster({ students, caption = 'Roster', lowAttendance = 0.8 }: { students: Student[]; caption?: ReactNode; lowAttendance?: number }) {
  const [q, setQ] = useState('');
  const rows = students.filter((s) => (s.name + s.studentId + s.program).toLowerCase().includes(q.trim().toLowerCase()));
  const st: Record<Student['status'], { k: StatusKind; l: string }> = { active: { k: 'active', l: 'Active' }, 'on-leave': { k: 'warning', l: 'On leave' }, withdrawn: { k: 'inactive', l: 'Withdrawn' } };
  return (
    <DataTable caption={caption} rows={rows} getRowId={(s) => s.id} selectable columnMenu={false}
      toolbar={<TextField label="Search students" hideLabel size="sm" type="search" placeholder="Search by name, ID or program" value={q} onChange={(e) => setQ(e.target.value)} leadingIcon={<G.Search />} />}
      columns={[
        { id: 'name', header: 'Name', isRowHeader: true, cell: (s) => s.name, sortValue: (s) => s.name },
        { id: 'sid', header: 'Student ID', cell: (s) => <span className="aui-num">{s.studentId}</span> },
        { id: 'program', header: 'Program', cell: (s) => s.program, sortValue: (s) => s.program },
        { id: 'att', header: 'Attendance', numeric: true, sortValue: (s) => s.attendance, cell: (s) => <span className={cx('aui-num', s.attendance < lowAttendance && 'aui-roster__low')}>{Math.round(s.attendance * 100)}%{s.attendance < lowAttendance && <span className="aui-vh"> (below {Math.round(lowAttendance * 100)}%)</span>}</span> },
        { id: 'status', header: 'Status', cell: (s) => <StatusBadge status={st[s.status].k}>{st[s.status].l}</StatusBadge> },
        { id: 'mail', header: <span className="aui-vh">Contact</span>, cell: (s) => (s.email ? <IconButton label={`Email ${s.name}`} icon={<G.External />} size="xs" variant="ghost" tone="neutral" href={`mailto:${s.email}`} /> : null) },
      ]} />
  );
}

