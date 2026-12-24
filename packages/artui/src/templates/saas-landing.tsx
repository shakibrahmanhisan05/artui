// SaaS landing page: header, hero with a product panel, channel marquee, features, sticky "how it works",
// pricing with a billing toggle, FAQ, call to action and footer. "Kitebase" is a made-up product.
import { useState } from 'react';
import * as A from '../index';
import { Inbox, Tags, ChartLine, Users, Zap, ShieldCheck, ArrowRight, MessageSquare, Mail, FileSpreadsheet, Webhook, LayoutDashboard, Check } from '@tarunno/articon/react';
import { DemoNotice } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

const requests = [
  { title: 'Export reports as CSV', from: 'Sales team', votes: 18, tone: 'brand' as const, status: 'Planned' },
  { title: 'Dark mode for the widget', from: 'Web widget', votes: 11, tone: 'neutral' as const, status: 'Reviewing' },
  { title: 'Slack-style threads on requests', from: 'Email', votes: 9, tone: 'neutral' as const, status: 'Reviewing' },
  { title: 'SSO for the admin area', from: 'Support', votes: 6, tone: 'success' as const, status: 'Shipped' },
];
const plans = (period: string): A.PricingPlan[] => {
  const yearly = period === 'yearly';
  return [
    { name: 'Free', price: '$0', period: 'forever', description: 'For a side project or a first look.', features: ['1 inbox', '3 teammates', 'Web widget', { label: 'Integrations', included: false }, { label: 'SSO', included: false }], cta: <A.Button variant="outline" tone="neutral" fullWidth>Start free</A.Button> },
    { name: 'Team', price: yearly ? '$10' : '$12', period: yearly ? 'per seat / month, billed yearly' : 'per seat / month', description: 'For product teams that ship every week.', features: ['Unlimited inboxes', 'Unlimited teammates', 'All channels', 'Integrations', { label: 'SSO', included: false }], cta: <A.Button fullWidth>Try Team free for 14 days</A.Button>, highlighted: true, badge: 'Recommended' },
    { name: 'Business', price: yearly ? '$24' : '$29', period: yearly ? 'per seat / month, billed yearly' : 'per seat / month', description: 'For larger teams with security reviews.', features: ['Everything in Team', 'SSO and audit log', 'Data residency', 'Priority support', 'Custom roles'], cta: <A.Button variant="outline" tone="neutral" fullWidth>Talk to us</A.Button> },
  ];
};

export default function SaasLanding() {
  const [sent, setSent] = useState(false);
  return (
    <div className="tpl-saas">
      <DemoNotice />
      <A.SiteHeader position="sticky" brand={<a href="#top" className="tpl-saas__brand"><Inbox size={22} aria-hidden="true" /> Kitebase</a>}
        items={[{ label: 'Product', href: '#features' }, { label: 'How it works', href: '#how' }, { label: 'Pricing', href: '#pricing' }, { label: 'FAQ', href: '#faq' }]}
        actions={<><A.Button variant="ghost" tone="neutral" size="sm" href="#signin">Sign in</A.Button><A.Button size="sm" href="#start">Start free</A.Button></>} />
      <main id="top">
        <section data-section="hero">
          <A.Hero layout="split" kicker="Feedback inbox for product teams" title="Every request, one calm inbox."
            lead="Kitebase gathers feature requests from email, chat and your app, merges the duplicates and shows which ones matter most. Your roadmap stops being a guess."
            actions={<><A.Button size="lg" iconEnd={ArrowRight} href="#start">Start free</A.Button><A.Button size="lg" variant="outline" tone="neutral" href="#how">See how it works</A.Button></>}
            media={
              <A.Panel title="Requests this week" actions={<A.Badge tone="brand" variant="soft">4 new</A.Badge>}>
                <ul className="tpl-saas__inbox">
                  {requests.map((r) => (
                    <li key={r.title}>
                      <span className="tpl-saas__votes" aria-label={`${r.votes} votes`}><span aria-hidden="true">▲</span>{r.votes}</span>
                      <span className="tpl-saas__req"><strong>{r.title}</strong><span className="aui-muted">From {r.from}</span></span>
                      <A.Badge tone={r.tone} size="sm">{r.status}</A.Badge>
                    </li>
                  ))}
                </ul>
              </A.Panel>
            } />
        </section>
        <section data-section="channels" className="aui-container tpl-saas__channels">
          <p className="aui-muted">Collects requests from</p>
          <A.Marquee label="Channels Kitebase collects from" speed={36} items={[
            <span className="tpl-saas__chan"><Mail size={18} aria-hidden="true" /> Email</span>,
            <span className="tpl-saas__chan"><MessageSquare size={18} aria-hidden="true" /> Chat exports</span>,
            <span className="tpl-saas__chan"><LayoutDashboard size={18} aria-hidden="true" /> In-app widget</span>,
            <span className="tpl-saas__chan"><FileSpreadsheet size={18} aria-hidden="true" /> CSV import</span>,
            <span className="tpl-saas__chan"><Webhook size={18} aria-hidden="true" /> Webhooks</span>,
            <span className="tpl-saas__chan"><Users size={18} aria-hidden="true" /> Public board</span>,
          ]} />
        </section>
        <A.ContentSection id="features" title="Built for the weekly roadmap meeting" description="Six things Kitebase does so the meeting is about decisions, not spreadsheets.">
          <div data-section="features">
            <A.ScrollReveal>
              <A.FeatureGrid columns={3} features={[
                { icon: Inbox, title: 'One inbox', description: 'Every channel lands in the same list, with the original message attached.' },
                { icon: Tags, title: 'Duplicates merged', description: 'Similar requests are grouped; votes and customers carry over.' },
                { icon: ChartLine, title: 'Weighted by impact', description: 'Sort by votes, revenue at stake or the segment you care about this quarter.' },
                { icon: Users, title: 'Close the loop', description: 'When a request ships, everyone who asked hears about it in one click.' },
                { icon: Zap, title: 'Keyboard first', description: 'Triage with J, K and E. Snooze with S, assign with A.' },
                { icon: ShieldCheck, title: 'Private by default', description: 'Public boards show only what you publish. Customer details stay inside.' },
              ]} />
            </A.ScrollReveal>
          </div>
        </A.ContentSection>
        <section id="how" data-section="how-it-works" className="aui-container tpl-saas__how">
          <A.StickyStorySection title="How it works" id="how-story" steps={[
            { id: 'collect', title: 'Connect your channels', body: <p>Forward a mailbox, add the widget to your app, or import last quarter's spreadsheet. Setup takes an afternoon.</p>, media: <A.ScenePlaceholder scene="devices" /> },
            { id: 'triage', title: 'Triage together', body: <p>Merge duplicates, tag by area and link requests to customers. Everyone sees the same list.</p>, media: <A.ScenePlaceholder scene="people" /> },
            { id: 'decide', title: 'Decide and tell people', body: <p>Move requests to Planned or Shipped. Kitebase drafts the update for everyone who asked.</p>, media: <A.ScenePlaceholder scene="workspace" /> },
          ]} />
        </section>
        <section id="pricing" data-section="pricing" className="tpl-saas__band">
          <div className="aui-container">
            <A.PricingSection title="Simple pricing" periods={[{ value: 'monthly', label: 'Monthly' }, { value: 'yearly', label: 'Yearly' }]} plans={plans} />
            <p className="aui-muted tpl-saas__note">Prices are demo values. Taxes may apply.</p>
          </div>
        </section>
        <section id="faq" data-section="faq" className="aui-container tpl-saas__faq">
          <A.FAQSection title="Questions teams ask" items={[
            { q: 'Can we import requests we already have?', a: 'Yes. Upload a CSV with a title column; anything else you include becomes a field.' },
            { q: 'Do customers need an account to vote?', a: 'No. The public board accepts an email address, and you can turn voting off.' },
            { q: 'Where is our data stored?', a: 'In the region you choose when you create the workspace. Business plans can move it later.' },
            { q: 'What happens when the trial ends?', a: 'You keep the Free plan with your data. Nothing is deleted and nothing is charged without a card.' },
          ]} />
        </section>
        <section id="start" data-section="call-to-action" className="aui-container tpl-saas__cta">
          <A.Card pad="lg" variant="outlined">
            <A.Inline gap={6} wrap justify="space-between" align="center">
              <A.Stack gap={2}>
                <h2 className="tpl-saas__h2">Clear your feedback backlog this week</h2>
                <A.BenefitList items={['Free for small teams', 'No card to start', 'Export everything, any time']} />
              </A.Stack>
              {sent
                ? <A.Alert tone="success" title="Check your inbox" icon={Check}>We sent a sign-in link. It works for 30 minutes.</A.Alert>
                : <form className="tpl-saas__signup" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
                    <A.EmailField label="Work email" required autoComplete="email" />
                    <A.Button type="submit">Create workspace</A.Button>
                  </form>}
            </A.Inline>
          </A.Card>
        </section>
      </main>
      <div data-section="footer">
        <A.SiteFooter brand={<span className="tpl-saas__brand"><Inbox size={20} aria-hidden="true" /> Kitebase</span>} tagline="Feedback inbox for product teams."
          groups={[{ title: 'Product', links: [{ label: 'Features', href: '#features' }, { label: 'Pricing', href: '#pricing' }, { label: 'Changelog', href: '#' }] }, { title: 'Company', links: [{ label: 'About', href: '#' }, { label: 'Careers', href: '#' }, { label: 'Contact', href: '#' }] }, { title: 'Resources', links: [{ label: 'Docs', href: '#' }, { label: 'Status', href: '#' }, { label: 'Security', href: '#' }] }]}
          legal={<A.LegalBar owner="Kitebase (demo company)" links={[{ label: 'Privacy', href: '#' }, { label: 'Terms', href: '#' }]} />} />
      </div>
      <style>{`
.tpl-saas__brand{display:inline-flex;align-items:center;gap:var(--aui-s-2);font-weight:700;color:inherit;text-decoration:none}
.tpl-saas__inbox{list-style:none;margin:0;padding:0;display:grid}
.tpl-saas__inbox li{display:grid;grid-template-columns:auto 1fr auto;gap:var(--aui-s-4);align-items:center;padding:var(--aui-s-3) 0;border-top:var(--aui-bw) solid var(--aui-c-divider)}
.tpl-saas__inbox li:first-child{border-top:0}
.tpl-saas__votes{display:grid;justify-items:center;min-width:2.75rem;padding:var(--aui-s-1) var(--aui-s-2);border:var(--aui-bw) solid var(--aui-c-border);border-radius:var(--aui-r-sm);font-variant-numeric:tabular-nums;font-size:var(--aui-fs-sm)}
.tpl-saas__votes span{font-size:.7em;color:var(--aui-c-brand-ink)}
.tpl-saas__req{display:grid;gap:2px;min-width:0}.tpl-saas__req strong{font-weight:600}
.tpl-saas__req .aui-muted{font-size:var(--aui-fs-sm)}
.tpl-saas__channels{display:grid;gap:var(--aui-s-3);padding-block:var(--aui-s-7)}
.tpl-saas__channels>p{margin:0;text-align:center;font-size:var(--aui-fs-sm)}
.tpl-saas__chan{display:inline-flex;align-items:center;gap:var(--aui-s-2);padding:var(--aui-s-2) var(--aui-s-4);border:var(--aui-bw) solid var(--aui-c-border);border-radius:var(--aui-r-pill);color:var(--aui-c-text-muted);white-space:nowrap}
.tpl-saas__how{padding-block:var(--aui-s-10)}
.tpl-saas__band{background:var(--aui-c-surface-sunken);padding-block:var(--aui-s-10)}
.tpl-saas__note{text-align:center;font-size:var(--aui-fs-sm);margin-top:var(--aui-s-5)}
.tpl-saas__faq{padding-block:var(--aui-s-10);max-width:860px}
.tpl-saas__cta{padding-block:0 var(--aui-s-11)}
.tpl-saas__h2{margin:0;font-family:var(--aui-font-display);font-size:var(--aui-fs-2xl)}
.tpl-saas__signup{display:flex;flex-wrap:wrap;gap:var(--aui-s-3);align-items:end}
.tpl-saas__signup>:first-child{min-width:min(260px,100%)}
`}</style>
    </div>
  );
}
export { SaasLanding };

// ── template metadata (not copied into exported starters) ──
export const meta: TemplateMeta = {
  slug: 'saas-landing',
  name: 'SaaS landing page',
  description: 'Marketing page for a software product: hero with a live product panel, channels marquee, features, a sticky how-it-works story, pricing with a billing toggle, FAQ and sign-up.',
  tags: ['business'],
  recommendedPalettes: ['indigo-raspberry', 'cloud-dancer-persimmon', 'cool-blue-jade'],
  stylePack: 'press-it',
  sections: ['Hero', 'Channels', 'Features', 'How it works', 'Pricing', 'FAQ', 'Call to action', 'Footer'],
  lang: 'en',
  layout: 'page',
  theme: { typography: { display: '"Bricolage Grotesque Variable", system-ui, sans-serif', body: '"Bricolage Grotesque Variable", system-ui, sans-serif', ui: '"Bricolage Grotesque Variable", system-ui, sans-serif', displayWeight: 800, displayTracking: -0.045, bodyWeight: 450 } },
  ...usage('saas-landing'),
};
