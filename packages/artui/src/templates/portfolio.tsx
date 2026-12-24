// "Mara Quill": postcards thrown on a table. One illustrator's portfolio where every piece of work is a card you pick up:
// the first screen is the table, the featured cards turn over to show their story, the prices are one menu card, the
// process is stamps on an envelope, and the contact form is the envelope. Mara Quill and every project are made-up demo content.
import { useState, type ReactNode } from 'react';
import * as A from '../index';
import { Apple, Bike, Brush, Coffee, Fish, Headphones, Map as MapIcon, Moon, Music, Package, Pencil, Radio, Rocket, Send, Ship, Sofa, Sparkles, TramFront, Trees, Wine } from '@tarunno/articon/react';
import { DemoNotice, Toy, type ToyPart, type ToyProps } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

type Ground = NonNullable<ToyProps['ground']>;
interface Card { title: string; ground: Ground; parts: ToyPart[]; story?: string; kind?: string }
const TABLE: Card[] = [
  { title: 'Tide tables, 2025', ground: 'sky', parts: [{ icon: Ship, ink: 'accent2', size: 66 }], story: 'A harbour office wanted tide tables people would pin up at home. I drew one boat from the bay for every week, and the tables sold out at the fish market.' },
  { title: 'Labels for Nine Beans', ground: 'accent2', parts: [{ icon: Coffee, ink: 'brand', size: 58 }], story: 'Nine Beans roasts in a garage. Every bag now has a cup drawn for the farm it came from, and the farmers chose its colours.' },
  { title: 'The lazy catalogue', ground: 'mint', parts: [{ icon: Sofa, ink: 'accent', size: 66, y: 52 }], story: 'A furniture shop wanted a catalogue nobody had to read. Each chair got one picture and one sentence about sitting down.' },
  { title: 'Bedtime, a picture book', ground: 'accent', parts: [{ icon: Moon, ink: 'accent2', size: 34, x: 74, y: 28, shade: false }, { icon: Trees, ink: 'surface', size: 62, x: 42, y: 52 }] },
];
const WORK: Card[] = [
  { title: 'Kiln Radio', kind: 'A station’s mark', ground: 'text', parts: [{ icon: Radio, ink: 'accent', size: 60 }] },
  { title: 'Field Atlas', kind: 'Maps for a walking guide', ground: 'mint', parts: [{ icon: MapIcon, ink: 'brand', size: 62, tilt: -6 }] },
  { title: 'Sundial Bikes', kind: 'Frame decals', ground: 'accent2', parts: [{ icon: Bike, ink: 'text', size: 70 }] },
  { title: 'Low Light Festival', kind: 'Posters, three nights', ground: 'brand', parts: [{ icon: Music, ink: 'accent2', size: 56 }, { icon: Sparkles, ink: 'surface', size: 22, x: 76, y: 26, shade: false }] },
  { title: 'Tidewater Museum', kind: 'Signs for the fish hall', ground: 'sky', parts: [{ icon: Fish, ink: 'accent', size: 66, tilt: 8 }] },
  { title: 'Oat & Ember', kind: 'Boxes for a bakery', ground: 'pink', parts: [{ icon: Package, ink: 'brand', size: 60 }] },
  { title: 'Night tram', kind: 'A poster for the city', ground: 'soft', parts: [{ icon: TramFront, ink: 'text', size: 62 }] },
  { title: 'Orchard cider', kind: 'Bottle labels', ground: 'accent', parts: [{ icon: Apple, ink: 'brand', size: 50, x: 38 }, { icon: Wine, ink: 'surface', size: 46, x: 66, y: 46 }] },
  { title: 'A rocket for a school', kind: 'A mural, six metres', ground: 'canvas', parts: [{ icon: Rocket, ink: 'brand', size: 64, tilt: 18 }] },
];
const PRICES = [['A mark and the rules for it', 'from $4,000'], ['A label, drawn and ready to print', 'from $1,200'], ['A poster', '$800'], ['A picture book, 32 pages', 'from $9,000'], ['A wall, per square metre', '$140']];
const STAMPS: [typeof Send, string, string][] = [[Headphones, 'Listen', 'We talk for an hour. I ask what the thing is for, and who will hold it.'], [Pencil, 'Sketch', 'Three small pencil drawings in a week. You pick one, or none.'], [Brush, 'Draw', 'The real drawing, in colour, with one round of changes.'], [Send, 'Post', 'Print files, and one copy on paper, posted to you.']];

const Postcard = ({ c, className, children }: { c: Card; className?: string; children?: ReactNode }) => (
  <span className={'mq-card' + (className ? ' ' + className : '')}><Toy ground={c.ground} parts={c.parts} />{children ?? <span className="mq-card__t">{c.title}</span>}</span>
);

export default function Portfolio() {
  const [front, setFront] = useState(3);
  const [turned, setTurned] = useState<number | null>(null);
  const [posted, setPosted] = useState(false);
  return (
    <div className="mq">
      <DemoNotice />
      <main id="top">
        <section className="mq-table" data-section="hero" aria-labelledby="mq-h">
          <div className="mq-head">
            <h1 id="mq-h">Mara<br />Quill</h1>
            <div><p>I draw for books, bottles and the backs of trucks. Pick a card. They all come with a story.</p>
              <nav aria-label="Main"><a href="#featured">Stories</a><a href="#services">Prices</a><a href="#contact">Write to me</a></nav></div>
          </div>
          <ul className="mq-pile" aria-label="Four cards on the table">
            {TABLE.map((c, i) => <li key={c.title} className={'mq-at' + (i + 1)} data-front={front === i || undefined}>
              <button type="button" aria-pressed={front === i} onClick={() => setFront(i)}><Postcard c={c} /><A.VisuallyHidden>, bring it to the front</A.VisuallyHidden></button>
            </li>)}
          </ul>
        </section>

        <section className="mq-feat" id="featured" data-section="featured" aria-labelledby="mq-f">
          <h2 id="mq-f">Turn a card over</h2>
          <ul>{TABLE.slice(0, 3).map((c, i) => (
            <li key={c.title}>
              <button type="button" className="mq-flip" aria-pressed={turned === i} onClick={() => setTurned(turned === i ? null : i)}>
                <span className="mq-flip__in">
                  <Postcard c={c} className="mq-face" />
                  <span className="mq-back"><span className="mq-back__story">{c.story}</span><span className="mq-back__to" aria-hidden="true"><i /><i /><i /></span><span className="mq-back__stamp" aria-hidden="true"><Sparkles variant="solid" size={26} /></span></span>
                </span>
                <A.VisuallyHidden>{turned === i ? ', showing the story' : ', turn it over for the story'}</A.VisuallyHidden>
              </button>
            </li>))}</ul>
        </section>

        <section className="mq-work" id="work" data-section="work" aria-labelledby="mq-w">
          <h2 id="mq-w">Nine more, from the last two years</h2>
          <ul>{WORK.map((c) => <li key={c.title}><a href="#contact"><Postcard c={c}><span className="mq-card__t">{c.title}<small>{c.kind}</small></span></Postcard></a></li>)}</ul>
        </section>

        <section className="mq-menu" id="services" data-section="services" aria-labelledby="mq-m">
          <div className="mq-menu__card">
            <h2 id="mq-m">Prices</h2>
            <p className="mq-menu__sub">Drawn by one person, by hand, in this order.</p>
            <dl>{PRICES.map(([w, p]) => <div key={w}><dt>{w}</dt><dd>{p}</dd></div>)}</dl>
            <p className="mq-menu__sub">Prices are demo values. Half when we start, half when it’s posted.</p>
          </div>
        </section>

        <section className="mq-steps" id="process" data-section="process" aria-labelledby="mq-p">
          <div className="mq-env" aria-hidden="true">
            <div className="mq-env__stamps">{STAMPS.map(([I, t], i) => <span key={t} className="mq-stamp" data-n={i + 1}><I variant="solid" size={34} /><b>{t}</b></span>)}</div>
            <span className="mq-env__lines"><i /><i /><i /></span>
          </div>
          <div>
            <h2 id="mq-p">Four stamps, and it’s on its way</h2>
            <ol>{STAMPS.map(([, t, d], i) => <li key={t}><b>{i + 1}. {t}</b> {d}</li>)}</ol>
          </div>
        </section>

        <section className="mq-post" id="contact" data-section="contact" aria-labelledby="mq-c">
          <h2 id="mq-c">Write to me</h2>
          {posted
            ? <div className="mq-letter" role="status"><Send variant="solid" size={56} /><p><b>Posted.</b> I read every card on Monday morning and answer by Wednesday.</p><A.Button variant="outline" tone="neutral" onClick={() => setPosted(false)}>Write another</A.Button></div>
            : <form className="mq-letter" onSubmit={(e) => { e.preventDefault(); setPosted(true); }}>
                <div className="mq-letter__to"><A.TextField label="Your name" autoComplete="name" required /><A.EmailField label="Your email" autoComplete="email" required /></div>
                <A.ChoiceChips label="What is it for?" options={[{ value: 'book', label: 'A book' }, { value: 'bottle', label: 'A bottle' }, { value: 'poster', label: 'A poster' }, { value: 'wall', label: 'A wall' }]} defaultValue="book" />
                <A.Textarea label="What should I draw?" autoGrow />
                <span className="mq-letter__stamp" aria-hidden="true"><Sparkles variant="solid" size={30} /></span>
                <A.Button type="submit" size="xl" iconEnd={Send}>Post it</A.Button>
              </form>}
        </section>
      </main>
      <footer className="mq-foot" data-section="footer"><b>Mara Quill</b><span>Every project here is made up for this page.</span><a href="#contact">hello@maraquill.example</a></footer>
      <style>{`
.mq{overflow:clip}
.mq h1,.mq h2{font-family:var(--aui-font-display);font-weight:700;letter-spacing:-.04em;margin:0}
.mq p{margin:0}
.mq-table{background:var(--aui-c-brand);color:var(--aui-c-brand-fg);min-height:calc(480px + 22cqi);position:relative;overflow:hidden;padding-bottom:40px}
.mq-head{padding:34px 44px;display:flex;justify-content:space-between;align-items:flex-start;gap:30px}
.mq h1{font-size:clamp(64px,10cqi,150px);line-height:.84}
.mq-head p{font-size:20px;line-height:1.4;max-width:27ch;padding-top:12px}
.mq-head nav{display:flex;flex-wrap:wrap;gap:4px 22px;margin-top:18px}.mq-head nav a{color:inherit;font-weight:650;min-height:44px;display:inline-flex;align-items:center}
.mq-card{display:block;padding:12px 12px 14px;background:var(--aui-c-surface-elevated);color:var(--aui-c-text);border-radius:6px;box-shadow:0 6px 0 color-mix(in oklab,var(--aui-c-surface-elevated) 70%,var(--aui-c-text));font-size:17px;font-weight:600;text-align:start}
.mq-card .aui-toy{height:auto;aspect-ratio:4/3;margin-bottom:10px;border-radius:3px}
.mq-card__t{display:grid;gap:2px}.mq-card__t small{font-size:15px;font-weight:450;color:var(--aui-c-text-muted)}
.mq-pile{list-style:none;margin:0;padding:0}
.mq-pile li{position:absolute;width:min(340px,26%);transition:translate .2s cubic-bezier(.3,1.5,.5,1)}
.mq-pile button{all:unset;display:block;width:100%;cursor:pointer;border-radius:6px}
.mq-pile button:focus-visible{outline:3px solid var(--aui-c-brand-fg);outline-offset:4px}
.mq-pile li[data-front]{z-index:3;translate:0 -14px}
.mq-at1{left:4%;top:330px;rotate:-7deg}.mq-at2{left:27%;top:400px;rotate:4deg}.mq-at3{left:51%;top:320px;rotate:-3deg}.mq-at4{left:71%;top:410px;rotate:6deg}
.mq-feat{padding:100px 44px 90px}
.mq-feat h2,.mq-work h2,.mq-post h2,.mq-steps h2{font-size:clamp(40px,5cqi,72px);line-height:.95}
.mq-feat ul{list-style:none;margin:48px 0 0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:34px}
.mq-feat li:nth-child(1){rotate:-2deg}.mq-feat li:nth-child(2){rotate:1.5deg;margin-top:26px}.mq-feat li:nth-child(3){rotate:-1deg}
.mq-flip{all:unset;display:block;width:100%;cursor:pointer;perspective:1400px;border-radius:6px}
.mq-flip:focus-visible{outline:3px solid var(--aui-c-text);outline-offset:6px}
.mq-flip__in{display:grid;transform-style:preserve-3d;transition:rotate .6s cubic-bezier(.3,1.25,.5,1)}
.mq-flip[aria-pressed='true'] .mq-flip__in{rotate:y 180deg}
.mq-face,.mq-back{grid-area:1/1;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.mq-back{rotate:y 180deg;display:grid;grid-template-columns:minmax(0,1.8fr) minmax(0,1fr);grid-template-rows:auto 1fr;gap:18px;padding:22px;background:var(--aui-c-surface-elevated);color:var(--aui-c-text);border-radius:6px;box-shadow:0 6px 0 color-mix(in oklab,var(--aui-c-surface-elevated) 70%,var(--aui-c-text))}
.mq-back__story{grid-row:1/span 2;font-family:var(--aui-font-display);font-size:19px;line-height:1.45;font-style:italic;padding-inline-end:18px;border-inline-end:2px solid var(--aui-c-border-strong)}
.mq-back__stamp{justify-self:end;display:grid;place-items:center;width:64px;height:76px;background:var(--aui-c-brand);color:var(--aui-c-brand-fg);--p:radial-gradient(circle 4px at 5px 5px,transparent 96%,black) -5px -5px/10px 10px round,linear-gradient(black 0 0) 5px 5px/calc(100% - 10px) calc(100% - 10px) no-repeat;mask:var(--p);-webkit-mask:var(--p)}
.mq-back__to{grid-column:2;display:grid;align-content:end;gap:22px;padding-bottom:14px}.mq-back__to i{display:block;height:2px;background:var(--aui-c-border-strong)}
@media (prefers-reduced-motion:reduce){.mq-flip__in,.mq-pile li{transition:none}}
.mq-work{padding:30px 44px 110px}
.mq-work ul{list-style:none;margin:48px 0 0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:40px 34px}
.mq-work li{rotate:calc(var(--r,0) * 1deg)}.mq-work li:nth-child(3n+1){--r:-2}.mq-work li:nth-child(3n+2){--r:1.5;margin-top:24px}.mq-work li:nth-child(3n){--r:-.5;margin-top:-8px}.mq-work li:nth-child(4){--r:2}.mq-work li:nth-child(8){--r:-2.5}
.mq-work a{display:block;color:inherit;text-decoration:none;border-radius:6px;transition:translate .16s}
.mq-work a:hover{translate:0 -5px}.mq-work a:focus-visible{outline:3px solid var(--aui-c-text);outline-offset:6px}
.mq-menu{background:var(--aui-c-brand);padding:100px 44px}
.mq-menu__card{max-width:720px;margin:0 auto;rotate:-1.5deg;padding:46px 54px 40px;background:var(--aui-c-surface-elevated);color:var(--aui-c-text);border-radius:6px;box-shadow:0 8px 0 oklch(from var(--aui-c-brand) calc(l*.62) c h)}
.mq-menu h2{font-size:clamp(52px,6cqi,84px);text-align:center;line-height:1}
.mq-menu__sub{text-align:center;color:var(--aui-c-text-muted);font-size:17px;margin:10px 0 26px!important}
.mq-menu dl{margin:0;display:grid;gap:4px}
.mq-menu dl div{display:flex;align-items:baseline;gap:12px;min-height:52px;font-size:20px}
.mq-menu dt{font-family:var(--aui-font-display);font-weight:600}
.mq-menu dd{margin:0;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
.mq-menu dl div::after{content:"";order:1;flex:1;border-bottom:3px dotted var(--aui-c-border-strong);translate:0 -6px}.mq-menu dd{order:2}
.mq-menu dl+.mq-menu__sub{margin:26px 0 0!important}
.mq-steps{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:56px;align-items:center;padding:110px 44px}
.mq-env{position:relative;aspect-ratio:3/2;rotate:2deg;border-radius:8px;background:linear-gradient(to top right,transparent calc(50% - 1.5px),var(--aui-c-border-strong) calc(50% - 1.5px) calc(50% + 1.5px),transparent calc(50% + 1.5px)) 0 0/50% 55% no-repeat,linear-gradient(to top left,transparent calc(50% - 1.5px),var(--aui-c-border-strong) calc(50% - 1.5px) calc(50% + 1.5px),transparent calc(50% + 1.5px)) 100% 0/50% 55% no-repeat,var(--aui-c-surface-elevated);box-shadow:0 8px 0 var(--aui-c-border-strong)}
.mq-env__stamps{position:absolute;right:5%;top:7%;display:grid;grid-template-columns:repeat(2,auto);gap:10px}
.mq-stamp{display:grid;place-items:center;gap:4px;width:96px;height:112px;padding:10px;background:var(--aui-c-brand);color:var(--aui-c-brand-fg);font-size:15px;--p:radial-gradient(circle 4px at 5px 5px,transparent 96%,black) -5px -5px/10px 10px round,linear-gradient(black 0 0) 5px 5px/calc(100% - 10px) calc(100% - 10px) no-repeat;mask:var(--p);-webkit-mask:var(--p)}
.mq-stamp:nth-child(2){background:var(--aui-c-accent);color:var(--aui-c-accent-fg);rotate:4deg}.mq-stamp:nth-child(3){background:var(--aui-c-accent2);color:var(--aui-c-accent2-fg);rotate:-3deg}.mq-stamp:nth-child(4){background:var(--aui-c-text);color:var(--aui-c-text-inverse);rotate:2deg}
.mq-env__lines{position:absolute;left:12%;bottom:16%;width:46%;display:grid;gap:22px}.mq-env__lines i{display:block;height:3px;background:var(--aui-c-border-strong)}
.mq-steps ol{list-style:none;margin:28px 0 0;padding:0;display:grid;gap:18px;font-size:19px;line-height:1.5}
.mq-steps ol b{font-family:var(--aui-font-display);font-size:22px}
.mq-post{padding:20px 44px 110px;display:grid;justify-items:center;gap:34px}
.mq-letter{position:relative;width:min(100%,820px);display:grid;gap:22px;padding:44px 48px 40px;background:var(--aui-c-surface-elevated);border-radius:8px;box-shadow:0 8px 0 var(--aui-c-border-strong),inset 0 0 0 2px var(--aui-c-border-strong);rotate:-1deg}
.mq-letter__to{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;max-width:calc(100% - 100px)}
.mq-letter__stamp{position:absolute;right:34px;top:30px;display:grid;place-items:center;width:70px;height:84px;background:var(--aui-c-accent);color:var(--aui-c-accent-fg);--p:radial-gradient(circle 4px at 5px 5px,transparent 96%,black) -5px -5px/10px 10px round,linear-gradient(black 0 0) 5px 5px/calc(100% - 10px) calc(100% - 10px) no-repeat;mask:var(--p);-webkit-mask:var(--p)}
.mq-letter .aui-btn{justify-self:start}
.mq-letter[role='status']{justify-items:start;font-size:20px}.mq-letter[role='status']>svg{color:var(--aui-c-brand)}
.mq-foot{display:flex;flex-wrap:wrap;gap:10px 26px;align-items:center;padding:26px 44px;background:var(--aui-c-brand);color:var(--aui-c-brand-fg);font-size:16px}
.mq-foot b{font-family:var(--aui-font-display);font-size:26px}.mq-foot span{flex:1}.mq-foot a{color:inherit;font-weight:650;min-height:44px;display:inline-flex;align-items:center}
@container aui-root (max-width:760px){
 .mq-table{min-height:0;padding-bottom:56px}
 .mq-head{flex-direction:column;padding:22px 20px;gap:10px}.mq h1{font-size:76px}.mq-head p{font-size:18px}
 .mq-pile{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));padding:10px 16px 0}.mq-pile li{position:relative;width:auto;inset:auto}.mq-card{font-size:15px}
 .mq-at1{rotate:-5deg}.mq-at2{rotate:4deg;margin:36px 0 0 -18px}.mq-at3{rotate:-3deg;margin-top:-4px}.mq-at4{rotate:5deg;margin:24px 0 0 -18px}
 .mq-feat{padding:64px 18px 50px}.mq-feat ul{grid-template-columns:minmax(0,1fr);gap:30px;margin-top:30px}.mq-feat li:nth-child(2){margin-top:0}
 .mq-back{grid-template-columns:minmax(0,1fr) 72px;padding:18px;gap:14px}.mq-back__story{font-size:17px;padding-inline-end:12px}.mq-back__to{display:none}.mq-back__stamp{width:56px;height:66px}
 .mq-work{padding:20px 18px 70px}.mq-work ul{grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 14px;margin-top:30px}
 .mq-work li:nth-child(3n+2),.mq-work li:nth-child(3n){margin-top:0}.mq-work li:nth-child(even){margin-top:22px}
 .mq-work .mq-card{padding:8px 8px 10px}.mq-card__t small{font-size:13.5px}
 .mq-menu{padding:64px 14px}.mq-menu__card{padding:30px 20px 26px;rotate:-1deg}.mq-menu dl{gap:0}.mq-menu dl div{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;font-size:17px;padding-block:10px;border-bottom:3px dotted var(--aui-c-border-strong)}.mq-menu dl div::after{content:none}
 .mq-steps{grid-template-columns:minmax(0,1fr);padding:70px 18px;gap:34px}
 .mq-stamp{width:70px;height:84px;font-size:13px;padding:6px}.mq-stamp svg{width:26px;height:26px}
 .mq-post{padding:10px 14px 70px}.mq-letter{padding:28px 18px 26px}.mq-letter__to{grid-template-columns:minmax(0,1fr);max-width:calc(100% - 70px)}.mq-letter__stamp{width:52px;height:62px;right:16px;top:18px}
 .mq-letter .aui-btn{justify-self:stretch}
 .mq-foot{padding:22px 18px}
}
`}</style>
    </div>
  );
}
export { Portfolio };

// ── template metadata (not copied into exported starters) ──
export const meta: TemplateMeta = {
  slug: 'portfolio',
  name: 'Personal portfolio',
  description: 'An illustrator’s portfolio as postcards on a table: four cards to pick from, featured cards that turn over to show their story, nine more cards in loose rows, a price list on one menu card, the process as stamps on an envelope, and an envelope to write in.',
  tags: ['personal'],
  recommendedPalettes: ['cherry-sky-cream', 'persimmon-wasabi-pop', 'gallery-mono-yellow'],
  stylePack: 'press-it',
  sections: ['Hero', 'Featured', 'Work', 'Services', 'Process', 'Contact', 'Footer'],
  lang: 'en',
  layout: 'page',
  theme: { typography: { display: '"Fraunces Variable", Georgia, serif', body: '"Instrument Sans Variable", system-ui, sans-serif', ui: '"Instrument Sans Variable", system-ui, sans-serif', displayWeight: 700, displayTracking: -0.04, bodyWeight: 450 } },
  ...usage('portfolio'),
};
