// The dashboard look (PRESS-IT.md §5): raw fill colours, trend tiles, rounded bars with totals, the travelling dot,
// tables that keep their key columns on a phone, and the shell's navigation drawer.
import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as A from '../src';

const wrap = (ui: React.ReactNode) => render(<A.ThemeRoot theme={{ paletteId: 'cobalt-citrus' }}>{ui}</A.ThemeRoot>);
const u = () => userEvent.setup({ pointerEventsCheck: 0 });
const pts = [3, 5, 4, 6, 8, 7, 9];

/** Every ResizeObserver reports this width while `fn` runs (useWidth reads contentRect.width). */
async function atWidth(width: number, fn: () => Promise<void> | void) {
  const RO = globalThis.ResizeObserver;
  globalThis.ResizeObserver = class { constructor(private cb: ResizeObserverCallback) {} observe() { this.cb([{ contentRect: { width } } as ResizeObserverEntry], this as never); } unobserve() {} disconnect() {} } as never;
  try { await fn(); } finally { globalThis.ResizeObserver = RO; }
}

describe('Theme: chart fills keep the palette colour', () => {
  it('emits --aui-c-data-N-fill with the raw colour next to the 3:1 --aui-c-data-N', () => {
    const t = A.resolveTheme({ mode: 'light', palette: { brand: '#1D4ED8', data: ['#1D4ED8', '#F2C811', '#E4572E', '#2A9D8F'] } });
    const css = A.themeToCSS(t);
    const fills = [...css.matchAll(/--aui-c-data-(\d)-fill:\s*([^;]+);/g)].map((m) => m[2].trim().toLowerCase());
    expect(fills).toEqual(['#1d4ed8', '#f2c811', '#e4572e', '#2a9d8f']);
    // Yellow fails 3:1 on white, so its line colour is darkened; its fill stays yellow.
    const lines = [...css.matchAll(/--aui-c-data-(\d):\s*([^;]+);/g)].map((m) => m[2].trim().toLowerCase());
    expect(lines[1]).not.toBe('#f2c811');
    expect(lines).toHaveLength(4);
  });
});

describe('StatCard trend tiles', () => {
  it('draws an edge-to-edge line with a travelling dot and keeps the change readable', () => {
    const { container } = wrap(<A.StatCard label="Revenue" value="$48,210" delta={{ value: 8.2 }} trend={pts} previous={pts.map((p) => p - 1)} />);
    const card = container.querySelector('.aui-stat')!;
    expect(card).toHaveAttribute('data-trend');
    expect(card.querySelector('.aui-stat__trend svg .aui-trend__line')).toBeTruthy();
    expect(card.querySelector('.aui-stat__trend svg .aui-trend__prev')).toBeTruthy();
    expect(card.querySelector('.aui-stat__trend')).toHaveAttribute('aria-hidden', 'true');
    const dot = card.querySelector<HTMLElement>('.aui-travel')!;
    const name = dot.style.animationName;
    expect(name).toMatch(/^aui-tr-/);
    expect(card.querySelector('style')!.textContent).toContain(`@keyframes ${name}{`);
    expect(card.querySelector('.aui-stat__pill')).toHaveTextContent('Up 8.2%vs previous period');
  });
  it('without a trend stays a plain number tile', () => {
    const { container } = wrap(<A.StatCard label="Seats" value="1,204" delta={{ value: 3 }} />);
    expect(container.querySelector('.aui-stat')).not.toHaveAttribute('data-trend');
    expect(container.querySelector('.aui-stat__trend, .aui-travel, .aui-stat__pill')).toBeNull();
  });
});

describe('Charts', () => {
  it('LineChart: the first series is the main line with a fill and the travelling dot', () => {
    const { container } = wrap(<A.LineChart title="Users" labels={['a', 'b', 'c', 'd']} series={[{ id: 'now', label: 'Now', values: [1, 3, 2, 4] }, { id: 'then', label: 'Then', values: [1, 2, 2, 3] }]} />);
    const mains = container.querySelectorAll('.aui-chart__series g[data-main]');
    expect(mains).toHaveLength(1);
    expect(mains[0].querySelector('.aui-chart__area')!.getAttribute('fill')).toMatch(/^url\(#/);
    expect(container.querySelectorAll('.aui-chart__series .aui-chart__line')).toHaveLength(2);
    expect(container.querySelector('.aui-travel')).toBeTruthy();
  });
  it('BarChart: rounded bars, fill and edge colours, and series totals in the legend', () => {
    const { container } = wrap(<A.BarChart title="Revenue" labels={['Jan', 'Feb']} series={[{ id: 'n', label: 'New', values: [2, 3] }, { id: 'e', label: 'Expansion', values: [1, 4] }]} />);
    const bars = container.querySelectorAll<SVGPathElement>('path.aui-chart__bar');
    expect(bars).toHaveLength(4);
    expect(bars[0].getAttribute('d')).toContain('A');
    expect(bars[0].style.fill).toContain('--aui-c-data-1-fill');
    expect(bars[0].style.stroke).toContain('--aui-c-data-1');
    expect(screen.getByRole('button', { name: /New\s*5/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /Expansion\s*5/ })).toBeTruthy();
  });
  it('ChartContainer: the table key is one small labelled button that keeps the table view', async () => {
    wrap(<A.BarChart title="Signups" labels={['Q1', 'Q2']} series={[{ id: 'a', label: 'A', values: [10, 20] }]} />);
    const b = screen.getByRole('button', { name: 'Show table' });
    expect(b.querySelector('svg')).toBeTruthy();
    await u().click(b);
    expect(screen.getByRole('button', { name: 'Show chart' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('table')).toHaveTextContent('Q2');
  });
  it('DonutChart: legend has values and percentages; the default hole is 66 % of the ring', () => {
    const { container } = wrap(<A.DonutChart title="Plans" size={200} data={[{ label: 'Free', value: 60 }, { label: 'Pro', value: 30 }, { label: 'Team', value: 10 }]} />);
    const legend = container.querySelector('.aui-donut__legend')!;
    expect(within(legend as HTMLElement).getByText('60%')).toBeTruthy();
    const d = container.querySelector('.aui-donut__slice')!.getAttribute('d')!;
    const radii = [...d.matchAll(/A([\d.]+),/g)].map((m) => +m[1]);
    expect(Math.max(...radii)).toBe(96);
    expect(Math.min(...radii) / 96).toBeCloseTo(0.66, 2);
  });
});

describe('DataTable on a narrow screen', () => {
  const rows = [{ id: '1', name: 'Search', visitors: 900, trials: 40 }, { id: '2', name: 'Blog', visitors: 300, trials: 9 }];
  const columns: A.Column<(typeof rows)[number]>[] = [
    { id: 'name', header: 'Source', isRowHeader: true, cell: (r) => r.name },
    { id: 'visitors', header: 'Visitors', numeric: true, cell: (r) => r.visitors },
    { id: 'trials', header: 'Trials', numeric: true, cell: (r) => r.trials, hideBelow: 520 },
  ];
  it('keeps the key columns and shows the rest when a row is tapped', async () => {
    await atWidth(360, async () => {
      wrap(<A.DataTable caption="Sources" rows={rows} getRowId={(r) => r.id} columns={columns} columnMenu={false} cardBreakpoint={0} />);
      expect(screen.queryByRole('columnheader', { name: 'Trials' })).toBeNull();
      expect(screen.getByRole('columnheader', { name: 'Visitors' })).toBeTruthy();
      await u().click(screen.getByRole('rowheader', { name: 'Search' }));
      expect(screen.getByText('Trials')).toBeTruthy();
      expect(screen.getByText('40')).toBeTruthy();
      expect(screen.getAllByRole('button', { name: /row details/ })[0]).toHaveAttribute('aria-expanded', 'true');
    });
  });
  it('shows every column when there is room', async () => {
    await atWidth(900, () => {
      wrap(<A.DataTable caption="Sources" rows={rows} getRowId={(r) => r.id} columns={columns} columnMenu={false} />);
      expect(screen.getByRole('columnheader', { name: 'Trials' })).toBeTruthy();
      expect(screen.queryByRole('button', { name: /row details/ })).toBeNull();
    });
  });
});

describe('DashboardShell', () => {
  it("opens the sidebar as a drawer from the top bar's menu key and closes it when a link is chosen", async () => {
    const onClick = vi.fn((e: React.MouseEvent) => e.preventDefault());
    wrap(<A.DashboardShell sidebar={<A.Sidebar label="App" sections={[{ items: [{ label: 'Overview', href: '#o', current: true }, { label: 'Reports', href: '#r', onClick }] }]} />} topbar={<A.DashboardTopbar title="Overview" />}><p>Body</p></A.DashboardShell>);
    await u().click(screen.getByRole('button', { name: 'Open navigation' }));
    const drawer = await screen.findByRole('dialog', { name: 'Navigation' });
    await u().click(within(drawer).getByRole('link', { name: 'Reports' }));
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Navigation' })).toBeNull());
  });
  it('a topbar onMenu handler still takes over the menu key', async () => {
    const onMenu = vi.fn();
    wrap(<A.DashboardShell sidebar={<A.Sidebar sections={[{ items: [{ label: 'Overview', href: '#o' }] }]} />} topbar={<A.DashboardTopbar title="T" onMenu={onMenu} />}><p>Body</p></A.DashboardShell>);
    await u().click(screen.getByRole('button', { name: 'Open navigation' }));
    expect(onMenu).toHaveBeenCalledOnce();
    expect(screen.queryByRole('dialog', { name: 'Navigation' })).toBeNull();
  });
});
