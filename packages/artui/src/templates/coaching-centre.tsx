// Coaching centre, English by default and Bangla with locale="bn": header, hero, batches with fees in taka, a course
// learning path and lesson list, a practice question, a sample certificate, admission form with a Bangladeshi phone field,
// FAQ and footer. "Alo Coaching Centre" / "আলো কোচিং সেন্টার", its teachers, batches, fees and the student are made-up demo content.
import { useState } from 'react';
import * as A from '../index';
import { GraduationCap, BookOpen, Clock, Users, CalendarDays, Video, Phone, MapPin, Award } from '@tarunno/articon/react';
import { DemoNotice } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

const bn = (n: number | string) => A.toBanglaDigits(n);
const hours = (from: string, a: number, to: string, b: number) => `${from} ${bn(a)}টা–${to ? `${to} ` : ''}${bn(b)}টা`;

const BN = {
  digits: 'bn' as A.DigitSet,
  num: (n: number | string): string => bn(n),
  dateLocale: 'bn-BD',
  batches: [
    { id: 'hsc-sci', title: 'এইচএসসি বিজ্ঞান (প্রথম বর্ষ)', days: 'শনি, সোম, বুধ', time: hours('বিকেল', 4, '', 6), seats: 8, fee: 3500, scene: 'campus' as const },
    { id: 'adm-eng', title: 'ভর্তি প্রস্তুতি: ইঞ্জিনিয়ারিং', days: 'রবি, মঙ্গল, বৃহস্পতি', time: hours('সন্ধ্যা', 6, '', 8), seats: 3, fee: 5200, scene: 'devices' as const },
    { id: 'ssc-math', title: 'এসএসসি গণিত ও উচ্চতর গণিত', days: 'শুক্র ও শনি', time: hours('সকাল', 9, '', 11), seats: 0, fee: 2800, scene: 'workspace' as const },
  ],
  lessons: [
    { id: 'l1', title: 'ভেক্টরের ধারণা ও প্রকারভেদ', duration: `${bn(38)} মিনিট`, status: 'done' as const },
    { id: 'l2', title: 'ভেক্টরের যোগ ও বিয়োগ', duration: `${bn(42)} মিনিট`, status: 'done' as const },
    { id: 'l3', title: 'ডট গুণন ও ক্রস গুণন', duration: `${bn(50)} মিনিট`, status: 'current' as const, href: '#' },
    { id: 'l4', title: 'অনুশীলনী: সৃজনশীল প্রশ্ন', duration: `${bn(45)} মিনিট`, status: 'todo' as const },
    { id: 'l5', title: 'অধ্যায় পরীক্ষা', duration: `${bn(60)} মিনিট`, status: 'locked' as const },
  ],
  mainMenu: 'প্রধান মেনু',
  menu: 'মেনু',
  brand: 'আলো কোচিং',
  nav: { batches: 'ব্যাচ', course: 'পাঠ্যক্রম', practice: 'অনুশীলন', admission: 'ভর্তি' },
  join: 'ভর্তি হন',
  hero: {
    kicker: 'এইচএসসি, এসএসসি ও ভর্তি প্রস্তুতি',
    title: 'ছোট ব্যাচ, পরিষ্কার পড়া, নিয়মিত পরীক্ষা।',
    lead: `প্রতি ব্যাচে সর্বোচ্চ ${bn(20)} জন। প্রতিটি অধ্যায় শেষে পরীক্ষা, আর প্রতি মাসে অভিভাবকের কাছে অগ্রগতির রিপোর্ট। ক্লাস মিস হলে রেকর্ড করা ভিডিও দেখে নিতে পারবেন।`,
    seeBatches: 'ব্যাচ দেখুন',
    tryQuestion: 'একটি প্রশ্ন চেষ্টা করুন',
    media: 'কোচিং সেন্টারের ভবনের ছবি (ডেমো ইলাস্ট্রেশন)',
  },
  features: {
    small: { title: 'ছোট ব্যাচ', description: 'প্রত্যেক শিক্ষার্থীর দিকে নজর দেওয়া যায়।' },
    recordings: { title: 'ক্লাসের রেকর্ডিং', description: 'মিস হওয়া ক্লাস বাসায় বসে দেখুন।' },
    exams: { title: 'অধ্যায়ভিত্তিক পরীক্ষা', description: 'দুর্বল জায়গা আগেভাগে ধরা পড়ে।' },
    doubts: { title: 'সন্দেহ দূর করার সময়', description: 'প্রতিদিন ক্লাসের পরে আধা ঘণ্টা।' },
  },
  batchesTitle: 'নতুন ব্যাচ',
  batchesDescription: 'মাসিক বেতন টাকায়। ভর্তি ফি নেই।',
  perMonth: '/ মাস',
  seatsLeft: (n: number) => `${bn(n)}টি আসন খালি`,
  full: 'আসন পূর্ণ',
  joinBatch: 'এই ব্যাচে ভর্তি',
  joinWaitlist: 'অপেক্ষা তালিকায় নাম দিন',
  courseTitle: 'পাঠ্যক্রম: উচ্চতর গণিত',
  courseDescription: 'একজন শিক্ষার্থীর অগ্রগতি যেভাবে দেখায় (ডেমো)।',
  pathLabel: 'অধ্যায়ের ক্রম',
  pathLabels: { continueHere: 'এখান থেকে শুরু করুন', locked: 'আগের অধ্যায় শেষ হলে খুলবে।', progressLabel: (t: string) => `${t}: অগ্রগতি`, progress: (c: number, n: number) => `${bn(n)}টি পাঠের ${bn(c)}টি শেষ` },
  modules: { matrix: 'ম্যাট্রিক্স ও নির্ণায়ক', vector: 'ভেক্টর', vectorNote: 'ডট ও ক্রস গুণন চলছে।', line: 'সরলরেখা', circle: 'বৃত্ত' },
  chapterTitle: 'অধ্যায়: ভেক্টর',
  lessonLabels: { done: 'শেষ', current: 'চলছে', locked: 'বন্ধ', todo: 'শুরু হয়নি' },
  question: `যদি a = ${bn(2)}i + ${bn(3)}j এবং b = i − j হয়, তবে a · b কত?`,
  explanation: `a · b = (${bn(2)})(${bn(1)}) + (${bn(3)})(−${bn(1)}) = ${bn(2)} − ${bn(3)} = −${bn(1)}।`,
  quizLabels: { counter: (n: number, t: number) => `প্রশ্ন ${bn(n)} / ${bn(t)}`, check: 'উত্তর মিলিয়ে দেখুন', correct: 'ঠিক উত্তর!', wrong: 'হয়নি, আবার দেখুন', correctAnswer: 'সঠিক উত্তর', yourAnswer: 'আপনার উত্তর' },
  certificate: { recipient: 'তাসনিম রহমান', title: 'উচ্চতর গণিত: ভেক্টর ও ম্যাট্রিক্স', issuer: 'আলো কোচিং সেন্টার (ডেমো)' },
  signatory: { name: 'নাসরিন আক্তার', role: 'প্রধান শিক্ষক (ডেমো)' },
  certificateLabels: { sheet: (t: string) => `সনদপত্র: ${t}`, print: 'প্রিন্ট', kind: 'কোর্স সমাপনী সনদ', certifies: 'এই মর্মে প্রত্যয়ন করা যাচ্ছে যে', completed: 'সফলভাবে শেষ করেছেন', hours: (h: number) => `${bn(h)} ঘণ্টা`, id: 'আইডি', verify: (u: string) => `যাচাই করুন: ${u}` },
  admissionTitle: 'ভর্তির আবেদন',
  admissionDescription: 'ফর্ম জমা দিলে এক দিনের মধ্যে আমরা ফোন করব। প্রথম ক্লাস বিনা খরচে।',
  address: { label: 'ঠিকানা', value: `বাড়ি ${bn(12)}, সড়ক ${bn(4)} (ডেমো ঠিকানা)` },
  phone: { label: 'ফোন', value: `${bn('01')}XXXXXXXXX (ডেমো)` },
  office: { label: 'অফিস', value: `শনি–বৃহস্পতি, ${hours('সকাল', 10, 'রাত', 8)}` },
  sentTitle: 'আবেদন পেয়েছি',
  sentDescription: 'এক দিনের মধ্যে আপনার নম্বরে ফোন করব। (ডেমো: কিছু পাঠানো হয়নি।)',
  another: 'আরেকটি আবেদন',
  studentName: 'শিক্ষার্থীর নাম',
  guardianPhone: 'অভিভাবকের মোবাইল নম্বর',
  batchLabel: 'ব্যাচ',
  waitlisted: (title: string) => `${title} (অপেক্ষা তালিকা)`,
  noteLabel: 'কিছু জানাতে চাইলে',
  noteHint: 'যেমন: কোন বিষয়ে বেশি সাহায্য লাগবে।',
  submit: 'আবেদন জমা দিন',
  faqTitle: 'সাধারণ প্রশ্ন',
  faq: [
    { q: 'মাঝপথে ভর্তি হওয়া যায়?', a: 'যায়। আগের অধ্যায়গুলোর রেকর্ড করা ক্লাস দেখে নিতে পারবেন।' },
    { q: 'বেতন কীভাবে দিতে হয়?', a: 'মাসের প্রথম সপ্তাহে অফিসে নগদে বা মোবাইল ওয়ালেটে। রসিদ দেওয়া হয়।' },
    { q: 'অভিভাবক কীভাবে অগ্রগতি জানবেন?', a: 'প্রতি মাসে পরীক্ষার ফল আর উপস্থিতির রিপোর্ট এসএমএসে পাঠানো হয়।' },
  ],
  tagline: 'ছোট ব্যাচে যত্নের পড়া (ডেমো প্রতিষ্ঠান)।',
  footer: { study: 'পড়াশোনা', contact: 'যোগাযোগ', faq: 'প্রশ্ন', privacy: 'গোপনীয়তা' },
  owner: 'আলো কোচিং সেন্টার (ডেমো)',
  legalLabel: 'আইনি তথ্য',
};

const EN: typeof BN = {
  digits: 'latin',
  num: (n) => String(n),
  dateLocale: 'en-GB',
  batches: [
    { id: 'hsc-sci', title: 'HSC Science (first year)', days: 'Sat, Mon, Wed', time: '4–6 pm', seats: 8, fee: 3500, scene: 'campus' as const },
    { id: 'adm-eng', title: 'Admission prep: Engineering', days: 'Sun, Tue, Thu', time: '6–8 pm', seats: 3, fee: 5200, scene: 'devices' as const },
    { id: 'ssc-math', title: 'SSC Maths and Higher Maths', days: 'Fri and Sat', time: '9–11 am', seats: 0, fee: 2800, scene: 'workspace' as const },
  ],
  lessons: [
    { id: 'l1', title: 'What vectors are and their types', duration: '38 min', status: 'done' as const },
    { id: 'l2', title: 'Adding and subtracting vectors', duration: '42 min', status: 'done' as const },
    { id: 'l3', title: 'Dot product and cross product', duration: '50 min', status: 'current' as const, href: '#' },
    { id: 'l4', title: 'Practice: creative questions', duration: '45 min', status: 'todo' as const },
    { id: 'l5', title: 'Chapter test', duration: '60 min', status: 'locked' as const },
  ],
  mainMenu: 'Main menu',
  menu: 'Menu',
  brand: 'Alo Coaching',
  nav: { batches: 'Batches', course: 'Course', practice: 'Practice', admission: 'Admission' },
  join: 'Enrol',
  hero: {
    kicker: 'HSC, SSC and admission preparation',
    title: 'Small batches, clear lessons, regular tests.',
    lead: 'At most 20 students in a batch. A test after every chapter, and a progress report for guardians every month. If you miss a class, watch the recording.',
    seeBatches: 'See batches',
    tryQuestion: 'Try a question',
    media: 'The coaching centre building (demo illustration)',
  },
  features: {
    small: { title: 'Small batches', description: 'Every student gets attention.' },
    recordings: { title: 'Class recordings', description: 'Watch a missed class at home.' },
    exams: { title: 'Chapter tests', description: 'Weak spots show up early.' },
    doubts: { title: 'Time for doubts', description: 'Half an hour after class every day.' },
  },
  batchesTitle: 'New batches',
  batchesDescription: 'Monthly fees in taka. No admission fee.',
  perMonth: '/ month',
  seatsLeft: (n) => `${n} seats open`,
  full: 'Batch full',
  joinBatch: 'Join this batch',
  joinWaitlist: 'Join the waiting list',
  courseTitle: 'Course: Higher Maths',
  courseDescription: 'How one student’s progress looks (demo).',
  pathLabel: 'Chapter order',
  pathLabels: { continueHere: 'Continue here', locked: 'Opens when the chapter before is done.', progressLabel: (t) => `${t}: progress`, progress: (c, n) => `${c} of ${n} lessons done` },
  modules: { matrix: 'Matrices and determinants', vector: 'Vectors', vectorNote: 'Dot and cross products now.', line: 'Straight lines', circle: 'Circles' },
  chapterTitle: 'Chapter: Vectors',
  lessonLabels: { done: 'Done', current: 'In progress', locked: 'Locked', todo: 'Not started' },
  question: 'If a = 2i + 3j and b = i − j, what is a · b?',
  explanation: 'a · b = (2)(1) + (3)(−1) = 2 − 3 = −1.',
  quizLabels: { counter: (n, t) => `Question ${n} / ${t}`, check: 'Check answer', correct: 'Correct!', wrong: 'Not quite, look again', correctAnswer: 'Correct answer', yourAnswer: 'Your answer' },
  certificate: { recipient: 'Tasnim Rahman', title: 'Higher Maths: Vectors and Matrices', issuer: 'Alo Coaching Centre (demo)' },
  signatory: { name: 'Nasrin Akter', role: 'Head teacher (demo)' },
  certificateLabels: { sheet: (t) => `Certificate: ${t}`, print: 'Print', kind: 'Certificate of completion', certifies: 'This certifies that', completed: 'has successfully completed', hours: (h) => `${h} hours`, id: 'ID', verify: (u) => `Verify at ${u}` },
  admissionTitle: 'Apply for admission',
  admissionDescription: 'Send the form and we will call within a day. The first class is free.',
  address: { label: 'Address', value: 'House 12, Road 4 (demo address)' },
  phone: { label: 'Phone', value: '01XXXXXXXXX (demo)' },
  office: { label: 'Office', value: 'Sat–Thu, 10 am–8 pm' },
  sentTitle: 'Application received',
  sentDescription: 'We will call your number within a day. (Demo: nothing was sent.)',
  another: 'Send another application',
  studentName: 'Student’s name',
  guardianPhone: 'Guardian’s mobile number',
  batchLabel: 'Batch',
  waitlisted: (title) => `${title} (waiting list)`,
  noteLabel: 'Anything to tell us?',
  noteHint: 'For example: which subject needs more help.',
  submit: 'Send application',
  faqTitle: 'Common questions',
  faq: [
    { q: 'Can I join midway?', a: 'Yes. You can watch the recorded classes for the earlier chapters.' },
    { q: 'How do I pay the fee?', a: 'In the first week of the month, in cash at the office or by mobile wallet. You get a receipt.' },
    { q: 'How will guardians know the progress?', a: 'Test results and attendance are sent by SMS every month.' },
  ],
  tagline: 'Careful teaching in small batches (demo centre).',
  footer: { study: 'Study', contact: 'Contact', faq: 'Questions', privacy: 'Privacy' },
  owner: 'Alo Coaching Centre (demo)',
  legalLabel: 'Legal',
};

const COPY = { en: EN, bn: BN };

export default function CoachingCentre({ locale = 'en' }: { locale?: 'en' | 'bn' }) {
  const t = COPY[locale];
  const { digits, num, batches, lessons } = t;
  const taka = (n: number) => A.formatBDT(n, { digits, maximumFractionDigits: 0 });
  const [batch, setBatch] = useState('hsc-sci');
  const [sent, setSent] = useState(false);
  return (
    <div className="tpl-cc" lang={locale}>
      <DemoNotice lang={locale} />
      <div data-section="header">
        <A.SiteHeader position="sticky" label={t.mainMenu} menuLabel={t.menu} brand={<a href="#top" className="tpl-cc__brand"><GraduationCap size={24} aria-hidden="true" /> {t.brand}</a>}
          items={[{ label: t.nav.batches, href: '#batches' }, { label: t.nav.course, href: '#course' }, { label: t.nav.practice, href: '#practice' }, { label: t.nav.admission, href: '#admission' }]}
          actions={<A.Button size="sm" href="#admission">{t.join}</A.Button>} />
      </div>
      <main id="top">
        <section data-section="hero">
          <A.Hero layout="split" kicker={t.hero.kicker} title={t.hero.title}
            lead={t.hero.lead}
            actions={<><A.Button size="lg" href="#batches" icon={CalendarDays}>{t.hero.seeBatches}</A.Button><A.Button size="lg" variant="outline" tone="neutral" href="#practice" icon={BookOpen}>{t.hero.tryQuestion}</A.Button></>}
            media={<A.ScenePlaceholder scene="campus" ratio="5 / 4" label={t.hero.media} />} />
        </section>
        <section data-section="features" className="aui-container tpl-cc__pad-sm">
          <A.FeatureGrid columns={4} features={[
            { icon: Users, ...t.features.small },
            { icon: Video, ...t.features.recordings },
            { icon: Award, ...t.features.exams },
            { icon: Clock, ...t.features.doubts },
          ]} />
        </section>
        <section id="batches" data-section="batches" className="tpl-cc__band">
          <div className="aui-container">
            <A.SectionHeading title={t.batchesTitle} description={t.batchesDescription} />
            <ul className="tpl-cc__grid">
              {batches.map((b) => (
                <li key={b.id}>
                  <A.Card pad="none" className="tpl-cc__card">
                    <A.ScenePlaceholder scene={b.scene} ratio="16 / 9" />
                    <div className="tpl-cc__body">
                      <h3>{b.title}</h3>
                      <p className="aui-muted"><CalendarDays size={16} aria-hidden="true" /> {b.days}</p>
                      <p className="aui-muted"><Clock size={16} aria-hidden="true" /> {b.time}</p>
                      <p className="tpl-cc__fee"><strong>{taka(b.fee)}</strong> <span className="aui-muted">{t.perMonth}</span></p>
                      {b.seats > 0
                        ? <A.Badge tone={b.seats <= 3 ? 'warning' : 'success'} size="sm">{t.seatsLeft(b.seats)}</A.Badge>
                        : <A.Badge tone="neutral" size="sm">{t.full}</A.Badge>}
                      <A.Button size="sm" variant={b.seats ? 'solid' : 'outline'} tone={b.seats ? 'brand' : 'neutral'} href="#admission" onClick={() => setBatch(b.id)}>{b.seats ? t.joinBatch : t.joinWaitlist}</A.Button>
                    </div>
                  </A.Card>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section id="course" data-section="course" className="aui-container tpl-cc__pad tpl-cc__two">
          <A.Stack gap={4}>
            <A.SectionHeading title={t.courseTitle} description={t.courseDescription} />
            <A.LearningPath label={t.pathLabel} formatNumber={num} labels={t.pathLabels}
              modules={[
                { id: 'm1', title: t.modules.matrix, lessons: 6, completed: 6 },
                { id: 'm2', title: t.modules.vector, lessons: 5, completed: 2, description: t.modules.vectorNote },
                { id: 'm3', title: t.modules.line, lessons: 7, completed: 0 },
                { id: 'm4', title: t.modules.circle, lessons: 5, completed: 0, locked: true },
              ]} />
          </A.Stack>
          <A.Panel title={t.chapterTitle}>
            <A.LessonList lessons={lessons} formatNumber={num} labels={t.lessonLabels} />
          </A.Panel>
        </section>
        <section id="practice" data-section="practice" className="tpl-cc__band">
          <div className="aui-container tpl-cc__two">
            <A.QuizQuestion n={1} total={3} question={t.question} correct="m1"
              options={[{ value: 'p5', label: num(5) }, { value: 'm1', label: `−${num(1)}` }, { value: 'p1', label: num(1) }, { value: 'm5', label: `−${num(5)}` }]}
              explanation={t.explanation}
              labels={t.quizLabels} />
            <div data-section="certificate">
              <A.CertificatePreview {...t.certificate} date={new Date(2026, 11, 15)} credentialId="DEMO-2026-0042" hours={36} locale={t.dateLocale}
                signatories={[t.signatory]}
                labels={t.certificateLabels} />
            </div>
          </div>
        </section>
        <section id="admission" data-section="admission" className="aui-container tpl-cc__pad tpl-cc__two">
          <A.Stack gap={4}>
            <A.SectionHeading title={t.admissionTitle} description={t.admissionDescription} />
            <A.ContactDetails items={[{ icon: MapPin, ...t.address }, { icon: Phone, ...t.phone }, { icon: Clock, ...t.office }]} />
          </A.Stack>
          <A.Card pad="lg">
            {sent
              ? <A.CompletionBanner title={t.sentTitle} description={t.sentDescription} actions={<A.Button variant="outline" tone="neutral" onClick={() => setSent(false)}>{t.another}</A.Button>} />
              : <form className="aui-stack" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
                  <A.TextField label={t.studentName} autoComplete="name" required />
                  <A.BDPhoneField locale={locale} digits={digits} required label={t.guardianPhone} />
                  <A.Select label={t.batchLabel} value={batch} onValueChange={setBatch} options={batches.map((b) => ({ value: b.id, label: b.seats ? b.title : t.waitlisted(b.title) }))} />
                  <A.Textarea label={t.noteLabel} hint={t.noteHint} />
                  <A.FormActions><A.Button type="submit">{t.submit}</A.Button></A.FormActions>
                </form>}
          </A.Card>
        </section>
        <section id="faq" data-section="faq" className="tpl-cc__band">
          <div className="aui-container tpl-cc__narrow">
            <A.FAQSection title={t.faqTitle} items={t.faq} />
          </div>
        </section>
      </main>
      <div data-section="footer">
        <A.SiteFooter brand={<span className="tpl-cc__brand"><GraduationCap size={20} aria-hidden="true" /> {t.brand}</span>} tagline={t.tagline}
          groups={[{ title: t.footer.study, links: [{ label: t.nav.batches, href: '#batches' }, { label: t.nav.course, href: '#course' }, { label: t.nav.practice, href: '#practice' }] }, { title: t.footer.contact, links: [{ label: t.nav.admission, href: '#admission' }, { label: t.footer.faq, href: '#faq' }] }]}
          legal={<A.LegalBar owner={t.owner} label={t.legalLabel} formatNumber={num} links={[{ label: t.footer.privacy, href: '#' }]} />} />
      </div>
      <style>{`
.tpl-cc__brand{display:inline-flex;align-items:center;gap:var(--aui-s-2);font-weight:700;color:inherit;text-decoration:none}
.tpl-cc__pad{padding-block:var(--aui-s-10)}.tpl-cc__pad-sm{padding-block:var(--aui-s-8)}
.tpl-cc__band{background:var(--aui-c-surface-sunken);padding-block:var(--aui-s-10)}
.tpl-cc__narrow{max-width:860px}
.tpl-cc__grid{list-style:none;margin:0;padding:0;display:grid;gap:var(--aui-s-5);grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr))}
.tpl-cc__card{height:100%;overflow:hidden;display:grid;grid-template-rows:auto 1fr}
.tpl-cc__body{display:grid;gap:var(--aui-s-2);align-content:start;justify-items:start;padding:var(--aui-s-5)}
.tpl-cc__body h3{margin:0;font-size:var(--aui-fs-lg)}.tpl-cc__body p{margin:0;display:flex;align-items:center;gap:var(--aui-s-2)}
.tpl-cc__fee{font-size:var(--aui-fs-lg)}
.tpl-cc__two{display:grid;gap:var(--aui-s-8);grid-template-columns:repeat(auto-fit,minmax(min(360px,100%),1fr));align-items:start}
`}</style>
    </div>
  );
}
export { CoachingCentre };

// ── template metadata (not copied into exported starters) ──
export const meta: TemplateMeta = {
  slug: 'coaching-centre',
  name: 'Coaching centre',
  description: 'Site for a Bangladeshi coaching centre, in English or in Bangla with locale="bn": batches with monthly fees in taka, a course learning path and lesson list, a practice question, a sample certificate, an admission form with a Bangladeshi phone field and FAQ.',
  tags: ['education', 'bangladesh'],
  recommendedPalettes: ['jamdani-ivory-indigo', 'education-cobalt-sunshine', 'jamdani-neelambari-night'],
  stylePack: 'press-it',
  sections: ['Header', 'Hero', 'Features', 'Batches', 'Course', 'Practice', 'Certificate', 'Admission', 'FAQ', 'Footer'],
  lang: 'en',
  layout: 'page',
  theme: { typography: { script: 'auto', display: '"Bricolage Grotesque Variable", system-ui, sans-serif', body: '"Bricolage Grotesque Variable", system-ui, sans-serif', ui: '"Bricolage Grotesque Variable", system-ui, sans-serif', displayWeight: 800, displayTracking: -0.045, bodyWeight: 450 } },
  ...usage('coaching-centre'),
};
