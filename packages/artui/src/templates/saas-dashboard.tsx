// SaaS dashboard: app shell with a phone drawer, number tiles with trend lines, grouped bars, a ring, a sources table,
// an accounts table with bulk actions, activity, goals, notifications and a command palette.
// "Tallybrook", the "Northwind" workspace, its accounts, sources and every figure are made-up demo content.
import { useState, type CSSProperties } from 'react';
import * as A from '../index';
import { Home, ChartBar, Inbox, User, Settings, Folder, Bell, Mail, Calendar, Plus, Search, Link, Users, Newspaper } from '@tarunno/articon/react';
import { DemoNotice } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

// 26 points each, oldest first; the second list is the same weeks a year before.
const mrr = [31.2, 32.0, 31.6, 33.1, 34.0, 33.4, 35.2, 36.1, 35.5, 37.0, 38.4, 37.9, 39.6, 40.2, 39.8, 41.5, 42.0, 41.2, 43.6, 44.1, 43.8, 45.4, 46.0, 45.6, 47.3, 48.2];
const mrrBefore = [27.0, 27.4, 27.1, 27.9, 28.3, 28.0, 28.8, 29.5, 29.1, 29.6, 30.4, 30.0, 30.8, 31.1, 30.7, 31.6, 32.2, 31.8, 32.5, 33.0, 32.6, 33.4, 34.1, 33.7, 34.5, 35.0];
const trials = [410, 455, 430, 498, 520, 470, 545, 590, 560, 610, 655, 600, 690, 720, 680, 760, 805, 770, 840, 880, 830, 910, 960, 925, 1010, 1240];
const trialsBefore = [380, 400, 390, 420, 445, 430, 460, 480, 470, 500, 520, 505, 540, 560, 545, 575, 600, 585, 620, 640, 630, 655, 690, 670, 700, 730];
const churn = [2.6, 2.7, 2.5, 2.6, 2.4, 2.5, 2.3, 2.4, 2.2, 2.3, 2.3, 2.1, 2.2, 2.0, 2.1, 2.1, 1.9, 2.0, 2.0, 1.8, 1.9, 1.9, 1.8, 2.0, 1.9, 1.9];
const churnBefore = [2.9, 3.0, 2.9, 2.8, 2.9, 2.7, 2.8, 2.8, 2.6, 2.7, 2.6, 2.5, 2.6, 2.5, 2.4, 2.5, 2.4, 2.3, 2.4, 2.3, 2.3, 2.2, 2.3, 2.2, 2.3, 2.3];
const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const sources = [
  { id: 's1', name: 'Organic search', icon: Search, visitors: 18420, revenue: 14280, conversion: 2.8 },
  { id: 's2', name: 'Newsletter', icon: Mail, visitors: 9310, revenue: 9620, conversion: 3.7 },
  { id: 's3', name: 'Partner referrals', icon: Link, visitors: 6140, revenue: 8890, conversion: 3.6 },
  { id: 's4', name: 'Community events', icon: Users, visitors: 4580, revenue: 3410, conversion: 2.1 },
  { id: 's5', name: 'Blog', icon: Newspaper, visitors: 3870, revenue: 1980, conversion: 1.7 },
];
const accounts = [
  { id: 'a1', name: 'Harbor Clinic', plan: 'Campus', seats: 84, mrr: 2520, health: 'active' as const, owner: 'Liu Wen' },
  { id: 'a2', name: 'Northfield College', plan: 'Campus', seats: 410, mrr: 9840, health: 'active' as const, owner: 'Priya Nair' },
  { id: 'a3', name: 'Brackenhill Studio', plan: 'Studio', seats: 12, mrr: 288, health: 'warning' as const, owner: 'Sofia Reyes' },
  { id: 'a4', name: 'Okafor & Sons', plan: 'Studio', seats: 9, mrr: 216, health: 'error' as const, owner: 'Liu Wen' },
  { id: 'a5', name: 'Quillfern Labs', plan: 'Starter', seats: 3, mrr: 0, health: 'pending' as const, owner: 'Jonas Berg' },
  { id: 'a6', name: 'Saltmere Hotels', plan: 'Studio', seats: 46, mrr: 1104, health: 'active' as const, owner: 'Priya Nair' },
];
const money = (v: number) => `$${v.toLocaleString('en-US')}`;
const count = (v: number) => v.toLocaleString('en-US');

export default function SaasDashboard() {
  const [sel, setSel] = useState<string[]>([]);
  const [cmd, setCmd] = useState(false);
  const [digest, setDigest] = useState(true);
  return (
    <div className="dash-root">
    <DemoNotice />
    <A.DashboardShell height="100%"
      sidebar={<div data-section="navigation" style={{ display: 'contents' }}><A.Sidebar collapsible width="220px" label="App"
        header={<span className="sd-brand"><span className="sd-logo" aria-hidden="true">T</span><b>Tallybrook</b></span>}
        sections={[{ label: 'Menu', items: [{ label: 'Overview', icon: Home, href: '#', current: true }, { label: 'Accounts', icon: User, href: '#', badge: 6 }, { label: 'Inbox', icon: Inbox, href: '#', badge: 3 }, { label: 'Revenue', icon: ChartBar, children: [{ label: 'MRR', href: '#' }, { label: 'Churn', href: '#' }] }, { label: 'Exports', icon: Folder, href: '#' }, { label: 'Settings', icon: Settings, href: '#' }] }]}
        footer={<div className="sd-digest"><p className="sd-digest__t">Monday summary</p><p className="sd-digest__d">Last week's numbers by email at 8:00.</p><A.Switch label="Send it to me" size="sm" checked={digest} onCheckedChange={setDigest} /></div>} /></div>}
      topbar={<A.DashboardTopbar
        search={<A.Button className="sd-search" variant="outline" tone="neutral" fullWidth onClick={() => setCmd(true)} icon={Search} iconEnd={<kbd className="aui-kbd">⌘K</kbd>}>Search or jump to…</A.Button>}
        actions={<><A.IconButton label="Messages" icon={Mail} variant="ghost" tone="neutral" /><A.NotificationCenter icon={Bell} items={[{ id: '1', title: 'Okafor & Sons payment failed', date: new Date(), unread: true }, { id: '2', title: 'Northfield added 40 seats', date: new Date(), unread: true }]} onMarkAllRead={() => {}} /><span className="sd-ws">Northwind</span></>}
        profile={<A.UserMenu name="Mara Lind" email="mara@northwind.example" items={[{ label: 'Profile' }, { label: 'Sign out' }]} />} />}>
      <div className="sd-main">
        <div data-section="overview">
          <A.AnalyticsDashboard title="Overview"
            actions={<><A.Button variant="outline" tone="neutral" icon={Calendar}>Dec 1 – Dec 22, 2026</A.Button><A.Button icon={Plus}>Add view</A.Button></>}
            kpis={[
              { label: 'Monthly recurring revenue', value: '$48,210', delta: { value: 8.2 }, trend: mrr, previous: mrrBefore },
              { label: 'New trials', value: '1,240', delta: { value: 12.4 }, trend: trials, previous: trialsBefore },
              { label: 'Net revenue churn', value: '1.9%', delta: { value: -0.4, goodWhenUp: false }, trend: churn, previous: churnBefore },
            ]}>
            <div data-section="charts" style={{ display: 'contents' }}>
              <A.Card className="sd-tile"><A.BarChart title="New and expansion revenue" labels={months} series={[{ id: 'new', label: 'New', values: [8.4, 9.6, 9.1, 11.2, 12.4, 14.1] }, { id: 'exp', label: 'Expansion', values: [3.2, 3.9, 4.6, 4.1, 5.4, 6.2] }]} format={(v) => (v ? `$${v}k` : '$0')} ssrWidth={460} /></A.Card>
              <A.Card className="sd-tile"><A.DonutChart title="Seats by plan" centerLabel="seats" data={[{ label: 'Campus', value: 607 }, { label: 'Studio', value: 494 }, { label: 'Starter', value: 103 }]} size={196} /></A.Card>
              <A.Card className="sd-tile sd-sources"><A.DataTable caption="Top sources" rows={sources} getRowId={(r) => r.id} columnMenu={false} cardBreakpoint={0} density="compact"
                columns={[
                  { id: 'name', header: 'Source', isRowHeader: true, cell: (r) => <span className="sd-src"><span className="aui-table__chip" aria-hidden="true">{A.renderIcon(r.icon, { size: 20 })}</span>{r.name}</span> },
                  { id: 'visitors', header: 'Visitors', numeric: true, cell: (r) => count(r.visitors), sortValue: (r) => r.visitors },
                  { id: 'revenue', header: 'Revenue', numeric: true, cell: (r) => <span className="sd-money">{money(r.revenue)}</span>, sortValue: (r) => r.revenue },
                  { id: 'conversion', header: 'Conversion', numeric: true, cell: (r) => <span className="sd-conv">{r.conversion.toFixed(1)}%</span>, sortValue: (r) => r.conversion, hideBelow: 420 },
                ]} /></A.Card>
            </div>
          </A.AnalyticsDashboard>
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
    <style>{CSS}</style>
    </div>
  );
}
export { SaasDashboard };

// Layout only; every colour is a theme token. The tiles float on the page's ground 16px apart. With the sidebar shown
// the page area scrolls under the fixed top bar so the sidebar's summary card stays in view. On a phone: one wide
// line tile, two half-width ones, then the bars, the ring and the sources table one under the other.
const CSS = `.dash-root{display:grid;grid-template-rows:auto 1fr;min-height:100%}.dash-root>.aui-dashshell,.dash-root>:nth-child(2){min-height:0}
@media (min-width:861px){.dash-root{height:100dvh}.dash-root>.aui-dashshell{height:100%}.dash-root .aui-dashshell__main{overflow:auto;overscroll-behavior:contain}}
.sd-main{display:grid;gap:var(--aui-s-8);padding:var(--aui-s-8) var(--aui-s-8) var(--aui-s-11);container-type:inline-size;min-width:0}
.sd-brand{display:inline-flex;align-items:center;gap:var(--aui-s-5);font-size:var(--aui-fs-lg)}
.sd-logo{display:grid;place-items:center;flex:none;width:40px;height:40px;border-radius:var(--aui-r-lg);background:var(--aui-c-brand);color:var(--aui-c-brand-fg);font-weight:800}
.sd-digest{display:grid;gap:var(--aui-s-3);padding:var(--aui-s-6);border-radius:var(--aui-r-xl);background:var(--aui-c-accent2);color:var(--aui-c-accent2-fg)}
.sd-digest *{color:inherit}.sd-digest__t{font-weight:700}.sd-digest__d{font-size:var(--aui-fs-xs);line-height:1.35}
.sd-ws{font-weight:600;white-space:nowrap}
.sd-search{border-radius:999px;background:var(--aui-c-surface)}.sd-search .aui-btn__content{gap:var(--aui-s-4)}
.sd-main .aui-analytics .aui-stat[data-trend]{min-height:300px}
.sd-tile{min-width:0}.sd-sources .aui-tablewrap{border:0;padding:0}.sd-sources caption{padding:0 0 var(--aui-s-5)}
.sd-src{display:inline-flex;align-items:center;gap:var(--aui-s-5)}
.sd-money{color:var(--aui-c-success-text);font-weight:600}.sd-conv{color:var(--aui-c-brand-ink);font-weight:600}
@container (min-width:1181px){.sd-main .aui-analytics__charts{grid-template-columns:minmax(0,1.6fr) minmax(0,1fr) minmax(0,1.58fr)}}
@container (max-width:1180px){.sd-main .aui-analytics__charts{grid-template-columns:minmax(0,1.3fr) minmax(0,1fr)}.sd-sources{grid-column:1/-1}}
@container (max-width:760px){.sd-main{padding:var(--aui-s-6) var(--aui-s-5) var(--aui-s-9);gap:var(--aui-s-6)}.sd-main .aui-kpigrid>*{--min:140px}.sd-main .aui-kpigrid>:first-child{flex-basis:100%}.sd-main .aui-analytics .aui-stat[data-trend]{min-height:0}.sd-ws{display:none}.sd-sources .aui-table__chip{width:32px;height:32px}.sd-src{gap:var(--aui-s-4)}}
@container (max-width:560px){.sd-main .aui-analytics__charts{grid-template-columns:minmax(0,1fr)}}`;

// ── template metadata (not copied into exported starters) ──
export const meta: TemplateMeta = {
  slug: 'saas-dashboard',
  name: 'SaaS dashboard',
  description: 'Admin app layout: sidebar that becomes a drawer on phones, top bar with search and notifications, number tiles with trend lines, bars, a ring, a sources table, a selectable accounts table with bulk actions, activity, goals and a command palette.',
  tags: ['business'],
  recommendedPalettes: ['cobalt-citrus', 'soft-slate-teal', 'midnight-ink-sky'],
  stylePack: 'press-it',
  sections: ['Navigation', 'Overview', 'Charts', 'Accounts', 'Activity and goals'],
  lang: 'en',
  layout: 'page',
  theme: { typography: { display: '"Mona Sans Variable", system-ui, sans-serif', body: '"Mona Sans Variable", system-ui, sans-serif', ui: '"Mona Sans Variable", system-ui, sans-serif', displayWeight: 800, displayTracking: -0.045, bodyWeight: 450 } },
  ...usage('saas-dashboard'),
};
