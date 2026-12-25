// "Tonight & soon": a wall of posters. One night is one screen and the ticket is the button. Day keys sit on top of
// the wall; three big posters stand side by side on a desktop and one fills the screen on a phone (swipe for the
// next); smaller posters, each on its own ground, sit two by two below. The city guide and its events are made-up
// demo content.
import { useState, type CSSProperties } from 'react';
import * as A from '../index';
import { Book, CookingPot, Crown, Film, Fish, Headphones, Lamp, MapPin, MicVocal, Moon, Palette, Soup, Star, Ticket, TramFront, User } from '@tarunno/articon/react';
import { DemoNotice, Toy, type ToyPart } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

type Night = { id: string; t: string; day: string; date: string; time: string; place: string; price: string; g: string; parts: ToyPart[]; when: 'tonight' | 'week' };
const FEATURED: Night[] = [
  { id: 'f1', t: 'Low Light Festival', day: 'Sat', date: '27', time: '9 pm', place: 'Old Docks, all three sheds', price: '$14, doors at eight', when: 'week', g: '#F471B5' /* product colour */, parts: [{ icon: Lamp, size: 40, x: 52, y: 41, tilt: -8 }, { icon: Moon, size: 18, x: 18, y: 31, tilt: 14 }] },
  { id: 'f2', t: 'Silent disco on the tram', day: 'Sat', date: '27', time: '11 pm', place: 'Line 4, both ways', price: '$8, bring your own socks', when: 'week', g: '#67E8F9' /* product colour */, parts: [{ icon: Headphones, size: 40, x: 54, y: 41, tilt: -8 }, { icon: TramFront, size: 18, x: 18, y: 31, tilt: 6 }] },
  { id: 'f3', t: 'Bad karaoke, good soup', day: 'Fri', date: '26', time: '9 pm', place: 'Cellar on Mill Street', price: 'Free, soup is $5', when: 'week', g: '#FBBF24' /* product colour */, parts: [{ icon: MicVocal, size: 40, x: 54, y: 41, tilt: 12 }, { icon: Soup, size: 18, x: 18, y: 31, tilt: -6 }] },
];
const NIGHTS: Night[] = [
  { id: 'n1', t: 'Night market by the river', day: 'Tonight', date: '', time: '7 pm', place: 'Riverside steps', price: 'Free', when: 'tonight', g: '#A3E635' /* product colour */, parts: [{ icon: CookingPot, size: 40, x: 50, y: 58, tilt: -6 }] },
  { id: 'n2', t: 'Open studio evening', day: 'Tonight', date: '', time: '6 pm', place: 'Canal Yard', price: 'Free', when: 'tonight', g: '#FB923C' /* product colour */, parts: [{ icon: Palette, size: 40, x: 50, y: 58, tilt: 8 }] },
  { id: 'n3', t: 'Letterpress morning', day: 'Sat', date: '27', time: '10 am', place: 'Print House', price: '$20', when: 'week', g: '#5EEAD4' /* product colour */, parts: [{ icon: Book, size: 40, x: 50, y: 58, tilt: -10 }] },
  { id: 'n4', t: 'Tide-pool walk', day: 'Sun', date: '28', time: '8:30 am', place: 'North Beach', price: 'Free', when: 'week', g: '#FDE047' /* product colour */, parts: [{ icon: Fish, size: 40, x: 50, y: 58, tilt: 6 }] },
  { id: 'n5', t: 'A film on the bakery wall', day: 'Thu', date: '31', time: '8 pm', place: 'Back of Crumb & Co.', price: '$4', when: 'week', g: '#F9A8D4' /* product colour */, parts: [{ icon: Film, size: 40, x: 50, y: 58, tilt: -4 }] },
  { id: 'n6', t: 'Chess under the lamps', day: 'Sun', date: '28', time: '7 pm', place: 'Hill Park', price: 'Free', when: 'week', g: '#C4B5FD' /* product colour */, parts: [{ icon: Crown, size: 40, x: 50, y: 58, tilt: 8 }] },
];
const ALL = [...FEATURED, ...NIGHTS];

export default function MobileApp() {
  const [when, setWhen] = useState('week');
  const [saved, setSaved] = useState<string[]>(['n3']);
  const [tickets, setTickets] = useState<string[]>([]);
  const shown = NIGHTS.filter((e) => e.when === when);
  const toggle = (id: string) => setTickets((t) => (t.includes(id) ? t.filter((x) => x !== id) : [...t, id]));
  const poster = (e: Night, big: boolean) => {
    const on = tickets.includes(e.id);
    return (
      <article key={e.id} className={big ? 'tn-p tn-p--big' : 'tn-p'} style={{ '--g': e.g } as CSSProperties}>
        <Toy ground="surface" sky={100} parts={e.parts} className="tn-p__toy" />
        <div className="tn-p__d"><span>{e.day}<br />{e.time}</span>{e.date && <b>{e.date}</b>}</div>
        {big ? <h2>{e.t}</h2> : <h3>{e.t}</h3>}
        <div className="tn-p__stub">
          <span>{e.place}<small>{e.price}</small></span>
          {!big && <A.WishlistButton product={e.t} saved={saved.includes(e.id)} onSavedChange={(s) => setSaved(s ? [...saved, e.id] : saved.filter((x) => x !== e.id))} />}
          <A.Button size={big ? 'md' : 'sm'} tone={on ? 'neutral' : 'brand'} icon={Ticket} aria-pressed={on} aria-label={`${on ? 'You’re in' : 'Get in'}, ${e.t}`} onClick={() => toggle(e.id)}>{on ? 'You’re in' : 'Get in'}</A.Button>
        </div>
      </article>
    );
  };
  return (
    <div className="tn">
      <DemoNotice />
      <div data-section="header"><A.MobileHeader large title="Tonight & soon" subtitle="Things to do in your city" trailing={<A.IconButton label="Near me" icon={MapPin} />} /></div>
      <section className="tn-keys" data-section="search" aria-label="Find a night">
        <A.MobileSearchBar placeholder="Search nights out" onSearch={() => {}} suggestions={(q) => ALL.map((e) => e.t).filter((t) => t.toLowerCase().includes(q.toLowerCase()))} />
        <A.SegmentedControl label="When" fullWidth value={when} onValueChange={setWhen} options={[{ value: 'tonight', label: 'Tonight' }, { value: 'week', label: 'This week' }, { value: 'later', label: 'Later' }]} />
      </section>
      <div className="tn-scroll">
        {when === 'week' && (
          <section className="tn-wall" data-section="featured" aria-label="This week’s posters">
            {FEATURED.map((e) => poster(e, true))}
          </section>
        )}
        <section className="tn-small" data-section="event-list" aria-label={when === 'tonight' ? 'Tonight' : 'More nights'}>
          {shown.length
            ? <div className="tn-grid">{shown.map((e) => poster(e, false))}</div>
            : <A.EmptyState size="sm" title="Nothing listed yet" description="Nights further ahead go up about a month before." actions={<A.Button size="sm" variant="outline" tone="neutral" onClick={() => setWhen('week')}>See this week</A.Button>} />}
        </section>
      </div>
      <div className="tn-nav" data-section="bottom-navigation">
        <A.BottomNavigationBar position="static" items={[{ label: 'Tonight', icon: Star, href: '#', current: true }, { label: 'Near me', icon: MapPin, href: '#' }, { label: 'Tickets', icon: Ticket, href: '#', badge: tickets.length || undefined }, { label: 'Me', icon: User, href: '#' }]} />
      </div>
      <style>{`
.tn{display:grid;grid-template-rows:auto auto auto minmax(0,1fr) auto;height:100%;min-height:600px;background:var(--aui-c-canvas)}
.tn h2,.tn h3{margin:0;font-family:var(--aui-font-display)}
.tn-scroll{overflow-y:auto;overscroll-behavior:contain;container-type:size;container-name:tn-screen}
.tn-keys{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:12px 20px;align-items:end;padding:6px 24px 16px;border-bottom:2px solid var(--aui-c-border)}
.tn-keys .aui-segmented{min-height:56px}
.tn-keys .aui-segmented label,.tn-keys .aui-segmented button{font-size:17px;font-weight:750}
.tn-wall{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
.tn-p{position:relative;display:flex;flex-direction:column;overflow:hidden;background:var(--g)}
.tn-p{color:#1D0F1E /* product colour */}
.tn-p--big{height:100cqh;min-height:440px}
.tn-p__toy{position:absolute!important;inset:0;height:100%!important;background:none!important}
.tn-p .aui-toy>svg{--toy:currentColor!important}
.tn-p>*:not(.aui-toy){position:relative}
.tn-p__d{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;padding:18px 20px;font-weight:750;font-size:18px;line-height:1.2}
.tn-p__d b{font-family:var(--aui-font-display);font-size:104px;line-height:.78;letter-spacing:-.07em}
.tn-p h2{margin-top:auto;padding:0 20px;font-size:clamp(42px,4.6cqi,62px);line-height:.88;letter-spacing:-.055em;text-wrap:balance}
.tn-p h3{margin-top:auto;padding:0 16px;font-size:26px;line-height:.95;letter-spacing:-.045em;text-wrap:balance}
.tn-p__stub{display:flex;align-items:center;gap:10px;margin:16px;border-radius:18px;padding:12px 12px 12px 18px;font-size:17px;font-weight:650;line-height:1.25;box-shadow:0 6px 0 color-mix(in oklab,black 40%,transparent)}
.tn-p__stub{background:#FFFAF2 /* product colour */}
.tn-p__stub>span{flex:1;min-width:0}
.tn-p__stub small{display:block;font-weight:500;font-size:15px}
.tn-p__stub .aui-btn{flex:none}
.tn-p__stub .aui-wishlist{color:inherit}
.tn-small{padding:28px 24px 30px}
.tn-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px}
.tn-grid .tn-p{min-height:360px;border-radius:22px}
.tn-grid .tn-p__toy{inset:0 0 auto 0!important;height:60%!important}
.tn-grid .tn-p__d b{font-size:58px}
.tn-grid .tn-p__d{font-size:16px;padding:14px 16px}
.tn-grid .tn-p__stub{margin:12px;padding:10px 10px 10px 14px;font-size:15px;flex-wrap:wrap}
.tn-grid .tn-p__stub>span{flex-basis:100%}
.tn-grid .tn-p__stub small{font-size:14px}
.tn-nav{border-top:2px solid var(--aui-c-border)}
@container aui-root (max-width:760px){
 .tn-keys{grid-template-columns:minmax(0,1fr);padding:4px 16px 16px}
 .tn-wall{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:100%;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}
 .tn-wall::-webkit-scrollbar{display:none}
 .tn-wall .tn-p{scroll-snap-align:start}
 .tn-keys{gap:10px}
 .tn-p h2{font-size:54px}
 .tn-small{padding:20px 12px 24px}
 .tn-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
 .tn-grid .tn-p{min-height:300px;border-radius:18px}
 .tn-grid .tn-p__d b{font-size:44px}
 .tn-grid .tn-p h3{font-size:21px;padding:0 12px}
 .tn-grid .tn-p__stub{margin:8px;padding:8px;gap:6px}
 .tn-grid .tn-p__stub .aui-btn{flex:1}
 .tn-grid .tn-p__stub .aui-btn:not(.aui-wishlist) svg{display:none}
 .tn-grid .tn-p__toy{height:46%!important}
 .tn-grid .tn-p{min-height:320px}
}
`}</style>
    </div>
  );
}
export { MobileApp };

// ── template metadata (not copied into exported starters) ──
export const meta: TemplateMeta = {
  slug: 'mobile-app',
  name: 'Mobile app layout',
  description: 'A phone-first events app as a wall of posters: day keys on top, one night per screen with the ticket as the button (three posters side by side on a desktop), smaller posters on their own grounds two by two, an empty state with a way back and four keys in the bottom bar.',
  tags: ['personal'],
  recommendedPalettes: ['magenta-marigold-night', 'festival-poster', 'coral-reef-pop'],
  stylePack: 'press-it',
  sections: ['Header', 'Search', 'Featured', 'Event list', 'Bottom navigation'],
  lang: 'en',
  layout: 'mobile',
  theme: { typography: { display: '"Bricolage Grotesque Variable", system-ui, sans-serif', body: '"Bricolage Grotesque Variable", system-ui, sans-serif', ui: '"Bricolage Grotesque Variable", system-ui, sans-serif', displayWeight: 800, displayTracking: -0.045, bodyWeight: 450 } },
  ...usage('mobile-app'),
};
