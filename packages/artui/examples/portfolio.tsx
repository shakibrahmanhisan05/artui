// Creative portfolio / agency: floating nav, typographic hero, project carousel, masonry work, process, testimonials, contact.
import * as A from '../src';
import { ArrowUpRight } from '@tarunno/articon/react';

const work = [
  { t: 'Tidewater Museum', k: 'Identity · Wayfinding', m: 'landscape' }, { t: 'Oat & Ember', k: 'Packaging', m: 'object' }, { t: 'Kiln Radio', k: 'Motion · Web', m: 'texture' },
  { t: 'Field Atlas', k: 'Editorial', m: 'interior' }, { t: 'Sundial Bikes', k: 'Product', m: 'object' }, { t: 'Low Light Festival', k: 'Campaign', m: 'portrait' },
] as const;
export function Portfolio() {
  return (
    <div>
      <A.FloatingNavbar brand={<a href="#"><b>Studio Orrery</b></a>} items={[{ label: 'Work', href: '#work', current: true }, { label: 'Process', href: '#process' }, { label: 'Studio', href: '#' }]} actions={<A.Button size="sm" href="#contact">Start a project</A.Button>} />
      <section className="pf-hero aui-container" style={{ paddingBlock: 'clamp(48px, 10cqi, 140px) var(--aui-s-9)' }}>
        <p className="aui-sechead__kicker">Independent design studio · Porto</p>
        <h1 className="pf-title">We make brands that<br />move, sound and last.</h1>
        <A.Inline gap={3} wrap style={{ marginTop: 'var(--aui-s-7)' }}><A.Button size="lg" href="#work" iconEnd={ArrowUpRight}>See the work</A.Button><A.Button size="lg" variant="ghost" tone="neutral" href="#contact">hello@orrery.studio</A.Button></A.Inline>
      </section>
      <section className="aui-container" aria-label="Featured project"><A.Carousel label="Featured projects" slides={work.slice(0, 3).map((w, i) => ({ id: w.t, label: `${w.t}, ${i + 1} of 3`, content: <figure style={{ margin: 0, display: 'grid', gap: 12 }}><A.ImagePlaceholder seed={w.t} ratio="21 / 9" motif={w.m} label={`${w.t} key visual`} /><figcaption style={{ display: 'flex', justifyContent: 'space-between' }}><strong>{w.t}</strong><span className="aui-muted">{w.k}</span></figcaption></figure> }))} /></section>
      <A.ContentSection id="work" title="Selected work" description="Six of forty-odd projects. Ask for the rest.">
        <A.MasonryGallery min="340px" items={work.map((w, i) => ({ id: w.t, content: <A.ArticleCard href="#" title={w.t} category={w.k} media={<A.ImagePlaceholder seed={w.t + 'm'} ratio={i % 3 === 0 ? '3 / 4' : '4 / 3'} motif={w.m} />} /> }))} />
      </A.ContentSection>
      <A.ContentSection id="process" title="How a project runs" motif><A.ProcessSteps steps={[{ title: 'Listen', description: 'Two weeks of interviews, archives and walking around.' }, { title: 'Sketch', description: 'Three directions, each argued for, none half-hearted.' }, { title: 'Build', description: 'Systems, not one-offs: type, motion, sound and rules.' }, { title: 'Hand over', description: 'Guidelines and files your team can actually use.' }]} /></A.ContentSection>
      <A.ContentSection title="Clients say"><A.Grid min="320px" gap={6} fit><A.TestimonialCard quote="They found the sound of our museum before we knew it had one." name="Inês Moura" role="Director, Tidewater Museum" avatar={<A.Avatar name="Inês Moura" />} /><A.TestimonialCard quote="Packaging that sold out its first run and still looks right a year on." name="Daniel Osei" role="Founder, Oat & Ember" avatar={<A.Avatar name="Daniel Osei" />} /></A.Grid></A.ContentSection>
      <A.ContentSection id="contact" title="Tell us about your project" container="720px"><ContactForm /></A.ContentSection>
      <A.MinimalFooter brand={<b>Studio Orrery</b>} legal={<A.LegalBar owner="Studio Orrery Lda." />} social={<A.SocialLinks links={[{ label: 'Are.na', href: '#' }, { label: 'Vimeo', href: '#' }]} />} />
      <style>{`.pf-title{font-size:clamp(var(--aui-fs-4xl),9cqi,calc(var(--aui-fs-5xl)*1.6));line-height:.95;max-width:16ch;margin-top:var(--aui-s-4)}`}</style>
    </div>
  );
}
function ContactForm() {
  return <A.Card pad="lg"><form className="aui-stack" onSubmit={(e) => e.preventDefault()}><A.FormRow><A.TextField label="Name" autoComplete="name" /><A.EmailField label="Email" /></A.FormRow><A.ChoiceChips label="What do you need?" multiple options={[{ value: 'id', label: 'Identity' }, { value: 'web', label: 'Website' }, { value: 'mo', label: 'Motion' }, { value: 'pk', label: 'Packaging' }]} /><A.RangeSlider label="Budget" min={10} max={200} step={5} defaultValue={[30, 80]} format={(v) => `€${v}k`} /><A.Textarea label="Tell us a little" autoGrow /><A.FormActions><A.Button type="submit">Send</A.Button></A.FormActions></form></A.Card>;
}
