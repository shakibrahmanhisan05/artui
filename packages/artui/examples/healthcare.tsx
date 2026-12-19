// Healthcare booking: calm, silent, high-legibility. Stepper, provider choice, calendar + slots, details, review, confirmation.
import { useState } from 'react';
import * as A from '../src';
import { Shield, Phone, Calendar as Cal } from '@tarunno/articon/react';

const providers = [
  { id: 'd1', name: 'Dr. Ana Duarte', role: 'Family medicine', next: 'Tomorrow 09:30', langs: 'English, Portuguese' },
  { id: 'd2', name: 'Dr. Kofi Mensah', role: 'Family medicine', next: 'Thu 14:00', langs: 'English, Twi' },
  { id: 'd3', name: 'Nurse Mei Tanaka', role: 'Practice nurse', next: 'Today 16:15', langs: 'English, Japanese' },
];
export function Healthcare() {
  const [step, setStep] = useState(0);
  const [who, setWho] = useState('d1');
  const [day, setDay] = useState<Date | null>(new Date(Date.now() + 864e5));
  const [slot, setSlot] = useState('');
  const [reason, setReason] = useState('');
  const [touched, setTouched] = useState(false);
  const [done, setDone] = useState(false);
  const p = providers.find((x) => x.id === who)!;
  const next = () => { setTouched(true); if (step === 1 && !slot) return; if (step === 2 && reason.trim().length < 3) return; setTouched(false); setStep(step + 1); };
  return (
    <div>
      <A.MinimalNavbar brand={<a href="#"><Shield size={22} aria-hidden /> <b>Harbor Clinic</b></a>} items={[{ label: 'Book', href: '#', current: true }, { label: 'My visits', href: '#' }, { label: 'Help', href: '#' }]} actions={<A.Button size="sm" variant="ghost" tone="neutral" icon={Phone} href="tel:+351210000000">Call us</A.Button>} />
      <main className="aui-container" style={{ maxWidth: 880, paddingBlock: 'var(--aui-s-8)' }}>
        <A.Stack gap={7}>
          <A.Stack gap={2}><h1 style={{ fontSize: 'var(--aui-fs-3xl)' }}>Book an appointment</h1><p className="aui-muted">Takes about two minutes. Nothing is booked until you confirm.</p></A.Stack>
          {done ? <A.CompletionBanner title={`Booked with ${p.name}`} description={`${day?.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })} at ${slot}. A reminder will be sent the day before.`} actions={<A.Button variant="outline" tone="neutral" icon={Cal}>Add to calendar</A.Button>} /> : <>
            <A.Stepper current={step} onStepSelect={setStep} steps={[{ label: 'Clinician' }, { label: 'Date and time' }, { label: 'Your details' }, { label: 'Review' }]} />
            {step === 0 && <A.RadioCardGroup legend="Who would you like to see?" columns={1} value={who} onValueChange={setWho} options={providers.map((d) => ({ value: d.id, label: d.name, description: `${d.role} · Speaks ${d.langs}`, meta: <span className="aui-muted">Next: {d.next}</span>, icon: <A.Avatar name={d.name} size="md" decorative /> }))} />}
            {step === 1 && <div className="aui-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px,100%),1fr))', gap: 'var(--aui-s-7)', alignItems: 'start' }}>
              <A.Calendar value={day} onSelect={(d) => { setDay(d); setSlot(''); }} min={new Date()} isDisabled={(d) => d.getDay() === 0 || d.getDay() === 6} label="Appointment date" />
              <A.Stack gap={3}><A.TimeSlotPicker label={day ? `Times on ${day.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'short' })}` : 'Choose a date first'} columns={3} value={slot} onValueChange={setSlot} slots={['08:30', '09:00', '09:30', '10:00', '11:30', '14:00', '14:30', '15:30', '16:15'].map((t, i) => ({ value: t, label: t, disabled: i % 4 === 1, note: i % 4 === 1 ? 'Taken' : undefined }))} />{touched && !slot && <A.InlineError>Choose a time to continue</A.InlineError>}</A.Stack>
            </div>}
            {step === 2 && <A.Stack gap={5} style={{ maxWidth: 520 }}><A.TextField label="Full name" autoComplete="name" defaultValue="Liu Wen" /><A.DatePicker label="Date of birth" /><A.Textarea label="Reason for visit" hint="A few words helps the clinician prepare." value={reason} onChange={(e) => setReason(e.target.value)} error={touched && reason.trim().length < 3 ? 'Tell us briefly why you are coming in' : undefined} /><A.Checkbox label="Send me a text reminder" defaultChecked /></A.Stack>}
            {step === 3 && <A.SummaryCard title="Check your booking" rows={[{ label: 'Clinician', value: `${p.name} (${p.role})` }, { label: 'When', value: `${day?.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })} at ${slot}` }, { label: 'Where', value: 'Harbor Clinic, Room 4 — step-free access' }, { label: 'Reason', value: reason }]} action={<A.Button size="xs" variant="ghost" onClick={() => setStep(0)}>Change</A.Button>} />}
            <A.FormActions align="between"><A.Button variant="ghost" tone="neutral" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</A.Button>{step < 3 ? <A.Button onClick={next}>Continue</A.Button> : <A.Button onClick={() => setDone(true)}>Confirm booking</A.Button>}</A.FormActions>
          </>}
          <A.Alert tone="info" title="Need urgent help?">If this is an emergency, call 112. For same-day advice, call the clinic.</A.Alert>
        </A.Stack>
      </main>
    </div>
  );
}
