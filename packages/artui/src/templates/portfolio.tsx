// Personal portfolio for an independent designer: floating nav, typographic hero, featured-project carousel,
// masonry work grid, services, process, contact form. "Mara Quill" and every project are made-up demo content.
import * as A from '../index';
import { ArrowUpRight, Paintbrush, Film, Package, PenLine } from '@tarunno/articon/react';
import { DemoNotice } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

const work = [
  { t: 'Tidewater Museum', k: 'Identity · Wayfinding', s: 'city' }, { t: 'Oat & Ember', k: 'Packaging', s: 'still-life' }, { t: 'Kiln Radio', k: 'Motion · Web', s: 'abstract' },
  { t: 'Field Atlas', k: 'Editorial', s: 'travel' }, { t: 'Sundial Bikes', k: 'Product', s: 'devices' }, { t: 'Low Light Festival', k: 'Campaign', s: 'nature' },
] as const;

export default function Portfolio() {
  return (
    <div className="tpl-pf">
      <DemoNotice />
      <A.FloatingNavbar brand={<a href="#top" className="tpl-pf__brand">Mara Quill</a>} items={[{ label: 'Work', href: '#work', current: true }, { label: 'Services', href: '#services' }, { label: 'Process', href: '#process' }, { label: 'Contact', href: '#contact' }]} actions={<A.Button size="sm" href="#contact">Start a project</A.Button>} />
      <main id="top">
        <section data-section="hero" className="aui-container tpl-pf__hero">
          <p className="aui-sechead__kicker">Independent designer · identity, motion, packaging</p>
          <A.TextReveal as="h1" className="tpl-pf__title">I make brands that move, sound and last.</A.TextReveal>
          <p className="tpl-pf__lead">Small studios, museums and makers hire me when they need one person to carry an idea from the first sketch to the last file.</p>
          <A.Inline gap={3} wrap style={{ marginTop: 'var(--aui-s-7)' }}><A.Button size="lg" href="#work" iconEnd={ArrowUpRight}>See the work</A.Button><A.Button size="lg" variant="ghost" tone="neutral" href="#contact">hello@maraquill.example</A.Button></A.Inline>
        </section>
        <section data-section="featured" className="aui-container" aria-label="Featured projects">
          <A.Carousel label="Featured projects" slides={work.slice(0, 3).map((w, i) => ({ id: w.t, label: `${w.t}, ${i + 1} of 3`, content: <figure className="tpl-pf__fig"><A.ScenePlaceholder scene={w.s} ratio="21 / 9" label={`${w.t}, key visual (demo illustration)`} /><figcaption><strong>{w.t}</strong><span className="aui-muted">{w.k}</span></figcaption></figure> }))} />
        </section>
        <A.ContentSection id="work" title="Selected work" description="Recent projects. Ask for case studies and the rest.">
          <div data-section="work">
            <A.MasonryGallery min="300px" items={work.map((w, i) => ({ id: w.t, content: <A.ArticleCard href="#" title={w.t} category={w.k} media={<A.ScenePlaceholder scene={w.s} ratio={i % 3 === 0 ? '3 / 4' : '4 / 3'} />} /> }))} />
          </div>
        </A.ContentSection>
        <section id="services" data-section="services" className="tpl-pf__band">
          <div className="aui-container">
            <A.SectionHeading title="What I can do for you" description="Four kinds of work, alone or together." />
            <A.Grid min="230px" gap={5}>
              {[
                { icon: PenLine, t: 'Identity', d: 'Names, marks, type and the rules that keep them consistent.' },
                { icon: Film, t: 'Motion', d: 'Logo animation, title sequences and interface motion.' },
                { icon: Package, t: 'Packaging', d: 'Structure, print files and press checks with your printer.' },
                { icon: Paintbrush, t: 'Illustration', d: 'Editorial and product illustration in one hand.' },
              ].map((s) => <A.SpotlightCard key={s.t} className="tpl-pf__svc"><s.icon size={28} aria-hidden="true" /><h3>{s.t}</h3><p className="aui-muted">{s.d}</p></A.SpotlightCard>)}
            </A.Grid>
          </div>
        </section>
        <A.ContentSection id="process" title="How a project runs" motif>
          <div data-section="process">
            <A.ProcessSteps steps={[{ title: 'Listen', description: 'Two weeks of interviews, archives and walking around.' }, { title: 'Sketch', description: 'Three directions, each argued for, none half-hearted.' }, { title: 'Build', description: 'Systems, not one-offs: type, motion, sound and rules.' }, { title: 'Hand over', description: 'Guidelines and files your team can actually use.' }]} />
          </div>
        </A.ContentSection>
        <A.ContentSection id="contact" title="Tell me about your project" container="720px">
          <div data-section="contact"><ContactForm /></div>
        </A.ContentSection>
      </main>
      <div data-section="footer">
        <A.MinimalFooter brand={<b>Mara Quill</b>} legal={<A.LegalBar owner="Mara Quill (demo)" />} social={<A.SocialLinks links={[{ label: 'Portfolio archive', href: '#' }, { label: 'Showreel', href: '#' }]} />} />
      </div>
      <style>{`
.tpl-pf__brand{font-weight:800;color:inherit;text-decoration:none}
.tpl-pf__hero{padding-block:clamp(48px,10cqi,140px) var(--aui-s-9)}
.tpl-pf__title{font-family:var(--aui-font-display);font-size:clamp(var(--aui-fs-4xl),9cqi,calc(var(--aui-fs-5xl)*1.6));line-height:.95;max-width:16ch;margin:var(--aui-s-4) 0 0}
.tpl-pf__lead{max-width:56ch;font-size:var(--aui-fs-lg);color:var(--aui-c-text-muted);margin:var(--aui-s-6) 0 0}
.tpl-pf__fig{margin:0;display:grid;gap:var(--aui-s-3)}
.tpl-pf__fig figcaption{display:flex;justify-content:space-between;gap:var(--aui-s-3)}
.tpl-pf__band{background:var(--aui-c-surface-sunken);padding-block:var(--aui-s-10)}
.tpl-pf__svc{display:grid;gap:var(--aui-s-2);align-content:start;padding:var(--aui-s-6);border:var(--aui-bw) solid var(--aui-c-border);background:var(--aui-c-surface)}
.tpl-pf__svc h3{margin:var(--aui-s-2) 0 0;font-size:var(--aui-fs-lg)}.tpl-pf__svc p{margin:0}
`}</style>
    </div>
  );
}
export { Portfolio };

function ContactForm() {
  return <A.Card pad="lg"><form className="aui-stack" onSubmit={(e) => e.preventDefault()}><A.FormRow><A.TextField label="Name" autoComplete="name" /><A.EmailField label="Email" autoComplete="email" /></A.FormRow><A.ChoiceChips label="What do you need?" multiple options={[{ value: 'id', label: 'Identity' }, { value: 'mo', label: 'Motion' }, { value: 'pk', label: 'Packaging' }, { value: 'il', label: 'Illustration' }]} /><A.Select label="Timeline" options={[{ value: 'soon', label: 'Within a month' }, { value: 'q', label: 'This quarter' }, { value: 'later', label: 'Later this year' }]} placeholder="Choose one" /><A.Textarea label="Tell me a little" autoGrow /><A.FormActions><A.Button type="submit">Send</A.Button></A.FormActions></form></A.Card>;
}

// ── template metadata (not copied into exported starters) ──
export const meta: TemplateMeta = {
  slug: 'portfolio',
  name: 'Personal portfolio',
  description: 'One-person design portfolio: typographic hero, featured-project carousel, masonry work grid, services, process and a contact form.',
  tags: ['personal'],
  recommendedPalettes: ['cherry-sky-cream', 'persimmon-wasabi-pop', 'gallery-mono-yellow'],
  stylePack: 'press-it',
  sections: ['Hero', 'Featured', 'Work', 'Services', 'Process', 'Contact', 'Footer'],
  lang: 'en',
  layout: 'page',
  theme: { typography: { display: '"Fraunces Variable", Georgia, serif', body: '"Instrument Sans Variable", system-ui, sans-serif', ui: '"Instrument Sans Variable", system-ui, sans-serif', displayWeight: 700, displayTracking: -0.04, bodyWeight: 450 } },
  ...usage('portfolio'),
};
