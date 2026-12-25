// University, "Northfield College": the campus is a board game. Header with a mega menu; the hero is the board, a road
// with five buildings, each one a way in; the course finder deals three course cards for the subject you press; three
// roads of different length for the ways to study; a week of dated tickets; the admissions rules on a rule card with
// the questions under it; and the board's edge as the footer. "Northfield College", its courses and events are demo content.
import { useState, type CSSProperties } from 'react';
import * as A from '../index';
import { Book, BookOpen, Calendar, Clock, Dices, Flag, FlaskConical, Globe, Library, MapPin, Palette, Search, Ticket, Trees, Trophy, University as Uni, Laptop } from '@tarunno/articon/react';
import { DemoNotice, Toy } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

type Ink = 'brand' | 'accent2' | 'text' | 'surface';
/** Buildings on the board: icon, name, where it leads, its ink, and its place on a wide board (x, y, size) and on a phone (mx, my). */
const BUILDINGS = [
  { I: Uni, name: 'Start here', href: '#courses', ink: 'brand', x: 30, y: 71, s: 236, mx: 27, my: 39 },
  { I: Library, name: 'Library, all night', href: '#events', ink: 'accent2', x: 55, y: 38, s: 190, mx: 73, my: 49 },
  { I: FlaskConical, name: 'Labs', href: '#courses', ink: 'surface', x: 68, y: 74, s: 176, mx: 27, my: 61 },
  { I: Trophy, name: 'Sport', href: '#events', ink: 'accent2', x: 88, y: 77, s: 160, mx: 73, my: 72 },
  { I: Trees, name: 'Halls in the wood', href: '#faq', ink: 'text', x: 86, y: 25, s: 206, mx: 30, my: 86 },
] as const;
const ROAD = 'M-20 700 C 180 560, 300 740, 460 600 S 640 300, 820 420 S 1010 690, 1120 560 S 1180 240, 1310 200';
const ROAD_PHONE = 'M-20 250 C 60 250, 60 350, 150 350 S 330 340, 330 430 S 60 450, 60 540 S 330 530, 330 630 S 260 720, 160 750 S 60 790, 40 920';

type Subject = 'science' | 'humanities' | 'computing' | 'design';
const SUBJECTS: { value: Subject; label: string; ink: Ink; I: typeof Book }[] = [
  { value: 'science', label: 'Science', ink: 'brand', I: FlaskConical },
  { value: 'humanities', label: 'Humanities', ink: 'accent2', I: BookOpen },
  { value: 'computing', label: 'Computing', ink: 'text', I: Laptop },
  { value: 'design', label: 'Design', ink: 'surface', I: Palette },
];
const COURSES: Record<Subject, { code: string; title: string; award: string; years: string; blurb: string }[]> = {
  science: [
    { code: 'SCI 01', title: 'Marine biology', award: 'BSc', years: '3 years', blurb: 'Field weeks on the estuary from the first term.' },
    { code: 'SCI 02', title: 'Environmental science', award: 'BSc', years: '3 or 4 years', blurb: 'Soil, water and air, measured by you.' },
    { code: 'SCI 03', title: 'Watershed restoration', award: 'MSc', years: '1 year', blurb: 'Bring a river back, with a partner council.' },
  ],
  humanities: [
    { code: 'HUM 01', title: 'Coastal histories', award: 'BA', years: '3 years', blurb: 'Ports, floods and the people who stayed.' },
    { code: 'HUM 02', title: 'English and creative writing', award: 'BA', years: '3 years', blurb: 'Read widely, write every week, get edited.' },
    { code: 'HUM 03', title: 'Public history', award: 'MA', years: '1 year', blurb: 'Make an exhibition with the town museum.' },
  ],
  computing: [
    { code: 'CMP 01', title: 'Computer science', award: 'BSc', years: '3 years', blurb: 'From logic gates to the systems people use.' },
    { code: 'CMP 02', title: 'Data and society', award: 'BSc', years: '3 years', blurb: 'Numbers, and what they do to the people in them.' },
    { code: 'CMP 03', title: 'Accessible interfaces', award: 'MSc', years: '1 year', blurb: 'Design and test with disabled users from week one.' },
  ],
  design: [
    { code: 'DES 01', title: 'Product design', award: 'BA', years: '3 years', blurb: 'Sketch, build, break and build again in the workshop.' },
    { code: 'DES 02', title: 'Illustration', award: 'BA', years: '3 years', blurb: 'Pictures for books, walls and screens.' },
    { code: 'DES 03', title: 'Design for public services', award: 'MA', years: '1 year', blurb: 'Redesign a real form with the people who fill it in.' },
  ],
};

/** Three roads: one square per year, the last square is graduation. */
const ROADS: { title: string; text: string; squares: ('year' | 'abroad')[] }[] = [
  { title: 'Full time', text: 'Three years on campus. The shortest road.', squares: ['year', 'year', 'year'] },
  { title: 'With a year abroad', text: 'Four years. The third is at a partner university.', squares: ['year', 'year', 'abroad', 'year'] },
  { title: 'Part time', text: 'Six years, two evenings a week. Keep your job.', squares: ['year', 'year', 'year', 'year', 'year', 'year'] },
];

/** One fixed week in January, so the tickets read the same everywhere (the last day to apply is the Friday). */
const WEEK = [
  { title: 'Public lecture: tides and time', time: '6 pm', place: 'Harbour Hall' },
  { title: 'Open lab: build a water filter', time: '2 pm', place: 'Labs' },
  { title: 'Careers fair', time: '10 am', place: 'Sports centre' },
  { title: 'Library late: quiet reading until midnight', time: '8 pm', place: 'Library' },
  { title: 'Last day to apply: the help desk is open all day', time: '9 am', place: 'Start here' },
].map((e, i) => ({ ...e, date: new Date(2027, 0, 11 + i) }));
const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'short' });
const month = new Intl.DateTimeFormat('en-GB', { month: 'short' });

const RULES = [
  'Apply by 15 January for a September start.',
  'One form covers up to five courses.',
  'Most courses need no portfolio. Art and design courses ask for one.',
  'Apply by 30 June and a first-year room in the halls is yours.',
];

export default function University() {
  const [subject, setSubject] = useState<Subject>('science');
  const [seats, setSeats] = useState<number[]>([]);
  const sub = SUBJECTS.find((s) => s.value === subject)!;
  const cards = COURSES[subject];
  return (
    <div className="tpl-nf">
      <DemoNotice />
      <div data-section="header" className="nf-head">
        <A.SiteHeader brand={<a href="#top" className="nf-brand"><Uni size={26} aria-hidden="true" /><span><b>Northfield</b> College</span></a>}
          items={[{ label: 'Study', mega: { columns: [{ title: 'Programmes', items: [{ label: 'Undergraduate', icon: Book, description: 'Bachelor degrees' }, { label: 'Postgraduate', icon: Book, description: 'Masters and doctoral' }] }, { title: 'Apply', items: [{ label: 'How to apply' }, { label: 'Fees and funding' }, { label: 'Open days', icon: Calendar }] }], featured: <A.EventCard href="#events" title="Winter open day" start={new Date(2027, 0, 16, 10)} place="Start here" /> } }, { label: 'Courses', href: '#courses' }, { label: 'Campus week', href: '#events' }, { label: 'Admissions', href: '#faq' }]}
          actions={<><A.IconButton label="Search" icon={Search} /><A.Button href="#faq">Apply by 15 January</A.Button></>} />
      </div>
      <main id="top">
        <section data-section="hero" className="nf-board" aria-labelledby="nf-h1">
          <svg className="nf-road nf-road--wide" viewBox="0 0 1280 780" preserveAspectRatio="none" aria-hidden="true"><path d={ROAD} /><path d={ROAD} /></svg>
          <svg className="nf-road nf-road--phone" viewBox="0 0 390 900" preserveAspectRatio="none" aria-hidden="true"><path d={ROAD_PHONE} /><path d={ROAD_PHONE} /></svg>
          <div className="nf-board__text">
            <h1 id="nf-h1">Walk in anywhere</h1>
            <p>Every building on this board is a way in. Press one and start there.</p>
          </div>
          <nav aria-label="Campus" className="nf-map">
            <ul>
              {BUILDINGS.map((b) => (
                <li key={b.name} style={{ '--x': `${b.x}%`, '--y': `${b.y}%`, '--s': `${b.s}px`, '--mx': `${b.mx}%`, '--my': `${b.my}%` } as CSSProperties}>
                  <a href={b.href} className="nf-b"><Toy ground="accent" sky={99} parts={[{ icon: b.I, ink: b.ink, size: 86 }]} /><span className="nf-b__l">{b.name}</span></a>
                </li>
              ))}
            </ul>
          </nav>
        </section>

        <section id="courses" data-section="course-finder" className="nf-deal" aria-labelledby="nf-cf">
          <div className="nf-deal__head">
            <h2 id="nf-cf">Course finder</h2>
            <p>Press a subject and three course cards turn up.</p>
            <div className="nf-deal__pick">
              <A.SegmentedControl label="Subject" showLabel fullWidth size="lg" value={subject} onValueChange={(v) => setSubject(v as Subject)} options={SUBJECTS.map((s) => ({ value: s.value, label: s.label }))} />
              <p className="nf-deal__count" role="status">3 {sub.label.toLowerCase()} courses</p>
            </div>
          </div>
          <ul className="nf-cards" key={subject}>
            {cards.map((c, i) => (
              <li key={c.code} style={{ '--i': i } as CSSProperties}>
                <article className="nf-card" data-ink={sub.ink}>
                  <div className="nf-card__band"><sub.I size={30} variant="solid" aria-hidden="true" /><span className="nf-card__code">{c.code}</span></div>
                  <h3>{c.title}</h3>
                  <p>{c.blurb}</p>
                  <dl><div><dt>Award</dt><dd>{c.award}</dd></div><div><dt>Length</dt><dd>{c.years}</dd></div></dl>
                  <a href="#faq" className="nf-card__go">Read about {c.title}</a>
                </article>
              </li>
            ))}
          </ul>
        </section>

        <section id="options" data-section="study-options" className="nf-roads" aria-labelledby="nf-so">
          <h2 id="nf-so">Three roads to a degree</h2>
          <ul>
            {ROADS.map((r) => (
              <li key={r.title} className="nf-roadrow">
                <div><h3>{r.title}</h3><p>{r.text}</p></div>
                <ol className="nf-track" aria-label={`${r.title}: ${r.squares.length} years`}>
                  {r.squares.map((q, i) => q === 'abroad'
                    ? <li key={i} data-kind="abroad"><Globe size={26} aria-hidden="true" /><small>Abroad</small></li>
                    : <li key={i}><small>Year</small> <b>{i + 1}</b></li>)}
                  <li data-kind="end"><Flag size={26} variant="solid" aria-hidden="true" /><small>Graduate</small></li>
                </ol>
              </li>
            ))}
          </ul>
        </section>

        <section id="events" data-section="events" className="nf-week" aria-labelledby="nf-ev">
          <div className="nf-week__head"><h2 id="nf-ev">A week on campus</h2><p>Monday 11 to Friday 15 January. Save a seat and it is yours.</p></div>
          <ol className="nf-tickets">
            {WEEK.map((e, i) => {
              const on = seats.includes(i);
              return (
                <li key={e.title} className="nf-ticket" data-on={on || undefined}>
                  <p className="nf-ticket__stub"><span>{weekday.format(e.date)}</span> <b>{e.date.getDate()}</b> <span>{month.format(e.date)}</span></p>
                  <div className="nf-ticket__body">
                    <h3>{e.title}</h3>
                    <p><Clock size={16} aria-hidden="true" /> {e.time} <MapPin size={16} aria-hidden="true" /> {e.place}</p>
                    <A.Button size="sm" variant={on ? 'solid' : 'outline'} tone={on ? 'brand' : 'neutral'} icon={Ticket} aria-pressed={on} aria-label={`${on ? 'Seat saved' : 'Save a seat'}, ${e.title}`}
                      onClick={() => setSeats((s) => (on ? s.filter((x) => x !== i) : [...s, i]))}>{on ? 'Seat saved' : 'Save a seat'}</A.Button>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <section id="faq" data-section="admissions-faq" className="nf-rules" aria-labelledby="nf-rc">
          <div className="nf-rulecard">
            <p className="nf-rulecard__top"><Dices size={34} variant="solid" aria-hidden="true" /> Rule card</p>
            <h2 id="nf-rc">How to apply</h2>
            <ol className="nf-rulelist">{RULES.map((r) => <li key={r}>{r}</li>)}</ol>
            <h3>Questions people ask</h3>
            <A.Accordion type="multiple" items={[{ id: 'a', title: 'What grades do I need?', content: 'Typical offers are listed on each course page; we consider context.' }, { id: 'b', title: 'Can I apply without a portfolio?', content: 'Yes for most courses. Art and design courses ask for one.' }, { id: 'c', title: 'Is there accommodation?', content: 'First-year students are guaranteed a room if they apply by 30 June.' }]} />
            <p className="nf-rulecard__ask">Still stuck? <A.Button size="sm" variant="outline" tone="neutral" href="mailto:admissions@northfield.example">Write to admissions</A.Button></p>
          </div>
        </section>
      </main>
      <div data-section="footer" className="nf-edge">
        <A.SiteFooter brand={<span className="nf-brand"><Uni size={22} aria-hidden="true" /><span><b>Northfield</b> College</span></span>} tagline={<><MapPin size={14} aria-hidden="true" /> Estuary Road, Northfield</>}
          groups={[{ title: 'Study', links: [{ label: 'Undergraduate', href: '#courses' }, { label: 'Postgraduate', href: '#courses' }] }, { title: 'Visit', links: [{ label: 'Open days', href: '#events' }, { label: 'Campus map', href: '#top' }] }, { title: 'Students', links: [{ label: 'Timetables', href: '#' }, { label: 'Support', href: '#' }] }]}
          legal={<A.LegalBar owner="Northfield College (demo)" links={[{ label: 'Accessibility', href: '#' }, { label: 'Privacy', href: '#' }]} />} />
      </div>
      <style>{`
.tpl-nf{background:var(--aui-c-canvas);color:var(--aui-c-text)}
.nf-brand{display:inline-flex;align-items:center;gap:10px;color:inherit;text-decoration:none;font-size:20px;letter-spacing:-.02em}
.nf-brand b{font-weight:820}
.nf-head .aui-header__bar{background:var(--aui-c-accent);border-bottom:3px solid var(--aui-c-text)}
.nf-head .aui-header__row{color:var(--aui-c-accent-fg)}
.nf-head .aui-navlist > ul > li > .aui-navlink,.nf-head .aui-navlist > ul > li > .aui-navlink:is(:hover,[aria-expanded="true"]),.nf-head .aui-header__end .aui-iconbtn{color:var(--aui-c-accent-fg)}
.nf-head .aui-navlist > ul > li > .aui-navlink .aui-navlink__chev{color:inherit}
.nf-head .aui-navlist__ind,.nf-head .aui-navlist__ind[data-hovering]{background:color-mix(in oklab,var(--aui-c-accent-fg) 12%,transparent)}
.nf-head .aui-navlist__ind::after{background:var(--aui-c-accent-fg)}
.nf-head .aui-megamenu-pop{color:var(--aui-c-text)}

.nf-board{position:relative;overflow:hidden;min-height:780px;background:var(--aui-c-accent);color:var(--aui-c-accent-fg);container-type:inline-size}
.nf-road{position:absolute;inset:0;width:100%;height:100%}
.nf-road path{fill:none;stroke-linecap:round;vector-effect:non-scaling-stroke}
.nf-road path:first-child{stroke:var(--aui-c-surface);stroke-width:46px}
.nf-road path:last-child{stroke:var(--aui-c-brand);stroke-width:5px;stroke-dasharray:1 22}
.nf-road--phone{display:none}
.nf-board__text{position:relative;z-index:1;padding:28px 40px 0;max-width:640px}
.nf-board h1{margin:0;font-size:clamp(56px,8.4cqi,112px);line-height:.88;font-weight:850;letter-spacing:-.055em;max-width:9.5ch}
.nf-board__text p{margin:18px 0 0;font-size:20px;line-height:1.4;max-width:26ch;font-weight:560}
.nf-map ul{list-style:none;margin:0;padding:0}
.nf-map li{position:absolute;left:var(--x);top:var(--y);width:var(--s);translate:-50% -50%;z-index:2}
.nf-b{display:grid;justify-items:center;gap:6px;color:inherit;text-decoration:none;font-weight:760;font-size:18px;text-align:center;border-radius:14px;transition:translate .18s cubic-bezier(.3,1.4,.5,1)}
.nf-b .aui-toy{width:var(--s);height:var(--s);background:none;overflow:visible}
.nf-b .aui-toy__shade{background:oklch(from var(--aui-c-accent) calc(l * .8) c calc(h - 12))}
.nf-b__l{display:inline-block;padding:5px 12px 6px;border-radius:8px;background:var(--aui-c-text);color:var(--aui-c-text-inverse);line-height:1.2}
.nf-b:hover{translate:0 -6px}
.nf-b:hover .nf-b__l{text-decoration:underline;text-underline-offset:3px}
.nf-b:focus-visible{outline:3px solid var(--aui-c-focus-ring);outline-offset:4px}

.nf-deal{padding:88px 40px 104px;max-width:1320px;margin-inline:auto}
.nf-deal__head{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,560px);grid-template-areas:"t pick" "l pick";column-gap:48px;row-gap:12px;align-items:end;margin-bottom:44px}
.nf-deal h2{grid-area:t;margin:0;font-size:52px;line-height:.95;font-weight:850;letter-spacing:-.05em}
.nf-deal__head > p{grid-area:l;margin:0;font-size:19px;line-height:1.45;color:var(--aui-c-text-muted)}
.nf-deal__pick{grid-area:pick;display:grid;gap:10px}
.nf-deal__pick .aui-segmented-field{justify-items:stretch}
.nf-deal__count{margin:0;font-weight:700;font-size:15px;color:var(--aui-c-text-muted)}
.nf-cards{list-style:none;margin:0;padding:12px 0 0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:26px}
.nf-cards li:nth-child(1){rotate:-2.5deg}.nf-cards li:nth-child(2){rotate:1deg;translate:0 18px}.nf-cards li:nth-child(3){rotate:3deg}
.nf-card{--band:var(--aui-c-brand);--band-fg:var(--aui-c-brand-fg);height:100%;display:grid;grid-template-rows:auto auto 1fr auto auto;gap:12px;padding:10px 10px 20px;background:var(--aui-c-surface);border:3px solid var(--aui-c-text);border-radius:20px;box-shadow:0 6px 0 var(--aui-c-text)}
.nf-card[data-ink="accent2"]{--band:var(--aui-c-accent2);--band-fg:var(--aui-c-text)}
.nf-card[data-ink="text"]{--band:var(--aui-c-text);--band-fg:var(--aui-c-text-inverse)}
.nf-card[data-ink="surface"]{--band:var(--aui-c-accent);--band-fg:var(--aui-c-accent-fg)}
.nf-card__band{display:flex;justify-content:space-between;align-items:center;min-height:120px;padding:14px 16px;border-radius:12px;background:var(--band);color:var(--band-fg)}
.nf-card__band svg{width:64px;height:64px}
.nf-card__code{align-self:start;padding:3px 9px;border-radius:6px;background:var(--aui-c-surface);color:var(--aui-c-text);font-family:var(--aui-font-code);font-size:13px;font-weight:600}
.nf-card h3{margin:6px 10px 0;font-size:24px;line-height:1.1;font-weight:800;letter-spacing:-.03em}
.nf-card > p{margin:0 10px;font-size:16px;line-height:1.45;color:var(--aui-c-text-muted)}
.nf-card dl{margin:0 10px;display:flex;gap:18px;border-top:2px dashed var(--aui-c-border-strong);padding-top:10px}
.nf-card dt{font-size:12px;font-weight:700;color:var(--aui-c-text-muted)}
.nf-card dd{margin:0;font-weight:760}
.nf-card__go{margin:0 10px;color:var(--aui-c-brand-subtle-fg);text-decoration-color:var(--aui-c-brand);text-decoration-thickness:2px;font-weight:720;text-underline-offset:3px}
@media (prefers-reduced-motion:no-preference){.nf-cards .nf-card{animation:nf-turn .42s cubic-bezier(.3,1.3,.5,1) both;animation-delay:calc(var(--i) * 90ms)}@keyframes nf-turn{from{transform:perspective(900px) rotateY(88deg) translateY(-14px)}to{transform:none}}}

.nf-roads{padding:88px 40px;background:var(--aui-c-surface-sunken)}
.nf-roads > *{max-width:1320px;margin-inline:auto}
.nf-roads h2{margin:0 auto 40px;font-size:52px;line-height:.95;font-weight:850;letter-spacing:-.05em}
.nf-roads > ul{list-style:none;padding:0;display:grid;gap:34px}
.nf-roadrow{display:grid;grid-template-columns:minmax(220px,300px) minmax(0,1fr);gap:40px;align-items:center}
.nf-roadrow h3{margin:0;font-size:26px;line-height:1.1;font-weight:800;letter-spacing:-.03em}
.nf-roadrow p{margin:6px 0 0;font-size:17px;line-height:1.45;color:var(--aui-c-text-muted)}
.nf-track{list-style:none;margin:0;padding:12px;display:flex;width:max-content;max-width:100%;background:var(--aui-c-surface);border:3px solid var(--aui-c-text);border-radius:16px;box-shadow:0 5px 0 var(--aui-c-text);position:relative}
.nf-track::before{content:"";position:absolute;left:24px;right:24px;top:50%;border-top:4px dotted var(--aui-c-brand)}
.nf-track li{position:relative;width:92px;height:92px;display:grid;place-content:center;justify-items:center;text-align:center;background:var(--aui-c-canvas);border:2.5px solid var(--aui-c-text);margin-left:-2.5px}
.nf-track li:first-child{margin-left:0;border-radius:10px 0 0 10px}
.nf-track li:last-child{border-radius:0 10px 10px 0}
.nf-track small{display:block;font-size:12px;font-weight:700;color:var(--aui-c-text-muted)}
.nf-track b{font-size:34px;line-height:1;font-weight:850;letter-spacing:-.04em}
.nf-track li[data-kind="abroad"]{background:var(--aui-c-brand);color:var(--aui-c-brand-fg)}
.nf-track li[data-kind="end"]{background:var(--aui-c-accent);color:var(--aui-c-accent-fg)}
.nf-track li:is([data-kind]) small{color:inherit}

.nf-week{padding:88px 40px 96px}
.nf-week__head{max-width:1320px;margin:0 auto 34px;display:flex;flex-wrap:wrap;align-items:end;justify-content:space-between;gap:12px 32px}
.nf-week h2{margin:0;font-size:52px;line-height:.95;font-weight:850;letter-spacing:-.05em}
.nf-week__head p{margin:0;font-size:18px;color:var(--aui-c-text-muted)}
.nf-tickets{list-style:none;margin:0 auto;padding:0;max-width:1320px;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:18px;align-items:start}
.nf-ticket{position:relative;display:grid;background:var(--aui-c-surface);border:2.5px solid var(--aui-c-text);border-radius:16px;box-shadow:0 5px 0 var(--aui-c-text)}
.nf-ticket:nth-child(even){rotate:1.5deg;margin-top:22px}.nf-ticket:nth-child(odd){rotate:-1deg}
.nf-ticket__stub{position:relative;margin:0;padding:14px 16px 16px;display:flex;align-items:baseline;gap:8px;background:var(--aui-c-accent);color:var(--aui-c-accent-fg);border-radius:13px 13px 0 0;border-bottom:3px dashed var(--aui-c-text);font-weight:760}
.nf-ticket[data-on] .nf-ticket__stub{background:var(--aui-c-brand);color:var(--aui-c-brand-fg)}
.nf-ticket__stub b{font-size:46px;line-height:.9;font-weight:850;letter-spacing:-.05em}
.nf-ticket__stub::before,.nf-ticket__stub::after{content:"";position:absolute;bottom:-12px;width:20px;height:20px;border-radius:50%;background:var(--aui-c-canvas);border:2.5px solid var(--aui-c-text)}
.nf-ticket__stub::before{left:-12px;clip-path:inset(0 0 0 50%)}.nf-ticket__stub::after{right:-12px;clip-path:inset(0 50% 0 0)}
.nf-ticket__body{display:grid;gap:10px;justify-items:start;padding:16px}
.nf-ticket h3{margin:0;font-size:18px;line-height:1.2;font-weight:780;letter-spacing:-.02em}
.nf-ticket__body p{margin:0;display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px;font-size:14px;color:var(--aui-c-text-muted)}

.nf-rules{padding:96px 40px 120px;background:var(--aui-c-brand)}
.nf-rulecard{max-width:820px;margin:0 auto;background:var(--aui-c-surface);color:var(--aui-c-text);border:3px solid var(--aui-c-text);border-radius:26px;padding:34px 40px 30px;rotate:-1deg;box-shadow:0 8px 0 var(--aui-c-text);outline:2px solid var(--aui-c-text);outline-offset:-14px}
.nf-rulecard__top{margin:0;display:flex;align-items:center;gap:10px;font-size:14px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--aui-c-text)}
.nf-rulecard__top svg{color:var(--aui-c-accent2)}
.nf-rulecard h2{margin:8px 0 18px;font-size:56px;line-height:.95;font-weight:850;letter-spacing:-.05em}
.nf-rulelist{margin:0 0 28px;padding:0;list-style:none;counter-reset:rule;display:grid;gap:12px}
.nf-rulelist li{counter-increment:rule;display:grid;grid-template-columns:44px 1fr;gap:14px;align-items:baseline;font-size:19px;line-height:1.4;font-weight:560}
.nf-rulelist li::before{content:counter(rule);display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:var(--aui-c-accent);color:var(--aui-c-accent-fg);font-weight:850;font-size:19px;border:2px solid var(--aui-c-text)}
.nf-rulecard h3{margin:0 0 6px;font-size:22px;font-weight:800;letter-spacing:-.02em;border-top:3px double var(--aui-c-text);padding-top:20px}
.nf-rulecard__ask{margin:22px 0 0;display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;font-weight:650}

.nf-edge{background:var(--aui-c-accent);color:var(--aui-c-accent-fg);padding:22px}
.nf-edge::before{content:"";display:block;height:28px;margin-bottom:22px;border:3px solid var(--aui-c-text);border-radius:8px;background:repeating-linear-gradient(90deg,var(--aui-c-surface) 0 56px,var(--aui-c-brand) 56px 112px,var(--aui-c-surface) 112px 168px,var(--aui-c-accent2) 168px 224px)}
.nf-edge .aui-footer{background:var(--aui-c-surface);color:var(--aui-c-text);border:3px solid var(--aui-c-text);border-radius:20px}
@media (prefers-reduced-motion:reduce){.nf-b{transition:none}}

@container aui-root (max-width:1060px){
  .nf-deal__head{grid-template-columns:1fr;grid-template-areas:"t" "l" "pick";row-gap:14px;margin-bottom:30px}
  .nf-roadrow{grid-template-columns:1fr;gap:14px}
  .nf-tickets{grid-template-columns:repeat(2,minmax(0,1fr))}
  .nf-ticket:nth-child(even){margin-top:0}
}
@container aui-root (max-width:760px){
  .nf-board{min-height:900px}
  .nf-road--wide{display:none}.nf-road--phone{display:block}
  .nf-road path:first-child{stroke-width:30px}.nf-road path:last-child{stroke-width:4px;stroke-dasharray:1 15}
  .nf-board__text{padding:22px 18px 0}
  .nf-board h1{font-size:58px}
  .nf-board__text p{font-size:18px}
  .nf-map li{--s:124px!important;left:var(--mx);top:var(--my)}
  .nf-b{font-size:15px}
  .nf-deal,.nf-roads,.nf-week{padding:56px 16px 64px}
  .nf-deal h2,.nf-roads h2,.nf-week h2{font-size:40px}
  .nf-deal .aui-segmented__item{padding-inline:9px;font-size:14px}
  .nf-cards{grid-template-columns:1fr;gap:22px;padding-inline:8px}
  .nf-cards li:nth-child(2){translate:none}
  .nf-card{grid-template-columns:96px 1fr;grid-template-rows:auto auto auto auto;column-gap:14px;row-gap:6px;padding:10px 12px 14px 10px}
  .nf-card__band{grid-row:1 / span 4;min-height:0;flex-direction:column;justify-content:space-between;align-items:center;padding:12px 8px}
  .nf-card__band svg{width:44px;height:44px;order:2}
  .nf-card h3{margin:6px 0 0;font-size:20px}
  .nf-card > p,.nf-card dl,.nf-card__go{margin:0}
  .nf-card > p{font-size:15px}
  .nf-track{padding:8px}
  .nf-track li{width:42px;height:46px}
  .nf-track li small{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
  .nf-track li svg{width:20px;height:20px}
  .nf-track b{font-size:22px}
  .nf-track::before{left:14px;right:14px}
  .nf-tickets{grid-template-columns:1fr;gap:16px}
  .nf-ticket{grid-template-columns:96px 1fr}
  .nf-ticket:nth-child(n){rotate:0deg}
  .nf-ticket__stub{flex-direction:column;align-items:center;justify-content:center;gap:2px;border-radius:13px 0 0 13px;border-bottom:0;border-right:3px dashed var(--aui-c-text);padding:12px 8px}
  .nf-ticket__stub::before,.nf-ticket__stub::after{bottom:auto;left:auto;right:-12px;clip-path:none}
  .nf-ticket__stub::before{top:-12px;clip-path:inset(50% 0 0 0)}.nf-ticket__stub::after{bottom:-12px;clip-path:inset(0 0 50% 0)}
  .nf-ticket__body{padding:14px}
  .nf-rules{padding:56px 12px 72px}
  .nf-rulecard{padding:26px 20px 22px;rotate:0deg;outline-offset:-9px}
  .nf-rulecard h2{font-size:40px}
  .nf-rulelist li{grid-template-columns:34px 1fr;font-size:17px}
  .nf-rulelist li::before{width:30px;height:30px;font-size:16px}
  .nf-edge{padding:12px}
  .nf-edge::before{height:20px;margin-bottom:12px}
}
@container aui-root (max-width:380px){
  .nf-deal .aui-segmented__item{padding-inline:5px;font-size:13.5px}
}
`}</style>
    </div>
  );
}
export { University };

// ── template metadata (not copied into exported starters) ──
export const meta: TemplateMeta = {
  slug: 'university',
  name: 'University portal',
  description: 'College site laid out as a board game: a mega menu, a campus board whose buildings are the ways in, a course finder that deals three cards for the subject you press, three roads of different length for the ways to study, a week of dated event tickets with seats to save, and the admissions rules on a rule card with the questions under it.',
  tags: ['education'],
  recommendedPalettes: ['education-cobalt-sunshine', 'ivory-bordeaux', 'midnight-ink-sky'],
  stylePack: 'press-it',
  sections: ['Header', 'Hero', 'Course finder', 'Study options', 'Events', 'Admissions FAQ', 'Footer'],
  lang: 'en',
  layout: 'page',
  theme: { typography: { display: '"Mona Sans Variable", system-ui, sans-serif', body: '"Mona Sans Variable", system-ui, sans-serif', ui: '"Mona Sans Variable", system-ui, sans-serif', displayWeight: 800, displayTracking: -0.045, bodyWeight: 450 } },
  ...usage('university'),
};
