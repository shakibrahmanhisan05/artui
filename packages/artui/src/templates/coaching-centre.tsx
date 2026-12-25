// Coaching centre, English by default and Bangla with locale="bn": an exercise book. Ruled paper, a red margin and the
// teacher's red pen. Header, a hero with last week's best mark, the week as six coloured labels and a real timetable,
// three marks in the margin, the course's contents page, a practice page that gets marked in red, a certificate with a
// seal, an admission form written on the lines, questions at the back, and the book's cover as the footer.
// "Alo Coaching Centre" / "আলো কোচিং সেন্টার", its teachers, batches, fees, marks and the student are made-up demo content.
import { useState, type CSSProperties } from 'react';
import * as A from '../index';
import { Atom, Award, BookOpen, Calculator, CalendarDays, Check, Clock, FlaskConical, GraduationCap, Leaf, MapPin, PenLine, Pencil, Phone, Star } from '@tarunno/articon/react';
import { DemoNotice } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

const bn = (n: number | string) => A.toBanglaDigits(n);
const hours = (from: string, a: number, to: string, b: number) => `${from} ${bn(a)}টা–${to ? `${to} ` : ''}${bn(b)}টা`;

// The six subject labels are stickers on the book: the same inks in every palette.
const LABELS = [
  { I: Calculator, c: '#2563EB', i: '#FFFFFF' }, /* product colour */
  { I: Atom, c: '#F2C811', i: '#232323' }, /* product colour */
  { I: FlaskConical, c: '#E4572E', i: '#1B1B1B' }, /* product colour */
  { I: Leaf, c: '#17A398', i: '#0C1F1D' }, /* product colour */
  { I: BookOpen, c: '#232323', i: '#FFFFFF' }, /* product colour */
  { I: Pencil, c: '#FFA3D1', i: '#232323' }, /* product colour */
];
// The seal's edge: 48 points, every other one pulled in.
const BURST = Array.from({ length: 48 }, (_, k) => { const r = k % 2 ? 44 : 50; const a = (k / 48) * 2 * Math.PI; return `${(50 + r * Math.cos(a)).toFixed(2)}% ${(50 + r * Math.sin(a)).toFixed(2)}%`; }).join(',');

const BN = {
  digits: 'bn' as A.DigitSet,
  num: (n: number | string): string => bn(n),
  dateLocale: 'bn-BD',
  batches: [
    { id: 'hsc-sci', title: 'এইচএসসি বিজ্ঞান (প্রথম বর্ষ)', days: 'শনি, সোম, বুধ', on: [0, 2, 4], time: hours('বিকেল', 4, '', 6), seats: 8, fee: 3500 },
    { id: 'adm-eng', title: 'ভর্তি প্রস্তুতি: ইঞ্জিনিয়ারিং', days: 'রবি, মঙ্গল, বৃহস্পতি', on: [1, 3, 5], time: hours('সন্ধ্যা', 6, '', 8), seats: 3, fee: 5200 },
    { id: 'ssc-math', title: 'এসএসসি গণিত ও উচ্চতর গণিত', days: 'শুক্র ও শনি', on: [6, 0], time: hours('সকাল', 9, '', 11), seats: 0, fee: 2800 },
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
  brandShort: 'আলো',
  nav: { batches: 'ব্যাচ', course: 'পাঠ্যক্রম', practice: 'অনুশীলন', admission: 'ভর্তি' },
  join: 'ভর্তি হন',
  hero: {
    kicker: 'এইচএসসি, এসএসসি ও ভর্তি প্রস্তুতি',
    title: ['অঙ্কটা ', 'আরেকবার', ' করি।'] as [string, string, string],
    lead: `নবম থেকে দ্বাদশ শ্রেণির ছোট ব্যাচ, প্রতি ব্যাচে সর্বোচ্চ ${bn(20)} জন। প্রতিটি খাতা আমরা হাতে দেখি আর পরের দিন ফেরত দিই।`,
    seeBatches: 'ব্যাচ দেখুন',
    tryQuestion: 'একটি প্রশ্ন চেষ্টা করুন',
    mark: bn(97),
    markNote: 'গত সপ্তাহের সেরা খাতা',
  },
  weekTitle: 'এই সপ্তাহে',
  week: [
    { name: 'গণিত', when: `শনি, বিকেল ${bn(4)}টা` },
    { name: 'পদার্থবিজ্ঞান', when: `রবি, বিকেল ${bn(4)}টা` },
    { name: 'রসায়ন', when: `সোম, বিকেল ${bn(5)}টা` },
    { name: 'জীববিজ্ঞান', when: `মঙ্গল, বিকেল ${bn(4)}টা` },
    { name: 'ইংরেজি', when: `বুধ, বিকেল ${bn(5)}টা` },
    { name: 'মডেল টেস্ট', when: 'প্রতি শুক্রবার' },
  ],
  timetableTitle: 'ব্যাচের সময়সূচি',
  batchesDescription: 'মাসিক বেতন টাকায়। ভর্তি ফি নেই।',
  cols: { batch: 'ব্যাচ', days: 'দিন', time: 'সময়', fee: 'মাসিক বেতন', seats: 'আসন', action: 'ভর্তি' },
  dayShort: ['শ', 'র', 'সো', 'ম', 'বু', 'বৃ', 'শু'],
  seatsLeft: (n: number) => `${bn(n)}টি আসন খালি`,
  full: 'আসন পূর্ণ',
  joinBatch: 'এই ব্যাচে ভর্তি',
  joinWaitlist: 'অপেক্ষা তালিকায় নাম দিন',
  featuresTitle: 'আমরা যেভাবে পড়াই',
  features: {
    small: { title: 'ছোট ব্যাচ', description: `এক ঘরে সর্বোচ্চ ${bn(20)} জন, তাই প্রত্যেককে রোজ প্রশ্ন করা হয়।` },
    recordings: { title: 'ক্লাসের রেকর্ডিং', description: 'ক্লাস মিস হলে সেদিন সন্ধ্যাতেই বাসায় বসে দেখুন।' },
    exams: { title: 'অধ্যায়ভিত্তিক পরীক্ষা', description: 'প্রতিটি অধ্যায় শেষে পরীক্ষা, পরের দিনের মধ্যে লাল কালিতে দেখা খাতা।' },
  },
  contents: 'সূচিপত্র',
  courseTitle: 'পাঠ্যক্রম: উচ্চতর গণিত',
  courseDescription: 'একজন শিক্ষার্থীর অগ্রগতি যেভাবে দেখায় (ডেমো)।',
  pathLabel: 'অধ্যায়ের ক্রম',
  pathLabels: { continueHere: 'এখান থেকে শুরু করুন', locked: 'আগের অধ্যায় শেষ হলে খুলবে।', progressLabel: (t: string) => `${t}: অগ্রগতি`, progress: (c: number, n: number) => `${bn(n)}টি পাঠের ${bn(c)}টি শেষ` },
  modules: { matrix: 'ম্যাট্রিক্স ও নির্ণায়ক', vector: 'ভেক্টর', vectorNote: 'ডট ও ক্রস গুণন চলছে।', line: 'সরলরেখা', circle: 'বৃত্ত' },
  chapterTitle: 'অধ্যায়: ভেক্টর',
  lessonLabels: { done: 'শেষ', current: 'চলছে', locked: 'বন্ধ', todo: 'শুরু হয়নি' },
  practiceTitle: 'অনুশীলনের পাতা',
  question: `যদি a = ${bn(2)}i + ${bn(3)}j এবং b = i − j হয়, তবে a · b কত?`,
  explanation: `a · b = (${bn(2)})(${bn(1)}) + (${bn(3)})(−${bn(1)}) = ${bn(2)} − ${bn(3)} = −${bn(1)}।`,
  quizLabels: { counter: (n: number, t: number) => `প্রশ্ন ${bn(n)} / ${bn(t)}`, check: 'উত্তর মিলিয়ে দেখুন', correct: 'ঠিক উত্তর!', wrong: 'হয়নি, আবার দেখুন', correctAnswer: 'সঠিক উত্তর', yourAnswer: 'আপনার উত্তর' },
  penHint: 'একটি উত্তর বেছে নিয়ে মিলিয়ে দেখুন। লাল কলম অপেক্ষা করছে।',
  penRight: 'শাবাশ',
  penWrong: 'আরেকবার ভাবুন',
  again: 'নতুন পাতায় আবার',
  certTitle: 'কোর্স শেষে',
  certLead: 'সব অধ্যায়ের পরীক্ষায় পাস করলে পাবেন প্রধান শিক্ষকের সই করা এই সনদ।',
  certificate: { recipient: 'তাসনিম রহমান', title: 'উচ্চতর গণিত: ভেক্টর ও ম্যাট্রিক্স', issuer: 'আলো কোচিং সেন্টার (ডেমো)' },
  signatory: { name: 'নাসরিন আক্তার', role: 'প্রধান শিক্ষক (ডেমো)' },
  certificateLabels: { sheet: (t: string) => `সনদপত্র: ${t}`, print: 'প্রিন্ট', kind: 'কোর্স সমাপনী সনদ', certifies: 'এই মর্মে প্রত্যয়ন করা যাচ্ছে যে', completed: 'সফলভাবে শেষ করেছেন', hours: (h: number) => `${bn(h)} ঘণ্টা`, id: 'আইডি', verify: (u: string) => `যাচাই করুন: ${u}` },
  admissionTitle: 'ভর্তির আবেদন',
  admissionDescription: 'ফর্ম জমা দিলে এক দিনের মধ্যে আমরা ফোন করব। প্রথম ক্লাস বিনা খরচে।',
  noteTitle: 'সরাসরি চলে আসুন',
  address: { label: 'ঠিকানা', value: `বাড়ি ${bn(12)}, সড়ক ${bn(4)} (ডেমো ঠিকানা)` },
  phone: { label: 'ফোন', value: `${bn('01')}XXXXXXXXX (ডেমো)` },
  office: { label: 'অফিস', value: `শনি–বৃহস্পতি, ${hours('সকাল', 10, 'রাত', 8)}` },
  sentTitle: 'আবেদন পেয়েছি',
  sentDescription: 'এক দিনের মধ্যে আপনার নম্বরে ফোন করব। (ডেমো: কিছু পাঠানো হয়নি।)',
  another: 'আরেকটি আবেদন',
  studentName: 'শিক্ষার্থীর নাম',
  guardianPhone: 'অভিভাবকের মোবাইল নম্বর',
  guardianHint: `ভর্তির বিষয়ে এই নম্বরে ফোন করব। যেমন: ${bn('01')}XXXXXXXXX`,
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
  coverLabel: [['নাম', 'আলো কোচিং'], ['শ্রেণি', 'নবম থেকে দ্বাদশ'], ['বিষয়', 'সব কটি']] as [string, string][],
  coverLabelName: 'খাতার লেবেল',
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
    { id: 'hsc-sci', title: 'HSC Science (first year)', days: 'Sat, Mon, Wed', on: [0, 2, 4], time: '4–6 pm', seats: 8, fee: 3500 },
    { id: 'adm-eng', title: 'Admission prep: Engineering', days: 'Sun, Tue, Thu', on: [1, 3, 5], time: '6–8 pm', seats: 3, fee: 5200 },
    { id: 'ssc-math', title: 'SSC Maths and Higher Maths', days: 'Fri and Sat', on: [6, 0], time: '9–11 am', seats: 0, fee: 2800 },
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
  brandShort: 'Alo',
  nav: { batches: 'Batches', course: 'Course', practice: 'Practice', admission: 'Admission' },
  join: 'Enrol',
  hero: {
    kicker: 'HSC, SSC and admission preparation',
    title: ['Do the sum ', 'again', '.'],
    lead: 'Small batches for classes nine to twelve, never more than 20 students. We mark every page by hand and give it back the next day.',
    seeBatches: 'See batches',
    tryQuestion: 'Try a question',
    mark: '97',
    markNote: 'last week’s best page',
  },
  weekTitle: 'This week',
  week: [
    { name: 'Maths', when: 'Sat, 4 pm' },
    { name: 'Physics', when: 'Sun, 4 pm' },
    { name: 'Chemistry', when: 'Mon, 5 pm' },
    { name: 'Biology', when: 'Tue, 4 pm' },
    { name: 'English', when: 'Wed, 5 pm' },
    { name: 'Mock test', when: 'Every Friday' },
  ],
  timetableTitle: 'Batch timetable',
  batchesDescription: 'Monthly fees in taka. No admission fee.',
  cols: { batch: 'Batch', days: 'Days', time: 'Time', fee: 'Monthly fee', seats: 'Seats', action: 'Join' },
  dayShort: ['Sa', 'Su', 'Mo', 'Tu', 'We', 'Th', 'Fr'],
  seatsLeft: (n) => `${n} seats open`,
  full: 'Batch full',
  joinBatch: 'Join this batch',
  joinWaitlist: 'Join the waiting list',
  featuresTitle: 'How we teach',
  features: {
    small: { title: 'Small batches', description: 'At most 20 in a room, so every student is asked a question every day.' },
    recordings: { title: 'Class recordings', description: 'Missed a class? Watch it at home the same evening.' },
    exams: { title: 'Chapter tests', description: 'A test after every chapter, marked in red by the next day.' },
  },
  contents: 'Contents',
  courseTitle: 'Course: Higher Maths',
  courseDescription: 'How one student’s progress looks (demo).',
  pathLabel: 'Chapter order',
  pathLabels: { continueHere: 'Continue here', locked: 'Opens when the chapter before is done.', progressLabel: (t) => `${t}: progress`, progress: (c, n) => `${c} of ${n} lessons done` },
  modules: { matrix: 'Matrices and determinants', vector: 'Vectors', vectorNote: 'Dot and cross products now.', line: 'Straight lines', circle: 'Circles' },
  chapterTitle: 'Chapter: Vectors',
  lessonLabels: { done: 'Done', current: 'In progress', locked: 'Locked', todo: 'Not started' },
  practiceTitle: 'Practice page',
  question: 'If a = 2i + 3j and b = i − j, what is a · b?',
  explanation: 'a · b = (2)(1) + (3)(−1) = 2 − 3 = −1.',
  quizLabels: { counter: (n, t) => `Question ${n} / ${t}`, check: 'Check answer', correct: 'Correct!', wrong: 'Not quite, look again', correctAnswer: 'Correct answer', yourAnswer: 'Your answer' },
  penHint: 'Pick one answer, then check it. The red pen is waiting.',
  penRight: 'Well done',
  penWrong: 'Think again',
  again: 'Try it on a clean page',
  certTitle: 'At the end of the course',
  certLead: 'Pass every chapter test and you get this, signed by the head teacher.',
  certificate: { recipient: 'Tasnim Rahman', title: 'Higher Maths: Vectors and Matrices', issuer: 'Alo Coaching Centre (demo)' },
  signatory: { name: 'Nasrin Akter', role: 'Head teacher (demo)' },
  certificateLabels: { sheet: (t) => `Certificate: ${t}`, print: 'Print', kind: 'Certificate of completion', certifies: 'This certifies that', completed: 'has successfully completed', hours: (h) => `${h} hours`, id: 'ID', verify: (u) => `Verify at ${u}` },
  admissionTitle: 'Apply for admission',
  admissionDescription: 'Send the form and we will call within a day. The first class is free.',
  noteTitle: 'Or just come in',
  address: { label: 'Address', value: 'House 12, Road 4 (demo address)' },
  phone: { label: 'Phone', value: '01XXXXXXXXX (demo)' },
  office: { label: 'Office', value: 'Sat–Thu, 10 am–8 pm' },
  sentTitle: 'Application received',
  sentDescription: 'We will call your number within a day. (Demo: nothing was sent.)',
  another: 'Send another application',
  studentName: 'Student’s name',
  guardianPhone: 'Guardian’s mobile number',
  guardianHint: 'We call this number about admission. Example: 01XXXXXXXXX',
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
  coverLabel: [['Name', 'Alo Coaching'], ['Class', 'Nine to twelve'], ['Subject', 'All of them']],
  coverLabelName: 'Exercise book label',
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
  // The teacher's pen marks the practice page once the answer is checked; a clean page starts the question again.
  const [mark, setMark] = useState<'right' | 'wrong' | null>(null);
  const [page, setPage] = useState(0);
  const MARKS = [
    { pen: <span className="cc-ring">{num(20)}</span>, ...t.features.small },
    { pen: <Check size={46} />, ...t.features.recordings },
    { pen: <Star size={44} />, ...t.features.exams },
  ];
  return (
    <div className="tpl-cc" lang={locale}>
      <DemoNotice lang={locale} />
      <div data-section="header" className="cc-head">
        <A.SiteHeader position="sticky" label={t.mainMenu} menuLabel={t.menu} brand={<a href="#top" className="cc-brand"><GraduationCap size={26} aria-hidden="true" /> {t.brand}</a>}
          items={[{ label: t.nav.batches, href: '#batches' }, { label: t.nav.course, href: '#course' }, { label: t.nav.practice, href: '#practice' }, { label: t.nav.admission, href: '#admission' }]}
          actions={<A.Button size="sm" href="#admission">{t.join}</A.Button>} />
      </div>
      <main id="top" className="cc-paper">
        <section data-section="hero" className="cc-pad cc-hero">
          <div>
            <p className="cc-kicker">{t.hero.kicker}</p>
            <h1>{t.hero.title[0]}<u>{t.hero.title[1]}</u>{t.hero.title[2]}</h1>
            <p className="cc-lead">{t.hero.lead}</p>
            <div className="cc-acts">
              <A.Button size="lg" href="#batches" icon={CalendarDays}>{t.hero.seeBatches}</A.Button>
              <A.Button size="lg" variant="outline" tone="neutral" href="#practice" icon={PenLine}>{t.hero.tryQuestion}</A.Button>
            </div>
          </div>
          <p className="cc-mark"><span>{t.hero.mark}</span> <small>{t.hero.markNote}</small></p>
        </section>

        <section id="batches" data-section="batches" className="cc-pad cc-batches" aria-labelledby="cc-week-h">
          <h2 id="cc-week-h" className="cc-h2">{t.weekTitle}</h2>
          <ul className="cc-week">
            {t.week.map((w, k) => { const L = LABELS[k]!; return (
              <li key={w.name} style={{ '--c': L.c, '--i': L.i } as CSSProperties}><L.I variant="solid" size={40} aria-hidden="true" /><span>{w.name}<small>{w.when}</small></span></li>
            ); })}
          </ul>
          <div className="cc-tt">
            <h3 id="cc-tt-h">{t.timetableTitle}</h3>
            <p className="cc-tt__note">{t.batchesDescription}</p>
            <table aria-labelledby="cc-tt-h">
              <thead><tr><th scope="col">{t.cols.batch}</th><th scope="col">{t.cols.days}</th><th scope="col">{t.cols.time}</th><th scope="col">{t.cols.fee}</th><th scope="col">{t.cols.seats}</th><th scope="col"><span className="aui-vh">{t.cols.action}</span></th></tr></thead>
              <tbody>
                {batches.map((b) => (
                  <tr key={b.id}>
                    <th scope="row">{b.title}</th>
                    <td data-label={t.cols.days}>
                      <span className="cc-days" aria-hidden="true">{t.dayShort.map((d, k) => <span key={d} data-on={b.on.includes(k) || undefined}>{d}</span>)}</span>
                      <span className="cc-days__txt">{b.days}</span>
                    </td>
                    <td data-label={t.cols.time}>{b.time}</td>
                    <td data-label={t.cols.fee} className="cc-fee">{taka(b.fee)}</td>
                    <td data-label={t.cols.seats}>{b.seats > 0
                      ? <A.Badge tone={b.seats <= 3 ? 'warning' : 'success'} size="sm">{t.seatsLeft(b.seats)}</A.Badge>
                      : <A.Badge tone="neutral" size="sm">{t.full}</A.Badge>}</td>
                    <td className="cc-tt__go"><A.Button size="sm" variant={b.seats ? 'solid' : 'outline'} tone={b.seats ? 'brand' : 'neutral'} href="#admission" onClick={() => setBatch(b.id)}>{b.seats ? t.joinBatch : t.joinWaitlist}</A.Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section data-section="features" className="cc-pad cc-marks" aria-labelledby="cc-f-h">
          <h2 id="cc-f-h" className="cc-h2">{t.featuresTitle}</h2>
          <ol>
            {MARKS.map((m) => <li key={m.title}><span className="cc-pen-mark" aria-hidden="true">{m.pen}</span><h3>{m.title}</h3><p>{m.description}</p></li>)}
          </ol>
        </section>

        <section id="course" data-section="course" className="cc-pad cc-contents">
          <div className="cc-contents__page">
            <p className="cc-contents__kicker">{t.contents}</p>
            <h2>{t.courseTitle}</h2>
            <p className="cc-contents__lead">{t.courseDescription}</p>
            <div className="cc-contents__cols">
              <div>
                <h3>{t.pathLabel}</h3>
                <A.LearningPath label={t.pathLabel} formatNumber={num} labels={t.pathLabels}
                  modules={[
                    { id: 'm1', title: t.modules.matrix, lessons: 6, completed: 6 },
                    { id: 'm2', title: t.modules.vector, lessons: 5, completed: 2, description: t.modules.vectorNote },
                    { id: 'm3', title: t.modules.line, lessons: 7, completed: 0 },
                    { id: 'm4', title: t.modules.circle, lessons: 5, completed: 0, locked: true },
                  ]} />
              </div>
              <div>
                <h3>{t.chapterTitle}</h3>
                <A.LessonList lessons={lessons} formatNumber={num} labels={t.lessonLabels} />
              </div>
            </div>
          </div>
        </section>

        <section id="practice" data-section="practice" className="cc-pad cc-practice" aria-labelledby="cc-p-h">
          <div className="cc-practice__q">
            <h2 id="cc-p-h" className="cc-h2">{t.practiceTitle}</h2>
            <A.QuizQuestion key={page} n={1} total={3} question={t.question} correct="m1"
              options={[{ value: 'p5', label: num(5) }, { value: 'm1', label: `−${num(1)}` }, { value: 'p1', label: num(1) }, { value: 'm5', label: `−${num(5)}` }]}
              explanation={t.explanation} onAnswer={(ok) => setMark(ok ? 'right' : 'wrong')}
              labels={t.quizLabels} />
          </div>
          <div className="cc-practice__pen" data-mark={mark ?? undefined}>
            {mark === null
              ? <><PenLine size={104} className="cc-pencil" aria-hidden="true" /><p className="cc-pen-hint">{t.penHint}</p></>
              : <>
                  <svg className="cc-ink" viewBox="0 0 160 120" aria-hidden="true">
                    {mark === 'right'
                      ? <path d="M14 66 C28 76 42 92 54 108 C76 70 108 34 148 10" />
                      : <path d="M84 12 C128 10 154 38 148 66 C140 100 92 114 52 104 C18 96 6 66 18 40 C30 18 62 10 96 16" />}
                  </svg>
                  <p className="cc-pen-word">{mark === 'right' ? t.penRight : t.penWrong}</p>
                  <A.Button variant="outline" tone="neutral" size="sm" onClick={() => { setMark(null); setPage((p) => p + 1); }}>{t.again}</A.Button>
                </>}
          </div>
        </section>

        <section data-section="certificate" className="cc-certband" aria-labelledby="cc-c-h">
          <div className="cc-certband__text">
            <h2 id="cc-c-h">{t.certTitle}</h2>
            <p>{t.certLead}</p>
          </div>
          <div className="cc-cert">
            <A.CertificatePreview {...t.certificate} date={new Date(2026, 11, 15)} credentialId="DEMO-2026-0042" hours={36} locale={t.dateLocale}
              signatories={[t.signatory]}
              labels={t.certificateLabels} />
            <span className="cc-seal" aria-hidden="true"><span className="cc-seal__burst"><span className="cc-seal__ring"><Award size={40} />{t.brandShort}</span></span></span>
          </div>
        </section>

        <section id="admission" data-section="admission" className="cc-pad cc-admit">
          <div>
            <h2 className="cc-h2">{t.admissionTitle}</h2>
            <p className="cc-lead">{t.admissionDescription}</p>
            {sent
              ? <A.CompletionBanner title={t.sentTitle} description={t.sentDescription} actions={<A.Button variant="outline" tone="neutral" onClick={() => setSent(false)}>{t.another}</A.Button>} />
              : <form className="cc-form" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
                  <A.TextField label={t.studentName} autoComplete="name" required />
                  <A.BDPhoneField locale={locale} digits={digits} required label={t.guardianPhone} hint={t.guardianHint} />
                  <A.Select label={t.batchLabel} value={batch} onValueChange={setBatch} options={batches.map((b) => ({ value: b.id, label: b.seats ? b.title : t.waitlisted(b.title) }))} />
                  <A.Textarea label={t.noteLabel} hint={t.noteHint} rows={3} />
                  <A.FormActions><A.Button type="submit">{t.submit}</A.Button></A.FormActions>
                </form>}
          </div>
          <aside className="cc-note" aria-labelledby="cc-n-h">
            <h3 id="cc-n-h">{t.noteTitle}</h3>
            <A.ContactDetails items={[{ icon: MapPin, ...t.address }, { icon: Phone, ...t.phone }, { icon: Clock, ...t.office }]} />
          </aside>
        </section>

        <section id="faq" data-section="faq" className="cc-pad cc-faq">
          <A.FAQSection title={t.faqTitle} items={t.faq} />
        </section>
      </main>
      <div data-section="footer" className="cc-cover">
        <dl className="cc-label" aria-label={t.coverLabelName}>
          {t.coverLabel.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        <A.SiteFooter brand={<span className="cc-brand"><GraduationCap size={22} aria-hidden="true" /> {t.brand}</span>} tagline={t.tagline}
          groups={[{ title: t.footer.study, links: [{ label: t.nav.batches, href: '#batches' }, { label: t.nav.course, href: '#course' }, { label: t.nav.practice, href: '#practice' }] }, { title: t.footer.contact, links: [{ label: t.nav.admission, href: '#admission' }, { label: t.footer.faq, href: '#faq' }] }]}
          legal={<A.LegalBar owner={t.owner} label={t.legalLabel} formatNumber={num} links={[{ label: t.footer.privacy, href: '#' }]} />} />
      </div>
      <style>{`
/* While Bricolage loads, a system face sized to its width keeps every line where it will be (no jump on load). */
@font-face{font-family:"Alo fallback";src:local("Segoe UI"),local("Roboto"),local("Helvetica Neue"),local("Arial");font-weight:100 549;size-adjust:91.3%;unicode-range:U+0000-024F,U+2000-206F,U+2212}
@font-face{font-family:"Alo fallback";src:local("Segoe UI Bold"),local("Roboto Bold"),local("Helvetica Neue Bold"),local("Arial Bold");font-weight:550 1000;size-adjust:86.8%;unicode-range:U+0000-024F,U+2000-206F,U+2212}
.tpl-cc{--ln:44px;--mg:118px;--pl:calc(var(--mg) + 34px);--pr:44px;--pen:var(--aui-c-danger);--rule:color-mix(in oklab,var(--aui-c-info) 24%,transparent);background:var(--aui-c-canvas);color:var(--aui-c-text)}
.tpl-cc:lang(bn) :is(h1,h2,h3,.cc-mark span,.cc-contents__kicker){letter-spacing:0;text-transform:none}
.cc-brand{display:inline-flex;align-items:center;gap:var(--aui-s-2);font-weight:780;font-size:21px;letter-spacing:-.02em;color:inherit;text-decoration:none}
.cc-head .aui-header{background:var(--aui-c-canvas);border-bottom:0;box-shadow:0 4px 0 var(--aui-c-canvas),0 6px 0 var(--pen),0 10px 0 var(--aui-c-canvas),0 12px 0 var(--pen)}
.cc-paper{background:linear-gradient(90deg,transparent var(--mg),var(--pen) var(--mg) calc(var(--mg) + 3px),transparent 0) 0 0 / 100% 100% no-repeat,linear-gradient(transparent calc(var(--ln) - 2px),var(--rule) 0) 0 calc(var(--ln) * -.2) / 100% var(--ln) repeat;padding-top:var(--ln);overflow-x:clip}
.cc-pad{padding:0 var(--pr) calc(var(--ln) * 2) var(--pl)}
.cc-h2{margin:0 0 var(--ln);font-size:40px;line-height:var(--ln);font-weight:800;letter-spacing:-.04em;color:var(--aui-c-brand)}
.tpl-cc:lang(bn) .cc-h2{font-size:32px}
.cc-lead{margin:0 0 var(--ln);font-size:21px;line-height:var(--ln);max-width:48ch}

.cc-hero{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:calc(var(--ln) * 2);align-items:center;padding-bottom:var(--ln)}
.cc-kicker{margin:0;font-size:17px;line-height:var(--ln);font-weight:680;color:var(--aui-c-text-muted)}
.cc-hero h1{margin:0 0 var(--ln);font-size:clamp(60px,7.6cqi,104px);line-height:calc(var(--ln) * 2);font-weight:800;letter-spacing:-.055em;color:var(--aui-c-brand);max-width:12ch}
.tpl-cc:lang(bn) .cc-hero h1{font-size:clamp(44px,5.6cqi,72px)}
.cc-hero h1 u{text-decoration:underline wavy var(--pen) 5px;text-underline-offset:14px;text-decoration-skip-ink:none}
.cc-acts{display:flex;flex-wrap:wrap;gap:12px var(--aui-s-4)}
.cc-mark{margin:0 var(--ln) 0 0;width:270px;aspect-ratio:1;display:grid;place-content:center;justify-items:center;text-align:center;border:9px solid var(--pen);border-radius:50% 46% 52% 48%;color:var(--pen);rotate:-9deg;font-weight:800}
.cc-mark span{font-size:116px;line-height:.82;letter-spacing:-.06em}
.cc-mark small{font-size:20px;line-height:1.2;margin-top:16px;max-width:10ch;letter-spacing:-.01em}

.cc-week{list-style:none;margin:0 0 calc(var(--ln) * 1.5);padding:0;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:16px}
.cc-week li{background:var(--c);color:var(--i);border-radius:12px;padding:16px 16px 18px;display:grid;gap:22px;align-content:space-between;font-weight:760;font-size:20px;line-height:1.2;box-shadow:0 5px 0 oklch(from var(--c) calc(l * .78) c h)}
.cc-week li:nth-child(even){rotate:-1.6deg}.cc-week li:nth-child(3n){rotate:1.2deg}
.cc-week small{display:block;margin-top:4px;font-weight:560;font-size:15px}
.cc-tt{position:relative;max-width:1180px;background:var(--aui-c-surface);border:2px solid var(--aui-c-text);border-radius:6px;padding:var(--aui-s-5) var(--aui-s-6) var(--aui-s-3)}
.cc-tt::before,.cc-tt::after{content:"";position:absolute;top:-13px;width:104px;height:26px;background:color-mix(in oklab,var(--aui-c-accent) 45%,transparent);rotate:-4deg}
.cc-tt::before{left:32px}.cc-tt::after{right:32px;rotate:5deg}
.cc-tt h3{margin:0;font-size:26px;line-height:1.3;letter-spacing:-.02em}
.cc-tt__note{margin:2px 0 var(--aui-s-3);color:var(--aui-c-text-muted)}
.cc-tt table{width:100%;border-collapse:collapse;font-size:17px}
.cc-tt :is(th,td){text-align:left;padding:14px 12px;border-top:1.5px solid var(--aui-c-border-strong);vertical-align:middle}
.cc-tt thead th{border-top:0;border-bottom:2px solid var(--aui-c-text);padding-block:8px;font-size:14px;font-weight:700;color:var(--aui-c-text-muted)}
.cc-tt tbody th{font-size:18px;font-weight:760;max-width:22ch}
.cc-tt tbody tr:first-child :is(th,td){border-top:0}
.cc-days{display:flex;gap:4px}
.cc-days span{width:30px;height:30px;display:grid;place-items:center;border-radius:6px;border:1.5px solid var(--aui-c-border-strong);font-size:12px;font-weight:680;color:var(--aui-c-text-muted)}
.cc-days span[data-on]{background:var(--aui-c-brand);border-color:var(--aui-c-brand);color:var(--aui-c-brand-fg)}
.cc-days__txt{display:block;margin-top:6px;font-size:14px;color:var(--aui-c-text-muted)}
.cc-fee{font-weight:780;font-size:19px;white-space:nowrap}
.cc-tt__go{text-align:right!important}

.cc-marks ol{list-style:none;margin:0;padding:0;display:grid;gap:var(--ln)}
.cc-marks li{position:relative;display:grid;grid-template-columns:minmax(220px,340px) minmax(0,56ch);column-gap:calc(var(--ln) * 1.5);align-items:baseline}
.cc-marks h3{margin:0;font-size:30px;line-height:var(--ln);font-weight:780;letter-spacing:-.03em}
.cc-marks p{margin:0;font-size:20px;line-height:var(--ln)}
.cc-pen-mark{position:absolute;top:-8px;left:calc(var(--mg) / 2 - var(--pl) - 34px);width:68px;height:60px;display:grid;place-items:center;color:var(--pen);rotate:-8deg}
.cc-pen-mark svg{width:50px;height:50px}
.cc-ring{display:grid;place-items:center;width:64px;height:56px;border:4px solid var(--pen);border-radius:50% 42% 55% 46%;font-size:25px;font-weight:800;letter-spacing:-.04em}

.cc-contents__page{max-width:1000px;margin-inline:auto;padding-top:var(--ln)}
.cc-contents__kicker{margin:0;text-align:center;font-size:15px;line-height:var(--ln);font-weight:760;letter-spacing:.24em;text-transform:uppercase;color:var(--pen)}
.cc-contents h2{margin:0;text-align:center;font-size:52px;line-height:calc(var(--ln) * 1.5);font-weight:800;letter-spacing:-.045em}
.tpl-cc:lang(bn) .cc-contents h2{font-size:40px}
.cc-contents__lead{margin:0 0 var(--ln);text-align:center;color:var(--aui-c-text-muted);line-height:var(--ln);border-bottom:4px double var(--aui-c-text);padding-bottom:var(--aui-s-3)}
.cc-contents__cols{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:calc(var(--ln) * 1.5);align-items:start}
.cc-contents h3{margin:0 0 var(--aui-s-3);font-size:22px;line-height:var(--ln);font-weight:780}
.cc-contents .aui-lessons li{border-bottom:0;min-height:var(--ln);padding:0;font-size:18px}
.cc-contents .aui-lessons li > :is(a, span:nth-child(2)){display:flex;align-items:baseline;gap:10px}
.cc-contents .aui-lessons li > :is(a, span:nth-child(2))::after{content:"";flex:1;min-width:24px;border-bottom:2.5px dotted var(--aui-c-border-strong);translate:0 -5px}
.cc-contents .aui-lessons li[data-status="current"]{background:color-mix(in oklab,var(--aui-c-accent) 26%,transparent);border-radius:4px}

.cc-practice{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(240px,.8fr);gap:calc(var(--ln) * 1.5);align-items:stretch}
.cc-practice .aui-quiz{background:transparent;border:0;box-shadow:none;padding:0}
.cc-practice .aui-quiz > .aui-label{color:var(--pen);font-size:17px;font-weight:780}
.cc-practice .aui-quiz legend{font-size:24px;line-height:var(--ln);font-weight:720}
.cc-practice__pen{min-height:340px;display:grid;justify-items:center;align-content:center;gap:var(--aui-s-3);text-align:center;border-left:3px solid var(--pen);padding-left:var(--ln)}
.cc-pencil{color:var(--aui-c-text);rotate:-24deg}
.cc-pen-hint{margin:0;max-width:24ch;font-size:19px;line-height:1.4;color:var(--aui-c-text-muted)}
.cc-ink{width:190px;height:auto;overflow:visible}
.cc-ink path{fill:none;stroke:var(--pen);stroke-width:10;stroke-linecap:round;stroke-linejoin:round}
.cc-pen-word{margin:0;font-size:40px;line-height:1.1;font-weight:820;letter-spacing:-.04em;color:var(--pen);rotate:-6deg}
@media (prefers-reduced-motion:no-preference){.cc-ink path{stroke-dasharray:420;animation:cc-draw .6s cubic-bezier(.3,.7,.4,1) both}@keyframes cc-draw{from{stroke-dashoffset:420}to{stroke-dashoffset:0}}}

.cc-certband{overflow-x:clip;background:var(--aui-c-brand);color:var(--aui-c-brand-fg);padding:calc(var(--ln) * 2) var(--pr) calc(var(--ln) * 2.5)}
.cc-certband__text{max-width:54ch;margin:0 auto var(--ln);text-align:center}
.cc-certband h2{margin:0;font-size:44px;line-height:1.15;font-weight:800;letter-spacing:-.04em}
.cc-certband p{margin:10px 0 0;font-size:19px;line-height:1.5}
.cc-cert{position:relative;max-width:900px;margin:0 auto;color:var(--aui-c-text)}
.cc-seal{position:absolute;left:50%;bottom:-44px;width:132px;height:132px;translate:-50% 0;rotate:-10deg;pointer-events:none}
.cc-seal::before,.cc-seal::after{content:"";position:absolute;top:92px;width:36px;height:76px;background:var(--aui-c-accent2);clip-path:polygon(0 0,100% 0,100% 100%,50% 80%,0 100%)}
.cc-seal::before{left:30px;rotate:18deg}.cc-seal::after{right:30px;rotate:-18deg}
.cc-seal__burst{position:absolute;inset:0;z-index:1;display:grid;place-items:center;background:var(--aui-c-accent);clip-path:polygon(${BURST})}
.cc-seal__ring{width:92px;height:92px;border-radius:50%;border:2px dashed var(--aui-c-accent-fg);display:grid;place-content:center;justify-items:center;gap:2px;color:var(--aui-c-accent-fg);font-weight:800;font-size:14px;letter-spacing:.14em;text-transform:uppercase}

.cc-admit{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(260px,.75fr);gap:calc(var(--ln) * 2);align-items:start;padding-top:calc(var(--ln) * 2)}
.cc-form{display:grid;gap:var(--ln);max-width:640px}
.cc-form .aui-field{gap:0}
.cc-form .aui-label{line-height:var(--ln);margin:0;font-size:17px;font-weight:720}
.cc-form .aui-input{background:transparent;border-width:0 0 2px;border-style:solid;border-color:var(--aui-c-text);border-radius:0;box-shadow:none;min-height:var(--ln)}
.cc-form .aui-input:focus-within{background:transparent;border-color:var(--aui-c-focus-ring);box-shadow:0 2px 0 0 var(--aui-c-focus-ring)}
.cc-form .aui-input__control{font-size:19px}
.cc-form textarea{line-height:var(--ln);padding-block:0;background:repeating-linear-gradient(transparent 0 calc(var(--ln) - 2px),var(--rule) calc(var(--ln) - 2px) var(--ln))}
.cc-note{position:relative;background:var(--aui-c-accent);color:var(--aui-c-accent-fg);padding:var(--ln) var(--aui-s-6) var(--aui-s-6);border-radius:4px;rotate:1.8deg;margin-top:calc(var(--ln) * 2)}
.cc-note::before{content:"";position:absolute;top:-14px;left:50%;width:116px;height:28px;translate:-50% 0;rotate:-3deg;background:color-mix(in oklab,var(--aui-c-surface) 72%,transparent)}
.cc-note h3{margin:0 0 var(--aui-s-4);font-size:26px;line-height:1.2;font-weight:800;letter-spacing:-.03em}
.cc-note :is(.aui-muted,a,dt,dd,p,span,svg){color:inherit}

.cc-faq{padding-top:var(--ln)}
.cc-faq > *{max-width:880px}
.cc-faq h2{font-size:40px;line-height:var(--ln);letter-spacing:-.04em;color:var(--aui-c-brand);margin-bottom:var(--ln)}
.tpl-cc:lang(bn) .cc-faq h2{font-size:32px}
.cc-faq .aui-disclosure{position:relative;background:transparent;border:0;border-bottom:2.5px dotted var(--aui-c-border-strong);border-radius:0}
.cc-faq .aui-disclosure::before{content:"?" / "";position:absolute;left:calc(var(--mg) / 2 - var(--pl) - 12px);top:4px;font-size:36px;line-height:1;font-weight:820;color:var(--pen);rotate:-10deg}
.cc-faq .aui-disclosure__btn{font-size:20px;font-weight:720}
.cc-faq .aui-disclosure__icon{color:var(--pen)}

.cc-cover{background:var(--aui-c-brand);color:var(--aui-c-brand-fg);border-top:16px solid var(--aui-c-accent2);padding:calc(var(--ln) * 1.5) var(--pr) 0}
.cc-label{margin:0 auto var(--ln);max-width:520px;background:var(--aui-c-surface);color:var(--aui-c-text);border:4px double var(--aui-c-text);border-radius:16px;padding:10px 26px}
.cc-label div{display:grid;grid-template-columns:7.5em 1fr;gap:12px;align-items:baseline;line-height:44px;border-bottom:1.5px solid var(--aui-c-border-strong)}
.cc-label div:last-child{border-bottom:0}
.cc-label dt{font-weight:720;color:var(--aui-c-text-muted)}
.cc-label dd{margin:0;font-size:21px;font-weight:780;letter-spacing:-.02em;color:var(--aui-c-brand-subtle-fg)}
.tpl-cc:lang(bn) .cc-label dd{letter-spacing:0}
.cc-cover .aui-footer{background:transparent;border:0;color:inherit}
.cc-cover .aui-footer :is(a,p,h2,h3,li,span,.aui-muted,.aui-legalbar){color:inherit}

@container aui-root (max-width:1060px){
  .cc-week{grid-template-columns:repeat(3,minmax(0,1fr))}
  .cc-tt :is(table,tbody,tr,td),.cc-tt tbody th{display:block}
  .cc-tt thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  .cc-tt tbody tr{display:grid;grid-template-columns:1fr 1fr;gap:12px 16px;padding:var(--aui-s-4) 0;border-top:2px solid var(--aui-c-text)}
  .cc-tt tbody tr:first-child{border-top:0}
  .cc-tt tbody :is(th,td){border:0!important;padding:0;max-width:none}
  .cc-tt tbody th,.cc-tt td:first-of-type,.cc-tt__go{grid-column:1 / -1}
  .cc-tt td[data-label]::before{content:attr(data-label);display:block;margin-bottom:2px;font-size:13px;font-weight:700;color:var(--aui-c-text-muted)}
  .cc-tt__go{text-align:left!important}
  .cc-hero{column-gap:var(--ln)}
  .cc-mark{width:210px;margin-right:0}.cc-mark span{font-size:88px}.cc-mark small{font-size:17px}
  .cc-contents__cols{grid-template-columns:1fr}
  .cc-marks li{grid-template-columns:1fr}
  .cc-admit{grid-template-columns:1fr;gap:var(--ln)}
  .cc-note{max-width:460px;margin-top:0}
}
@container aui-root (max-width:760px){
  .tpl-cc{--ln:36px;--mg:36px;--pl:52px;--pr:16px}
  .cc-hero{grid-template-columns:1fr;padding-bottom:var(--ln);position:relative}
  .cc-hero h1{font-size:56px;line-height:calc(var(--ln) * 1.5);margin-bottom:var(--ln)}
  .cc-acts{flex-direction:column;align-items:flex-start}
  .tpl-cc:lang(bn) .cc-hero h1{font-size:40px}
  .cc-lead{font-size:18px}
  .cc-mark{position:absolute;right:12px;bottom:calc(var(--ln) * .6);width:114px;border-width:6px;margin:0}
  .cc-mark span{font-size:48px}.cc-mark small{font-size:12px;margin-top:8px}
  .cc-h2{font-size:32px}.tpl-cc:lang(bn) .cc-h2{font-size:26px}
  .cc-week{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
  .cc-week li{padding:12px 12px 14px;gap:16px;font-size:17px}
  .cc-week li svg{width:34px;height:34px}
  .cc-tt{padding:var(--aui-s-4) var(--aui-s-4) var(--aui-s-2)}
  .cc-tt::before{left:14px;width:76px}.cc-tt::after{right:14px;width:76px}
  .cc-days span{width:28px;height:28px}
  .cc-marks li{grid-template-columns:1fr}
  .cc-marks h3{font-size:24px}.cc-marks p{font-size:17px}
  .cc-pen-mark{width:34px;height:34px;top:-2px;left:calc(var(--mg) / 2 - var(--pl) - 17px)}
  .cc-pen-mark svg{width:28px;height:28px}
  .cc-ring{width:32px;height:28px;border-width:2.5px;font-size:13px}
  .cc-contents h2{font-size:36px}.tpl-cc:lang(bn) .cc-contents h2{font-size:30px}
  .cc-contents .aui-lessons li{font-size:16px}
  .cc-practice,.cc-admit{grid-template-columns:1fr}
  .cc-practice__pen{min-height:0;border-left:0;border-top:3px solid var(--pen);padding:var(--ln) 0 0}
  .cc-pencil{width:72px;height:72px}
  .cc-certband{padding:calc(var(--ln) * 1.5) 16px calc(var(--ln) * 2.5)}
  .cc-certband h2{font-size:32px}
  .cc-seal{width:100px;height:100px;bottom:-40px;left:auto;right:6px;translate:none}
  .cc-seal::before,.cc-seal::after{top:70px;width:28px;height:56px}
  .cc-seal::before{left:22px}.cc-seal::after{right:22px}
  .cc-seal__ring{width:70px;height:70px;font-size:11px}
  .cc-seal__ring svg{width:30px;height:30px}
  .cc-admit{gap:var(--ln);padding-top:var(--ln)}
  .cc-note{margin-top:0;rotate:-1deg}
  .cc-faq h2{font-size:32px}
  .cc-faq .aui-disclosure::before{font-size:24px;left:calc(var(--mg) / 2 - var(--pl) - 7px);top:10px}
  .cc-faq .aui-disclosure__btn{font-size:17px}
  .cc-label{padding:6px 16px}.cc-label div{grid-template-columns:5.5em 1fr;line-height:38px}.cc-label dd{font-size:18px}
}
@container aui-root (max-width:380px){
  .cc-mark{width:98px;right:6px;border-width:5px}.cc-mark span{font-size:40px}.cc-mark small{font-size:11px;margin-top:6px}
}
`}</style>
    </div>
  );
}
export { CoachingCentre };

// ── template metadata (not copied into exported starters) ──
export const meta: TemplateMeta = {
  slug: 'coaching-centre',
  name: 'Coaching centre',
  description: 'Site for a Bangladeshi coaching centre, laid out as an exercise book with a red margin and the teacher’s red pen, in English or in Bangla with locale="bn": the week as six subject labels and a batch timetable with monthly fees in taka, the course’s contents page, a practice question that gets marked in red, a certificate with a seal, an admission form on the ruled lines with a Bangladeshi phone field, and FAQ.',
  tags: ['education', 'bangladesh'],
  recommendedPalettes: ['jamdani-ivory-indigo', 'education-cobalt-sunshine', 'jamdani-neelambari-night'],
  stylePack: 'press-it',
  sections: ['Header', 'Hero', 'Batches', 'Features', 'Course', 'Practice', 'Certificate', 'Admission', 'FAQ', 'Footer'],
  lang: 'en',
  layout: 'page',
  theme: { typography: { script: 'auto', display: '"Bricolage Grotesque Variable", "Alo fallback", system-ui, sans-serif', body: '"Bricolage Grotesque Variable", "Alo fallback", system-ui, sans-serif', ui: '"Bricolage Grotesque Variable", "Alo fallback", system-ui, sans-serif', displayWeight: 800, displayTracking: -0.045, bodyWeight: 450 } },
  ...usage('coaching-centre'),
};
