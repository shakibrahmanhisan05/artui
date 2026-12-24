// Mobile app layout (events app): large-title header, search, segmented filter with an empty state, featured event,
// event list with save buttons, FAB and bottom navigation. The city guide and its events are made-up demo content.
import { useState } from 'react';
import * as A from '../index';
import { Home, Search, Calendar, User, Plus, Ticket, MapPin, Clock } from '@tarunno/articon/react';
import { DemoNotice } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

const events = [
  { id: '1', t: 'Night market by the river', d: 'Fri 19:00 · Riverside steps', tag: 'Food', when: 'week', scene: 'food' as const },
  { id: '2', t: 'Letterpress workshop', d: 'Sat 10:00 · Print House', tag: 'Making', when: 'week', scene: 'workspace' as const },
  { id: '3', t: 'Low Light Festival', d: 'Sat 21:00 · Old Docks', tag: 'Music', when: 'week', scene: 'city' as const },
  { id: '4', t: 'Tide-pool walk', d: 'Sun 08:30 · North Beach', tag: 'Outdoors', when: 'week', scene: 'nature' as const },
  { id: '5', t: 'Open studio evening', d: 'Today 18:00 · Canal Yard', tag: 'Art', when: 'today', scene: 'abstract' as const },
];

export default function MobileApp() {
  const [when, setWhen] = useState('week');
  const [saved, setSaved] = useState<string[]>(['3']);
  const shown = events.filter((e) => e.when === when);
  return (
    <div className="mob">
      <DemoNotice />
      <div data-section="header"><A.MobileHeader large title="Tonight & soon" subtitle="Things to do in your city" trailing={<A.IconButton label="Your tickets" icon={Ticket} />} /></div>
      <div className="mob__scroll">
        <div data-section="search"><A.MobileSearchBar placeholder="Search events" onSearch={() => {}} suggestions={(q) => events.map((e) => e.t).filter((t) => t.toLowerCase().includes(q.toLowerCase()))} /></div>
        <A.SegmentedControl label="When" fullWidth value={when} onValueChange={setWhen} options={[{ value: 'today', label: 'Today' }, { value: 'week', label: 'This week' }, { value: 'later', label: 'Later' }]} />
        {when === 'week' && (
          <section data-section="featured" aria-label="Featured" className="mob__featured">
            <A.ScenePlaceholder scene="city" ratio="16 / 9" label="Illustration of the old docks at night (demo)" />
            <div className="mob__featured-body"><A.Badge size="sm" tone="brand">Featured</A.Badge><h2>Low Light Festival</h2><p className="aui-muted"><Clock size={14} aria-hidden="true" /> Sat 21:00 <MapPin size={14} aria-hidden="true" /> Old Docks</p><A.Button size="sm" icon={Ticket}>Get tickets</A.Button></div>
          </section>
        )}
        <section data-section="event-list" aria-label="Events">
          {shown.length ? (
            <ul className="aui-stack mob__list">
              {shown.map((e) => <li key={e.id}><A.Card pad="sm" orientation="horizontal" className="mob__card"><div className="mob__thumb"><A.ScenePlaceholder scene={e.scene} ratio="1" /></div><div className="mob__info"><A.Badge size="sm" tone="accent">{e.tag}</A.Badge><p className="aui-card__title">{e.t}</p><p className="aui-muted">{e.d}</p></div><A.WishlistButton product={e.t} saved={saved.includes(e.id)} onSavedChange={(s) => setSaved(s ? [...saved, e.id] : saved.filter((x) => x !== e.id))} /></A.Card></li>)}
            </ul>
          ) : <A.EmptyState size="sm" title="Nothing listed yet" description="Events further ahead appear here about a month before." actions={<A.Button size="sm" variant="outline" tone="neutral" onClick={() => setWhen('week')}>See this week</A.Button>} />}
        </section>
        <div style={{ height: 72 }} />
      </div>
      <div data-section="bottom-navigation" style={{ position: 'relative' }}>
        <div style={{ position: 'absolute', right: 16, bottom: 'calc(100% + 16px)' }}><A.FloatingActionButton position="static" label="Create event" icon={Plus} /></div>
        <A.BottomNavigationBar position="static" items={[{ label: 'Discover', icon: Home, href: '#', current: true }, { label: 'Search', icon: Search, href: '#' }, { label: 'Calendar', icon: Calendar, href: '#', badge: 2 }, { label: 'Profile', icon: User, href: '#' }]} />
      </div>
      <style>{`
.mob{display:grid;grid-template-rows:auto auto minmax(0,1fr) auto;height:100%;min-height:600px;max-width:430px;margin:0 auto;border-inline:var(--aui-bw) solid var(--aui-c-border);background:var(--aui-c-canvas)}
.mob__scroll{overflow-y:auto;padding:var(--aui-s-4);display:grid;gap:var(--aui-s-4);align-content:start;grid-auto-rows:max-content}
.mob__featured{border:var(--aui-bw) solid var(--aui-c-border);border-radius:var(--aui-r-surface);overflow:hidden;background:var(--aui-c-surface)}
.mob__featured-body{display:grid;gap:var(--aui-s-2);justify-items:start;padding:var(--aui-s-4)}
.mob__featured-body h2{margin:0;font-size:var(--aui-fs-xl)}
.mob__featured-body p{margin:0;display:flex;align-items:center;gap:var(--aui-s-1);font-size:var(--aui-fs-sm)}
.mob__list{list-style:none;margin:0;padding:0;--gap:var(--aui-s-3)}
.mob__card{align-items:center;flex-direction:row}
.mob__thumb{width:72px;flex:none;border-radius:var(--aui-r-md);overflow:hidden}
.mob__info{flex:1;min-width:0}.mob__info .aui-card__title{font-size:var(--aui-fs-md);margin:var(--aui-s-1) 0 0}.mob__info .aui-muted{font-size:var(--aui-fs-ui-sm);margin:0}
`}</style>
    </div>
  );
}
export { MobileApp };

// ── template metadata (not copied into exported starters) ──
export const meta: TemplateMeta = {
  slug: 'mobile-app',
  name: 'Mobile app layout',
  description: 'Phone-first events app: large-title header, search with suggestions, a segmented filter with an empty state, a featured event, a saveable event list, FAB and bottom navigation.',
  tags: ['personal'],
  recommendedPalettes: ['magenta-marigold-night', 'festival-poster', 'coral-reef-pop'],
  stylePack: 'press-it',
  sections: ['Header', 'Search', 'Featured', 'Event list', 'Bottom navigation'],
  lang: 'en',
  layout: 'mobile',
  theme: { typography: { display: '"Bricolage Grotesque Variable", system-ui, sans-serif', body: '"Bricolage Grotesque Variable", system-ui, sans-serif', ui: '"Bricolage Grotesque Variable", system-ui, sans-serif', displayWeight: 800, displayTracking: -0.045, bodyWeight: 450 } },
  ...usage('mobile-app'),
};
