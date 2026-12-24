// University portal: utility bar, mega navigation, hero, course finder with tabs and an empty state, study options,
// events agenda, admissions FAQ and footer. "Northfield College" and its courses are made-up demo content.
import { useState } from 'react';
import * as A from '../index';
import { Book, Calendar, User, MapPin, Search, FlaskConical, Library, Globe, HandCoins } from '@tarunno/articon/react';
import { DemoNotice } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

const courses = [
  { code: 'BIO 210', title: 'Plant physiology', school: 'Science', level: 'Undergraduate', weeks: 12, scene: 'nature' as const },
  { code: 'HIS 340', title: 'Coastal histories', school: 'Humanities', level: 'Undergraduate', weeks: 10, scene: 'travel' as const },
  { code: 'CS 512', title: 'Accessible interfaces', school: 'Computing', level: 'Postgraduate', weeks: 12, scene: 'devices' as const },
  { code: 'ENV 420', title: 'Watershed restoration', school: 'Science', level: 'Postgraduate', weeks: 8, scene: 'bd-river' as const },
];
/** Demo events are placed relative to today, at fixed clock times. */
const at = (days: number, h: number, m = 0) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(h, m, 0, 0); return d; };

export default function University() {
  const [level, setLevel] = useState('Undergraduate');
  const [q, setQ] = useState('');
  const shown = courses.filter((c) => c.level === level && (c.title + c.code).toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <DemoNotice />
      <div data-section="header"><A.UtilityBar start={<><a href="#">Students</a><a href="#">Staff</a><a href="#">Alumni</a></>} end={<><a href="#">Library</a><a href="#">Contact</a></>} />
      <A.SiteHeader brand={<a href="#"><b>Northfield</b>&nbsp;College</a>} items={[{ label: 'Study', mega: { columns: [{ title: 'Programmes', items: [{ label: 'Undergraduate', icon: Book, description: 'Bachelor degrees' }, { label: 'Postgraduate', icon: Book, description: 'Masters and doctoral' }] }, { title: 'Apply', items: [{ label: 'How to apply' }, { label: 'Fees and funding' }, { label: 'Open days', icon: Calendar }] }], featured: <A.EventCard href="#" title="Winter open day" start={new Date('2027-01-17T10:00')} place="Main campus" /> } }, { label: 'Research', href: '#' }, { label: 'Campus life', href: '#' }, { label: 'About', href: '#' }]} actions={<><A.IconButton label="Search" icon={Search} /><A.Button>Apply</A.Button></>} /></div>
      <div data-section="hero"><A.Hero layout="split" kicker="Applications for 2027 are open" title="Learn alongside the people who are changing the field." lead="Small seminars, real research from year one, and a campus on the edge of the estuary." actions={<><A.Button size="lg">Find a course</A.Button><A.Button size="lg" variant="outline" tone="neutral">Book an open day</A.Button></>} media={<A.ScenePlaceholder scene="campus" ratio="5 / 4" label="Illustration of the campus (demo)" />} motif /></div>
      <main className="aui-container">
        <div data-section="course-finder"><A.ContentSection title="Course finder" container={false} actions={<A.Tabs value={level} onValueChange={setLevel} variant="pill"><A.Tabs.List label="Level"><A.Tabs.Trigger value="Undergraduate">Undergraduate</A.Tabs.Trigger><A.Tabs.Trigger value="Postgraduate">Postgraduate</A.Tabs.Trigger></A.Tabs.List></A.Tabs>}>
          <A.Stack gap={5}>
            <div style={{ maxWidth: 480 }}><A.SearchField label="Search courses" hideLabel placeholder="Search by title or code" value={q} onChange={(e) => setQ(e.target.value)} /></div>
            <p className="aui-muted" role="status">{shown.length} {level.toLowerCase()} course{shown.length === 1 ? '' : 's'}</p>
            {shown.length ? <A.Grid min="240px" gap={5}>{shown.map((c) => <A.CourseCard key={c.code} href="#" title={c.title} category={`${c.code} · ${c.school}`} excerpt={`${c.weeks} weeks · seminars and lab work`} media={<A.ScenePlaceholder scene={c.scene} ratio="16 / 9" />} />)}</A.Grid> : <A.EmptyState size="sm" title="No courses match" description="Try a shorter search or switch level." actions={<A.Button size="sm" variant="outline" tone="neutral" onClick={() => setQ('')}>Clear search</A.Button>} />}
          </A.Stack>
        </A.ContentSection></div>
        <section data-section="study-options" className="uni-opts"><A.SectionHeading title="Ways to study" as="h2" />
          <A.FeatureGrid columns={4} features={[{ icon: FlaskConical, title: 'Research from year one', description: 'Join a lab or archive project in your first term.' }, { icon: Globe, title: 'A term abroad', description: 'Partner universities on four continents.' }, { icon: Library, title: 'Evening and part-time', description: 'Most courses run in the evening too.' }, { icon: HandCoins, title: 'Bursaries', description: 'Help with fees and living costs. Check if you qualify.' }]} />
        </section>
        <div className="aui-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))', gap: 'var(--aui-s-9)', marginBlock: 'var(--aui-s-11)' }}>
          <section data-section="events"><A.SectionHeading title="This week on campus" as="h2" /><A.AgendaView events={[{ id: '1', title: 'Public lecture: tides and time', start: at(0, 18), end: at(0, 19, 30), location: 'Harbour Hall' }, { id: '2', title: 'Careers fair', start: at(2, 10), end: at(2, 14), location: 'Sports centre', tone: 'accent' }]} /></section>
          <section data-section="admissions-faq"><A.SectionHeading title="Admissions questions" as="h2" /><A.Accordion type="multiple" items={[{ id: 'a', title: 'What grades do I need?', content: 'Typical offers are listed on each course page; we consider context.' }, { id: 'b', title: 'Can I apply without a portfolio?', content: 'Yes for most courses. Art and design courses ask for one.' }, { id: 'c', title: 'Is there accommodation?', content: 'First-year students are guaranteed a room if they apply by June 30.' }]} /></section>
        </div>
      </main>
      <div data-section="footer"><A.SiteFooter brand={<b>Northfield College</b>} tagline={<><MapPin size={14} aria-hidden /> Estuary Road, Northfield</>} groups={[{ title: 'Study', links: [{ label: 'Undergraduate', href: '#' }, { label: 'Postgraduate', href: '#' }] }, { title: 'Visit', links: [{ label: 'Open days', href: '#' }, { label: 'Maps', href: '#' }] }, { title: 'Students', links: [{ label: 'Timetables', href: '#' }, { label: 'Support', href: '#' }] }]} social={<A.SocialLinks links={[{ label: 'Newsletter', href: '#', icon: User }]} />} legal={<A.LegalBar owner="Northfield College (demo)" links={[{ label: 'Accessibility', href: '#' }, { label: 'Privacy', href: '#' }]} />} /></div>
      <style>{`.uni-opts{padding-block:var(--aui-s-9);border-top:var(--aui-bw) solid var(--aui-c-divider)}`}</style>
    </div>
  );
}
export { University };

// ── template metadata (not copied into exported starters) ──
export const meta: TemplateMeta = {
  slug: 'university',
  name: 'University portal',
  description: 'College site with a utility bar, mega navigation, a course finder with level tabs and an empty state, study options, an events agenda and admissions FAQ.',
  tags: ['education'],
  recommendedPalettes: ['education-cobalt-sunshine', 'ivory-bordeaux', 'midnight-ink-sky'],
  stylePack: 'press-it',
  sections: ['Header', 'Hero', 'Course finder', 'Study options', 'Events', 'Admissions FAQ', 'Footer'],
  lang: 'en',
  layout: 'page',
  theme: { typography: { display: '"Mona Sans Variable", system-ui, sans-serif', body: '"Mona Sans Variable", system-ui, sans-serif', ui: '"Mona Sans Variable", system-ui, sans-serif', displayWeight: 800, displayTracking: -0.045, bodyWeight: 450 } },
  ...usage('university'),
};
