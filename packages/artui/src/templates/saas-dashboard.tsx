// SaaS dashboard: app shell, KPIs, charts, table with bulk actions, activity, goals, notifications, command palette.
// "Tallybrook", the "Northwind" workspace, its accounts and every figure are made-up demo content.
import { useState, type CSSProperties } from 'react';
import * as A from '../index';
import { Home, ChartBar, Inbox, User, Settings, Folder, Bell, Download } from '@tarunno/articon/react';
import { DemoNotice } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

const weeks = Array.from({ length: 12 }, (_, i) => `W${i + 1}`);
const accounts = [
  { id: 'a1', name: 'Harbor Clinic', plan: 'Campus', seats: 84, mrr: 2520, health: 'active' as const, owner: 'Liu Wen' },
  { id: 'a2', name: 'Northfield College', plan: 'Campus', seats: 410, mrr: 9840, health: 'active' as const, owner: 'Priya Nair' },
  { id: 'a3', name: 'Brackenhill Studio', plan: 'Studio', seats: 12, mrr: 288, health: 'warning' as const, owner: 'Sofia Reyes' },
  { id: 'a4', name: 'Okafor & Sons', plan: 'Studio', seats: 9, mrr: 216, health: 'error' as const, owner: 'Liu Wen' },
  { id: 'a5', name: 'Quillfern Labs', plan: 'Starter', seats: 3, mrr: 0, health: 'pending' as const, owner: 'Jonas Berg' },
  { id: 'a6', name: 'Saltmere Hotels', plan: 'Studio', seats: 46, mrr: 1104, health: 'active' as const, owner: 'Priya Nair' },
];
export default function SaasDashboard() {
  const [sel, setSel] = useState<string[]>([]);
  const [range, setRange] = useState('12w');
  const [cmd, setCmd] = useState(false);
  return (
    <div className="dash-root">
    <DemoNotice />
    <A.DashboardShell height="100%"
      sidebar={<div data-section="navigation" style={{ display: 'contents' }}><A.Sidebar collapsible header={<b>Tallybrook</b>} label="App" sections={[{ items: [{ label: 'Overview', icon: Home, href: '#', current: true }, { label: 'Accounts', icon: User, href: '#', badge: 6 }, { label: 'Inbox', icon: Inbox, href: '#', badge: 3 }] }, { label: 'Reports', items: [{ label: 'Revenue', icon: ChartBar, children: [{ label: 'MRR', href: '#' }, { label: 'Churn', href: '#' }] }, { label: 'Exports', icon: Folder, href: '#' }] }]} footer={<A.OrganizationSwitcher current="n" orgs={[{ id: 'n', name: 'Northwind', plan: 'Studio' }]} onSwitch={() => {}} />} /></div>}
      topbar={<A.DashboardTopbar onMenu={() => {}} breadcrumbs={<A.Breadcrumbs items={[{ label: 'Northwind', href: '#' }, { label: 'Overview' }]} />} search={<A.Button variant="outline" tone="neutral" fullWidth onClick={() => setCmd(true)} iconEnd={<kbd className="aui-kbd">⌘K</kbd>}>Search or jump to…</A.Button>}
        actions={<A.NotificationCenter icon={Bell} items={[{ id: '1', title: 'Okafor & Sons payment failed', date: new Date(), unread: true }, { id: '2', title: 'Northfield added 40 seats', date: new Date(), unread: true }]} onMarkAllRead={() => {}} />}
        profile={<A.UserMenu name="Mara Lind" email="mara@northwind.example" items={[{ label: 'Profile' }, { label: 'Sign out' }]} />} />}>
      <div className="aui-container" style={{ padding: 'var(--aui-s-7) var(--aui-s-6)', display: 'grid', gap: 'var(--aui-s-6)' }}>
        <div data-section="overview"><A.ReportHeader title="Overview" period="Dec 1 – Dec 11, 2026" actions={<><A.SegmentedControl label="Range" size="sm" value={range} onValueChange={setRange} options={[{ value: '4w', label: '4 weeks' }, { value: '12w', label: '12 weeks' }, { value: '1y', label: 'Year' }]} /><A.Button size="sm" variant="outline" tone="neutral" icon={Download}>Export</A.Button></>} />
        <A.KpiGrid>
          <A.StatCard label="Monthly recurring revenue" value="$48,210" delta={{ value: 8.2 }} chart={<A.Sparkline values={[38, 39, 41, 40, 43, 44, 45, 46, 48]} tone="success" />} />
          <A.StatCard label="Net revenue churn" value="1.9%" delta={{ value: -0.4, goodWhenUp: false }} chart={<A.Sparkline values={[2.6, 2.5, 2.4, 2.4, 2.2, 2.1, 2.0, 1.9]} tone="success" />} />
          <A.StatCard label="Active seats" value="1,204" delta={{ value: 3.1 }} />
          <A.StatCard label="Open tickets" value="17" delta={{ value: 12, goodWhenUp: false, format: (v) => `${Math.abs(v)}` }} footnote="4 waiting on customer" />
        </A.KpiGrid></div>
        <div data-section="charts" style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--aui-s-6)' }}>
          <A.Card style={{ flex: '2 1 420px', minWidth: 0 }}><A.LineChart title="MRR by plan" labels={weeks} series={[{ id: 'campus', label: 'Campus', values: [24, 25, 25, 27, 28, 29, 30, 31, 31, 33, 34, 35] }, { id: 'studio', label: 'Studio', values: [9, 9, 10, 10, 11, 11, 12, 12, 12, 12, 13, 13] }]} format={(v) => `$${v}k`} /></A.Card>
          <A.Card style={{ flex: '1 1 240px', minWidth: 0 }}><A.DonutChart title="Seats by plan" data={[{ label: 'Campus', value: 494 }, { label: 'Studio', value: 607 }, { label: 'Starter', value: 103 }]} size={150} thickness={22} /></A.Card>
        </div>
        <div data-section="accounts" style={{ display: 'grid', gap: 'var(--aui-s-4)' }}><A.DataTable caption="Accounts" rows={accounts} getRowId={(r) => r.id} selectable selected={sel} onSelectedChange={setSel} pageSize={5}
          toolbar={<A.InlineSearch label="Filter accounts" placeholder="Filter accounts" />}
          columns={[{ id: 'name', header: 'Account', isRowHeader: true, cell: (r) => <A.Inline gap={3}><A.Avatar name={r.name} size="sm" shape="square" decorative />{r.name}</A.Inline>, sortValue: (r) => r.name }, { id: 'plan', header: 'Plan', cell: (r) => <A.Badge tone="neutral">{r.plan}</A.Badge> }, { id: 'seats', header: 'Seats', cell: (r) => r.seats, sortValue: (r) => r.seats, numeric: true }, { id: 'mrr', header: 'MRR', cell: (r) => `$${r.mrr.toLocaleString()}`, sortValue: (r) => r.mrr, numeric: true }, { id: 'health', header: 'Health', cell: (r) => <A.StatusBadge status={r.health} /> }, { id: 'owner', header: 'Owner', cell: (r) => r.owner, hideable: true }]} />
        <A.SelectionActionBar count={sel.length} noun="account" onClear={() => setSel([])}><A.Button size="sm" variant="outline" tone="neutral">Assign owner</A.Button><A.Button size="sm" variant="outline" tone="neutral">Export</A.Button></A.SelectionActionBar></div>
        <div className="aui-grid" data-section="activity-and-goals" style={{ '--min': '320px' } as CSSProperties}>
          <A.Panel title="Activity"><A.Timeline relative events={[{ id: '1', actor: 'Priya', title: 'upgraded Northfield to 410 seats', time: new Date(Date.now() - 2 * 36e5), status: 'done', tone: 'success' }, { id: '2', actor: 'System', title: 'retried payment for Okafor & Sons', time: new Date(Date.now() - 5 * 36e5), tone: 'warning' }, { id: '3', actor: 'Liu', title: 'closed 6 tickets', time: new Date(Date.now() - 864e5), status: 'done', tone: 'success' }]} /></A.Panel>
          <A.Panel title="Goals"><A.Stack gap={5}><A.GoalTracker label="Q4 new MRR" current={6400} target={9000} format={(v) => `$${(v / 1000).toFixed(1)}k`} due={new Date('2026-12-31')} /><A.GoalTracker label="Seats onboarded" current={1204} target={1100} /></A.Stack></A.Panel>
        </div>
      </div>
      <A.CommandPalette open={cmd} onOpenChange={setCmd} hotkey="k" commands={[{ id: 'acc', label: 'Go to Accounts', group: 'Navigate', icon: User, onRun: () => {} }, { id: 'rev', label: 'Revenue report', group: 'Navigate', icon: ChartBar, onRun: () => {} }, { id: 'inv', label: 'Invite teammate', group: 'Actions', onRun: () => {} }, { id: 'set', label: 'Settings', group: 'Navigate', icon: Settings, onRun: () => {} }]} />
    </A.DashboardShell>
    <style>{`.dash-root{display:grid;grid-template-rows:auto 1fr;min-height:100%}.dash-root>.aui-dashshell,.dash-root>:nth-child(2){min-height:0}`}</style>
    </div>
  );
}
export { SaasDashboard };

// ── template metadata (not copied into exported starters) ──
export const meta: TemplateMeta = {
  slug: 'saas-dashboard',
  name: 'SaaS dashboard',
  description: 'Admin app layout: collapsible sidebar, top bar with search and notifications, KPI cards, charts, a selectable accounts table with bulk actions, activity, goals and a command palette.',
  tags: ['business'],
  recommendedPalettes: ['soft-slate-teal', 'cool-blue-jade', 'midnight-ink-sky'],
  stylePack: 'clean-minimal',
  sections: ['Navigation', 'Overview', 'Charts', 'Accounts', 'Activity and goals'],
  lang: 'en',
  layout: 'page',
  ...usage('saas-dashboard'),
};
