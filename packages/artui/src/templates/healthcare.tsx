// "Greenwater Clinic": three doors. One question, three very large keys. A services list you can read when you feel
// bad, a booking that is day keys, then time keys, then a card that says it back to you, two clinic doors with their
// hours and the way there, and "See my results" already open with one plain sentence on top.
// "Greenwater Clinic", its staff, its number and the patient's results are made-up demo content.
import { useState } from 'react';
import * as A from '../index';
import { Bus, CalendarCheck, Car, Clock, FileText, HeartPulse, MapPin, PersonWheelchairMobility, Phone, Pill, Stethoscope, Syringe, TrainFront, UsersRound, Brain, DoorOpen } from '@tarunno/articon/react';
import { DemoNotice } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

// 020 7946 0xxx is a range kept for drama and demos: it never reaches a real person.
const PHONE = { show: '020 7946 0418', tel: '+442079460418' };
const SERVICES = [
  { icon: Stethoscope, t: 'New symptoms, check-ups and fit notes' },
  { icon: UsersRound, t: 'Babies, children and families' },
  { icon: Syringe, t: 'Vaccines, for the season or for travel' },
  { icon: HeartPulse, t: 'Heart and blood pressure' },
  { icon: Brain, t: 'Feeling low, anxious or not yourself' },
  { icon: Pill, t: 'Repeat prescriptions, ready in two working days' },
];
const WHO: Record<string, string> = { '08:30': 'Dr. Ana Duarte', '09:10': 'Nurse Mei Tanaka', '10:40': 'Dr. Kofi Mensah', '11:20': 'Dr. Ana Duarte', '14:20': 'Dr. Kofi Mensah', '15:00': 'Nurse Mei Tanaka', '16:30': 'Dr. Ana Duarte' };
const SLOTS = Object.keys(WHO);
const TAKEN = new Set(['09:10', '15:00']);
const CLINICS = [
  { name: 'Quayside', where: '12 Quay Street (demo address)', open: true, hours: [['Mon to Fri', '08:00–18:00'], ['Saturday', '09:00–12:00']], way: [{ icon: Bus, t: 'Buses 4 and 11 stop outside' }, { icon: Car, t: 'Six parking spaces behind' }, { icon: PersonWheelchairMobility, t: 'Step-free, with a hearing loop' }] },
  { name: 'Hillside', where: '4 Orchard Lane (demo address)', open: false, hours: [['Mon to Thu', '08:00–17:00'], ['Friday', '08:00–13:00']], way: [{ icon: TrainFront, t: 'Five minutes up from the station' }, { icon: MapPin, t: 'The green door beside the library' }, { icon: PersonWheelchairMobility, t: 'Step-free from the side gate' }] },
];

const weekdays = () => {
  const out: Date[] = []; const d = new Date(); d.setHours(0, 0, 0, 0);
  while (out.length < 5) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) out.push(new Date(d)); }
  return out;
};
const dayKey = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' });
const dayLong = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

export default function Healthcare() {
  const days = useState(weekdays)[0];
  const [step, setStep] = useState(0);
  const [day, setDay] = useState(dayKey(days[0]));
  const [slot, setSlot] = useState('');
  const [name, setName] = useState('');
  const [reason, setReason] = useState('');
  const [touched, setTouched] = useState(false);
  const [done, setDone] = useState(false);
  const [results, setResults] = useState(true);
  const date = days.find((d) => dayKey(d) === day) ?? days[0];
  const go = (to: string) => document.getElementById(to)?.scrollIntoView({ block: 'start' });
  const next = () => {
    setTouched(true);
    if (step === 1 && !slot) return;
    if (step === 2 && (name.trim().length < 2 || reason.trim().length < 3)) return;
    setTouched(false); setStep(step + 1);
  };
  const ill = () => { setDone(false); setDay(dayKey(days[0])); setSlot('14:20'); setReason('I feel ill'); setStep(2); go('book'); };
  const check = () => { setDone(false); setStep(0); go('book'); };
  const seeResults = () => { setResults(true); go('results'); };
  return (
    <div className="gw">
      <DemoNotice />
      <header className="gw-top" data-section="header">
        <a href="#top" className="gw-brand"><Stethoscope variant="solid" size={30} aria-hidden="true" />Greenwater Clinic</a>
        <nav aria-label="Clinic"><a href="#services">Services</a><a href="#book">Book</a><a href="#clinics">Clinics</a><a href="#results">Results</a></nav>
        <A.Button size="sm" variant="outline" tone="neutral" icon={Phone} href={`tel:${PHONE.tel}`}>{PHONE.show}</A.Button>
      </header>
      <main id="top">
        <section className="gw-hero" data-section="hero" aria-labelledby="gw-h">
          <h1 id="gw-h">What do you need today?</h1>
          <div className="gw-doors">
            <button type="button" className="gw-door" onClick={ill}><span className="gw-door__row"><HeartPulse variant="solid" size={96} aria-hidden="true" /><span className="gw-now">Free at 14:20</span></span><span><b>I feel ill</b><small>See someone in the next few hours</small></span></button>
            <button type="button" className="gw-door" onClick={check}><span className="gw-door__row"><CalendarCheck variant="solid" size={84} aria-hidden="true" /></span><span><b>Book a check-up</b><small>Pick a day that suits you</small></span></button>
            <button type="button" className="gw-door" onClick={seeResults}><span className="gw-door__row"><FileText variant="solid" size={84} aria-hidden="true" /></span><span><b>See my results</b><small>Ready ones are at the top</small></span></button>
          </div>
          <p className="gw-urgent">In an emergency, call your local emergency number. For advice today, call us on <a href={`tel:${PHONE.tel}`}>{PHONE.show}</a> (a demo number).</p>
        </section>

        <section className="gw-services" id="services" data-section="services" aria-labelledby="gw-s">
          <h2 id="gw-s">What we look after</h2>
          <ul>{SERVICES.map((s) => <li key={s.t}><s.icon variant="solid" size={30} aria-hidden="true" />{s.t}</li>)}</ul>
          <p className="gw-note">Most visits are fifteen minutes. Ask for a longer one if you need it.</p>
        </section>

        <section className="gw-book" id="book" data-section="booking" aria-labelledby="gw-b">
          <div className="gw-book__in">
            <h2 id="gw-b">Book a visit</h2>
            {done ? (
              <A.Alert tone="success" title={`Booked for ${dayLong(date)} at ${slot}`}>
                You will see {WHO[slot]} at Greenwater Quayside. A reminder comes the day before. This is a demo, so nothing was booked.
                <div className="gw-again"><A.Button variant="outline" tone="neutral" onClick={() => { setDone(false); setStep(0); setSlot(''); setReason(''); setName(''); }}>Book another visit</A.Button></div>
              </A.Alert>
            ) : <>
              <A.Stepper current={step} onStepSelect={(i) => { if (i < step) setStep(i); }} label="Booking steps" steps={[{ label: 'Day' }, { label: 'Time' }, { label: 'You' }, { label: 'Check' }]} />
              {step === 0 && <div className="gw-keys gw-keys--days"><A.TimeSlotPicker label="Which day suits you?" columns={5} value={day} onValueChange={(v) => { setDay(v); setSlot(''); }} slots={days.map((d) => ({ value: dayKey(d), label: dayKey(d) }))} /></div>}
              {step === 1 && <div className="gw-keys">
                <A.TimeSlotPicker label={`Times on ${dayLong(date)}`} columns={4} value={slot} onValueChange={setSlot} slots={SLOTS.map((t) => ({ value: t, label: t, disabled: TAKEN.has(t), note: TAKEN.has(t) ? 'Taken' : undefined }))} />
                {touched && !slot && <A.InlineError>Choose a time to continue</A.InlineError>}
              </div>}
              {step === 2 && <div className="gw-you">
                <A.TextField label="Your name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} error={touched && name.trim().length < 2 ? 'Tell us your name' : undefined} />
                <A.Textarea label="Why are you coming in?" hint="A few words helps the clinician get ready." value={reason} onChange={(e) => setReason(e.target.value)} error={touched && reason.trim().length < 3 ? 'Tell us briefly why you are coming in' : undefined} />
              </div>}
              {step === 3 && <div className="gw-say">
                <p className="gw-kicker">Here is your visit</p>
                <p className="gw-say__big">{name.trim() || 'You'}, you are seeing <b>{WHO[slot]}</b> on <b>{dayLong(date)}</b> at <b>{slot}</b>, at Greenwater Quayside.</p>
                <p>You told us: “{reason.trim()}”. Room 4 is on the ground floor.</p>
              </div>}
              <div className="gw-act">
                <A.Button variant="ghost" tone="neutral" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</A.Button>
                {step < 3 ? <A.Button size="lg" onClick={next}>Continue</A.Button> : <A.Button size="lg" onClick={() => setDone(true)}>Book this visit</A.Button>}
              </div>
            </>}
          </div>
        </section>

        <section className="gw-clinics" id="clinics" data-section="clinics" aria-labelledby="gw-c">
          <h2 id="gw-c">Two doors, both step-free</h2>
          <div className="gw-pair">{CLINICS.map((c) => (
            <article key={c.name} className="gw-c">
              <div className="gw-c__glass" aria-hidden="true"><DoorOpen variant="solid" size={44} /></div>
              <h3>Greenwater {c.name}</h3>
              <p className="gw-c__where">{c.where}</p>
              <A.Badge tone={c.open ? 'success' : 'neutral'} dot>{c.open ? 'Open now' : 'Closed now'}</A.Badge>
              <dl>{c.hours.map(([d, h]) => <div key={d}><dt>{d}</dt><dd>{h}</dd></div>)}</dl>
              <ul>{c.way.map((w) => <li key={w.t}><w.icon size={22} aria-hidden="true" />{w.t}</li>)}</ul>
            </article>
          ))}</div>
        </section>

        <section className="gw-results" id="results" data-section="patient-portal" aria-labelledby="gw-r">
          <div className="gw-folder">
            <h2 id="gw-r"><button type="button" className="gw-tab" aria-expanded={results} aria-controls="gw-res" onClick={() => setResults(!results)}><FileText size={24} aria-hidden="true" />See my results</button></h2>
            <div id="gw-res" className="gw-folder__in" hidden={!results}>
              <p className="gw-plain">Your three results from 3 November are fine. Vitamin D is a little low, so Dr. Duarte suggests a supplement for the winter.</p>
              <p className="gw-who">Liu Wen, a demo patient. Ready results are at the top.</p>
              <div className="gw-labs">
                <A.LabResultCard test="Vitamin D" value={48} unit="nmol/L" range={[50, 125]} date="3 Nov 2026" />
                <A.LabResultCard test="Haemoglobin" value={138} unit="g/L" range={[120, 160]} date="3 Nov 2026" />
                <A.LabResultCard test="Cholesterol" value={4.6} unit="mmol/L" range={[3, 5]} date="3 Nov 2026" />
              </div>
            </div>
          </div>
        </section>

        <section className="gw-faq" id="faq" data-section="faq">
          <A.FAQSection title="Before you come" items={[
            { q: 'Can I bring someone with me?', a: 'Yes. A family member, carer or friend is welcome in the room.' },
            { q: 'I need an interpreter.', a: 'Tell us when you book. Phone interpreters are free.' },
            { q: 'How do I cancel?', a: 'Use the link in your reminder, or call us. Cancelling costs nothing.' },
          ]} />
          <aside className="gw-call" aria-label="Call the clinic">
            <p>Rather talk to a person?</p>
            <A.Button size="xl" icon={Phone} href={`tel:${PHONE.tel}`}>{PHONE.show}</A.Button>
            <small>A demo number. Phones open 08:00 to 18:00 on weekdays.</small>
          </aside>
        </section>
      </main>
      <footer className="gw-foot" data-section="footer">
        <span className="gw-brand"><Stethoscope variant="solid" size={24} aria-hidden="true" />Greenwater Clinic</span>
        <p><Clock size={18} aria-hidden="true" /> Phones open 08:00 to 18:00 on weekdays</p>
        <A.LegalBar owner="Greenwater Clinic (demo)" links={[{ label: 'Accessibility', href: '#' }, { label: 'Privacy', href: '#' }]} />
      </footer>
      <style>{`
.gw{--gw-pad:44px;overflow:clip}
.gw h1,.gw h2,.gw h3{margin:0;font-family:var(--aui-font-display);letter-spacing:-.035em}
.gw p{margin:0}
.gw-top{display:flex;align-items:center;gap:28px;padding:20px var(--gw-pad)}
.gw-brand{display:inline-flex;align-items:center;gap:10px;font-size:20px;font-weight:700;color:var(--aui-c-brand);text-decoration:none;white-space:nowrap}
.gw-top nav{display:flex;gap:24px;margin-inline-start:auto;font-size:17px}
.gw-top nav a{color:inherit;text-decoration:none;min-height:44px;display:inline-flex;align-items:center}.gw-top nav a:hover{text-decoration:underline}
.gw-hero{padding:34px var(--gw-pad) 64px}
.gw h1{font-size:clamp(50px,7.4cqi,104px);line-height:.95;margin:20px 0 34px;max-width:13ch}
.gw-doors{display:grid;grid-template-columns:1.25fr 1fr 1fr;gap:22px}
.gw-door{--top:var(--aui-c-brand);--ink:var(--aui-c-brand-fg);all:unset;box-sizing:border-box;width:100%;cursor:pointer;display:flex;flex-direction:column;justify-content:space-between;gap:30px;min-height:330px;padding:28px;border-radius:30px;color:var(--ink);background:linear-gradient(135deg,color-mix(in oklab,var(--top) 84%,white),var(--top) 120px);box-shadow:0 12px 0 oklch(from var(--top) calc(l*.8) c h);transition:translate .16s cubic-bezier(.3,1.6,.5,1),box-shadow .16s}
.gw-door:nth-child(2){--top:var(--aui-c-accent);--ink:var(--aui-c-accent-fg)}
.gw-door:nth-child(3){--top:var(--aui-c-surface);--ink:var(--aui-c-text);outline:2px solid var(--aui-c-border)}
.gw-door:hover{translate:0 -2px}
.gw-door:active{translate:0 9px;box-shadow:0 3px 0 oklch(from var(--top) calc(l*.8) c h);transition-duration:55ms}
.gw-door:focus-visible{outline:4px solid var(--aui-c-focus-ring);outline-offset:4px}
.gw-door b{display:block;font-size:clamp(28px,3cqi,40px);line-height:1.02;letter-spacing:-.035em;margin-bottom:8px}
.gw-door small{font-size:18px;line-height:1.35}
.gw-door__row{display:flex;justify-content:space-between;align-items:flex-start}
.gw-now{background:var(--aui-c-surface);color:var(--aui-c-text);border-radius:12px;padding:8px 14px;font-weight:700;font-size:18px;rotate:3deg;white-space:nowrap}
.gw-urgent{margin-top:34px!important;font-size:17px;max-width:62ch}
.gw-urgent a{font-weight:700;color:inherit;white-space:nowrap}
.gw-services{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.4fr);gap:20px 60px;padding:70px var(--gw-pad);border-top:2px solid var(--aui-c-border)}
.gw-services h2{font-size:clamp(36px,4cqi,56px);line-height:1}
.gw-services ul{grid-row:span 2;margin:0;padding:0;list-style:none}
.gw-services li{display:flex;align-items:center;gap:18px;padding:16px 0;font-size:20px;line-height:1.35;border-bottom:2px solid var(--aui-c-border)}
.gw-services li:first-child{border-top:2px solid var(--aui-c-border)}
.gw-services li svg{color:var(--aui-c-brand);flex:none}
.gw-note{font-size:18px;color:var(--aui-c-text-muted);align-self:end;max-width:30ch}
.gw-book{padding:76px var(--gw-pad);background:var(--aui-c-brand);color:var(--aui-c-brand-fg)}
.gw-book__in{max-width:980px;margin:0 auto;display:grid;gap:28px;padding:40px;border-radius:30px;background:var(--aui-c-surface);color:var(--aui-c-text);box-shadow:0 14px 0 oklch(from var(--aui-c-brand) calc(l*.75) c h)}
.gw-book h2{font-size:clamp(34px,3.6cqi,50px);line-height:1}
.gw-keys{display:grid;gap:12px}
.gw-keys .aui-fieldset__legend{font-size:20px;font-weight:700;margin-bottom:14px}
.gw-keys .aui-slot{min-height:64px;font-size:20px;font-weight:700;justify-content:center}
.gw-keys--days .aui-slot{min-height:96px}
.gw-you{display:grid;gap:20px;max-width:560px}
.gw-say{padding:28px 30px;border-radius:22px;background:color-mix(in oklab,var(--aui-c-brand) 10%,var(--aui-c-surface));border:2px solid var(--aui-c-brand)}
.gw-kicker{font-size:15px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--aui-c-brand)}
.gw-say__big{font-size:clamp(24px,2.6cqi,32px);line-height:1.25;margin:10px 0 14px!important;letter-spacing:-.015em}
.gw-say p:last-child{font-size:18px}
.gw-act{display:flex;justify-content:space-between;gap:16px;align-items:center}
.gw-again{margin-top:14px}
.gw-clinics{padding:80px var(--gw-pad) 90px}
.gw-clinics>h2{font-size:clamp(36px,4cqi,56px);line-height:1;margin-bottom:40px}
.gw-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:40px}
.gw-c{--door:var(--aui-c-brand);display:grid;gap:14px;align-content:start;justify-items:start;padding:44px 36px 36px;border-radius:220px 220px 22px 22px;border:3px solid var(--door);background:color-mix(in oklab,var(--door) 8%,var(--aui-c-surface));position:relative}
.gw-c:nth-child(2){--door:var(--aui-c-accent)}
.gw-c__glass{justify-self:center;width:96px;height:96px;border-radius:50%;display:grid;place-items:center;background:var(--door);color:var(--aui-c-brand-fg);margin-bottom:8px}
.gw-c:nth-child(2) .gw-c__glass{color:var(--aui-c-accent-fg)}
.gw-c h3{font-size:32px;line-height:1.05;justify-self:center;text-align:center}
.gw-c__where{font-size:18px;justify-self:center;color:var(--aui-c-text-muted)}
.gw-c .aui-badge{justify-self:center}
.gw-c dl{margin:10px 0 0;width:100%;display:grid;gap:0}
.gw-c dl div{display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:2px solid var(--aui-c-border);font-size:18px}
.gw-c dt{font-weight:600}.gw-c dd{margin:0;font-variant-numeric:tabular-nums;white-space:nowrap}
.gw-c ul{margin:6px 0 0;padding:0;list-style:none;display:grid;gap:10px;font-size:18px;line-height:1.35}
.gw-c li{display:flex;gap:12px;align-items:flex-start}.gw-c li svg{flex:none;margin-top:1px}
.gw-results{padding:20px var(--gw-pad) 90px}
.gw-folder h2{font-size:inherit;letter-spacing:0}
.gw-tab{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;gap:12px;padding:18px 28px 16px;border-radius:22px 22px 0 0;background:var(--aui-c-accent);color:var(--aui-c-accent-fg);font-family:var(--aui-font-display);font-size:clamp(26px,2.6cqi,34px);font-weight:700;letter-spacing:-.03em;min-height:44px}
.gw-tab[aria-expanded="false"]{border-radius:22px;box-shadow:0 8px 0 oklch(from var(--aui-c-accent) calc(l*.8) c h)}
.gw-tab:focus-visible{outline:4px solid var(--aui-c-focus-ring);outline-offset:3px}
.gw-folder__in{padding:34px 36px 38px;border-radius:0 26px 26px 26px;background:color-mix(in oklab,var(--aui-c-accent) 14%,var(--aui-c-surface));border:3px solid var(--aui-c-accent);display:grid;gap:14px}
.gw-folder__in[hidden]{display:none}
.gw-plain{font-size:clamp(24px,2.6cqi,32px);line-height:1.25;letter-spacing:-.015em;max-width:36ch;font-weight:600}
.gw-who{font-size:17px;color:var(--aui-c-text-muted)}
.gw-labs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;margin-top:10px}
.gw-faq{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:40px 60px;align-items:start;padding:0 var(--gw-pad) 80px}
.gw-call{display:grid;gap:14px;justify-items:start;padding:32px;border-radius:26px;border:2px dashed var(--aui-c-border-strong)}
.gw-call p{font-family:var(--aui-font-display);font-size:28px;font-weight:700;letter-spacing:-.03em;line-height:1.1}
.gw-call small{font-size:16px;color:var(--aui-c-text-muted)}
.gw-faq .aui-faq{padding:0}
.gw-faq .aui-disclosure__btn{font-size:20px;min-height:60px}
.gw-foot{display:flex;flex-wrap:wrap;align-items:center;gap:14px 30px;padding:28px var(--gw-pad) 34px;border-top:2px solid var(--aui-c-border)}
.gw-foot p{display:inline-flex;align-items:center;gap:8px;font-size:16px;color:var(--aui-c-text-muted)}
.gw-foot .aui-legalbar{margin-inline-start:auto}
@container aui-root (max-width:1000px){.gw-labs{grid-template-columns:minmax(0,1fr)}.gw-pair{gap:24px}}
@container aui-root (max-width:760px){
 .gw{--gw-pad:18px}
 .gw-top{flex-wrap:wrap;gap:10px 14px;padding:14px var(--gw-pad)}
 .gw-top nav{display:none}
 .gw-top .aui-btn{margin-inline-start:auto}
 .gw h1{margin:16px 0 22px;font-size:50px}
 .gw-hero{padding:10px var(--gw-pad) 44px}
 .gw-doors{grid-template-columns:minmax(0,1fr);gap:20px}
 .gw-door{position:relative;min-height:0;flex-direction:row;align-items:center;justify-content:flex-start;gap:18px;padding:20px;border-radius:24px}
 .gw-door__row{display:contents}.gw-door svg{width:56px;height:56px;flex:none}
 .gw-now{position:absolute;right:16px;top:-12px;font-size:16px;white-space:nowrap;padding:6px 12px;box-shadow:0 3px 0 oklch(from var(--aui-c-brand) calc(l*.7) c h)}
 .gw-door b{font-size:24px}.gw-door small{font-size:16px}
 .gw-services{grid-template-columns:minmax(0,1fr);padding:50px var(--gw-pad)}
 .gw-services ul{grid-row:auto}
 .gw-book{padding:50px 10px}
 .gw-book__in{padding:26px 18px;border-radius:24px}
 .gw-keys--days .aui-slots{--cols:2!important}.gw-keys .aui-slots{--cols:3}
 .gw-keys--days .aui-slot{min-height:72px}
 .gw-act{flex-direction:column-reverse;align-items:stretch}.gw-act .aui-btn{width:100%}
 .gw-clinics{padding:56px var(--gw-pad) 60px}
 .gw-pair{grid-template-columns:minmax(0,1fr)}
 .gw-c{border-radius:180px 180px 20px 20px;padding:36px 22px 28px}
 .gw-results{padding:10px var(--gw-pad) 60px}
 .gw-folder__in{padding:24px 18px 26px;border-radius:0 20px 20px 20px}
 .gw-faq{grid-template-columns:minmax(0,1fr);padding:0 var(--gw-pad) 56px}.gw-call{padding:24px 18px}.gw-call .aui-btn{width:100%}
 .gw-foot .aui-legalbar{margin-inline-start:0}
}
`}</style>
    </div>
  );
}
export { Healthcare };

// ── template metadata (not copied into exported starters) ──
export const meta: TemplateMeta = {
  slug: 'healthcare',
  name: 'Healthcare clinic and booking',
  description: 'A calm clinic site that asks one question and gives three very large keys: a services list you can read when you feel unwell, a booking of day keys, time keys and a card that says it back to you, two clinic doors with hours and the way there, open results with one plain sentence on top, and a short FAQ.',
  tags: ['health'],
  recommendedPalettes: ['health-calm-teal-cream', 'sage-silk', 'arctic-slate'],
  stylePack: 'press-it',
  sections: ['Header', 'Hero', 'Services', 'Booking', 'Clinics', 'Patient portal', 'FAQ', 'Footer'],
  lang: 'en',
  layout: 'page',
  theme: { typography: { display: '"Instrument Sans Variable", system-ui, sans-serif', body: '"Instrument Sans Variable", system-ui, sans-serif', ui: '"Instrument Sans Variable", system-ui, sans-serif', displayWeight: 700, displayTracking: -0.045, bodyWeight: 450 } },
  ...usage('healthcare'),
};
