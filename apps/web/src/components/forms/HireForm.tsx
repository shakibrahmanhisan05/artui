// S-23 lead form. English only for now: the route has no /bn twin (S-01).
import { useEffect, useMemo, useRef, useState } from 'react';
import { Checkbox, RadioGroup, RequiredMark, Select, TextField, Textarea } from '@tarunno/artui';
import { LEAD_BUDGETS, LEAD_FIELDS, LEAD_NEEDS, LEAD_TIMELINES, validateLead, type LeadField } from 'validation';
import { Anchor, useForm, type FormWords } from './useForm.tsx';

export interface HireStrings {
  labels: Record<LeadField, string>;
  needs: Record<(typeof LEAD_NEEDS)[number], string>;
  budgets: Record<(typeof LEAD_BUDGETS)[number], string>;
  timelines: Record<(typeof LEAD_TIMELINES)[number], string>;
  choose: string;
  submit: string;
  success: string; // {name} {email}
  words: FormWords;
}

const INITIAL: Record<LeadField, string | boolean> = { name: '', email: '', company: '', country: '', need: '', budget: '', timeline: '', message: '', consent: false };
const options = <K extends string>(keys: readonly K[], label: Record<K, string>) => keys.map((value) => ({ value, label: label[value] }));

export default function HireForm({ strings: s, countries }: { strings: HireStrings; countries: { value: string; label: string }[] }) {
  const [sent, setSent] = useState<{ name: string; email: string } | null>(null);
  const done = useRef<HTMLParagraphElement>(null);
  const f = useForm({
    draft: 'artui:draft:hire', initial: INITIAL, fields: LEAD_FIELDS, words: s.words,
    labels: { ...s.labels, consent: undefined }, // val.consent already says which box
    validate: validateLead, action: 'leads:submit', extra: { lang: 'en' },
    onDone: ({ name, email }) => setSent({ name, email }),
  });
  useEffect(() => { if (sent) done.current?.focus(); }, [sent]);

  const inBd = f.values.country === 'BD';
  const budgets = useMemo(() => options(LEAD_BUDGETS.filter((b) => b === 'unsure' || b.startsWith(inBd ? 'bdt' : 'usd')), s.budgets), [inBd, s.budgets]);
  const setCountry = (country: string) => {
    // A budget in the other currency would no longer match an option on screen.
    const budget = String(f.values.budget);
    const stale = budget.startsWith(country === 'BD' ? 'usd' : 'bdt');
    f.set({ country, ...(stale && { budget: '' }) });
  };

  if (sent) return <p ref={done} tabIndex={-1} role="status" className="form-done">{s.success.replace('{name}', () => sent.name).replace('{email}', () => sent.email)}</p>;
  const text = (name: LeadField) => ({
    id: f.idOf(name), label: s.labels[name], value: String(f.values[name]), error: f.error(name),
    onChange: (e: { target: { value: string } }) => f.set({ [name]: e.target.value }),
  });
  return (
    <form className="form" noValidate onSubmit={f.submit} onFocus={() => void f.wake()}>
      {f.summary}
      <TextField {...text('name')} required autoComplete="name" />
      <TextField {...text('email')} required type="email" inputMode="email" autoComplete="email" />
      <TextField {...text('company')} autoComplete="organization" />
      <Anchor id={f.idOf('country')}>
        <Select label={s.labels.country} options={countries} value={String(f.values.country) || null} placeholder={s.choose} onValueChange={setCountry} error={f.error('country')} />
      </Anchor>
      <Anchor id={f.idOf('need')}>
        <RadioGroup legend={<>{s.labels.need}<RequiredMark /></>} options={options(LEAD_NEEDS, s.needs)} value={String(f.values.need)} onValueChange={(need) => f.set({ need })} error={f.error('need')} />
      </Anchor>
      <Anchor id={f.idOf('budget')}>
        <Select label={s.labels.budget} options={budgets} value={String(f.values.budget) || null} placeholder={s.choose} onValueChange={(budget) => f.set({ budget })} error={f.error('budget')} />
      </Anchor>
      <Anchor id={f.idOf('timeline')}>
        <Select label={s.labels.timeline} options={options(LEAD_TIMELINES, s.timelines)} value={String(f.values.timeline) || null} placeholder={s.choose} onValueChange={(timeline) => f.set({ timeline })} error={f.error('timeline')} />
      </Anchor>
      <Textarea {...text('message')} required rows={5} autoGrow />
      <Checkbox id={f.idOf('consent')} label={s.labels.consent} checked={f.values.consent === true} onCheckedChange={(consent) => f.set({ consent })} error={f.error('consent')} />
      {f.footer(s.submit)}
    </form>
  );
}
