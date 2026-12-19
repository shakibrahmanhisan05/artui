// Mobile app layout (events app): large-title header, search, segmented filter, list, FAB, bottom navigation.
import { useState } from 'react';
import * as A from '../src';
import { Home, Search, Calendar, User, Plus, Ticket } from '@tarunno/articon/react';

const events = [
  { id: '1', t: 'Night market by the river', d: 'Fri 19:00 · Ribeira', tag: 'Food' },
  { id: '2', t: 'Letterpress workshop', d: 'Sat 10:00 · Print House', tag: 'Making' },
  { id: '3', t: 'Low Light Festival', d: 'Sat 21:00 · Old Docks', tag: 'Music' },
  { id: '4', t: 'Tide-pool walk', d: 'Sun 08:30 · Praia Norte', tag: 'Outdoors' },
];
export function MobileApp() {
  const [when, setWhen] = useState('week');
  const [saved, setSaved] = useState<string[]>(['3']);
  return (
    <div className="mob" style={{ display: 'grid', gridTemplateRows: 'auto 1fr auto', height: '100%', maxWidth: 430, margin: '0 auto', borderInline: '1px solid var(--aui-c-border)' }}>
      <A.MobileHeader large title="Tonight & soon" subtitle="Porto · 24 events this week" trailing={<A.IconButton label="Your tickets" icon={Ticket} />} />
      <div style={{ overflowY: 'auto', padding: 'var(--aui-s-4)', display: 'grid', gap: 'var(--aui-s-4)', alignContent: 'start' }}>
        <A.MobileSearchBar placeholder="Search events" onSearch={() => {}} suggestions={(q) => events.map((e) => e.t).filter((t) => t.toLowerCase().includes(q.toLowerCase()))} />
        <A.SegmentedControl label="When" fullWidth value={when} onValueChange={setWhen} options={[{ value: 'today', label: 'Today' }, { value: 'week', label: 'This week' }, { value: 'later', label: 'Later' }]} />
        <ul className="aui-stack" style={{ listStyle: 'none', margin: 0, padding: 0, ['--gap' as any]: 'var(--aui-s-3)' }}>
          {events.map((e) => <li key={e.id}><A.Card pad="sm" orientation="horizontal" style={{ alignItems: 'center', flexDirection: 'row' }}><div style={{ width: 72, flex: 'none', borderRadius: 10, overflow: 'hidden' }}><A.ImagePlaceholder seed={e.t} ratio="1" motif="interior" /></div><div style={{ flex: 1, minWidth: 0 }}><A.Badge size="sm" tone="accent">{e.tag}</A.Badge><p className="aui-card__title" style={{ fontSize: 'var(--aui-fs-md)', marginTop: 4 }}>{e.t}</p><p className="aui-muted" style={{ fontSize: 'var(--aui-fs-ui-sm)' }}>{e.d}</p></div><A.WishlistButton product={e.t} saved={saved.includes(e.id)} onSavedChange={(s) => setSaved(s ? [...saved, e.id] : saved.filter((x) => x !== e.id))} /></A.Card></li>)}
        </ul>
        <div style={{ height: 72 }} />
      </div>
      <div style={{ position: 'relative' }}>
        <div style={{ position: 'absolute', right: 16, bottom: 'calc(100% + 16px)' }}><A.FloatingActionButton position="static" label="Create event" icon={Plus} /></div>
        <A.BottomNavigationBar position="static" items={[{ label: 'Discover', icon: Home, href: '#', current: true }, { label: 'Search', icon: Search, href: '#' }, { label: 'Calendar', icon: Calendar, href: '#', badge: 2 }, { label: 'Profile', icon: User, href: '#' }]} />
      </div>
    </div>
  );
}
