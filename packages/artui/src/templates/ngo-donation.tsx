// "Open Shelf": your money is books. Thirty books for a school with none: the shelf is the progress bar, dotted
// books are still missing and pressing an amount puts yours on it. What one, three and ten books are, as three piles;
// one school on one page; three ways to help as tickets; questions and links as book spines.
// "Open Shelf", the campaign, its figures, the school and the people in it are made-up demo content.
import { useState, type CSSProperties } from 'react';
import * as A from '../index';
import { BookOpen, Sun, House, Trees } from '@tarunno/articon/react';
import { DemoNotice, Toy } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

const usd = (n: number) => A.money(n, 'USD', 'en-US').replace('.00', '');
const PER_BOOK = 4;
const SHELF = 30;
const ON = 18; // sample figure for the demo
const H = [92, 78, 100, 70, 88, 96, 74, 84, 100, 80, 90, 72, 98, 86, 76, 94, 82, 100, 88, 74, 92, 80];
const W = [44, 30, 56, 36, 48, 28, 60, 40];
const INK = ['brand', 'accent', 'text', 'accent2', 'brand', 'accent'];
const words = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const say = (n: number) => words[n] ?? String(n);
const PILES = [
  { n: 1, t: 'One book', d: 'A child takes it home for the week, and someone at home reads it too.' },
  { n: 3, t: 'Three books', d: 'A small reading corner for one class, swapped every month.' },
  { n: 10, t: 'Ten books', d: 'A whole shelf the youngest class can reach without a chair.' },
];
const JOBS = [
  { id: 'sort', t: 'Sort and cover books', when: 'Saturday mornings', left: 'Six places left' },
  { id: 'read', t: 'Read aloud in a class', when: 'Tuesday afternoons', left: 'Two places left' },
  { id: 'mend', t: 'Mend tired books', when: 'Wednesday evenings', left: 'Full this month', full: true },
];
const SPINE = [['brand', 'brand-fg'], ['accent', 'accent-fg'], ['text', 'text-inverse']] as const;
const FOOT = [
  { label: 'Give', href: '#donate' }, { label: 'Our schools', href: '#story' }, { label: 'Help out', href: '#volunteer' },
  { label: 'Accounts', href: '#' }, { label: 'Contact', href: '#' }, { label: 'Privacy', href: '#' },
];

export default function NgoDonation() {
  const [amount, setAmount] = useState<number | null>(40);
  const [freq, setFreq] = useState<'once' | 'monthly'>('monthly');
  const [given, setGiven] = useState(false);
  const [job, setJob] = useState('sort');
  const [helper, setHelper] = useState('');
  const [signed, setSigned] = useState(false);
  const books = amount ? Math.floor(amount / PER_BOOK) : 0;
  const mine = Math.min(books, SHELF - ON);
  const spare = books - mine;
  const monthly = freq === 'monthly';
  const pick = JOBS.find((j) => j.id === job)!;
  return (
    <div className="os">
      <DemoNotice />
      <header className="os-top" data-section="header">
        <a href="#top" className="os-brand"><BookOpen variant="solid" size={28} aria-hidden="true" />Open Shelf</a>
        <nav aria-label="Open Shelf"><a href="#impact">What books do</a><a href="#story">A school</a><a href="#volunteer">Help out</a></nav>
        <A.Button size="sm" variant="outline" tone="neutral" href="#faq">Where it goes</A.Button>
      </header>
      <main id="top">
        <div className="os-first">
          <section className="os-hero" data-section="hero" aria-labelledby="os-h">
            <h1 id="os-h">Thirty books for a school with none</h1>
            <p>Every {usd(PER_BOOK)} puts one book on a classroom shelf, with the paper to cover it. The dotted ones are waiting for you.</p>
          </section>
          <section className="os-give" id="donate" data-section="donate">
            <div className="os-amounts">
              {given
                ? <A.Alert tone="success" title="Thank you">Your {monthly ? 'monthly' : 'one-off'} gift of {usd(amount ?? 0)} is a demo: nothing was charged. <button type="button" className="os-link" onClick={() => setGiven(false)}>Back to the shelf</button></A.Alert>
                : <A.DonationAmountPicker amounts={[12, 40, 80, 120]} currency="USD" value={amount} onValueChange={setAmount} frequency={freq} onFrequency={setFreq}
                    impact={(v) => { const n = Math.floor(v / PER_BOOK); return n < 1 ? `Every ${usd(PER_BOOK)} is one book.` : `${usd(v)} is ${say(n)} book${n === 1 ? '' : 's'}${monthly ? ' every month' : ''}, covered and on the shelf.`; }} />}
            </div>
            {!given && <form className="os-form" onSubmit={(e) => { e.preventDefault(); if (amount) setGiven(true); }}>
              <A.EmailField label="Email for your receipt" autoComplete="email" required />
              <p className="os-fine">Cancel a monthly gift any time. We never see or keep card details.</p>
              <A.Button type="submit" size="xl" fullWidth disabled={!amount} className="os-givekey">{amount ? `Give ${usd(amount)}${monthly ? ' a month' : ''}` : 'Choose an amount'}</A.Button>
            </form>}
          </section>
          <section className="os-shelfwrap" data-section="progress" aria-labelledby="os-p">
            <h2 id="os-p" className="os-cap">
              <b>{ON} of {SHELF} books on the shelf</b>
              <span>{mine > 0 ? ` · yours ${mine === 1 ? 'is' : 'are'} the ${say(mine)} with a band across` : ''}{spare > 0 ? `, and ${say(spare)} more start the next shelf` : ''}</span>
            </h2>
            <div className="os-shelf" role="img" aria-label={`${ON} of ${SHELF} books are on the shelf${mine ? `; your gift adds ${mine}` : ''}. Sample figures.`}>
              {Array.from({ length: SHELF }, (_, i) => {
                const state = i < ON ? 'on' : i < ON + mine ? 'mine' : 'ghost';
                return <i key={i} data-state={state} style={{ flex: `${W[i % W.length]} 1 0px`, height: `${H[i % H.length]! * 0.92}%`, '--ink': `var(--aui-c-${INK[(i * 7 + (i >> 2)) % INK.length]})`, rotate: i === 11 ? '6deg' : undefined, marginInline: i === 11 ? '10px' : undefined } as CSSProperties} />;
              })}
            </div>
            <p className="os-sample">Sample figures for the demo. Connect your own donation data before you publish.</p>
          </section>
        </div>

        <section className="os-impact" id="impact" data-section="impact" aria-labelledby="os-i">
          <h2 id="os-i">What the books do</h2>
          <ol>{PILES.map((p) => (
            <li key={p.n}>
              <div className="os-pile" aria-hidden="true">{Array.from({ length: p.n }, (_, k) => <i key={k} style={{ width: `${62 + ((k * 37) % 30)}%`, translate: `${((k * 29) % 16) - 8}px 0`, '--ink': `var(--aui-c-${INK[(k + p.n) % INK.length]})` } as CSSProperties} />)}</div>
              <p className="os-price">{usd(p.n * PER_BOOK)}</p>
              <h3>{p.t}</h3>
              <p>{p.d}</p>
            </li>
          ))}</ol>
        </section>

        <section className="os-story" id="story" data-section="story">
          <div className="os-page">
            <A.BeneficiaryStory name="Rina (fictional)" place="Hillgate Primary, a demo school"
              portrait={<Toy ground="mint" sky={70} ratio="4 / 5" parts={[{ icon: House, ink: 'accent', size: 50, x: 40, y: 56 }, { icon: Trees, ink: 'brand', size: 34, x: 78, y: 60 }, { icon: BookOpen, ink: 'text', size: 22, x: 22, y: 78, tilt: -8 }, { icon: Sun, ink: 'accent2', size: 20, x: 80, y: 18 }]} label="A small school house under a sun, with a tree and an open book" />}
              quote="In September our shelf held one dictionary. Now the children argue about whose turn it is."
              consent="A made-up story for the template. Real stories need written consent from the people in them."
              cta={<A.Button variant="outline" tone="neutral" href="#donate">Fill the next shelf</A.Button>}>
              <p>Rina teaches the youngest class at Hillgate Primary. The first thirty books came in two boxes in October. The children covered them in brown paper and drew their own titles on the spines, which is why one shelf now holds a book called “The Dog Who Ate Tuesday”.</p>
            </A.BeneficiaryStory>
          </div>
        </section>

        <section className="os-help" id="volunteer" data-section="volunteer" aria-labelledby="os-v">
          <div className="os-help__head"><h2 id="os-v">Give an afternoon instead</h2><p>Pick a ticket. We will write with the next date.</p></div>
          <div className="os-tickets" role="group" aria-label="Ways to help">{JOBS.map((j) => (
            <button key={j.id} type="button" className="os-ticket" aria-pressed={job === j.id} disabled={j.full} onClick={() => { setJob(j.id); setSigned(false); }}>
              <b>{j.t}</b><span>{j.when}</span><small>{j.left}</small>
            </button>
          ))}</div>
          {signed
            ? <A.Alert tone="success" title={`See you soon, ${helper.trim() || 'friend'}`}>We have you down for {pick.t.toLowerCase()}. This is a demo, so nothing was sent.</A.Alert>
            : <form className="os-helpform" onSubmit={(e) => { e.preventDefault(); setSigned(true); }}>
                <A.TextField label="Your name" autoComplete="name" required value={helper} onChange={(e) => setHelper(e.target.value)} />
                <A.EmailField label="Your email" autoComplete="email" required />
                <A.Button type="submit" size="lg" tone="neutral">Sign me up to {pick.t.toLowerCase()}</A.Button>
              </form>}
        </section>

        <section className="os-faq" id="faq" data-section="faq">
          <A.FAQSection title="Questions" items={[
            { q: 'Where does my money go?', a: 'In this demo, nowhere. In your version, link to your published accounts here.' },
            { q: 'Can I change or cancel a monthly gift?', a: 'Yes, any time, from the link in your receipt email.' },
            { q: 'Who chooses the books?', a: 'The teachers do, from a list the children help write.' },
          ]} />
        </section>
      </main>
      <footer className="os-foot" data-section="footer">
        <div className="os-plank">
          <nav aria-label="Footer" className="os-spines">{FOOT.map((l, i) => <a key={l.label} href={l.href} style={{ '--ink': `var(--aui-c-${SPINE[i % 3]![0]})`, '--fg': `var(--aui-c-${SPINE[i % 3]![1]})`, height: `${150 + ((i * 41) % 60)}px` } as CSSProperties}>{l.label}</a>)}</nav>
          <div className="os-spines os-spines--more" aria-hidden="true">{Array.from({ length: 34 }, (_, i) => <i key={i} style={{ '--ink': `var(--aui-c-${INK[(i * 5 + 2) % INK.length]})`, width: `${22 + ((i * 13) % 26)}px`, height: `${96 + ((i * 37) % 90)}px` } as CSSProperties} />)}</div>
        </div>
        <div className="os-foot__base"><span className="os-brand"><BookOpen variant="solid" size={22} aria-hidden="true" />Open Shelf</span><A.LegalBar owner="Open Shelf (demo charity)" links={[{ label: 'Terms', href: '#' }]} /></div>
      </footer>
      <style>{`
.os{--os-pad:40px;overflow:clip}
.os h1,.os h2,.os h3{margin:0;font-family:var(--aui-font-display);letter-spacing:-.04em}
.os p{margin:0}
.os-top{display:flex;align-items:center;gap:28px;padding:20px var(--os-pad);background:var(--aui-c-surface)}
.os-brand{display:inline-flex;align-items:center;gap:10px;font-size:21px;font-weight:750;color:var(--aui-c-brand);text-decoration:none;white-space:nowrap}
.os-top nav{display:flex;gap:24px;margin-inline-start:auto;font-size:17px}
.os-top nav a{color:inherit;text-decoration:none;min-height:44px;display:inline-flex;align-items:center}.os-top nav a:hover{text-decoration:underline}
.os-first{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);grid-template-areas:"hero give" "shelf shelf";gap:0 50px;background:var(--aui-c-surface)}
.os-hero{grid-area:hero;align-self:center;padding:30px 0 30px var(--os-pad);display:grid;gap:22px}
.os h1{font-size:clamp(54px,7.2cqi,104px);line-height:.88}
.os-hero p{font-size:21px;line-height:1.4;max-width:34ch}
.os-give{grid-area:give;padding:30px var(--os-pad) 34px 0;display:grid;gap:16px;align-content:center}
.os-give .aui-donate{display:grid;gap:16px}
.os-give .aui-donate__grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.os-give .aui-slot{min-height:74px;font-size:28px;letter-spacing:-.03em;font-weight:750;justify-content:center}
.os-give .aui-donate__impact{font-size:20px;line-height:1.35;font-weight:600}
.os-form{display:grid;gap:12px}
.os-fine{font-size:15px;color:var(--aui-c-text-muted)}
.os-link{all:unset;cursor:pointer;text-decoration:underline;font-weight:700}.os-link:focus-visible{outline:3px solid var(--aui-c-focus-ring);outline-offset:2px}
.os-shelfwrap{grid-area:shelf;display:grid}
.os-cap{padding:0 var(--os-pad) 10px;font-size:19px!important;letter-spacing:0!important;font-family:inherit!important;font-weight:450}
.os-cap b{font-weight:750}
.os-shelf{display:flex;align-items:flex-end;gap:5px;height:270px;padding:0 var(--os-pad);overflow:hidden;border-bottom:22px solid var(--aui-c-text);background:color-mix(in oklab,var(--aui-c-surface) 88%,var(--aui-c-brand))}
.os-shelf i,.os-pile i{flex:none;background-color:var(--ink);box-shadow:inset -7px 0 0 color-mix(in oklab,black 16%,transparent)}
.os-shelf i{border-radius:5px 5px 0 0;background-image:linear-gradient(transparent 26px,color-mix(in oklab,white 62%,transparent) 26px 31px,transparent 31px 38px,color-mix(in oklab,white 62%,transparent) 38px 43px,transparent 43px)}
.os-shelf i[data-state="ghost"]{background:none;box-shadow:none;outline:3px dashed color-mix(in oklab,var(--aui-c-text) 45%,transparent);outline-offset:-3px}
.os-shelf i[data-state="mine"]{--ink:var(--aui-c-brand)!important;background-image:linear-gradient(transparent 30%,var(--aui-c-accent) 30% 42%,transparent 42%)}
@media (prefers-reduced-motion:no-preference){.os-shelf i[data-state="mine"]{animation:os-drop .42s cubic-bezier(.3,1.5,.5,1) both}}
@keyframes os-drop{from{translate:0 -40px;opacity:0}}
.os-sample{padding:10px var(--os-pad) 0;font-size:14.5px;color:var(--aui-c-text-muted);background:var(--aui-c-canvas)}
.os-impact{padding:90px var(--os-pad) 80px}
.os-impact>h2{font-size:clamp(38px,4.4cqi,62px);line-height:1;margin-bottom:44px}
.os-impact ol{margin:0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:40px;align-items:end}
.os-impact li{display:grid;gap:10px}
.os-pile{display:flex;flex-direction:column-reverse;align-items:center;justify-content:flex-start;min-height:250px;padding-bottom:0;border-bottom:10px solid var(--aui-c-text)}
.os-pile i{height:20px;border-radius:4px;margin-top:3px;background-image:linear-gradient(90deg,transparent 8%,color-mix(in oklab,white 55%,transparent) 8% 10%,transparent 10% 90%,color-mix(in oklab,white 55%,transparent) 90% 92%,transparent 92%)}
.os-price{font-family:var(--aui-font-display);font-size:40px;font-weight:800;letter-spacing:-.04em;color:var(--aui-c-brand);margin-top:12px!important}
.os-impact h3{font-size:26px}
.os-impact li>p:last-child{font-size:18px;line-height:1.45;max-width:30ch}
.os-story{padding:40px var(--os-pad) 90px;background:color-mix(in oklab,var(--aui-c-brand) 14%,var(--aui-c-canvas))}
.os-page{max-width:1000px;margin:0 auto;padding:44px;background:var(--aui-c-surface);border:2px solid var(--aui-c-border-strong);rotate:-.8deg}
.os-page .aui-story{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:40px;align-items:start}
.os-page .aui-story__portrait{margin:0}.os-page .aui-story__portrait .aui-toy{height:auto;aspect-ratio:4/5}
.os-page .aui-story__portrait figcaption{margin-top:10px;font-size:15px;color:var(--aui-c-text-muted)}
.os-page blockquote{font-family:var(--aui-font-display);font-size:clamp(26px,2.8cqi,36px);line-height:1.12;letter-spacing:-.03em;font-weight:700}
.os-page .aui-prose{font-size:18px;line-height:1.6}
.os-help{padding:90px var(--os-pad);display:grid;gap:30px}
.os-help__head{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:10px 30px}
.os-help h2{font-size:clamp(38px,4.4cqi,62px);line-height:1}
.os-help__head p{font-size:19px}
.os-tickets{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}
.os-ticket{--t:var(--aui-c-accent);--tf:var(--aui-c-accent-fg);all:unset;box-sizing:border-box;width:100%;cursor:pointer;display:grid;gap:6px;padding:26px 28px 24px;background:var(--aui-c-surface);color:var(--aui-c-text);border:3px solid var(--t);border-inline-start:16px solid var(--t);position:relative;box-shadow:0 8px 0 oklch(from var(--t) calc(l*.75) c h);transition:translate .14s,box-shadow .14s}
.os-ticket::after{content:"";position:absolute;right:-15px;top:50%;width:26px;height:26px;margin-top:-13px;border-radius:50%;background:var(--aui-c-canvas);border:3px solid var(--t)}
.os-ticket b{font-family:var(--aui-font-display);font-size:26px;letter-spacing:-.03em;line-height:1.1}
.os-ticket span{font-size:18px}
.os-ticket small{font-size:15px;font-weight:700}
.os-ticket[aria-pressed="true"]{background:var(--t);color:var(--tf);translate:0 6px;box-shadow:0 2px 0 oklch(from var(--t) calc(l*.75) c h)}
.os-ticket:disabled{cursor:not-allowed;--t:var(--aui-c-border-strong);color:var(--aui-c-text-muted);box-shadow:none}
.os-ticket:focus-visible{outline:4px solid var(--aui-c-focus-ring);outline-offset:4px}
.os-helpform{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto;gap:16px;align-items:end;max-width:1000px}
.os-faq{padding:0 var(--os-pad) 80px;max-width:1000px}
.os-faq .aui-faq{padding:0}
.os-faq .aui-accordion{display:grid;gap:10px}
.os-faq .aui-disclosure{--ink:var(--aui-c-brand);--fg:var(--aui-c-brand-fg);border:0;border-radius:8px;background:var(--ink);color:var(--fg);padding-inline:22px;background-image:linear-gradient(90deg,transparent 14px,color-mix(in oklab,white 50%,transparent) 14px 18px,transparent 18px calc(100% - 18px),color-mix(in oklab,white 50%,transparent) calc(100% - 18px) calc(100% - 14px),transparent calc(100% - 14px))}
.os-faq .aui-disclosure:nth-child(2){--ink:var(--aui-c-text);--fg:var(--aui-c-text-inverse)}
.os-faq .aui-disclosure:nth-child(3){--ink:var(--aui-c-accent);--fg:var(--aui-c-accent-fg)}
.os-faq .aui-disclosure *{color:inherit}
.os-faq .aui-disclosure__icon,.os-faq .aui-disclosure__icon *{color:var(--aui-c-text)}
.os-faq .aui-disclosure__btn{font-size:20px;font-weight:700;min-height:64px}
.os-faq .aui-disclosure__body{font-size:18px;padding-bottom:18px}
.os-foot{padding:40px var(--os-pad) 30px;background:var(--aui-c-surface)}
.os-plank{display:flex;align-items:flex-end;gap:6px;border-bottom:18px solid var(--aui-c-text);padding:0 10px;overflow:hidden}
.os-spines{display:flex;align-items:flex-end;gap:6px;flex:none}
.os-spines--more{flex:1;min-width:0;overflow:hidden}
.os-spines--more i{flex:none;border-radius:4px 4px 0 0;background:var(--ink);opacity:.5;box-shadow:inset -5px 0 0 color-mix(in oklab,black 16%,transparent)}
.os-spines a{flex:none;width:56px;display:flex;align-items:center;justify-content:center;writing-mode:vertical-rl;rotate:180deg;border-radius:0 0 5px 5px;background:var(--ink);color:var(--fg);font-weight:750;font-size:17px;text-decoration:none;box-shadow:inset 7px 0 0 color-mix(in oklab,black 16%,transparent)}
.os-spines a:hover{translate:0 6px}
.os-spines a:focus-visible{outline:4px solid var(--aui-c-focus-ring);outline-offset:3px}
.os-foot__base{display:flex;flex-wrap:wrap;align-items:center;gap:12px 30px;padding-top:20px}
.os-foot__base .aui-legalbar{margin-inline-start:auto}
@container aui-root (max-width:1000px){.os-helpform{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.os-helpform .aui-btn{grid-column:1/-1;justify-self:start}}
@container aui-root (max-width:760px){
 .os{--os-pad:18px}
 .os-top{padding:14px var(--os-pad);gap:14px}.os-top nav{display:none}.os-top .aui-btn{margin-inline-start:auto}
 .os-first{grid-template-columns:minmax(0,1fr);grid-template-areas:"hero" "amounts" "shelf" "form";gap:0}
 .os-give{display:contents}
 .os-amounts{grid-area:amounts;padding:0 var(--os-pad) 18px}
 .os-form{grid-area:form;display:contents}
 .os-form>*{margin-inline:var(--os-pad)}
 .os-form .aui-field,.os-form .os-fine{grid-column:1;margin-top:14px}
 .os-givekey{position:sticky;bottom:calc(10px + var(--tpl-bar-room,0px));z-index:3;margin-block:14px 26px;width:auto!important}
 .os-hero{padding:16px var(--os-pad) 22px}
 .os h1{font-size:54px}
 .os-hero p{font-size:19px}
 .os-give .aui-donate__grid{grid-template-columns:repeat(2,minmax(0,1fr))}
 .os-give .aui-slot{min-height:64px;font-size:26px}
 .os-shelf{height:180px;gap:4px}
 .os-shelf i{scale:.7 1;margin-inline:-6px}
 .os-impact{padding:60px var(--os-pad)}
 .os-impact ol{grid-template-columns:minmax(0,1fr);gap:46px}
 .os-pile{min-height:0}
 .os-story{padding:30px 10px 60px}
 .os-page{padding:24px 18px;rotate:0deg}
 .os-page .aui-story{grid-template-columns:minmax(0,1fr);gap:24px}
 .os-help{padding:60px var(--os-pad)}
 .os-tickets{grid-template-columns:minmax(0,1fr);gap:18px}
 .os-helpform{grid-template-columns:minmax(0,1fr)}
 .os-helpform .aui-btn{width:100%}
 .os-faq{padding:0 var(--os-pad) 56px}
 .os-spines a{width:46px;font-size:15px}
 .os-foot__base .aui-legalbar{margin-inline-start:0}
}
`}</style>
    </div>
  );
}
export { NgoDonation };

// ── template metadata (not copied into exported starters) ──
export const meta: TemplateMeta = {
  slug: 'ngo-donation',
  name: 'NGO donation campaign',
  description: 'A charity page where your money is books: thirty books for a school with none, a shelf that fills as you press an amount, once or monthly giving, what one, three and ten books do as piles, one school on one page, three ways to help as tickets, and questions and links as book spines.',
  tags: ['business', 'education'],
  recommendedPalettes: ['emerald-coral-sand', 'sundarbans-mangrove', 'quiet-stone-green'],
  stylePack: 'press-it',
  sections: ['Header', 'Hero', 'Progress', 'Donate', 'Impact', 'Story', 'Volunteer', 'FAQ', 'Footer'],
  lang: 'en',
  layout: 'page',
  theme: { typography: { display: '"Bricolage Grotesque Variable", system-ui, sans-serif', body: '"Bricolage Grotesque Variable", system-ui, sans-serif', ui: '"Bricolage Grotesque Variable", system-ui, sans-serif', displayWeight: 800, displayTracking: -0.045, bodyWeight: 450 } },
  ...usage('ngo-donation'),
};
