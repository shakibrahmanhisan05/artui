// "The Long Field": a real front page. A monthly about land, set in black and white with one red for what is new today:
// a masthead with rules, one enormous headline over columns of unequal widths, a long read at 19 to 21 px (you pick)
// with a drop cap, a picture across and a quote that breaks the column, a cut-out coupon for the letter and the
// masthead again, small. "The Long Field", its writers and its stories are made-up demo content.
import { useState, type CSSProperties } from 'react';
import * as A from '../index';
import { House, Sun, Trees } from '@tarunno/articon/react';
import { DemoNotice, Toy } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

const SECTIONS = ['Fields', 'Water', 'Orchards', 'Letters', 'Archive'];
const NEW = ['What the frost took from the orchard', 'A tractor with a name', 'Letters: you were wrong about nettles'];
const BRIEFS = [
  { s: 'Water', t: 'Ten ponds worth walking to before the ice', d: 'Chosen by readers, checked by our walker, who fell in at number six.' },
  { s: 'Money', t: 'The price of hay, explained slowly', d: 'Why a wet June costs you in February.' },
  { s: 'Letters', t: 'On the correct way to close a gate', d: 'A dispute that has run for four issues.' },
];

export default function Editorial() {
  const [size, setSize] = useState('20');
  const [joined, setJoined] = useState(false);
  return (
    <div className="lf">
      <DemoNotice />
      <header className="lf-mast" data-section="masthead">
        <div className="lf-mast__top"><span>Letters about land, monthly</span><a href="#top" className="lf-name">The Long Field</a><span>December, no. 41</span></div>
        <div className="lf-mast__nav">
          <nav aria-label="Sections">{SECTIONS.map((s) => <a key={s} href="#lead">{s}</a>)}</nav>
          <A.Button size="sm" variant="outline" tone="neutral" href="#newsletter">Get the letter</A.Button>
        </div>
      </header>
      <main id="top">
        <section className="lf-lead" id="lead" data-section="lead-stories" aria-labelledby="lf-h">
          <h1 id="lf-h">Who owns the last hedge?</h1>
          <div className="lf-cols">
            <div className="lf-col">
              <p className="lf-kicker">Boundaries · by Hannah Corrie</p>
              <p className="lf-drop">A surveyor has spent eight months walking one hedge between two farms. His report runs to eleven pages, and most of it is about birds.</p>
              <p>The two brothers who asked for it have not spoken since the spring. Each has read the last page aloud to visitors. Neither will say which side it favours.</p>
              <a href="#story" className="lf-more">Read the whole story</a>
            </div>
            <div className="lf-col">
              <figure><Toy ground="surface" sky={78} parts={[{ icon: Trees, ink: 'text', size: 84, y: 50 }]} label="Three dark trees on a field" /><figcaption>The hedge in question, seen from the wrong side.</figcaption></figure>
              <h2><a href="#story">A school that keeps bees on its roof</a></h2>
              <p>Forty children, two hives and a head teacher who now knows more about queens than she meant to.</p>
            </div>
            <div className="lf-col">
              <span className="lf-new">New today</span>
              <ol className="lf-list">{NEW.map((t) => <li key={t}><a href="#story">{t}</a></li>)}</ol>
              <p className="lf-kicker lf-kicker--rule">Also inside</p>
              <ol className="lf-list lf-list--small"><li><a href="#story">A field guide to puddles</a></li><li><a href="#story">The last letterbox on the hill road</a></li></ol>
            </div>
          </div>
          <div className="lf-briefs">
            {BRIEFS.map((b) => <article key={b.t}><p className="lf-kicker">{b.s}</p><h3><a href="#story">{b.t}</a></h3><p>{b.d}</p></article>)}
          </div>
        </section>

        <article className="lf-story" id="story" data-section="article" aria-labelledby="lf-a" style={{ '--lf-size': `${size}px` } as CSSProperties}>
          <header className="lf-story__head">
            <p className="lf-kicker">Boundaries</p>
            <h2 id="lf-a">Four hundred metres of hawthorn</h2>
            <p className="lf-dek">Two brothers, one very old hedge and a surveyor who counted birds instead of taking sides.</p>
            <div className="lf-story__meta">
              <A.AuthorByline name="Hannah Corrie" avatar={<A.Avatar name="Hannah Corrie" size="sm" />} />
              <span>December 2026 · 9 min read</span>
              <A.SegmentedControl label="Reading size" showLabel size="sm" value={size} onValueChange={setSize} options={[{ value: '19', label: '19 px' }, { value: '20', label: '20 px' }, { value: '21', label: '21 px' }]} />
            </div>
          </header>
          <div className="lf-body">
            <p className="lf-drop">Two brothers have not spoken since the spring. Between their farms stands four hundred metres of hawthorn, older than either house, and since April a surveyor has been walking it with a tape measure and no opinion.</p>
            <p>The hedge was planted, as far as anyone can tell, to keep cattle out of a lane that no longer exists. It has outlived the lane, the cattle and three owners of each farm. What it has not outlived is the question of whose side it is on.</p>
            <p>Old hedges are hard to own. A boundary may run along the ditch, or the bank, or a line drawn with a thick pencil in a year nobody remembers.<A.FootnoteRef n={1} /> The brothers’ deeds disagree by about the width of a hand.</p>
            <figure className="lf-across">
              <Toy ground="surface" sky={70} ratio="21 / 8" parts={[{ icon: House, ink: 'text', size: 34, x: 14, y: 56 }, { icon: Trees, ink: 'text', size: 52, x: 38, y: 52 }, { icon: Trees, ink: 'text', size: 44, x: 58, y: 55 }, { icon: Trees, ink: 'text', size: 50, x: 76, y: 52 }, { icon: Sun, ink: 'surface', size: 18, x: 90, y: 20 }]} label="A farmhouse and a long line of dark hedge trees under a low sun" />
              <figcaption>The hedge from the lane end, in December. A drawing for the demo.</figcaption>
            </figure>
            <p>On the east side, Tom wants to cut it back to let a wider tractor through. On the west, Peter wants it laid the old way, which takes a winter and someone who knows how. Neither will let the other touch it.</p>
            <A.PullQuote cite="The surveyor, in his report (fictional)">A hedge is the only fence that grows back thicker when you argue about it.</A.PullQuote>
            <p>The surveyor’s report runs to eleven pages. Most of it is about birds. He counted wrens, a pair of bullfinches and what he thinks was a dormouse nest, and he wrote, in a sentence both brothers have now read aloud to visitors, that the hedge belongs to whoever is willing to look after it.<A.FootnoteRef n={2} /></p>
            <p>Nobody has cut anything yet. In November someone left a billhook and a pair of gloves at the gate in the middle. Both brothers deny it.<span className="lf-end" aria-hidden="true" /></p>
            <A.Footnotes notes={['Deeds and boundaries work differently in every country. This story is made up for the demo.', 'The report, the brothers and the dormouse are fictional.']} />
            <p className="lf-author">Hannah Corrie writes the boundaries column. She has never owned a hedge.</p>
          </div>
        </article>

        <section className="lf-letter" id="newsletter" data-section="newsletter" aria-labelledby="lf-n">
          <div className="lf-coupon">
            <p className="lf-cut" aria-hidden="true">Cut along the line</p>
            <h2 id="lf-n">The Sunday field letter</h2>
            <p>One long read and three short links, every Sunday morning. Free, and no tracking.</p>
            {joined
              ? <p className="lf-joined" role="status">You are on the list. This is a demo, so nothing was sent.</p>
              : <form onSubmit={(e) => { e.preventDefault(); setJoined(true); }}><A.EmailField label="Your email" autoComplete="email" required /><A.Button type="submit" size="lg" tone="neutral">Send me the letter</A.Button></form>}
          </div>
        </section>
      </main>
      <footer className="lf-foot" data-section="footer">
        <div className="lf-mast__top"><span>Letters about land, monthly</span><b className="lf-name">The Long Field</b><span>Since no. 1</span></div>
        <nav aria-label="Footer">{SECTIONS.map((s) => <a key={s} href="#lead">{s}</a>)}<a href="#">Corrections</a></nav>
        <A.LegalBar owner="The Long Field Cooperative (demo)" links={[{ label: 'Privacy', href: '#' }]} />
      </footer>
      <style>{`
.lf{padding:0 40px;overflow:clip}
.lf h1,.lf h2,.lf h3{margin:0;font-family:var(--aui-font-display);font-weight:700}
.lf p{margin:0}
.lf a{color:inherit}
.lf-mast{padding-top:22px}
.lf-mast__top{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:20px;font-size:16px;padding-bottom:14px;border-bottom:5px solid}
.lf-mast__top span:last-child{text-align:end}
.lf-name{font-family:var(--aui-font-display);font-size:40px;font-weight:700;letter-spacing:-.03em;text-decoration:none;font-style:italic}
.lf-mast__nav{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:8px 0;border-bottom:2px solid}
.lf-mast__nav nav{display:flex;flex-wrap:wrap;gap:4px 26px;font-size:16px}
.lf-mast__nav nav a{text-decoration:none;min-height:44px;display:inline-flex;align-items:center}.lf-mast__nav nav a:hover{text-decoration:underline}
.lf h1{font-size:clamp(56px,12.6cqi,186px);line-height:.82;letter-spacing:-.045em;padding:30px 0 26px;border-bottom:2px solid;margin-left:-.03em;text-wrap:balance}
.lf-cols{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr) minmax(0,1fr);gap:0 34px;padding:26px 0 30px}
.lf-cols>*+*{border-inline-start:2px solid;padding-inline-start:34px}
.lf-col{display:grid;gap:14px;align-content:start}
.lf-col p{font-size:18px;line-height:1.52;hyphens:auto}
.lf-kicker{font-size:14px!important;font-weight:700;text-transform:uppercase;letter-spacing:.08em;line-height:1.3!important}
.lf-kicker--rule{padding-top:16px;border-top:2px solid;margin-top:8px!important}
.lf-drop::first-letter{font-family:var(--aui-font-display);font-size:5.1em;line-height:.78;float:left;font-weight:700;padding:.06em .1em 0 0;color:var(--aui-c-brand)}
.lf-more{font-weight:700;font-size:17px;text-underline-offset:4px;min-height:44px;display:inline-flex;align-items:center}
.lf-col figure{margin:0}.lf-col .aui-toy{height:270px}
.lf-col figcaption,.lf-across figcaption{font-size:14.5px;color:var(--aui-c-text-muted);margin-top:8px;font-style:italic}
.lf-col h2{font-size:30px;line-height:1.05;letter-spacing:-.02em}.lf-col h2 a,.lf-briefs h3 a,.lf-list a{text-decoration:none}.lf-col h2 a:hover,.lf-briefs h3 a:hover,.lf-list a:hover{text-decoration:underline}
.lf-new{justify-self:start;background:var(--aui-c-brand);color:var(--aui-c-brand-fg);font-size:15px;font-weight:700;padding:3px 9px}
.lf-list{margin:0;padding:0;list-style:none;counter-reset:n}
.lf-list li{padding:12px 0;font-size:21px;line-height:1.18;font-weight:600;font-family:var(--aui-font-display)}
.lf-list li+li{border-top:2px solid}
.lf-list--small li{font-size:18px;font-weight:500}
.lf-briefs{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr) minmax(0,1fr);gap:0 34px;padding:24px 0 34px;border-top:5px double}
.lf-briefs>*+*{border-inline-start:2px solid;padding-inline-start:34px}
.lf-briefs article{display:grid;gap:8px;align-content:start}
.lf-briefs h3{font-size:24px;line-height:1.1;letter-spacing:-.02em}
.lf-briefs article:first-child h3{font-size:34px}
.lf-briefs article>p:last-child{font-size:16.5px;line-height:1.5;color:var(--aui-c-text-muted)}
.lf-story{border-top:5px solid;padding:60px 0 80px}
.lf-story__head{display:grid;gap:16px;justify-items:center;text-align:center;max-width:900px;margin:0 auto 50px}
.lf-story__head h2{font-size:clamp(46px,6.4cqi,92px);line-height:.92;letter-spacing:-.045em;text-wrap:balance}
.lf-dek{font-size:23px;line-height:1.35;font-style:italic;max-width:36ch}
.lf-story__meta{display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-end;gap:14px 28px;padding-top:18px;border-top:2px solid;width:100%;font-size:16px}
.lf-story__meta>span{min-height:36px;display:inline-flex;align-items:center}
.lf-body{display:grid;grid-template-columns:minmax(0,1fr) min(64ch,100%) minmax(0,1fr);row-gap:1.1em;font-size:var(--lf-size,20px);line-height:1.6}
.lf-body>*{grid-column:2}
.lf-body p{hyphens:auto}
.lf-body>.lf-drop::first-letter{font-size:4.4em}
.lf-across{grid-column:1/-1;margin:1.2em 0}.lf-across .aui-toy{width:100%}
.lf-body .aui-pullquote{grid-column:1/-1;justify-self:center;width:min(100%,1040px);margin:1em 0;padding:30px 0;border-block:5px solid;text-align:center}
.lf-body .aui-pullquote blockquote{margin:0;font-family:var(--aui-font-display);font-size:clamp(34px,4.6cqi,60px);font-weight:700;line-height:1.05;letter-spacing:-.035em;font-style:italic;text-wrap:balance}
.lf-body .aui-pullquote figcaption{margin-top:16px;font-size:16px;color:var(--aui-c-text-muted)}
.lf-end{display:inline-block;width:.6em;height:.6em;margin-left:.4em;background:currentColor;vertical-align:baseline}
.lf-body .aui-footnotes{font-size:15.5px;line-height:1.5;border-top:2px solid;padding-top:16px;margin-top:1em}
.lf-author{font-size:16.5px!important;font-style:italic;color:var(--aui-c-text-muted)}
.lf-letter{padding:30px 0 100px;display:grid;justify-items:center}
.lf-coupon{position:relative;display:grid;gap:14px;width:min(100%,640px);padding:40px 40px 36px;border:3px dashed var(--aui-c-text);background:var(--aui-c-surface);rotate:-1deg}
.lf-cut{position:absolute;top:-13px;left:24px;padding:0 10px;background:var(--aui-c-canvas);font-size:14px!important;font-style:italic}
.lf-coupon h2{font-size:clamp(36px,4.6cqi,54px);line-height:1;letter-spacing:-.04em}
.lf-coupon>p{font-size:18px;line-height:1.5}
.lf-coupon form{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:end;margin-top:6px}
.lf-joined{font-size:19px!important;font-weight:700;padding:14px 0;border-top:2px solid}
.lf-foot{padding:26px 0 30px;border-top:5px solid}
.lf-foot .lf-mast__top{border-bottom:2px solid;padding-bottom:10px;font-size:14px}
.lf-foot .lf-name{font-size:26px}
.lf-foot nav{display:flex;flex-wrap:wrap;gap:4px 22px;padding:10px 0 14px;font-size:15px}
.lf-foot nav a{min-height:44px;display:inline-flex;align-items:center}
@container aui-root (max-width:900px){.lf-cols{grid-template-columns:minmax(0,1.2fr) minmax(0,1fr)}.lf-cols>:nth-child(3){grid-column:1/-1;border:0;border-top:2px solid;padding:22px 0 0;margin-top:22px}
 .lf-briefs{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.lf-briefs>:first-child{grid-column:1/-1;padding-bottom:22px;margin-bottom:22px;border-bottom:2px solid}.lf-briefs>:nth-child(2){border:0;padding:0}}
@container aui-root (max-width:760px){
 .lf{padding:0 18px}
 .lf-mast{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:12px;padding:12px 0 10px;border-bottom:5px solid}
 .lf-mast>.lf-mast__top{display:block;border:0;padding:0}.lf-mast>.lf-mast__top span{display:none}.lf-name{font-size:27px;line-height:1.1;white-space:nowrap}
 .lf-mast__nav nav{display:none}.lf-mast__nav{border:0;padding:0}
 .lf h1{font-size:24cqi;padding:18px 0 16px;line-height:.84}
 .lf-cols,.lf-briefs{grid-template-columns:minmax(0,1fr);gap:0}
 .lf-cols>*+*,.lf-briefs>*+*,.lf-cols>:nth-child(3){border:0;border-top:2px solid;padding:22px 0 0;margin-top:22px}
 .lf-briefs>:first-child{border-bottom:0;padding-bottom:0;margin-bottom:0}.lf-briefs>:nth-child(2){border-top:2px solid;padding-top:22px}
 .lf-briefs article:first-child h3{font-size:28px}
 .lf-story{padding:44px 0 60px}.lf-story__head{margin-bottom:34px}.lf-story__head h2{font-size:46px}.lf-dek{font-size:20px}
 .lf-story__meta{justify-content:flex-start;text-align:left}
 .lf-body{grid-template-columns:minmax(0,1fr)}.lf-body>*,.lf-across,.lf-body .aui-pullquote{grid-column:1}
 .lf-body .aui-pullquote blockquote{font-size:32px}
 .lf-coupon{padding:34px 20px 26px;rotate:0deg}.lf-coupon form{grid-template-columns:minmax(0,1fr)}
 .lf-foot .lf-mast__top span:last-child{display:none}
}
`}</style>
    </div>
  );
}
export { Editorial };

// ── template metadata (not copied into exported starters) ──
export const meta: TemplateMeta = {
  slug: 'editorial',
  name: 'Editorial magazine',
  description: 'A real front page for a monthly about land, black and white with one red for what is new today: a ruled masthead, one enormous headline over columns of unequal widths, a long read at a reading size you pick with a drop cap, a picture across and a quote that breaks the column, a cut-out coupon for the newsletter and the masthead again in the footer.',
  tags: ['business', 'personal'],
  recommendedPalettes: ['paper-ink-red', 'jade-plum-editorial', 'banana-editorial'],
  stylePack: 'press-it',
  sections: ['Masthead', 'Lead stories', 'Article', 'Newsletter', 'Footer'],
  lang: 'en',
  layout: 'page',
  theme: { typography: { display: '"Fraunces Variable", Georgia, serif', body: '"Fraunces Variable", Georgia, serif', ui: '"Fraunces Variable", Georgia, serif', displayWeight: 700, displayTracking: -0.045, bodyWeight: 450 } },
  ...usage('editorial'),
};
