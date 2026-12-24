// NGO donation campaign: header, campaign hero, sample progress, donation form (amount, once or monthly, impact line),
// what a gift does, a beneficiary story, volunteer sign-up, FAQ and footer.
// "Open Shelf", the campaign, its figures, the story and the people in it are made-up demo content.
import { useState } from 'react';
import * as A from '../index';
import { BookOpen, HandHeart, Ship, Users, Lock, Receipt, Heart } from '@tarunno/articon/react';
import { DemoNotice } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

const usd = (n: number) => A.money(n, 'USD', 'en-US').replace('.00', '');
const SAMPLE = { raised: 12400, goal: 20000 };

export default function NgoDonation() {
  const [amount, setAmount] = useState<number | null>(40);
  const [freq, setFreq] = useState<'once' | 'monthly'>('monthly');
  const [given, setGiven] = useState(false);
  return (
    <div className="tpl-ngo">
      <DemoNotice />
      <div data-section="header">
        <A.SiteHeader position="sticky" brand={<a href="#top" className="tpl-ngo__brand"><BookOpen size={22} aria-hidden="true" /> Open Shelf</a>}
          items={[{ label: 'The campaign', href: '#campaign' }, { label: 'Stories', href: '#story' }, { label: 'Volunteer', href: '#volunteer' }, { label: 'Questions', href: '#faq' }]}
          actions={<A.Button size="sm" icon={Heart} href="#donate">Donate</A.Button>} />
      </div>
      <main id="top">
        <section id="campaign" data-section="hero">
          <A.Hero layout="split" kicker="Winter campaign · river villages" title="A library boat for every river village."
            lead="Open Shelf runs small boats that carry books, a reading tutor and a solar lamp to villages the road does not reach. This winter we want to add a second boat."
            actions={<><A.Button size="lg" href="#donate" icon={HandHeart}>Give to the boat</A.Button><A.Button size="lg" variant="outline" tone="neutral" href="#story">Read a story</A.Button></>}
            media={<A.ScenePlaceholder scene="bd-river" ratio="5 / 4" label="Illustration of a boat on a river by a village (demo)" />} />
        </section>
        <section data-section="progress" className="aui-container tpl-ngo__progress">
          <A.ProgressBar label="Sample campaign progress" value={SAMPLE.raised} max={SAMPLE.goal} showValue valueText={`${usd(SAMPLE.raised)} of ${usd(SAMPLE.goal)} (sample figures)`} size="lg" />
          <p className="aui-muted">Sample figures for the demo. Connect your own donation data before you publish.</p>
        </section>
        <section id="donate" data-section="donate" className="tpl-ngo__band">
          <div className="aui-container tpl-ngo__two">
            <A.Stack gap={4}>
              <A.SectionHeading title="Give to the second boat" description="Monthly gifts let us plan routes and pay tutors all year." />
              <A.BenefitList items={['Secure payment through your provider', 'Cancel a monthly gift any time', 'A receipt by email for every gift']} />
              <p className="aui-muted tpl-ngo__fine"><Lock size={14} aria-hidden="true" /> We never store card details. <Receipt size={14} aria-hidden="true" /> Receipts list the amount and date only.</p>
            </A.Stack>
            <A.Card pad="lg">
              {given
                ? <A.CompletionBanner title="Thank you" description={`Your ${freq === 'monthly' ? 'monthly' : 'one-off'} gift of ${usd(amount ?? 0)} is a demo: nothing was charged.`} actions={<A.Button variant="outline" tone="neutral" onClick={() => setGiven(false)}>Back</A.Button>} />
                : <form className="aui-stack" onSubmit={(e) => { e.preventDefault(); if (amount) setGiven(true); }}>
                    <A.DonationAmountPicker amounts={[15, 40, 80, 150]} currency="USD" value={amount} onValueChange={setAmount} frequency={freq} onFrequency={setFreq}
                      impact={(v) => v >= 150 ? 'Could keep a tutor on the boat for a month (example).' : v >= 80 ? 'Could buy a box of new picture books (example).' : v >= 40 ? 'Could fuel the boat for a week of visits (example).' : 'Could buy a solar reading lamp (example).'} />
                    <A.EmailField label="Email for your receipt" autoComplete="email" required />
                    <A.Button type="submit" size="lg" fullWidth disabled={!amount}>{amount ? `Give ${usd(amount)}${freq === 'monthly' ? ' a month' : ''}` : 'Choose an amount'}</A.Button>
                  </form>}
            </A.Card>
          </div>
        </section>
        <section data-section="impact" className="aui-container tpl-ngo__pad">
          <A.SectionHeading title="What the boat does" />
          <A.FeatureGrid columns={3} features={[
            { icon: Ship, title: 'Reaches cut-off villages', description: 'Weekly stops at villages with no road access in the wet season.' },
            { icon: BookOpen, title: 'Lends, not gives', description: 'Books rotate between villages, so every shelf stays new.' },
            { icon: Users, title: 'Pays local tutors', description: 'Tutors from the area run reading hours on board and on the bank.' },
          ]} />
        </section>
        <section id="story" data-section="story" className="tpl-ngo__band">
          <div className="aui-container tpl-ngo__narrow">
            <A.BeneficiaryStory name="Rina (fictional)" place="A river village (demo story)" portrait={<A.ScenePlaceholder scene="people" ratio="1" />}
              quote="On boat days the children wait on the bank before the engine is even in sight."
              consent="A made-up story for the template. Real stories need written consent from the people in them."
              cta={<A.Button variant="outline" tone="neutral" href="#donate">Help add a second boat</A.Button>}>
              <p>Rina teaches the youngest class in her village. Before the boat, the school had one shelf of old textbooks. Now a new box of books arrives every week, and the older children borrow them for their brothers and sisters.</p>
            </A.BeneficiaryStory>
          </div>
        </section>
        <section id="volunteer" data-section="volunteer" className="aui-container tpl-ngo__pad tpl-ngo__two">
          <A.Stack gap={3}>
            <A.SectionHeading title="Give time instead" description="Sort books, mend covers or help on a boat day." />
            <A.ScenePlaceholder scene="workspace" ratio="16 / 9" />
          </A.Stack>
          <A.Card pad="lg">
            <A.VolunteerSignup shifts={[{ value: 'sat-am', label: 'Saturday morning, book sorting', spots: 6 }, { value: 'sun', label: 'Sunday, boat day helper', spots: 2 }, { value: 'wed-pm', label: 'Wednesday evening, mending', spots: 0 }]} skills={['Reading aloud', 'Book repair', 'Boat handling', 'Photography']} onSubmit={() => new Promise<void>((r) => setTimeout(r, 600))} />
          </A.Card>
        </section>
        <section id="faq" data-section="faq" className="tpl-ngo__band">
          <div className="aui-container tpl-ngo__narrow">
            <A.FAQSection title="Questions" items={[
              { q: 'Where does my money go?', a: 'In this demo, nowhere. In your version, link to your published accounts here.' },
              { q: 'Can I change or cancel a monthly gift?', a: 'Yes, any time, from the link in your receipt email.' },
              { q: 'Can my company match my gift?', a: 'Some employers do; ask yours. Send us the form and we will fill in our part.' },
            ]} />
          </div>
        </section>
      </main>
      <div data-section="footer">
        <A.SiteFooter brand={<span className="tpl-ngo__brand"><BookOpen size={20} aria-hidden="true" /> Open Shelf</span>} tagline="Library boats for river villages (demo charity)."
          groups={[{ title: 'Give', links: [{ label: 'Donate', href: '#donate' }, { label: 'Monthly giving', href: '#donate' }, { label: 'Leave a gift in your will', href: '#' }] }, { title: 'About', links: [{ label: 'Our boats', href: '#' }, { label: 'Accounts', href: '#' }, { label: 'Contact', href: '#' }] }]}
          legal={<A.LegalBar owner="Open Shelf (demo)" links={[{ label: 'Privacy', href: '#' }, { label: 'Terms', href: '#' }]} />} />
      </div>
      <style>{`
.tpl-ngo__brand{display:inline-flex;align-items:center;gap:var(--aui-s-2);font-weight:700;color:inherit;text-decoration:none}
.tpl-ngo__pad{padding-block:var(--aui-s-10)}
.tpl-ngo__band{background:var(--aui-c-surface-sunken);padding-block:var(--aui-s-10)}
.tpl-ngo__narrow{max-width:900px}
.tpl-ngo__progress{display:grid;gap:var(--aui-s-2);padding-block:var(--aui-s-7);max-width:900px}
.tpl-ngo__progress>p{margin:0;font-size:var(--aui-fs-sm)}
.tpl-ngo__two{display:grid;gap:var(--aui-s-8);grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr));align-items:start}
.tpl-ngo__fine{display:flex;flex-wrap:wrap;align-items:center;gap:var(--aui-s-2);font-size:var(--aui-fs-sm);margin:0}
`}</style>
    </div>
  );
}
export { NgoDonation };

// ── template metadata (not copied into exported starters) ──
export const meta: TemplateMeta = {
  slug: 'ngo-donation',
  name: 'NGO donation campaign',
  description: 'Charity campaign page: campaign hero, sample progress, a donation form with once or monthly giving and impact examples, a beneficiary story with a consent note, volunteer sign-up and FAQ.',
  tags: ['business', 'education'],
  recommendedPalettes: ['emerald-coral-sand', 'sundarbans-mangrove', 'quiet-stone-green'],
  stylePack: 'press-it',
  sections: ['Header', 'Hero', 'Progress', 'Donate', 'Impact', 'Story', 'Volunteer', 'FAQ', 'Footer'],
  lang: 'en',
  layout: 'page',
  theme: { typography: { display: '"Bricolage Grotesque Variable", system-ui, sans-serif', body: '"Bricolage Grotesque Variable", system-ui, sans-serif', ui: '"Bricolage Grotesque Variable", system-ui, sans-serif', displayWeight: 800, displayTracking: -0.045, bodyWeight: 450 } },
  ...usage('ngo-donation'),
};
