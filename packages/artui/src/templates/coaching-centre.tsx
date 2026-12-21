// Coaching centre, Bangla first: header, hero, batches with fees in taka, a course learning path and lesson list,
// a practice question, a sample certificate, admission form with a Bangladeshi phone field, FAQ and footer.
// "আলো কোচিং সেন্টার", its teachers, batches, fees and the student are made-up demo content.
import { useState } from 'react';
import * as A from '../index';
import { GraduationCap, BookOpen, Clock, Users, CalendarDays, Video, Phone, MapPin, Award } from '@tarunno/articon/react';
import { DemoNotice } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

const bn = (n: number | string) => A.toBanglaDigits(n);
const taka = (n: number) => A.formatBDT(n, { digits: 'bn', maximumFractionDigits: 0 });
const mins = (n: number) => `${bn(n)} মিনিট`;
const hours = (from: string, a: number, to: string, b: number) => `${from} ${bn(a)}টা–${to ? `${to} ` : ''}${bn(b)}টা`;

const batches = [
  { id: 'hsc-sci', title: 'এইচএসসি বিজ্ঞান (প্রথম বর্ষ)', days: 'শনি, সোম, বুধ', time: hours('বিকেল', 4, '', 6), seats: 8, fee: 3500, scene: 'campus' as const },
  { id: 'adm-eng', title: 'ভর্তি প্রস্তুতি: ইঞ্জিনিয়ারিং', days: 'রবি, মঙ্গল, বৃহস্পতি', time: hours('সন্ধ্যা', 6, '', 8), seats: 3, fee: 5200, scene: 'devices' as const },
  { id: 'ssc-math', title: 'এসএসসি গণিত ও উচ্চতর গণিত', days: 'শুক্র ও শনি', time: hours('সকাল', 9, '', 11), seats: 0, fee: 2800, scene: 'workspace' as const },
];
const lessons = [
  { id: 'l1', title: 'ভেক্টরের ধারণা ও প্রকারভেদ', duration: mins(38), status: 'done' as const },
  { id: 'l2', title: 'ভেক্টরের যোগ ও বিয়োগ', duration: mins(42), status: 'done' as const },
  { id: 'l3', title: 'ডট গুণন ও ক্রস গুণন', duration: mins(50), status: 'current' as const, href: '#' },
  { id: 'l4', title: 'অনুশীলনী: সৃজনশীল প্রশ্ন', duration: mins(45), status: 'todo' as const },
  { id: 'l5', title: 'অধ্যায় পরীক্ষা', duration: mins(60), status: 'locked' as const },
];

export default function CoachingCentre() {
  const [batch, setBatch] = useState('hsc-sci');
  const [sent, setSent] = useState(false);
  return (
    <div className="tpl-cc" lang="bn">
      <DemoNotice lang="bn" />
      <div data-section="header">
        <A.SiteHeader position="sticky" label="প্রধান মেনু" menuLabel="মেনু" brand={<a href="#top" className="tpl-cc__brand"><GraduationCap size={24} aria-hidden="true" /> আলো কোচিং</a>}
          items={[{ label: 'ব্যাচ', href: '#batches' }, { label: 'পাঠ্যক্রম', href: '#course' }, { label: 'অনুশীলন', href: '#practice' }, { label: 'ভর্তি', href: '#admission' }]}
          actions={<A.Button size="sm" href="#admission">ভর্তি হন</A.Button>} />
      </div>
      <main id="top">
        <section data-section="hero">
          <A.Hero layout="split" kicker="এইচএসসি, এসএসসি ও ভর্তি প্রস্তুতি" title="ছোট ব্যাচ, পরিষ্কার পড়া, নিয়মিত পরীক্ষা।"
            lead={`প্রতি ব্যাচে সর্বোচ্চ ${bn(20)} জন। প্রতিটি অধ্যায় শেষে পরীক্ষা, আর প্রতি মাসে অভিভাবকের কাছে অগ্রগতির রিপোর্ট। ক্লাস মিস হলে রেকর্ড করা ভিডিও দেখে নিতে পারবেন।`}
            actions={<><A.Button size="lg" href="#batches" icon={CalendarDays}>ব্যাচ দেখুন</A.Button><A.Button size="lg" variant="outline" tone="neutral" href="#practice" icon={BookOpen}>একটি প্রশ্ন চেষ্টা করুন</A.Button></>}
            media={<A.ScenePlaceholder scene="campus" ratio="5 / 4" label="কোচিং সেন্টারের ভবনের ছবি (ডেমো ইলাস্ট্রেশন)" />} />
        </section>
        <section data-section="features" className="aui-container tpl-cc__pad-sm">
          <A.FeatureGrid columns={4} features={[
            { icon: Users, title: 'ছোট ব্যাচ', description: 'প্রত্যেক শিক্ষার্থীর দিকে নজর দেওয়া যায়।' },
            { icon: Video, title: 'ক্লাসের রেকর্ডিং', description: 'মিস হওয়া ক্লাস বাসায় বসে দেখুন।' },
            { icon: Award, title: 'অধ্যায়ভিত্তিক পরীক্ষা', description: 'দুর্বল জায়গা আগেভাগে ধরা পড়ে।' },
            { icon: Clock, title: 'সন্দেহ দূর করার সময়', description: 'প্রতিদিন ক্লাসের পরে আধা ঘণ্টা।' },
          ]} />
        </section>
        <section id="batches" data-section="batches" className="tpl-cc__band">
          <div className="aui-container">
            <A.SectionHeading title="নতুন ব্যাচ" description="মাসিক বেতন টাকায়। ভর্তি ফি নেই।" />
            <ul className="tpl-cc__grid">
              {batches.map((b) => (
                <li key={b.id}>
                  <A.Card pad="none" className="tpl-cc__card">
                    <A.ScenePlaceholder scene={b.scene} ratio="16 / 9" />
                    <div className="tpl-cc__body">
                      <h3>{b.title}</h3>
                      <p className="aui-muted"><CalendarDays size={16} aria-hidden="true" /> {b.days}</p>
                      <p className="aui-muted"><Clock size={16} aria-hidden="true" /> {b.time}</p>
                      <p className="tpl-cc__fee"><strong>{taka(b.fee)}</strong> <span className="aui-muted">/ মাস</span></p>
                      {b.seats > 0
                        ? <A.Badge tone={b.seats <= 3 ? 'warning' : 'success'} size="sm">{bn(b.seats)}টি আসন খালি</A.Badge>
                        : <A.Badge tone="neutral" size="sm">আসন পূর্ণ</A.Badge>}
                      <A.Button size="sm" variant={b.seats ? 'solid' : 'outline'} tone={b.seats ? 'brand' : 'neutral'} href="#admission" onClick={() => setBatch(b.id)}>{b.seats ? 'এই ব্যাচে ভর্তি' : 'অপেক্ষা তালিকায় নাম দিন'}</A.Button>
                    </div>
                  </A.Card>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section id="course" data-section="course" className="aui-container tpl-cc__pad tpl-cc__two">
          <A.Stack gap={4}>
            <A.SectionHeading title="পাঠ্যক্রম: উচ্চতর গণিত" description="একজন শিক্ষার্থীর অগ্রগতি যেভাবে দেখায় (ডেমো)।" />
            <A.LearningPath label="অধ্যায়ের ক্রম" formatNumber={bn} labels={{ continueHere: 'এখান থেকে শুরু করুন', locked: 'আগের অধ্যায় শেষ হলে খুলবে।', progressLabel: (t) => `${t}: অগ্রগতি`, progress: (c, n) => `${bn(n)}টি পাঠের ${bn(c)}টি শেষ` }}
              modules={[
                { id: 'm1', title: 'ম্যাট্রিক্স ও নির্ণায়ক', lessons: 6, completed: 6 },
                { id: 'm2', title: 'ভেক্টর', lessons: 5, completed: 2, description: 'ডট ও ক্রস গুণন চলছে।' },
                { id: 'm3', title: 'সরলরেখা', lessons: 7, completed: 0 },
                { id: 'm4', title: 'বৃত্ত', lessons: 5, completed: 0, locked: true },
              ]} />
          </A.Stack>
          <A.Panel title="অধ্যায়: ভেক্টর">
            <A.LessonList lessons={lessons} formatNumber={bn} labels={{ done: 'শেষ', current: 'চলছে', locked: 'বন্ধ', todo: 'শুরু হয়নি' }} />
          </A.Panel>
        </section>
        <section id="practice" data-section="practice" className="tpl-cc__band">
          <div className="aui-container tpl-cc__two">
            <A.QuizQuestion n={1} total={3} question={`যদি a = ${bn(2)}i + ${bn(3)}j এবং b = i − j হয়, তবে a · b কত?`} correct="m1"
              options={[{ value: 'p5', label: bn(5) }, { value: 'm1', label: `−${bn(1)}` }, { value: 'p1', label: bn(1) }, { value: 'm5', label: `−${bn(5)}` }]}
              explanation={`a · b = (${bn(2)})(${bn(1)}) + (${bn(3)})(−${bn(1)}) = ${bn(2)} − ${bn(3)} = −${bn(1)}।`}
              labels={{ counter: (n, t) => `প্রশ্ন ${bn(n)} / ${bn(t)}`, check: 'উত্তর মিলিয়ে দেখুন', correct: 'ঠিক উত্তর!', wrong: 'হয়নি, আবার দেখুন', correctAnswer: 'সঠিক উত্তর', yourAnswer: 'আপনার উত্তর' }} />
            <div data-section="certificate">
              <A.CertificatePreview recipient="তাসনিম রহমান" title="উচ্চতর গণিত: ভেক্টর ও ম্যাট্রিক্স" issuer="আলো কোচিং সেন্টার (ডেমো)" date={new Date(2026, 11, 15)} credentialId="DEMO-2026-0042" hours={36} locale="bn-BD"
                signatories={[{ name: 'নাসরিন আক্তার', role: 'প্রধান শিক্ষক (ডেমো)' }]}
                labels={{ sheet: (t) => `সনদপত্র: ${t}`, print: 'প্রিন্ট', kind: 'কোর্স সমাপনী সনদ', certifies: 'এই মর্মে প্রত্যয়ন করা যাচ্ছে যে', completed: 'সফলভাবে শেষ করেছেন', hours: (h) => `${bn(h)} ঘণ্টা`, id: 'আইডি', verify: (u) => `যাচাই করুন: ${u}` }} />
            </div>
          </div>
        </section>
        <section id="admission" data-section="admission" className="aui-container tpl-cc__pad tpl-cc__two">
          <A.Stack gap={4}>
            <A.SectionHeading title="ভর্তির আবেদন" description="ফর্ম জমা দিলে এক দিনের মধ্যে আমরা ফোন করব। প্রথম ক্লাস বিনা খরচে।" />
            <A.ContactDetails items={[{ icon: MapPin, label: 'ঠিকানা', value: `বাড়ি ${bn(12)}, সড়ক ${bn(4)} (ডেমো ঠিকানা)` }, { icon: Phone, label: 'ফোন', value: `${bn('01')}XXXXXXXXX (ডেমো)` }, { icon: Clock, label: 'অফিস', value: `শনি–বৃহস্পতি, ${hours('সকাল', 10, 'রাত', 8)}` }]} />
          </A.Stack>
          <A.Card pad="lg">
            {sent
              ? <A.CompletionBanner title="আবেদন পেয়েছি" description="এক দিনের মধ্যে আপনার নম্বরে ফোন করব। (ডেমো: কিছু পাঠানো হয়নি।)" actions={<A.Button variant="outline" tone="neutral" onClick={() => setSent(false)}>আরেকটি আবেদন</A.Button>} />
              : <form className="aui-stack" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
                  <A.TextField label="শিক্ষার্থীর নাম" autoComplete="name" required />
                  <A.BDPhoneField locale="bn" digits="bn" required label="অভিভাবকের মোবাইল নম্বর" />
                  <A.Select label="ব্যাচ" value={batch} onValueChange={setBatch} options={batches.map((b) => ({ value: b.id, label: b.seats ? b.title : `${b.title} (অপেক্ষা তালিকা)` }))} />
                  <A.Textarea label="কিছু জানাতে চাইলে" hint="যেমন: কোন বিষয়ে বেশি সাহায্য লাগবে।" />
                  <A.FormActions><A.Button type="submit">আবেদন জমা দিন</A.Button></A.FormActions>
                </form>}
          </A.Card>
        </section>
        <section id="faq" data-section="faq" className="tpl-cc__band">
          <div className="aui-container tpl-cc__narrow">
            <A.FAQSection title="সাধারণ প্রশ্ন" items={[
              { q: 'মাঝপথে ভর্তি হওয়া যায়?', a: 'যায়। আগের অধ্যায়গুলোর রেকর্ড করা ক্লাস দেখে নিতে পারবেন।' },
              { q: 'বেতন কীভাবে দিতে হয়?', a: 'মাসের প্রথম সপ্তাহে অফিসে নগদে বা মোবাইল ওয়ালেটে। রসিদ দেওয়া হয়।' },
              { q: 'অভিভাবক কীভাবে অগ্রগতি জানবেন?', a: 'প্রতি মাসে পরীক্ষার ফল আর উপস্থিতির রিপোর্ট এসএমএসে পাঠানো হয়।' },
            ]} />
          </div>
        </section>
      </main>
      <div data-section="footer">
        <A.SiteFooter brand={<span className="tpl-cc__brand"><GraduationCap size={20} aria-hidden="true" /> আলো কোচিং</span>} tagline="ছোট ব্যাচে যত্নের পড়া (ডেমো প্রতিষ্ঠান)।"
          groups={[{ title: 'পড়াশোনা', links: [{ label: 'ব্যাচ', href: '#batches' }, { label: 'পাঠ্যক্রম', href: '#course' }, { label: 'অনুশীলন', href: '#practice' }] }, { title: 'যোগাযোগ', links: [{ label: 'ভর্তি', href: '#admission' }, { label: 'প্রশ্ন', href: '#faq' }] }]}
          legal={<A.LegalBar owner="আলো কোচিং সেন্টার (ডেমো)" label="আইনি তথ্য" formatNumber={bn} links={[{ label: 'গোপনীয়তা', href: '#' }]} />} />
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
  description: 'Bangla-first site for a coaching centre: batches with monthly fees in taka, a course learning path and lesson list, a practice question, a sample certificate, an admission form with a Bangladeshi phone field and FAQ.',
  tags: ['education', 'bangladesh'],
  recommendedPalettes: ['jamdani-ivory-indigo', 'education-cobalt-sunshine', 'jamdani-neelambari-night'],
  stylePack: 'academic-institutional',
  sections: ['Header', 'Hero', 'Features', 'Batches', 'Course', 'Practice', 'Certificate', 'Admission', 'FAQ', 'Footer'],
  lang: 'bn',
  layout: 'page',
  theme: { typography: { script: 'auto' } },
  ...usage('coaching-centre'),
};
