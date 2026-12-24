// Agency landing page: header, typographic hero, capabilities marquee, services, case studies told as a sticky story,
// process, team, contact form and footer. "Studio Orrery", its people and projects are made-up demo content
// (no client logos, quotes or result numbers: they would be invented).
import { useState } from 'react';
import * as A from '../index';
import { ArrowUpRight, PenLine, Monitor, Film, Megaphone, Compass, Mail, MapPin } from '@tarunno/articon/react';
import { DemoNotice } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

const services = [
  { icon: Compass, t: 'Strategy', d: 'Positioning, naming and the story your team can repeat.' },
  { icon: PenLine, t: 'Identity', d: 'Marks, type, colour and the rules that hold them together.' },
  { icon: Monitor, t: 'Websites', d: 'Design and build, accessible from the first sketch.' },
  { icon: Film, t: 'Motion', d: 'Logo animation, product films and interface motion.' },
  { icon: Megaphone, t: 'Campaigns', d: 'Launch work for print, outdoor and social.' },
];
const team = [
  { name: 'Inês Moura', role: 'Creative director' }, { name: 'Daniel Osei', role: 'Design lead' },
  { name: 'Priya Nair', role: 'Engineering lead' }, { name: 'Jonas Berg', role: 'Motion designer' },
];

export default function Agency() {
  const [sent, setSent] = useState(false);
  return (
    <div className="tpl-ag">
      <DemoNotice />
      <div data-section="header">
        <A.SiteHeader position="sticky" brand={<a href="#top" className="tpl-ag__brand">Studio Orrery</a>}
          items={[{ label: 'Services', href: '#services' }, { label: 'Work', href: '#work' }, { label: 'Studio', href: '#team' }, { label: 'Contact', href: '#contact' }]}
          actions={<A.Button size="sm" href="#contact" iconEnd={ArrowUpRight}>Start a project</A.Button>} />
      </div>
      <main id="top">
        <section data-section="hero" className="aui-container tpl-ag__hero">
          <div>
            <p className="aui-sechead__kicker">Brand and digital studio</p>
            <A.TextReveal as="h1" className="tpl-ag__title">Brands with a point of view, built to be used.</A.TextReveal>
            <p className="tpl-ag__lead">We are a small team of strategists, designers and engineers. We take on a few projects at a time and see each one through to launch.</p>
            <A.Inline gap={3} wrap><A.Button size="lg" href="#work">See selected work</A.Button><A.Button size="lg" variant="ghost" tone="neutral" href="#contact">hello@orrery.example</A.Button></A.Inline>
          </div>
          <A.ScenePlaceholder scene="abstract" ratio="4 / 5" label="Abstract shapes in the studio colours (demo illustration)" />
        </section>
        <section data-section="capabilities" className="tpl-ag__strip">
          <A.Marquee label="What we do" speed={30} items={['Brand strategy', 'Naming', 'Visual identity', 'Type design', 'Websites', 'Design systems', 'Motion', 'Campaigns'].map((s) => <span className="tpl-ag__cap">{s}</span>)} />
        </section>
        <section id="services" data-section="services" className="aui-container tpl-ag__pad">
          <A.SectionHeading title="Services" description="Hire us for one, or for the whole arc from strategy to launch." />
          <A.ScrollReveal>
            <div className="tpl-ag__services">
              {services.map((s) => <A.SpotlightCard key={s.t} className="tpl-ag__svc"><s.icon size={28} aria-hidden="true" /><h3>{s.t}</h3><p className="aui-muted">{s.d}</p></A.SpotlightCard>)}
            </div>
          </A.ScrollReveal>
        </section>
        <section id="work" data-section="work" className="tpl-ag__band">
          <div className="aui-container">
            <A.StickyStorySection id="work-story" title="Selected work" steps={[
              { id: 'museum', title: 'Tidewater Museum: a museum that sounds like the sea', body: <><p>Identity, wayfinding and a sound logo for a small maritime museum. The signs use a typeface drawn from old harbour stencils.</p><p className="aui-muted">Identity · Wayfinding · Sound</p></>, media: <A.ScenePlaceholder scene="city" /> },
              { id: 'bakery', title: 'Oat & Ember: packaging that tells you what is inside', body: <><p>A packaging system where the colour of each bag matches the grain inside, and the back of the pack is a recipe.</p><p className="aui-muted">Packaging · Illustration</p></>, media: <A.ScenePlaceholder scene="still-life" /> },
              { id: 'radio', title: 'Kiln Radio: a station with a moving logo', body: <><p>A logo that changes with what is playing, a website built around the live schedule, and motion for every show.</p><p className="aui-muted">Motion · Website</p></>, media: <A.ScenePlaceholder scene="devices" /> },
            ]} />
          </div>
        </section>
        <section data-section="process" className="aui-container tpl-ag__pad">
          <A.SectionHeading title="How a project runs" />
          <A.ProcessSteps steps={[{ title: 'Listen', description: 'Interviews, archives and time with your customers.' }, { title: 'Sketch', description: 'Three directions, each argued for, none half-hearted.' }, { title: 'Build', description: 'Systems, not one-offs: type, motion, sound and rules.' }, { title: 'Hand over', description: 'Guidelines, files and a team that knows how to use them.' }]} />
        </section>
        <section id="team" data-section="team" className="tpl-ag__band">
          <div className="aui-container">
            <A.SectionHeading title="The studio" description="Four people in one room (all fictional, for the demo)." />
            <A.Grid min="260px" gap={5}>
              {team.map((p) => <A.ProfileCard key={p.name} name={p.name} role={p.role} avatar={<A.Avatar name={p.name} size="lg" decorative />} />)}
            </A.Grid>
          </div>
        </section>
        <section id="contact" data-section="contact" className="aui-container tpl-ag__pad tpl-ag__two">
          <A.Stack gap={4}>
            <A.SectionHeading title="Tell us about your project" description="We reply within two working days, with honest advice even if we are not the right fit." />
            <A.ContactDetails items={[{ icon: Mail, label: 'Email', value: 'hello@orrery.example' }, { icon: MapPin, label: 'Studio', value: 'Old Docks, Unit 4 (demo address)' }]} />
          </A.Stack>
          <A.Card pad="lg">
            {sent
              ? <A.CompletionBanner title="Thanks, we have your message" description="This is a demo, so nothing was sent." actions={<A.Button variant="outline" tone="neutral" onClick={() => setSent(false)}>Send another</A.Button>} />
              : <form className="aui-stack" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
                  <A.FormRow><A.TextField label="Name" autoComplete="name" required /><A.EmailField label="Email" autoComplete="email" required /></A.FormRow>
                  <A.ChoiceChips label="What do you need?" multiple options={services.map((s) => ({ value: s.t.toLowerCase(), label: s.t }))} />
                  <A.Select label="Budget range" placeholder="Choose one" options={[{ value: 's', label: 'Under 10k' }, { value: 'm', label: '10k to 50k' }, { value: 'l', label: 'Over 50k' }, { value: 'x', label: 'Not sure yet' }]} />
                  <A.Textarea label="Tell us a little" autoGrow />
                  <A.FormActions><A.Button type="submit">Send</A.Button></A.FormActions>
                </form>}
          </A.Card>
        </section>
      </main>
      <div data-section="footer">
        <A.MinimalFooter brand={<b>Studio Orrery</b>} legal={<A.LegalBar owner="Studio Orrery (demo)" links={[{ label: 'Privacy', href: '#' }]} />} social={<A.SocialLinks links={[{ label: 'Newsletter', href: '#' }, { label: 'Showreel', href: '#' }]} />} />
      </div>
      <style>{`
.tpl-ag__brand{font-family:var(--aui-font-display);font-weight:700;font-size:var(--aui-fs-lg);color:inherit;text-decoration:none}
.tpl-ag__hero{display:grid;gap:var(--aui-s-9);grid-template-columns:minmax(0,3fr) minmax(0,2fr);align-items:center;padding-block:clamp(48px,8cqi,120px) var(--aui-s-9)}
@container aui-root (max-width: 820px){.tpl-ag__hero{grid-template-columns:minmax(0,1fr)}}
.tpl-ag__title{font-family:var(--aui-font-display);font-size:clamp(var(--aui-fs-4xl),7cqi,calc(var(--aui-fs-5xl)*1.4));line-height:1;margin:var(--aui-s-4) 0 0;max-width:15ch}
.tpl-ag__lead{max-width:52ch;font-size:var(--aui-fs-lg);color:var(--aui-c-text-muted);margin:var(--aui-s-6) 0 var(--aui-s-7)}
.tpl-ag__strip{border-block:var(--aui-bw) solid var(--aui-c-divider);padding-block:var(--aui-s-5)}
.tpl-ag__cap{font-family:var(--aui-font-display);font-size:var(--aui-fs-2xl);white-space:nowrap;padding-inline:var(--aui-s-5)}
.tpl-ag__pad{padding-block:var(--aui-s-10)}
.tpl-ag__band{background:var(--aui-c-surface-sunken);padding-block:var(--aui-s-10)}
.tpl-ag__services{display:grid;gap:var(--aui-s-5);grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr))}
.tpl-ag__svc{display:grid;gap:var(--aui-s-2);align-content:start;padding:var(--aui-s-6);border:var(--aui-bw) solid var(--aui-c-border);background:var(--aui-c-surface)}
.tpl-ag__svc h3{margin:var(--aui-s-2) 0 0;font-size:var(--aui-fs-lg)}.tpl-ag__svc p{margin:0}
.tpl-ag__two{display:grid;gap:var(--aui-s-8);grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr));align-items:start}
`}</style>
    </div>
  );
}
export { Agency };

// ── template metadata (not copied into exported starters) ──
export const meta: TemplateMeta = {
  slug: 'agency',
  name: 'Agency landing page',
  description: 'Studio site: typographic hero, capabilities marquee, services with a pointer spotlight, case studies as a sticky story, process, team and a project enquiry form.',
  tags: ['business', 'personal'],
  recommendedPalettes: ['gallery-mono-yellow', 'charcoal-ember', 'swiss-grid'],
  stylePack: 'press-it',
  sections: ['Header', 'Hero', 'Capabilities', 'Services', 'Work', 'Process', 'Team', 'Contact', 'Footer'],
  lang: 'en',
  layout: 'page',
  theme: { typography: { display: '"Mona Sans Variable", system-ui, sans-serif', body: '"Mona Sans Variable", system-ui, sans-serif', ui: '"Mona Sans Variable", system-ui, sans-serif', displayWeight: 800, displayTracking: -0.045, bodyWeight: 450 } },
  ...usage('agency'),
};
