'use client';
import { useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { contrast, mix } from '../core/theme/color';
import type { ResolvedTheme } from '../core/theme/resolve';
import { cx, useWidth } from '../react/hooks';
import * as G from '../react/glyphs';
import { useTheme } from '../react/theme';
import { DeltaText, type Delta } from './surfaces';
import { treemapLayout } from '../core/utils/treemap';
import { TravelDot, cssId } from '../react/trend';

/** "Nice" tick generation (1/2/5 × 10^n). Bar charts always include zero. */
export function niceTicks(min: number, max: number, count = 5, includeZero = false) {
  if (includeZero) { min = Math.min(0, min); max = Math.max(0, max); }
  if (min === max) { max = min + 1; }
  const raw = (max - min) / count, mag = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / mag;
  const step = (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * mag;
  const lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step;
  const ticks: number[] = []; for (let v = lo; v <= hi + step / 2; v += step) ticks.push(+v.toFixed(10));
  return { ticks, lo, hi };
}
const fmtDefault = (v: number) => new Intl.NumberFormat(undefined, { notation: Math.abs(v) >= 10000 ? 'compact' : 'standard', maximumFractionDigits: 1 }).format(v);
export interface Series { id: string; label: string; values: number[]; color?: string }
const colorOf = (s: Series, i: number) => s.color ?? `var(--aui-c-data-${(i % 8) + 1})`;
/** Fills (bars, slices, areas) use the palette's own colour, edged in the 3:1 `data` colour, so yellow stays yellow. */
const fillOf = (s: { color?: string }, i: number) => s.color ?? `var(--aui-c-data-${(i % 8) + 1}-fill, var(--aui-c-data-${(i % 8) + 1}))`;
/** A rectangle with only the chosen corners rounded (top-left, top-right, bottom-right, bottom-left). */
function roundRect(x: number, y: number, w: number, h: number, r: number, [tl, tr, br, bl]: boolean[]) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  const a = tl ? r : 0, b = tr ? r : 0, c = br ? r : 0, d = bl ? r : 0;
  return `M${x + a},${y}H${x + w - b}${b ? `A${b},${b} 0 0 1 ${x + w},${y + b}` : ''}V${y + h - c}${c ? `A${c},${c} 0 0 1 ${x + w - c},${y + h}` : ''}H${x + d}${d ? `A${d},${d} 0 0 1 ${x},${y + h - d}` : ''}V${y + a}${a ? `A${a},${a} 0 0 1 ${x + a},${y}` : ''}Z`;
}

// ── Container, legend, data table ──────────────────────────────────────────
export interface ChartContainerProps { title: ReactNode; description?: ReactNode; children: ReactNode; table?: { columns: string[]; rows: (string | number)[][] }; actions?: ReactNode; legend?: ReactNode; className?: string; summary?: string }
/**
 * Figure wrapper: title, description, legend, the chart (role=img with a text summary), and a toggle to
 * show the same data as a table — the accessible equivalent, never a screenshot.
 */
export function ChartContainer({ title, description, children, table, actions, legend, className, summary }: ChartContainerProps) {
  const [showTable, setShowTable] = useState(false);
  const id = useId();
  const tl = showTable ? 'Show chart' : 'Show table';
  return (
    <figure className={cx('aui-chart', className)} aria-labelledby={id}>
      <figcaption className="aui-chart__head"><div><p id={id} className="aui-chart__title">{title}</p>{description && <p className="aui-chart__desc">{description}</p>}</div>
        <div className="aui-chart__actions">{actions}{table && <button type="button" className="aui-chart__tbtn" aria-pressed={showTable} title={tl} onClick={() => setShowTable(!showTable)}><G.Table size={16} /><span className="aui-vh">{tl}</span></button>}</div></figcaption>
      {legend}
      {showTable && table ? (
        <div className="aui-tablewrap" tabIndex={0} role="region" aria-label={`${typeof title === 'string' ? title : 'Chart'} data`}>
          <table className="aui-table"><thead><tr>{table.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead><tbody>{table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j} className="aui-num" data-align="end">{typeof c === 'number' ? fmtDefault(c) : c}</td>)}</tr>)}</tbody></table>
        </div>
      ) : <div className="aui-chart__body" role="group" aria-label={summary ?? (typeof title === 'string' ? title : 'Chart')}>{children}</div>}
    </figure>
  );
}

/** Interactive legend: each series is a toggle button (aria-pressed); at least one series stays visible. */
export function ChartLegend({ series, hidden = [], onToggle, values }: { series: Series[]; hidden?: string[]; onToggle?: (id: string) => void; /** A figure per series shown after its name (bar charts show each total). */ values?: ReactNode[] }) {
  return (
    <ul className="aui-legend" aria-label="Legend">
      {series.map((s, i) => {
        const off = hidden.includes(s.id);
        const sw = <span className="aui-legend__sw" style={{ background: fillOf(s, i), borderColor: colorOf(s, i) }} aria-hidden="true" />;
        const v = values?.[i] != null && <b className="aui-legend__val aui-num">{values[i]}</b>;
        return <li key={s.id}>{onToggle ? <button type="button" aria-pressed={!off} data-off={off || undefined} disabled={!off && hidden.length === series.length - 1} onClick={() => onToggle(s.id)}>{sw}{s.label}{v}</button> : <span>{sw}{s.label}{v}</span>}</li>;
      })}
    </ul>
  );
}
function useSeriesToggle(series: Series[]) {
  const [hidden, setHidden] = useState<string[]>([]);
  return { hidden, visible: series.map((s, i) => ({ s, i })).filter(({ s }) => !hidden.includes(s.id)), toggle: (id: string) => setHidden(hidden.includes(id) ? hidden.filter((h) => h !== id) : [...hidden, id]) };
}
const tableOf = (labels: string[], series: Series[]) => ({ columns: ['', ...series.map((s) => s.label)], rows: labels.map((l, i) => [l, ...series.map((s) => s.values[i])]) });

// ── Line / area ────────────────────────────────────────────────────────────
export interface CartesianProps { title: ReactNode; description?: ReactNode; labels: string[]; series: Series[]; height?: number; format?: (v: number) => string; area?: boolean; stacked?: boolean; includeZero?: boolean; summary?: string; goal?: { value: number; label: string }; /** Width the chart is drawn at before it can measure itself (server render, no JavaScript). Default 600; give the width it will mostly have. */ ssrWidth?: number }
/**
 * Line/area chart. Keyboard: focus the plot and use ←/→ to step through points; the tooltip reads the
 * values. The y-axis is labelled; when it does not start at zero this is stated in the axis.
 * The first visible series is the main line (thick, with a faded fill and a dot that travels while it draws);
 * the others are thinner comparison lines.
 */
export function LineChart({ title, description, labels, series, height = 240, format = fmtDefault, area, includeZero = !!area, summary, goal, ssrWidth = 600 }: CartesianProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const w = Math.max(280, useWidth(wrap) || ssrWidth);
  const gid = 'aui-g' + cssId(useId());
  const { hidden, visible, toggle } = useSeriesToggle(series);
  const [hover, setHover] = useState<number | null>(null);
  const vals = visible.flatMap(({ s }) => s.values).concat(goal ? [goal.value] : []);
  const { ticks, lo, hi } = niceTicks(Math.min(...vals), Math.max(...vals), 4, includeZero);
  const pad = { l: 48, r: 16, t: 12, b: 28 }, iw = w - pad.l - pad.r, ih = height - pad.t - pad.b;
  const x = (i: number) => pad.l + (labels.length < 2 ? iw / 2 : (i / (labels.length - 1)) * iw), y = (v: number) => pad.t + ih - ((v - lo) / (hi - lo || 1)) * ih;
  const every = Math.ceil(labels.length / Math.max(2, Math.floor(iw / 72)));
  const main = visible[0];
  const floor = y(Math.max(lo, 0));
  return (
    <ChartContainer title={title} description={description} table={tableOf(labels, series)} summary={summary} legend={series.length > 1 ? <ChartLegend series={series} hidden={hidden} onToggle={toggle} /> : undefined}>
      <div ref={wrap} className="aui-chart__plot" tabIndex={0} role="group" aria-roledescription="interactive chart" aria-label="Data points. Use the left and right arrow keys to read values."
        onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); setHover(Math.min(labels.length - 1, (hover ?? -1) + 1)); } else if (e.key === 'ArrowLeft') { e.preventDefault(); setHover(Math.max(0, (hover ?? labels.length) - 1)); } else if (e.key === 'Escape') setHover(null); }}
        onBlur={() => setHover(null)} onPointerLeave={() => setHover(null)}
        onPointerMove={(e) => { const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); const px = ((e.clientX - r.left) / r.width) * w; setHover(Math.max(0, Math.min(labels.length - 1, Math.round(((px - pad.l) / iw) * (labels.length - 1))))); }}>
        <svg viewBox={`0 0 ${w} ${height}`} width="100%" height={height} aria-hidden="true" className="aui-chart__svg">
          {ticks.map((t) => <g key={t}><line x1={pad.l} x2={w - pad.r} y1={y(t)} y2={y(t)} className="aui-chart__grid" data-zero={t === 0 || undefined} /><text x={pad.l - 8} y={y(t)} className="aui-chart__tick" textAnchor="end" dominantBaseline="middle">{format(t)}</text></g>)}
          {labels.map((l, i) => i % every === 0 && <text key={i} x={x(i)} y={height - 8} className="aui-chart__tick" textAnchor="middle">{l}</text>)}
          {goal && <g><line x1={pad.l} x2={w - pad.r} y1={y(goal.value)} y2={y(goal.value)} className="aui-chart__goal" /><text x={pad.l + 6} y={y(goal.value) - 6} textAnchor="start" className="aui-chart__tick">{goal.label}</text></g>}
          {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={pad.t + ih} className="aui-chart__cursor" />}
        </svg>
        <svg viewBox={`0 0 ${w} ${height}`} width="100%" height={height} aria-hidden="true" className="aui-chart__svg aui-chart__series aui-wipe">
          <defs>{visible.map(({ s, i }) => <linearGradient key={s.id} id={`${gid}-${i}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: fillOf(s, i), stopOpacity: 0.4 }} /><stop offset="1" style={{ stopColor: fillOf(s, i), stopOpacity: 0.03 }} /></linearGradient>)}</defs>
          {[...visible].reverse().map(({ s, i }) => {
            const pts = s.values.map((v, k) => `${x(k)},${y(v)}`).join(' ');
            const isMain = s === main.s;
            return (
              <g key={s.id} style={{ ['--c' as any]: colorOf(s, i) }} data-main={isMain || undefined}>
                {(area || isMain) && <polygon points={`${x(0)},${floor} ${pts} ${x(s.values.length - 1)},${floor}`} className="aui-chart__area" fill={`url(#${gid}-${i})`} />}
                <polyline points={pts} className="aui-chart__line" />
                {hover !== null && <circle cx={x(hover)} cy={y(s.values[hover])} r={isMain ? 5.5 : 4.5} className="aui-chart__dot" />}
              </g>
            );
          })}
        </svg>
        {main && <TravelDot points={main.s.values.map((v, k) => [x(k) / w, y(v) / height])} color={colorOf(main.s, main.i)} />}
        {main && main.s.values.length > 0 && <span className="aui-chart__endval aui-num" aria-hidden="true" style={{ left: `${(x(main.s.values.length - 1) / w) * 100}%`, top: `${(y(main.s.values[main.s.values.length - 1]) / height) * 100}%` }}>{format(main.s.values[main.s.values.length - 1])}</span>}
        {hover !== null && (
          <div className="aui-chart__tip" role="status" style={{ left: `${(x(hover) / w) * 100}%` }} data-flip={x(hover) > w * 0.66 || undefined}>
            <strong>{labels[hover]}</strong>
            {visible.map(({ s, i }) => <span key={s.id}><span className="aui-legend__sw" style={{ background: fillOf(s, i), borderColor: colorOf(s, i) }} aria-hidden="true" />{s.label}: <b className="aui-num">{format(s.values[hover])}</b></span>)}
          </div>
        )}
      </div>
    </ChartContainer>
  );
}
export const AreaChart = (p: CartesianProps) => <LineChart area {...p} />;
export const UsageGraph = LineChart; export const SpendingChart = LineChart;

/**
 * Bar/column chart (grouped or stacked, vertical or horizontal). Zero baseline is always included. Bars have
 * rounded ends, grow in one after another, and with more than one series the legend shows each series' total.
 */
export function BarChart({ title, description, labels, series, height = 260, format = fmtDefault, stacked, horizontal, summary, ssrWidth = 600 }: CartesianProps & { horizontal?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const w = Math.max(280, useWidth(wrap) || ssrWidth);
  const { hidden, visible, toggle } = useSeriesToggle(series);
  const [hover, setHover] = useState<number | null>(null);
  const sums = labels.map((_, k) => visible.reduce((a, { s }) => a + Math.max(0, s.values[k]), 0));
  const vals = stacked ? sums : visible.flatMap(({ s }) => s.values);
  const { ticks, lo, hi } = niceTicks(Math.min(0, ...vals), Math.max(0, ...vals), 4, true);
  const H = horizontal ? Math.max(height, labels.length * (stacked ? 34 : 18 * visible.length + 16) + 40) : height;
  const pad = horizontal ? { l: 96, r: 24, t: 8, b: 28 } : { l: 48, r: 12, t: 12, b: 28 };
  const iw = w - pad.l - pad.r, ih = H - pad.t - pad.b;
  const band = (horizontal ? ih : iw) / labels.length, inner = band * (stacked || visible.length < 2 ? 0.56 : 0.72), gw = stacked ? inner : inner / visible.length;
  // Under the bars, a label every `every` bars, so neighbours never print over each other on a narrow chart (a histogram's
  // twelve "39 min" labels did on a phone). The table and the arrow keys still give every value.
  const every = horizontal ? 1 : Math.ceil(labels.length / Math.max(2, Math.floor(iw / Math.max(28, Math.max(...labels.map((l) => String(l).length)) * 6.2 + 8))));
  const gap = stacked || visible.length < 2 ? 0 : Math.min(4, gw * 0.18);
  const v2 = (v: number) => ((v - lo) / (hi - lo || 1)) * (horizontal ? iw : ih);
  const totals = series.map((s) => format(s.values.reduce((a, v) => a + v, 0)));
  const lastVisible = visible[visible.length - 1]?.s.id;
  return (
    <ChartContainer title={title} description={description} table={tableOf(labels, series)} summary={summary} legend={series.length > 1 ? <ChartLegend series={series} hidden={hidden} onToggle={toggle} values={totals} /> : undefined}>
      <div ref={wrap} className="aui-chart__plot" tabIndex={0} role="group" aria-roledescription="interactive chart" aria-label={`Categories. Use the ${horizontal ? 'up and down' : 'left and right'} arrow keys to read values.`} onBlur={() => setHover(null)} onPointerLeave={() => setHover(null)}
        onKeyDown={(e) => { const nxt = horizontal ? 'ArrowDown' : 'ArrowRight', prv = horizontal ? 'ArrowUp' : 'ArrowLeft'; if (e.key === nxt) { e.preventDefault(); setHover(Math.min(labels.length - 1, (hover ?? -1) + 1)); } else if (e.key === prv) { e.preventDefault(); setHover(Math.max(0, (hover ?? labels.length) - 1)); } }}>
        <svg viewBox={`0 0 ${w} ${H}`} width="100%" height={H} aria-hidden="true" className="aui-chart__svg" data-horizontal={horizontal || undefined}>
          {ticks.map((t) => horizontal
            ? <g key={t}><line y1={pad.t} y2={pad.t + ih} x1={pad.l + v2(t)} x2={pad.l + v2(t)} className="aui-chart__grid" data-zero={t === 0 || undefined} /><text y={H - 8} x={pad.l + v2(t)} className="aui-chart__tick" textAnchor="middle">{format(t)}</text></g>
            : <g key={t}><line x1={pad.l} x2={w - pad.r} y1={pad.t + ih - v2(t)} y2={pad.t + ih - v2(t)} className="aui-chart__grid" data-zero={t === 0 || undefined} /><text x={pad.l - 8} y={pad.t + ih - v2(t)} className="aui-chart__tick" textAnchor="end" dominantBaseline="middle">{format(t)}</text></g>)}
          {labels.map((l, k) => {
            const b0 = (horizontal ? pad.t : pad.l) + k * band + (band - inner) / 2;
            let acc = 0;
            return (
              <g key={k} onPointerEnter={() => setHover(k)} data-active={hover === k || undefined}>
                <rect x={horizontal ? pad.l : pad.l + k * band} y={horizontal ? pad.t + k * band : pad.t} width={horizontal ? iw : band} height={horizontal ? band : ih} className="aui-chart__hit" />
                {horizontal ? <text x={pad.l - 8} y={b0 + inner / 2} className="aui-chart__tick" textAnchor="end" dominantBaseline="middle">{l}</text> : k % every === 0 && <text x={b0 + inner / 2} y={H - 8} className="aui-chart__tick" textAnchor="middle">{l}</text>}
                {visible.map(({ s, i }, j) => {
                  const v = s.values[k]; const len = Math.abs(v2(v) - v2(0)); const start = stacked ? acc : 0; if (stacked) acc += len;
                  const off = stacked ? 0 : j * gw;
                  const r = horizontal
                    ? { x: pad.l + v2(Math.min(0, v)) + start, y: b0 + off, width: len, height: gw - gap }
                    : { x: b0 + off, y: pad.t + ih - v2(Math.max(0, v)) - start, width: gw - gap, height: len };
                  const round = !stacked || s.id === lastVisible;
                  const neg = v < 0;
                  const corners = !round ? [false, false, false, false] : horizontal ? (neg ? [true, false, false, true] : [false, true, true, false]) : (neg ? [false, false, true, true] : [true, true, false, false]);
                  return <path key={s.id} d={roundRect(r.x, r.y, Math.max(0, r.width), Math.max(0, r.height), 6, corners)} className="aui-chart__bar" data-best={visible.length === 1 && v > 0 && v === Math.max(...s.values) ? '' : undefined} style={{ fill: fillOf(s, i), stroke: colorOf(s, i), ['--d' as any]: `${k * 70 + j * 35}ms` }} />;
                })}
              </g>
            );
          })}
        </svg>
        {hover !== null && <div className="aui-chart__tip" role="status" style={horizontal ? { left: '60%', top: `${((pad.t + hover * band) / H) * 100}%` } : { left: `${((pad.l + (hover + 0.5) * band) / w) * 100}%` }} data-flip={!horizontal && hover > labels.length * 0.66 || undefined}>
          <strong>{labels[hover]}</strong>{visible.map(({ s, i }) => <span key={s.id}><span className="aui-legend__sw" style={{ background: fillOf(s, i), borderColor: colorOf(s, i) }} aria-hidden="true" />{s.label}: <b className="aui-num">{format(s.values[hover])}</b></span>)}{stacked && visible.length > 1 && <span>Total: <b className="aui-num">{format(sums[hover])}</b></span>}
        </div>}
      </div>
    </ChartContainer>
  );
}
export const ColumnChart = BarChart;
export const StackedBarChart = (p: CartesianProps & { horizontal?: boolean }) => <BarChart stacked {...p} />;
export const GroupedBarChart = BarChart;
export const HorizontalBarChart = (p: CartesianProps) => <BarChart horizontal {...p} />;
export function Histogram({ title, values, bins = 10, format = fmtDefault, ...p }: Omit<CartesianProps, 'labels' | 'series'> & { values: number[]; bins?: number }) {
  const min = Math.min(...values), max = Math.max(...values), step = (max - min) / bins || 1;
  const counts = Array.from({ length: bins }, (_, i) => values.filter((v) => v >= min + i * step && (i === bins - 1 ? v <= max : v < min + (i + 1) * step)).length);
  return <BarChart title={title} {...p} labels={counts.map((_, i) => format(min + i * step))} series={[{ id: 'n', label: 'Count', values: counts }]} />;
}

/**
 * Donut/pie: slices with small gaps, values and percentages in the legend below (not colour alone), the total in the
 * middle. The ring's hole is 66 % of its width unless `thickness` says otherwise.
 */
export function DonutChart({ title, description, data, size = 200, thickness, format = fmtDefault, centerLabel, pie }: { title: ReactNode; description?: ReactNode; data: { label: string; value: number; color?: string }[]; size?: number; thickness?: number; format?: (v: number) => string; centerLabel?: ReactNode; pie?: boolean }) {
  const total = data.reduce((a, d) => a + d.value, 0) || 1;
  const [hover, setHover] = useState<number | null>(null);
  const c = size / 2, r = size / 2 - 4, ri = pie ? 0 : Math.max(0, r - (thickness ?? r * 0.34));
  const many = data.filter((d) => d.value > 0).length > 1;
  const gap = !pie && many ? 3 : 0;
  const p = (rr: number, a: number) => `${+(c + rr * Math.cos(a)).toFixed(2)},${+(c + rr * Math.sin(a)).toFixed(2)}`;
  let a0 = -Math.PI / 2;
  const arcs = data.map((d, i) => {
    const span = (d.value / total) * Math.PI * 2, a1 = a0 + span;
    const to = Math.min(gap / 2 / r, span / 3), ti = ri ? Math.min(gap / 2 / ri, span / 3) : 0;
    const big = span - 2 * to > Math.PI ? 1 : 0;
    const path = d.value / total >= 0.9999 ? `M${p(r, 0)}A${r},${r} 0 1 1 ${p(r, Math.PI)}A${r},${r} 0 1 1 ${p(r, 0)}` + (ri ? `M${p(ri, 0)}A${ri},${ri} 0 1 0 ${p(ri, Math.PI)}A${ri},${ri} 0 1 0 ${p(ri, 0)}` : '')
      : `M${p(r, a0 + to)}A${r},${r} 0 ${big} 1 ${p(r, a1 - to)}` + (ri ? `L${p(ri, a1 - ti)}A${ri},${ri} 0 ${big} 0 ${p(ri, a0 + ti)}Z` : `L${c},${c}Z`);
    a0 = a1;
    return { d, path, color: d.color ?? `var(--aui-c-data-${(i % 8) + 1})`, fill: fillOf(d, i) };
  });
  const fs = Math.round(Math.min(40, ri * 0.62));
  return (
    <ChartContainer title={title} description={description} table={{ columns: ['Segment', 'Value', 'Share'], rows: data.map((d) => [d.label, d.value, `${((d.value / total) * 100).toFixed(1)}%`]) }}>
      <div className="aui-donut" data-pie={pie || undefined}>
        <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden="true" className="aui-chart__svg" onPointerLeave={() => setHover(null)}>
          {arcs.map((a, i) => <path key={i} d={a.path} fill={a.fill} fillRule="evenodd" className="aui-donut__slice" style={{ stroke: pie ? undefined : a.color, ['--d' as any]: `${i * 90}ms` }} data-dim={hover !== null && hover !== i || undefined} onPointerEnter={() => setHover(i)} />)}
          {!pie && <text x="50%" y={centerLabel ? '46%' : '50%'} textAnchor="middle" dominantBaseline="middle" className="aui-donut__center" style={{ fontSize: fs }}>{hover !== null ? `${((data[hover].value / total) * 100).toFixed(0)}%` : format(total)}</text>}
          {!pie && centerLabel && <text x="50%" y={`${50 + Math.max(10, (fs / size) * 100 * 0.75)}%`} textAnchor="middle" dominantBaseline="middle" className="aui-donut__caption">{hover !== null ? data[hover].label : centerLabel}</text>}
        </svg>
        <ul className="aui-donut__legend">{arcs.map((a, i) => <li key={i} data-active={hover === i || undefined} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)}><span className="aui-legend__sw" style={{ background: a.fill, borderColor: a.color }} aria-hidden="true" /><span>{a.d.label}</span><span className="aui-num">{format(a.d.value)}</span><span className="aui-num aui-muted">{((a.d.value / total) * 100).toFixed(0)}%</span></li>)}</ul>
        {centerLabel && <p className="aui-vh">{centerLabel}</p>}
      </div>
    </ChartContainer>
  );
}
export const PieChart = (p: React.ComponentProps<typeof DonutChart>) => <DonutChart pie {...p} />;
export const RadialChart = DonutChart;

/** Inline trend line for cards and tables; decorative unless given a label (then role=img with min/max/last). */
export function Sparkline({ values, width: fallback = 120, height = 36, label, area = true, tone = 'brand' }: { values: number[]; width?: number; height?: number; label?: string; area?: boolean; tone?: 'brand' | 'success' | 'danger' | 'neutral' }) {
  // Drawn at its measured width so strokes, dashes and the end dot are never stretched.
  const ref = useRef<SVGSVGElement>(null);
  const width = Math.max(24, useWidth(ref as any) || fallback);
  const min = Math.min(...values), max = Math.max(...values), x = (i: number) => (i / Math.max(1, values.length - 1)) * (width - 4) + 2, y = (v: number) => height - 3 - ((v - min) / (max - min || 1)) * (height - 6);
  const pts = values.map((v, i) => `${x(i)},${y(v)}`).join(' ');
  return (
    <svg ref={ref} viewBox={`0 0 ${width} ${height}`} width="100%" height={height} className="aui-sparkline" data-tone={tone} role={label ? 'img' : undefined} aria-label={label ? `${label}: from ${fmtDefault(values[0])} to ${fmtDefault(values[values.length - 1])}, low ${fmtDefault(min)}, high ${fmtDefault(max)}` : undefined} aria-hidden={label ? undefined : true}>
      {area && <polygon points={`${x(0)},${height} ${pts} ${x(values.length - 1)},${height}`} className="aui-sparkline__area" />}
      <polyline points={pts} className="aui-sparkline__line" pathLength={1} />
      <circle cx={x(values.length - 1)} cy={y(values[values.length - 1])} r={2.5} className="aui-sparkline__end" />
    </svg>
  );
}
/** Scatter / bubble plot with labelled axes; points are listed in the data table view. */
export function ScatterPlot({ title, description, points, xLabel, yLabel, height = 260, bubble }: { title: ReactNode; description?: ReactNode; points: { x: number; y: number; r?: number; label: string; group?: number }[]; xLabel: string; yLabel: string; height?: number; bubble?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null); const w = Math.max(280, useWidth(wrap) || 600);
  const [hover, setHover] = useState<number | null>(null);
  const X = niceTicks(Math.min(...points.map((p) => p.x)), Math.max(...points.map((p) => p.x)), 5), Y = niceTicks(Math.min(...points.map((p) => p.y)), Math.max(...points.map((p) => p.y)), 4);
  const pad = { l: 52, r: 16, t: 12, b: 44 }, iw = w - pad.l - pad.r, ih = height - pad.t - pad.b;
  const sx = (v: number) => pad.l + ((v - X.lo) / (X.hi - X.lo || 1)) * iw, sy = (v: number) => pad.t + ih - ((v - Y.lo) / (Y.hi - Y.lo || 1)) * ih;
  const rmax = Math.max(1, ...points.map((p) => p.r ?? 1));
  return (
    <ChartContainer title={title} description={description} table={{ columns: ['Point', xLabel, yLabel, ...(bubble ? ['Size'] : [])], rows: points.map((p) => [p.label, p.x, p.y, ...(bubble ? [p.r ?? 0] : [])]) }}>
      <div ref={wrap} className="aui-chart__plot">
        <svg viewBox={`0 0 ${w} ${height}`} width="100%" height={height} aria-hidden="true" className="aui-chart__svg">
          {Y.ticks.map((t) => <g key={t}><line x1={pad.l} x2={w - pad.r} y1={sy(t)} y2={sy(t)} className="aui-chart__grid" /><text x={pad.l - 8} y={sy(t)} className="aui-chart__tick" textAnchor="end" dominantBaseline="middle">{fmtDefault(t)}</text></g>)}
          {X.ticks.map((t) => <text key={t} x={sx(t)} y={height - 26} className="aui-chart__tick" textAnchor="middle">{fmtDefault(t)}</text>)}
          <text x={pad.l + iw / 2} y={height - 6} textAnchor="middle" className="aui-chart__axislabel">{xLabel}</text>
          <text x={12} y={pad.t + ih / 2} textAnchor="middle" className="aui-chart__axislabel" transform={`rotate(-90 12 ${pad.t + ih / 2})`}>{yLabel}</text>
          {points.map((p, i) => <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={bubble ? 4 + ((p.r ?? 1) / rmax) * 18 : 5} className="aui-chart__point" style={{ fill: `var(--aui-c-data-${((p.group ?? 0) % 8) + 1})` }} data-dim={hover !== null && hover !== i || undefined} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)} />)}
        </svg>
        {hover !== null && <div className="aui-chart__tip" style={{ left: `${(sx(points[hover].x) / w) * 100}%`, top: `${(sy(points[hover].y) / height) * 100 - 6}%` }}><strong>{points[hover].label}</strong><span>{xLabel}: <b className="aui-num">{fmtDefault(points[hover].x)}</b></span><span>{yLabel}: <b className="aui-num">{fmtDefault(points[hover].y)}</b></span></div>}
      </div>
    </ChartContainer>
  );
}
export const BubbleChart = (p: React.ComponentProps<typeof ScatterPlot>) => <ScatterPlot bubble {...p} />;
/** Heatmap grid (rows × columns) with a sequential ramp from the brand colour; every cell carries its value text. */
/**
 * Tiles with computed fills (heatmap cells, treemap tiles) pick whichever ink has more contrast
 * against the actual fill, separately for light and dark mode. Values are token references, never colours.
 * In `press-it` a label sits straight on its tile, never on a chip: the fill's mix is nudged, as little as
 * needed, until one ink reaches 4.5:1 (`--p-l` / `--p-d`). Nearest first, so a heatmap's ramp keeps its order.
 * Other packs keep their fill and fall back to the surface-coloured chip, as before.
 */
type Roles = ResolvedTheme['roles']['light'];
function useInk() {
  const th = useTheme()?.theme;
  const nudge = th?.config.style === 'press-it';
  return (from: (roles: Roles) => string, to: (roles: Roles) => string, p: number): { style: React.CSSProperties; chip?: true } => {
    if (!th) return { style: {} };
    let chip = false;
    const pick = (m: 'light' | 'dark') => {
      const a = from(th.roles[m]), b = to(th.roles[m]), v = th[m];
      const test = (q: number) => { const bg = mix(a, b, q); const d = contrast(v['--aui-c-on-dark'], bg), l = contrast(v['--aui-c-on-light'], bg); return { q, ok: Math.max(d, l) >= 4.5, ink: d >= l ? 'var(--aui-c-on-dark)' : 'var(--aui-c-on-light)' }; };
      const at = test(p);
      if (at.ok || !nudge) { if (!at.ok) chip = true; return at; }
      for (let n = 1; n <= 50; n++) for (const q of [p - n * 0.02, p + n * 0.02]) { if (q < 0 || q > 1) continue; const r = test(q); if (r.ok) return r; }
      chip = true; return at;
    };
    const L = pick('light'), D = pick('dark');
    const style = { ['--ink-l' as any]: L.ink, ['--ink-d' as any]: D.ink, ...(nudge ? { ['--p-l' as any]: `${(L.q * 100).toFixed(1)}%`, ['--p-d' as any]: `${(D.q * 100).toFixed(1)}%` } : {}) };
    return chip ? { style, chip: true } : { style };
  };
}
export function Heatmap({ title, description, rows, columns, values, format = fmtDefault }: { title: ReactNode; description?: ReactNode; rows: string[]; columns: string[]; values: number[][]; format?: (v: number) => string }) {
  const flat = values.flat(); const min = Math.min(...flat), max = Math.max(...flat);
  const ink = useInk();
  return (
    <ChartContainer title={title} description={description} table={{ columns: ['', ...columns], rows: rows.map((r, i) => [r, ...values[i]]) }}>
      <div className="aui-heatmap" style={{ ['--cols' as any]: columns.length }}>
        <span />{columns.map((c) => <span key={c} className="aui-heatmap__col">{c}</span>)}
        {rows.map((r, i) => [<span key={r} className="aui-heatmap__row">{r}</span>, ...values[i].map((v, j) => { const t = (v - min) / (max - min || 1); const k = ink((rl) => rl.surfaceSunken, (rl) => rl.brand, t * 0.92 + 0.04); return <span key={`${i}-${j}`} className="aui-heatmap__cell" style={{ ['--t' as any]: t, ...k.style }} data-chip={k.chip} title={`${r}, ${columns[j]}: ${format(v)}`}><span className="aui-num">{format(v)}</span></span>; })])}
      </div>
    </ChartContainer>
  );
}
/** Gauge: value on a fixed range with optional thresholds; value and range are in text. */
export function GaugeChart({ label, value, min = 0, max = 100, format = (v: number) => `${Math.round(v)}`, thresholds, size = 180 }: { label: string; value: number; min?: number; max?: number; format?: (v: number) => string; thresholds?: { at: number; tone: 'success' | 'warning' | 'danger' }[]; size?: number }) {
  const t = Math.min(1, Math.max(0, (value - min) / (max - min))); const r = size / 2 - 12, c = Math.PI * r;
  const tone = thresholds?.slice().sort((a, b) => b.at - a.at).find((x) => value >= x.at)?.tone ?? 'brand';
  return (
    <div className="aui-gauge" role="meter" aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={`${format(value)} of ${format(max)}`} data-tone={tone}>
      <svg viewBox={`0 0 ${size} ${size / 2 + 12}`} width={size} aria-hidden="true">
        <path d={`M12,${size / 2} A${r},${r} 0 0 1 ${size - 12},${size / 2}`} className="aui-gauge__track" pathLength={1} />
        <path d={`M12,${size / 2} A${r},${r} 0 0 1 ${size - 12},${size / 2}`} className="aui-gauge__fill" strokeDasharray={c} strokeDashoffset={c * (1 - t)} />
      </svg>
      <p className="aui-gauge__value aui-num">{format(value)}</p><p className="aui-gauge__label">{label}</p>
    </div>
  );
}
export const QuotaMeter = GaugeChart; export const RateLimitMeter = GaugeChart;
/** Funnel: stage bars with absolute values and step conversion rates in text. */
export function FunnelChart({ title, description, stages, format = fmtDefault }: { title: ReactNode; description?: ReactNode; stages: { label: string; value: number }[]; format?: (v: number) => string }) {
  const max = stages[0]?.value || 1;
  return (
    <ChartContainer title={title} description={description} table={{ columns: ['Stage', 'Count', 'From previous'], rows: stages.map((s, i) => [s.label, s.value, i ? `${((s.value / stages[i - 1].value) * 100).toFixed(1)}%` : '—']) }}>
      <ol className="aui-funnel">{stages.map((s, i) => <li key={s.label} style={{ ['--w' as any]: s.value / max, ['--i' as any]: i }}><span className="aui-funnel__label">{s.label}</span><span className="aui-funnel__bar"><span /></span><span className="aui-funnel__val aui-num">{format(s.value)}</span>{i > 0 && <span className="aui-funnel__rate aui-num">{((s.value / stages[i - 1].value) * 100).toFixed(1)}% of previous</span>}</li>)}</ol>
    </ChartContainer>
  );
}
/** Waterfall: running total from start through signed changes to end; positive/negative marked in text. */
export function WaterfallChart({ title, start, changes, format = fmtDefault }: { title: ReactNode; start: { label: string; value: number }; changes: { label: string; value: number }[]; format?: (v: number) => string }) {
  let run = start.value; const steps = [{ label: start.label, from: 0, to: start.value, kind: 'total' as const }, ...changes.map((c) => { const f = run; run += c.value; return { label: c.label, from: f, to: run, kind: c.value >= 0 ? ('up' as const) : ('down' as const) }; }), { label: 'End', from: 0, to: run, kind: 'total' as const }];
  const { lo, hi } = niceTicks(Math.min(0, ...steps.map((s) => Math.min(s.from, s.to))), Math.max(...steps.map((s) => Math.max(s.from, s.to))), 4, true);
  return (
    <ChartContainer title={title} table={{ columns: ['Step', 'Change', 'Running total'], rows: steps.map((s) => [s.label, s.kind === 'total' ? '—' : `${s.to - s.from >= 0 ? '+' : ''}${format(s.to - s.from)}`, s.to]) }}>
      <div className="aui-waterfall" style={{ ['--n' as any]: steps.length }}>{steps.map((s, i) => { const a = (Math.min(s.from, s.to) - lo) / (hi - lo), b = (Math.max(s.from, s.to) - lo) / (hi - lo); return <div key={i} className="aui-waterfall__col" data-kind={s.kind}><span className="aui-waterfall__val aui-num">{s.kind === 'total' ? format(s.to) : `${s.to - s.from >= 0 ? '+' : '−'}${format(Math.abs(s.to - s.from))}`}</span><span className="aui-waterfall__bar" style={{ bottom: `${a * 100}%`, height: `${Math.max(1, (b - a) * 100)}%` }} /><span className="aui-waterfall__label">{s.label}</span></div>; })}</div>
    </ChartContainer>
  );
}
/** Treemap (squarified-lite: slice-and-dice by value) with labels and values on every tile that fits. */
export function Treemap({ title, data, format = fmtDefault }: { title: ReactNode; data: { label: string; value: number }[]; format?: (v: number) => string }) {
  const total = data.reduce((a, d) => a + d.value, 0) || 1; const sorted = [...data].sort((a, b) => b.value - a.value);
  const rects = treemapLayout(sorted.map((d) => d.value), 1.6); // squarified: every area is exactly its share
  const ink = useInk();
  const pc = (n: number) => `${(n * 100).toFixed(3)}%`;
  return (
    <ChartContainer title={title} table={{ columns: ['Item', 'Value', 'Share'], rows: sorted.map((d) => [d.label, d.value, `${((d.value / total) * 100).toFixed(1)}%`]) }}>
      <div className="aui-treemap">{sorted.map((d, i) => { const r = rects[i]; const k = ink((rl) => rl.surface, (rl) => rl.data[i % 8], 0.78); return <div key={d.label} className="aui-treemap__tile" title={`${d.label}: ${format(d.value)}`} style={{ left: `calc(${pc(r.x)} + 1.5px)`, top: `calc(${pc(r.y)} + 1.5px)`, width: `calc(${pc(r.w)} - 3px)`, height: `calc(${pc(r.h)} - 3px)`, ['--c' as any]: `var(--aui-c-data-${(i % 8) + 1})`, ...k.style }} data-chip={k.chip}><span>{d.label}</span><span className="aui-num">{format(d.value)}</span></div>; })}</div>
    </ChartContainer>
  );
}

// ── Metric compositions ────────────────────────────────────────────────────
export function MetricTrend({ label, value, delta, values }: { label: string; value: ReactNode; delta?: Delta; values: number[] }) {
  return <div className="aui-metrictrend"><div><p className="aui-stat__label">{label}</p><p className="aui-metrictrend__value aui-num">{value}</p>{delta && <DeltaText {...delta} />}</div><div className="aui-metrictrend__spark"><Sparkline values={values} label={`${label} trend`} tone={delta ? ((delta.value >= 0) === (delta.goodWhenUp ?? true) ? 'success' : 'danger') : 'brand'} /></div></div>;
}
export const ComparisonMetric = MetricTrend; export const LatencyMetric = MetricTrend;
export const KpiGrid = ({ children, min = '220px' }: { children: ReactNode; min?: string }) => <div className="aui-grid aui-kpigrid" style={{ ['--min' as any]: min }}>{children}</div>;
/** Goal tracker: progress toward a target with remaining amount and pace in text. */
export function GoalTracker({ label, current, target, format = fmtDefault, due }: { label: string; current: number; target: number; format?: (v: number) => string; due?: Date }) {
  const pct = Math.min(1, current / (target || 1));
  return (
    <div className="aui-goal">
      <div className="aui-goal__top"><span className="aui-stat__label">{label}</span><span className="aui-num"><strong>{format(current)}</strong> of {format(target)}</span></div>
      <div className="aui-progress__track" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={target} aria-valuenow={current} aria-valuetext={`${format(current)} of ${format(target)}`}><span className="aui-progress__fill" style={{ transform: `scaleX(${pct})` }} /></div>
      <p className="aui-goal__foot">{pct >= 1 ? <><G.CheckCircle size={14} /> Goal reached</> : <>{format(target - current)} to go{due && <> · due {due.toLocaleDateString([], { month: 'short', day: 'numeric' })}</>}</>}</p>
    </div>
  );
}
export const DonationProgress = GoalTracker; export const PlanUsage = GoalTracker; export const UsageMeter = GoalTracker; export const CourseProgress = GoalTracker;
export const ReportHeader = ({ title, period, actions }: { title: ReactNode; period?: ReactNode; actions?: ReactNode }) => <header className="aui-reporthead"><div><h2>{title}</h2>{period && <p className="aui-muted">{period}</p>}</div>{actions && <div className="aui-reporthead__actions">{actions}</div>}</header>;
