// Home "Looks like yours." (PRESS-IT.md §6.2, §5.1): the dashboard picture built from the real ArtUI pieces, rendered
// to static HTML at build (pages/index.astro) and never hydrated. It is a picture you can look at, so the page shows it
// inert; the controls inside it would do nothing here. "Tallybrook", "Northwind" and every figure are made up.
import * as A from '@tarunno/artui';
import { Bell, Calendar, ChartBar, Folder, Home, Inbox, Link, Mail, Newspaper, Plus, Search, Settings, User, Users } from '@tarunno/articon/react';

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
const money = (v: number) => `$${v.toLocaleString('en-US')}`;
const count = (v: number) => v.toLocaleString('en-US');

export default function HomeDashboard() {
  return (
    <A.DashboardShell height="auto" className="hd-shell"
      sidebar={<A.Sidebar width="220px" label="App"
        header={<span className="hd-brand"><span className="hd-logo" aria-hidden="true">T</span><b>Tallybrook</b></span>}
        sections={[{ label: 'Menu', items: [
          { label: 'Overview', icon: Home, href: '#', current: true }, { label: 'Accounts', icon: User, href: '#', badge: 6 },
          { label: 'Inbox', icon: Inbox, href: '#', badge: 3 }, { label: 'Revenue', icon: ChartBar, href: '#' },
          { label: 'Exports', icon: Folder, href: '#' }, { label: 'Settings', icon: Settings, href: '#' },
        ] }]}
        footer={<div className="hd-digest"><p className="hd-digest__t">Monday summary</p><p className="hd-digest__d">Last week's numbers by email at 8:00.</p><A.Switch label="Send it to me" size="sm" defaultChecked /></div>} />}
      topbar={<A.DashboardTopbar sticky={false}
        search={<span className="hd-search">{A.renderIcon(Search, { size: 18 })}Search or jump to…</span>}
        actions={<><A.IconButton label="Messages" icon={Mail} variant="ghost" tone="neutral" /><span className="hd-bell"><A.IconButton label="Notifications" icon={Bell} variant="ghost" tone="neutral" /></span><span className="hd-ws">Northwind</span></>}
        profile={<A.Avatar name="Mara Lind" size="sm" decorative />} />}>
      <div className="hd-main">
        <A.AnalyticsDashboard title="Overview"
          actions={<><A.Button variant="outline" tone="neutral" icon={Calendar}>Dec 1 – Dec 22</A.Button><A.Button icon={Plus}>Add view</A.Button></>}
          kpis={[
            { label: 'Monthly recurring revenue', value: '$48,210', delta: { value: 8.2 }, trend: mrr, previous: mrrBefore },
            { label: 'New trials', value: '1,240', delta: { value: 12.4 }, trend: trials, previous: trialsBefore },
            { label: 'Net revenue churn', value: '1.9%', delta: { value: -0.4, goodWhenUp: false }, trend: churn, previous: churnBefore },
          ]}>
          <A.Card className="hd-tile"><A.BarChart title="New and expansion revenue" labels={months} series={[{ id: 'new', label: 'New', values: [8.4, 9.6, 9.1, 11.2, 12.4, 14.1] }, { id: 'exp', label: 'Expansion', values: [3.2, 3.9, 4.6, 4.1, 5.4, 6.2] }]} format={(v) => (v ? `$${v}k` : '$0')} ssrWidth={460} /></A.Card>
          <A.Card className="hd-tile"><A.DonutChart title="Seats by plan" centerLabel="seats" data={[{ label: 'Campus', value: 607 }, { label: 'Studio', value: 494 }, { label: 'Starter', value: 103 }]} size={196} /></A.Card>
          <A.Card className="hd-tile hd-sources"><A.DataTable caption="Top sources" rows={sources} getRowId={(r) => r.id} columnMenu={false} cardBreakpoint={0} density="compact"
            columns={[
              { id: 'name', header: 'Source', isRowHeader: true, cell: (r) => <span className="hd-src"><span className="aui-table__chip" aria-hidden="true">{A.renderIcon(r.icon, { size: 20 })}</span>{r.name}</span> },
              { id: 'visitors', header: 'Visitors', numeric: true, cell: (r) => count(r.visitors) },
              { id: 'revenue', header: 'Revenue', numeric: true, cell: (r) => <span className="hd-money">{money(r.revenue)}</span> },
              { id: 'conversion', header: 'Conversion', numeric: true, cell: (r) => <span className="hd-conv">{r.conversion.toFixed(1)}%</span>, hideBelow: 420 },
            ]} /></A.Card>
        </A.AnalyticsDashboard>
      </div>
    </A.DashboardShell>
  );
}
