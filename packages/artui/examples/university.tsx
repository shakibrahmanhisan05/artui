// University portal: mega navigation, course finder, program tabs, events agenda, admissions FAQ, stats.
import { useState } from 'react';
import * as A from '../src';
import { Book, Calendar, User, MapPin, Search } from '@tarunno/articon/react';

const courses = [
  { code: 'BIO 210', title: 'Plant physiology', school: 'Science', level: 'Undergraduate', weeks: 12, seed: 'plant' },
  { code: 'HIS 340', title: 'Coastal histories', school: 'Humanities', level: 'Undergraduate', weeks: 10, seed: 'coast' },
  { code: 'CS 512', title: 'Accessible interfaces', school: 'Computing', level: 'Postgraduate', weeks: 12, seed: 'ui' },
  { code: 'ENV 420', title: 'Watershed restoration', school: 'Science', level: 'Postgraduate', weeks: 8, seed: 'water' },
];
export function University() {
  const [level, setLevel] = useState('Undergraduate');
  const [q, setQ] = useState('');
  const shown = courses.filter((c) => c.level === level && (c.title + c.code).toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <A.UtilityBar start={<><a href="#">Students</a><a href="#">Staff</a><a href="#">Alumni</a></>} end={<><a href="#">Library</a><a href="#">Contact</a></>} />
      <A.SiteHeader brand={<a href="#"><b>Northfield</b>&nbsp;College</a>} items={[{ label: 'Study', mega: { columns: [{ title: 'Programmes', items: [{ label: 'Undergraduate', icon: Book, description: '42 degrees' }, { label: 'Postgraduate', icon: Book, description: 'Masters and doctoral' }] }, { title: 'Apply', items: [{ label: 'How to apply' }, { label: 'Fees and funding' }, { label: 'Open days', icon: Calendar }] }], featured: <A.EventCard href="#" title="Winter open day" start={new Date('2027-01-17T10:00')} place="Main campus" /> } }, { label: 'Research', href: '#' }, { label: 'Campus life', href: '#' }, { label: 'About', href: '#' }]} actions={<><A.IconButton label="Search" icon={Search} /><A.Button>Apply</A.Button></>} />
      <A.Hero layout="split" kicker="Applications for 2027 are open" title="Learn alongside the people who are changing the field." lead="Small seminars, real research from year one, and a campus on the edge of the estuary." actions={<><A.Button size="lg">Find a course</A.Button><A.Button size="lg" variant="outline" tone="neutral">Book an open day</A.Button></>} media={<A.ImagePlaceholder seed="campus" ratio="5 / 4" motif="interior" label="Illustrated campus" />} motif />
      <main className="aui-container">
        <A.ContentSection title="Course finder" container={false} actions={<A.Tabs value={level} onValueChange={setLevel} variant="pill"><A.Tabs.List label="Level"><A.Tabs.Trigger value="Undergraduate">Undergraduate</A.Tabs.Trigger><A.Tabs.Trigger value="Postgraduate">Postgraduate</A.Tabs.Trigger></A.Tabs.List></A.Tabs>}>
          <A.Stack gap={5}>
            <div style={{ maxWidth: 480 }}><A.SearchField label="Search courses" hideLabel placeholder="Search by title or code" value={q} onChange={(e) => setQ(e.target.value)} /></div>
            <p className="aui-muted" role="status">{shown.length} {level.toLowerCase()} course{shown.length === 1 ? '' : 's'}</p>
            {shown.length ? <A.Grid min="240px" gap={5}>{shown.map((c) => <A.CourseCard key={c.code} href="#" title={c.title} category={`${c.code} · ${c.school}`} excerpt={`${c.weeks} weeks · seminars and lab work`} media={<A.ImagePlaceholder seed={c.seed} ratio="16 / 9" motif="landscape" />} />)}</A.Grid> : <A.EmptyState size="sm" title="No courses match" description="Try a shorter search or switch level." actions={<A.Button size="sm" variant="outline" tone="neutral" onClick={() => setQ('')}>Clear search</A.Button>} />}
          </A.Stack>
        </A.ContentSection>
        <A.StatsStrip stats={[{ value: '14:1', label: 'Students per teacher' }, { value: '92%', label: 'In work or study after 15 months', note: 'Graduate outcomes 2025' }, { value: '38', label: 'Research centres' }]} />
        <div className="aui-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))', gap: 'var(--aui-s-9)', marginBlock: 'var(--aui-s-11)' }}>
          <section><A.SectionHeading title="This week on campus" as="h2" /><A.AgendaView events={[{ id: '1', title: 'Public lecture: tides and time', start: new Date(new Date().setHours(18, 0)), end: new Date(new Date().setHours(19, 30)), location: 'Harbour Hall' }, { id: '2', title: 'Careers fair', start: new Date(Date.now() + 2 * 864e5), end: new Date(Date.now() + 2 * 864e5 + 4 * 36e5), location: 'Sports centre', tone: 'accent' }]} /></section>
          <section><A.SectionHeading title="Admissions questions" as="h2" /><A.Accordion type="multiple" items={[{ id: 'a', title: 'What grades do I need?', content: 'Typical offers are listed on each course page; we consider context.' }, { id: 'b', title: 'Can I apply without a portfolio?', content: 'Yes for most courses. Art and design courses ask for one.' }, { id: 'c', title: 'Is there accommodation?', content: 'First-year students are guaranteed a room if they apply by June 30.' }]} /></section>
        </div>
      </main>
      <A.SiteFooter brand={<b>Northfield College</b>} tagline={<><MapPin size={14} aria-hidden /> Estuary Road, Northfield</>} groups={[{ title: 'Study', links: [{ label: 'Undergraduate', href: '#' }, { label: 'Postgraduate', href: '#' }] }, { title: 'Visit', links: [{ label: 'Open days', href: '#' }, { label: 'Maps', href: '#' }] }, { title: 'Students', links: [{ label: 'Timetables', href: '#' }, { label: 'Support', href: '#' }] }]} social={<A.SocialLinks links={[{ label: 'Newsletter', href: '#', icon: User }]} />} legal={<A.LegalBar owner="Northfield College" links={[{ label: 'Accessibility', href: '#' }, { label: 'Privacy', href: '#' }]} />} />
    </div>
  );
}
