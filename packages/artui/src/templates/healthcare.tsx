// Healthcare clinic: calm, silent, high-legibility. Hero, services, a four-step booking flow (clinician, date and time,
// details, review) with validation and confirmation, clinic locations, a patient-portal preview, FAQ and footer.
// "Harbor Clinic", its staff and the patient record are made-up demo content.
import { useState } from 'react';
import * as A from '../index';
import { Shield, Phone, Calendar as Cal, Stethoscope, UsersRound, Syringe, HeartPulse, Brain, Pill, Clock, MapPin, PersonWheelchairMobility } from '@tarunno/articon/react';
import { DemoNotice } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

const providers = [
  { id: 'd1', name: 'Dr. Ana Duarte', role: 'Family medicine', next: 'Tomorrow 09:30', langs: 'English, Portuguese' },
  { id: 'd2', name: 'Dr. Kofi Mensah', role: 'Family medicine', next: 'Thu 14:00', langs: 'English, Twi' },
  { id: 'd3', name: 'Nurse Mei Tanaka', role: 'Practice nurse', next: 'Today 16:15', langs: 'English, Japanese' },
];
const SLOTS = ['08:30', '09:00', '09:30', '10:00', '11:30', '14:00', '14:30', '15:30', '16:15'];
const day0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + (d.getDay() === 5 ? 3 : d.getDay() === 6 ? 2 : 1)); return d; };
const longDate = (d: Date | null) => d?.toLocaleDateString('en-GB', { weekday: 'long', month: 'long', day: 'numeric' }) ?? '';

export default function Healthcare() {
  return (
    <div className="tpl-hc">
      <DemoNotice />
      <div data-section="header">
        <A.MinimalNavbar brand={<a href="#top" className="tpl-hc__brand"><Shield size={22} aria-hidden="true" /> Harbor Clinic</a>} items={[{ label: 'Book', href: '#book', current: true }, { label: 'Services', href: '#services' }, { label: 'Clinics', href: '#clinics' }, { label: 'Help', href: '#faq' }]} actions={<A.Button size="sm" variant="ghost" tone="neutral" icon={Phone} href="#call">Call us</A.Button>} />
      </div>
      <main id="top">
        <section data-section="hero">
          <A.Hero layout="split" kicker="Family practice · same-week appointments" title="Book a visit in two minutes." lead="See a doctor or nurse you choose, at a time that suits you. Step-free clinics, interpreters on request, and no charge to cancel."
            actions={<><A.Button size="lg" href="#book" icon={Cal}>Book an appointment</A.Button><A.Button size="lg" variant="outline" tone="neutral" href="#clinics">Find a clinic</A.Button></>}
            media={<A.ScenePlaceholder scene="clinic" ratio="5 / 4" label="Illustration of a calm clinic waiting room (demo)" />} />
        </section>
        <section id="services" data-section="services" className="aui-container tpl-hc__pad">
          <A.SectionHeading title="What we can help with" description="Most visits are 15 minutes. Longer slots are available for complex needs." />
          <A.FeatureGrid columns={3} features={[
            { icon: Stethoscope, title: 'General check-ups', description: 'New symptoms, ongoing conditions and fit notes.' },
            { icon: UsersRound, title: 'Children and families', description: 'Baby checks, childhood vaccines and growth reviews.' },
            { icon: Syringe, title: 'Vaccines and travel', description: 'Seasonal and travel vaccines with a practice nurse.' },
            { icon: HeartPulse, title: 'Heart and blood pressure', description: 'Readings, reviews and long-term care plans.' },
            { icon: Brain, title: 'Mental health', description: 'Time to talk, referrals and follow-up.' },
            { icon: Pill, title: 'Repeat prescriptions', description: 'Request online; ready at your pharmacy in two working days.' },
          ]} />
        </section>
        <section id="book" data-section="booking" className="tpl-hc__band">
          <div className="aui-container tpl-hc__narrow"><Booking /></div>
        </section>
        <section id="clinics" data-section="clinics" className="aui-container tpl-hc__pad">
          <A.SectionHeading title="Our clinics" description="Both clinics have step-free access and a hearing loop." />
          <A.Grid min="420px" gap={5}>
            <A.ClinicCard name="Harbor Clinic — Quayside" href="#" address="12 Quay Street (demo address)" openNow hours="Open until 18:00" services={['GP', 'Nurse', 'Vaccines']} nextSlot="Tomorrow 09:30" onBook={() => location.assign('#book')} media={<A.ScenePlaceholder scene="city" ratio="16 / 9" />} />
            <A.ClinicCard name="Harbor Clinic — Hillside" href="#" address="4 Orchard Lane (demo address)" openNow={false} hours="Opens 08:00" services={['GP', 'Children', 'Mental health']} nextSlot="Thu 14:00" onBook={() => location.assign('#book')} media={<A.ScenePlaceholder scene="nature" ratio="16 / 9" />} />
          </A.Grid>
          <A.Inline gap={6} wrap className="tpl-hc__facts">
            <span><Clock size={18} aria-hidden="true" /> Mon–Fri 08:00–18:00</span>
            <span><MapPin size={18} aria-hidden="true" /> Parking and bus stop outside</span>
            <span><PersonWheelchairMobility size={18} aria-hidden="true" /> Step-free, hearing loop</span>
          </A.Inline>
        </section>
        <section data-section="patient-portal" className="tpl-hc__band">
          <div className="aui-container">
            <A.SectionHeading title="Your record, in one place" description="After your first visit you can see results, medicines and letters online. This preview shows a made-up patient." />
            <div className="tpl-hc__portal">
              <A.PatientSummary name="Liu Wen (demo patient)" dob={new Date(1988, 4, 14)} mrn="DEMO-000123" allergies={['Penicillin']} conditions={['Asthma (mild)']} medications={2} lastVisit={new Date(2026, 10, 3)} locale="en-GB" />
              <A.VitalsPanel vitals={[{ label: 'Blood pressure (systolic)', value: 118, unit: 'mmHg', range: [90, 120] }, { label: 'Heart rate', value: 64, unit: 'bpm', range: [50, 100] }, { label: 'Temperature', value: 36.8, unit: '°C', range: [36.1, 37.2] }]} />
              <A.LabResultCard test="Vitamin D" value={48} unit="nmol/L" range={[50, 125]} date="3 Nov 2026" />
              <A.MedicationList meds={[{ name: 'Salbutamol inhaler', dose: '100 mcg', schedule: 'As needed', refillBy: '12 Jan' }, { name: 'Vitamin D3', dose: '1,000 IU', schedule: 'Once a day' }]} />
            </div>
          </div>
        </section>
        <section id="faq" data-section="faq" className="aui-container tpl-hc__pad tpl-hc__narrow">
          <A.FAQSection title="Before your visit" items={[
            { q: 'How do I cancel or change a booking?', a: 'Use the link in your confirmation message, or call us. There is no charge to cancel.' },
            { q: 'Can I bring someone with me?', a: 'Yes. A family member, carer or friend is welcome in the room if you want them there.' },
            { q: 'I need an interpreter.', a: 'Tell us when you book. Phone interpreters are free and available for most languages.' },
            { q: 'What should I bring?', a: 'A list of the medicines you take, and any letters from other clinics.' },
          ]} />
          <A.Alert tone="info" title="Need urgent help?">If this is an emergency, call your local emergency number. For same-day advice, call the clinic.</A.Alert>
        </section>
      </main>
      <div data-section="footer">
        <A.SiteFooter brand={<span className="tpl-hc__brand"><Shield size={20} aria-hidden="true" /> Harbor Clinic</span>} tagline="Family practice for the harbour and hillside (demo clinic)."
          groups={[{ title: 'Patients', links: [{ label: 'Book', href: '#book' }, { label: 'Repeat prescriptions', href: '#' }, { label: 'Test results', href: '#' }] }, { title: 'Clinic', links: [{ label: 'Our team', href: '#' }, { label: 'Opening hours', href: '#clinics' }, { label: 'Feedback', href: '#' }] }]}
          legal={<A.LegalBar owner="Harbor Clinic (demo)" links={[{ label: 'Accessibility', href: '#' }, { label: 'Privacy', href: '#' }]} />} />
      </div>
      <style>{`
.tpl-hc__brand{display:inline-flex;align-items:center;gap:var(--aui-s-2);font-weight:700;color:inherit;text-decoration:none}
.tpl-hc__pad{padding-block:var(--aui-s-10)}
.tpl-hc__band{background:var(--aui-c-surface-sunken);padding-block:var(--aui-s-10)}
.tpl-hc__narrow{max-width:880px}
.tpl-hc__facts{margin-top:var(--aui-s-6);color:var(--aui-c-text-muted)}
.tpl-hc__facts span{display:inline-flex;align-items:center;gap:var(--aui-s-2)}
.tpl-hc__portal{display:grid;gap:var(--aui-s-5);grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr));align-items:start}
.tpl-hc #faq .aui-alert{margin-top:var(--aui-s-7)}
`}</style>
    </div>
  );
}
export { Healthcare };

function Booking() {
  const [step, setStep] = useState(0);
  const [who, setWho] = useState('d1');
  const [day, setDay] = useState<Date | null>(day0);
  const [slot, setSlot] = useState('');
  const [reason, setReason] = useState('');
  const [touched, setTouched] = useState(false);
  const [done, setDone] = useState(false);
  const p = providers.find((x) => x.id === who)!;
  const next = () => { setTouched(true); if (step === 1 && !slot) return; if (step === 2 && reason.trim().length < 3) return; setTouched(false); setStep(step + 1); };
  return (
    <A.Stack gap={7}>
      <A.Stack gap={2}><h2 className="tpl-hc__h2" style={{ fontSize: 'var(--aui-fs-3xl)', margin: 0 }}>Book an appointment</h2><p className="aui-muted" style={{ margin: 0 }}>Takes about two minutes. Nothing is booked until you confirm.</p></A.Stack>
      {done ? <A.CompletionBanner title={`Booked with ${p.name}`} description={`${longDate(day)} at ${slot}. A reminder will be sent the day before.`} actions={<><A.Button variant="outline" tone="neutral" icon={Cal}>Add to calendar</A.Button><A.Button variant="ghost" tone="neutral" onClick={() => { setDone(false); setStep(0); setSlot(''); setReason(''); }}>Book another</A.Button></>} /> : <>
        <A.Stepper current={step} onStepSelect={setStep} steps={[{ label: 'Clinician' }, { label: 'Date and time' }, { label: 'Your details' }, { label: 'Review' }]} />
        {step === 0 && <A.RadioCardGroup legend="Who would you like to see?" columns={1} value={who} onValueChange={setWho} options={providers.map((d) => ({ value: d.id, label: d.name, description: `${d.role} · Speaks ${d.langs}`, meta: <span className="aui-muted">Next: {d.next}</span>, icon: <A.Avatar name={d.name} size="md" decorative /> }))} />}
        {step === 1 && <div className="aui-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px,100%),1fr))', gap: 'var(--aui-s-7)', alignItems: 'start' }}>
          <A.Calendar value={day} onSelect={(d) => { setDay(d); setSlot(''); }} min={new Date()} isDisabled={(d) => d.getDay() === 0 || d.getDay() === 6} label="Appointment date" />
          <A.Stack gap={3}><A.TimeSlotPicker label={day ? `Times on ${day.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}` : 'Choose a date first'} columns={3} value={slot} onValueChange={setSlot} slots={SLOTS.map((t, i) => ({ value: t, label: t, disabled: i % 4 === 1, note: i % 4 === 1 ? 'Taken' : undefined }))} />{touched && !slot && <A.InlineError>Choose a time to continue</A.InlineError>}</A.Stack>
        </div>}
        {step === 2 && <A.Stack gap={5} style={{ maxWidth: 520 }}><A.TextField label="Full name" autoComplete="name" /><A.DatePicker label="Date of birth" /><A.Textarea label="Reason for visit" hint="A few words helps the clinician prepare." value={reason} onChange={(e) => setReason(e.target.value)} error={touched && reason.trim().length < 3 ? 'Tell us briefly why you are coming in' : undefined} /><A.Checkbox label="Send me a text reminder" defaultChecked /></A.Stack>}
        {step === 3 && <A.SummaryCard title="Check your booking" rows={[{ label: 'Clinician', value: `${p.name} (${p.role})` }, { label: 'When', value: `${longDate(day)} at ${slot}` }, { label: 'Where', value: 'Harbor Clinic, Room 4 — step-free access' }, { label: 'Reason', value: reason }]} action={<A.Button size="xs" variant="ghost" onClick={() => setStep(0)}>Change</A.Button>} />}
        <A.FormActions align="between"><A.Button variant="ghost" tone="neutral" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</A.Button>{step < 3 ? <A.Button onClick={next}>Continue</A.Button> : <A.Button onClick={() => setDone(true)}>Confirm booking</A.Button>}</A.FormActions>
      </>}
    </A.Stack>
  );
}

// ── template metadata (not copied into exported starters) ──
export const meta: TemplateMeta = {
  slug: 'healthcare',
  name: 'Healthcare clinic and booking',
  description: 'Calm clinic site: hero, services, a four-step appointment booking flow with validation and confirmation, clinic locations, a patient-portal preview and FAQ.',
  tags: ['health'],
  recommendedPalettes: ['health-calm-teal-cream', 'sage-silk', 'arctic-slate'],
  stylePack: 'press-it',
  sections: ['Header', 'Hero', 'Services', 'Booking', 'Clinics', 'Patient portal', 'FAQ', 'Footer'],
  lang: 'en',
  layout: 'page',
  theme: { typography: { display: '"Instrument Sans Variable", system-ui, sans-serif', body: '"Instrument Sans Variable", system-ui, sans-serif', ui: '"Instrument Sans Variable", system-ui, sans-serif', displayWeight: 700, displayTracking: -0.045, bodyWeight: 450 } },
  ...usage('healthcare'),
};
