import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import { ThemeRoot } from '../../src/react/theme-root';
import { Button, IconButton } from '../../src/components/buttons';
import { SearchField } from '../../src/components/forms';
import { Stack, Inline } from '../../src/components/layout';
import { SiteHeader, AnnouncementBar, SystemStatusBar, CommerceNavbar, DashboardTopbar, BottomNavigationBar, SiteFooter, UtilityBar, CountdownBar, WorkspaceTopbar, MobileTabBar, BottomCheckoutBar } from '../../src/components/navbars';
import { Breadcrumbs, Pagination, Tabs, Stepper, Sidebar, NavigationRail, TreeView, FilterChipsBar, SegmentedNavigation, TableOfContents } from '../../src/components/navparts';
import { AutosaveIndicator, LanguageSwitcher } from '../../src';
import { Badge, StatusBadge, Alert } from '../../src/components/feedback';
import { Home, Search, Bell, User, Settings, ShoppingBag, Heart, Folder, Calendar, ChartBar, Inbox, Sparkles } from '@tarunno/articon/react';
const q = new URLSearchParams(location.search);
const packs = (q.get('packs') ?? 'clean-minimal,editorial').split(',');
const mode = (q.get('mode') ?? 'light') as any;
const items = [
  { label: 'Product', mega: { columns: [{ title: 'Build', items: [{ label: 'Editor', description: 'Write and review together' }, { label: 'Automations', description: 'Rules that run on save' }] }, { title: 'Ship', items: [{ label: 'Releases' }, { label: 'Changelog' }] }] } },
  { label: 'Solutions', children: [{ label: 'Universities', description: 'Course and research teams' }, { label: 'Clinics', description: 'Scheduling and intake' }] },
  { label: 'Pricing', href: '#', current: true }, { label: 'Docs', href: '#' }, { label: 'Customers', href: '#' }, { label: 'Company', href: '#' },
];
function Demo() {
  const [page, setPage] = useState(4);
  return (
    <Stack gap={6}>
      <div className="frame"><AnnouncementBar dismissible action={<a href="#">Read the notes</a>}>Version 3 is out: offline drafts and faster search.</AnnouncementBar>
        <SiteHeader position="static" brand={<a href="#"><b>Northwind</b></a>} items={items} actions={<><Button variant="ghost" tone="neutral">Sign in</Button><Button>Start free</Button></>} /></div>
      <div className="frame"><SiteHeader position="static" layout="centered" brand="Atelier Rousseau" items={items.slice(2)} actions={<IconButton label="Search" icon={Search} />} /></div>
      <div className="frame" style={{ padding: 12 }}><SiteHeader position="static" floating brand={<b>Pebble</b>} items={items.slice(2, 5)} actions={<Button size="sm">Get the app</Button>} /></div>
      <div className="frame"><CommerceNavbar position="static" brand={<b>Fieldhouse</b>} utility={<UtilityBar start={<span>Free returns within 30 days</span>} end={<><a href="#">Stores</a><a href="#">Help</a></>} />} categories={[{ label: 'New', href: '#', current: true }, { label: 'Women', href: '#' }, { label: 'Men', href: '#' }, { label: 'Outdoor', href: '#' }, { label: 'Sale', href: '#' }]} search={<SearchField label="Search products" hideLabel placeholder="Search jackets, boots…" />} cartCount={2} wishlistCount={5} /></div>
      <div className="frame"><DashboardTopbar breadcrumbs={<Breadcrumbs items={[{ label: 'Workspace' }, { label: 'Reports' }, { label: 'Quarterly' }, { label: 'Retention' }, { label: 'Cohorts' }]} maxItems={4} />} title="Cohort retention" search={<SearchField label="Search" hideLabel placeholder="Jump to…" size="sm" />} actions={<IconButton label="Notifications, 3 unread" icon={Bell} />} profile={<Button variant="ghost" tone="neutral" icon={User}>Mara</Button>} /></div>
      <div className="frame"><WorkspaceTopbar title="Q3 enrolment brief" onRename={() => {}} status={<AutosaveIndicator state="saved" />} share={<Button size="sm">Share</Button>} menu={[{ label: 'Duplicate' }, { label: 'Delete', tone: 'danger' }]} /></div>
      <div style={{ display: 'grid', gridTemplateColumns: 'auto auto 1fr', gap: 16, height: 420 }}>
        <div className="frame" style={{ height: '100%' }}><Sidebar collapsible header={<b>Ledger</b>} sections={[{ items: [{ label: 'Home', icon: Home, href: '#', current: true }, { label: 'Inbox', icon: Inbox, href: '#', badge: 12 }, { label: 'Calendar', icon: Calendar, href: '#' }] }, { label: 'Projects', items: [{ label: 'Reports', icon: ChartBar, children: [{ label: 'Weekly', href: '#' }, { label: 'Quarterly', href: '#' }] }, { label: 'Files', icon: Folder, href: '#' }] }]} footer={<Button variant="ghost" tone="neutral" icon={Settings} fullWidth>Settings</Button>} /></div>
        <div className="frame" style={{ height: '100%' }}><NavigationRail items={[{ label: 'Home', icon: Home, href: '#' }, { label: 'Search', icon: Search, href: '#', current: true }, { label: 'Saved', icon: Heart, href: '#' }, { label: 'Profile', icon: User, href: '#' }]} /></div>
        <Stack gap={5} className="frame" style={{ padding: 20 }}>
          <Tabs defaultValue="b"><Tabs.List label="Report"><Tabs.Trigger value="a">Overview</Tabs.Trigger><Tabs.Trigger value="b" badge={3}>Activity</Tabs.Trigger><Tabs.Trigger value="c">Settings</Tabs.Trigger></Tabs.List><Tabs.Panel value="b"><p>Activity panel</p></Tabs.Panel></Tabs>
          <Tabs defaultValue="a" variant="pill"><Tabs.List label="Range"><Tabs.Trigger value="a">Week</Tabs.Trigger><Tabs.Trigger value="b">Month</Tabs.Trigger><Tabs.Trigger value="c">Year</Tabs.Trigger></Tabs.List></Tabs>
          <Pagination count={18} page={page} onPageChange={setPage} />
          <Stepper current={2} steps={[{ label: 'Cart' }, { label: 'Shipping', description: 'Address and method' }, { label: 'Payment' }, { label: 'Review' }]} onStepSelect={() => {}} />
          <FilterChipsBar filters={[{ id: 'a', label: 'Size: M' }, { id: 'b', label: 'Colour: Moss' }, { id: 'c', label: 'Under $120' }]} onRemove={() => {}} onClear={() => {}} />
          <SegmentedNavigation label="Views" items={[{ label: 'Board', href: '#' }, { label: 'List', href: '#', current: true }, { label: 'Calendar', href: '#' }]} />
        </Stack>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '390px 1fr', gap: 16 }}>
        <div className="frame" style={{ display: 'grid', gap: 12, paddingTop: 12 }}>
          <BottomNavigationBar position="static" items={[{ label: 'Home', icon: Home, href: '#', current: true }, { label: 'Search', icon: Search, href: '#' }, { label: 'Bag', icon: ShoppingBag, href: '#', badge: 2 }, { label: 'Profile', icon: User, href: '#' }]} />
          <BottomNavigationBar position="static" variant="floating" items={[{ label: 'Today', icon: Sparkles, href: '#' }, { label: 'Plan', icon: Calendar, href: '#', current: true }, { label: 'Me', icon: User, href: '#' }]} />
          <MobileTabBar tabs={[{ value: 'a', label: 'Chats', icon: Inbox, badge: 4 }, { value: 'b', label: 'Calls', icon: Bell }, { value: 'c', label: 'Settings', icon: Settings }]} />
          <BottomCheckoutBar total="$184.00" detail={<p>Subtotal $170 · Shipping $14</p>} action={<Button>Checkout</Button>} />
        </div>
        <div className="frame"><TreeView label="Files" defaultExpanded={['src']} defaultSelected="btn" nodes={[{ id: 'src', label: 'src', children: [{ id: 'btn', label: 'Button.tsx' }, { id: 'nav', label: 'nav', children: [{ id: 'n1', label: 'Navbar.tsx' }] }] }, { id: 'pkg', label: 'package.json' }]} /></div>
      </div>
      <div className="frame"><SiteFooter variant="mega" brand={<b>Northwind</b>} tagline="Tools for teams who write things down." groups={[{ title: 'Product', links: [{ label: 'Editor', href: '#' }, { label: 'Pricing', href: '#' }] }, { title: 'Company', links: [{ label: 'About', href: '#' }, { label: 'Careers', href: '#' }] }, { title: 'Help', links: [{ label: 'Docs', href: '#' }, { label: 'Status', href: '#' }] }]} newsletter={<div>Newsletter</div>} legal={<span>© 2026 Northwind</span>} /></div>
    </Stack>
  );
}
createRoot(document.getElementById('root')!).render(
  <div>
    <style>{`.frame{border:1px dashed var(--aui-c-border-strong);border-radius:8px;overflow:hidden;contain:layout}`}</style>
    {packs.map((p) => <ThemeRoot key={p} theme={{ style: p as any, mode }} style={{ padding: 24 }}><p className="aui-label" style={{ marginBottom: 12 }}>{p} · {mode}</p><Demo /></ThemeRoot>)}
  </div>
);
