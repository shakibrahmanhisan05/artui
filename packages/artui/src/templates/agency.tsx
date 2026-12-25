// "Studio Orrery": the O is a planet. A small studio whose name fills the screen while the work goes round it: a line of
// everything they make that you drag, four huge service rows where the pressed one opens, four windows of work in
// unequal sizes, the planet at four points of its path for the process, five faces in a row and one form on black.
// "Studio Orrery", its people and projects are made-up demo content (no client logos, quotes or result numbers).
import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import * as A from '../index';
import { ArrowDown, Cake, Clock, Coffee, Film, Globe, Hand, Lamp, Moon, Music, Ruler, Ship, Store } from '@tarunno/articon/react';
import { DemoNotice, Toy, face, type ToyPart, type ToyProps } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

const WORDS = ['Naming', 'Identity', 'Type', 'Signs', 'Wayfinding', 'Films', 'Sound', 'Shop windows', 'Websites', 'Clocks'];
const SERVICES = [
  { t: 'Identity', d: 'Names, marks, type and the rules that hold them together, made so your own team can use them without us.', what: ['A name, if you need one', 'A mark that can move', 'Type and colour', 'A rule book people actually read'] },
  { t: 'Signs', d: 'Wayfinding for buildings, streets and the odd ship: signs you can read from a bike, in the rain.', what: ['A walk-through of the place', 'A sign family', 'Drawings the makers can build from', 'A day on site when they go up'] },
  { t: 'Films', d: 'Short films with no words, for screens in shops, stations and waiting rooms.', what: ['A story on one page', 'Drawn frames first', 'Animation and sound', 'Cuts for every screen'] },
  { t: 'Windows', d: 'Shop windows and objects that make people on the pavement stop and come in.', what: ['A sketch to scale', 'A model on our table', 'The build, with local makers', 'One night to put it in'] },
];
const WORK: { t: string; who: string; ground: NonNullable<ToyProps['ground']>; parts: ToyPart[] }[] = [
  { t: 'A film with no words', who: 'for a bread shop', ground: 'accent', parts: [{ icon: Film, ink: 'text', size: 46, x: 40, y: 48, tilt: -8 }, { icon: Cake, ink: 'accent2', size: 26, x: 72, y: 64 }, { icon: Coffee, ink: 'surface', size: 20, x: 70, y: 28 }] },
  { t: 'Forty windows in one night', who: 'for a street', ground: 'text', parts: [{ icon: Store, ink: 'accent', size: 44, x: 34, y: 52 }, { icon: Lamp, ink: 'surface', size: 30, x: 66, y: 50 }, { icon: Moon, ink: 'accent', size: 16, x: 84, y: 22 }] },
  { t: 'A clock you can climb', who: 'for a school', ground: 'accent2', parts: [{ icon: Clock, ink: 'surface', size: 58, x: 46, y: 50 }, { icon: Ruler, ink: 'accent', size: 26, x: 78, y: 66, tilt: 30 }] },
  { t: 'A sea you can hear', who: 'for a harbour museum', ground: 'sky', parts: [{ icon: Ship, ink: 'text', size: 52, x: 44, y: 52 }, { icon: Music, ink: 'accent2', size: 22, x: 76, y: 30 }] },
];
const STEPS = [
  { t: 'Listen', d: 'Two weeks of interviews, archives and time with the people who will use what we make.' },
  { t: 'Sketch', d: 'Three directions, each argued for and drawn at full size. None is a straw man.' },
  { t: 'Build', d: 'Systems, not one-offs: type, motion, sound and rules, tested where they will live.' },
  { t: 'Hand over', d: 'Files, a rule book and a team that knows how to use them. We come back after six months.' },
];
const TEAM = [
  { name: 'Inês Moura', role: 'Creative director', s: 'Reads the brief twice and the room once.', img: face({ skin: 1, hair: 'long', ink: '#3B2A20', shirt: '#EAB308', ground: '#F7F7F2' }) }, /* product colour */
  { name: 'Daniel Osei', role: 'Design lead', s: 'Draws everything at full size before he trusts it.', img: face({ skin: 4, hair: 'crop', shirt: '#141414', ground: '#EAB308', glasses: true }) }, /* product colour */
  { name: 'Priya Nair', role: 'Engineering lead', s: 'Makes the clock tick and the website load.', img: face({ skin: 3, hair: 'bun', shirt: '#B91C1C', ground: '#F7F7F2' }) }, /* product colour */
  { name: 'Jonas Berg', role: 'Motion and sound', s: 'Thinks every logo should know how to walk.', img: face({ skin: 0, hair: 'quiff', ink: '#C9A26B', shirt: '#EAB308', ground: '#141414', beard: true }) }, /* product colour */
  { name: 'Rosa Lind', role: 'Producer', s: 'Keeps the dates, the money and the peace.', img: face({ skin: 2, hair: 'curls', ink: '#2A1B12', shirt: '#F7F7F2', ground: '#B91C1C' }) }, /* product colour */
];
const AT = [{ x: 0, y: 50 }, { x: 50, y: 0 }, { x: 100, y: 50 }, { x: 50, y: 100 }];

export default function Agency() {
  const [open, setOpen] = useState(0);
  const [step, setStep] = useState(0);
  const [sent, setSent] = useState(false);
  const line = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; s: number } | null>(null);
  const down = (e: ReactPointerEvent<HTMLDivElement>) => { if (e.pointerType !== 'mouse' || !line.current) return; drag.current = { x: e.clientX, s: line.current.scrollLeft }; line.current.setPointerCapture(e.pointerId); };
  const move = (e: ReactPointerEvent<HTMLDivElement>) => { if (drag.current && line.current) line.current.scrollLeft = drag.current.s - (e.clientX - drag.current.x); };
  const up = () => { drag.current = null; };
  return (
    <div className="og">
      <DemoNotice />
      <div className="og-sun">
        <header className="og-top" data-section="header">
          <a href="#top" className="og-brand">Studio Orrery</a>
          <nav aria-label="Main"><a href="#work">Work</a><a href="#team">People</a><a href="#contact">Say hello</a></nav>
        </header>
      </div>
      <main id="top">
          <section className="og-hero og-sun" data-section="hero" aria-labelledby="og-h">
            <h1 id="og-h"><A.VisuallyHidden>Studio Orrery</A.VisuallyHidden><span aria-hidden="true"><Toy ground="accent" sky={100} parts={[{ icon: Globe, ink: 'text', size: 96 }]} /><i className="og-ring" />rrery</span></h1>
            <div className="og-row">
              <p>We make things turn: signs, films, shop windows and one very large clock.</p>
              {WORK.slice(0, 3).map((w, i) => { const I = [Film, Store, Clock][i]!; return <a key={w.t} href="#work"><I variant="solid" size={76} aria-hidden="true" /><span>{w.t}<small>{w.who}</small></span></a>; })}
            </div>
          </section>
        <section className="og-caps" data-section="capabilities" aria-labelledby="og-c">
          <h2 id="og-c" className="og-caps__label"><Hand variant="solid" size={22} aria-hidden="true" />What we make. Drag the line.</h2>
          <div ref={line} className="og-line" tabIndex={0} role="region" aria-label="Everything we make, in one line: drag it, or use the arrow keys" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            <p>{WORDS.map((w, i) => <span key={w}>{w}{i < WORDS.length - 1 && <b aria-hidden="true"> ● </b>}</span>)}</p>
          </div>
        </section>

        <section className="og-svc" id="services" data-section="services" aria-labelledby="og-s">
          <h2 id="og-s" className="og-label">Four things we do</h2>
          {SERVICES.map((s, i) => (
            <div key={s.t} className="og-svc__row" data-open={open === i || undefined}>
              <h3><button type="button" aria-expanded={open === i} aria-controls={`og-svc-${i}`} onClick={() => setOpen(open === i ? -1 : i)}><small>0{i + 1}</small>{s.t}<ArrowDown variant="solid" size={56} aria-hidden="true" /></button></h3>
              <div id={`og-svc-${i}`} className="og-svc__body" hidden={open !== i}>
                <p>{s.d}</p>
                <ul>{s.what.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            </div>
          ))}
        </section>

        <section className="og-work" id="work" data-section="work" aria-labelledby="og-w">
          <h2 id="og-w">Things that turned</h2>
          <ul className="og-windows">
            {WORK.map((w) => <li key={w.t}><a href="#contact"><Toy ground={w.ground} parts={w.parts} /><span><b>{w.t}</b> {w.who}</span></a></li>)}
          </ul>
        </section>

        <section className="og-proc" data-section="process" aria-labelledby="og-p">
          <h2 id="og-p" className="og-label">One turn of a project</h2>
          <div className="og-orbit">
            <i className="og-orbit__path" aria-hidden="true" />
            <span className="og-planet" aria-hidden="true" style={{ left: `${AT[step]!.x}%`, top: `${AT[step]!.y}%` }}><Toy ground="accent" sky={100} parts={[{ icon: Globe, ink: 'text', size: 96 }]} /></span>
            {STEPS.map((s, i) => <button key={s.t} type="button" className="og-stop" data-at={i} aria-pressed={step === i} onClick={() => setStep(i)}><small>0{i + 1}</small>{s.t}</button>)}
            <div className="og-orbit__say" aria-live="polite"><h3>{STEPS[step]!.t}</h3><p>{STEPS[step]!.d}</p></div>
          </div>
        </section>

        <section className="og-team" id="team" data-section="team" aria-labelledby="og-t">
          <h2 id="og-t" className="og-label">Five people in one room</h2>
          <ul>{TEAM.map((p) => <li key={p.name}><img src={p.img} alt="" width={96} height={96} /><b>{p.name}</b><span>{p.role}</span><p>{p.s}</p></li>)}</ul>
        </section>

        <section className="og-mail" id="contact" data-section="contact" aria-labelledby="og-m">
          <h2 id="og-m">What should turn next?</h2>
          <form onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
            <A.TextField label="Your name" autoComplete="name" required />
            <A.EmailField label="Your email" autoComplete="email" required />
            <A.Textarea label="What is it, and where will it live?" autoGrow />
            <A.Button type="submit" size="xl" tone="accent">Send it to the studio</A.Button>
            {sent && <A.Alert tone="info" title="Thank you">This is a demo, so nothing was sent. A real studio replies within two working days.</A.Alert>}
          </form>
        </section>
      </main>
      <footer className="og-foot" data-section="footer">
        <b>Studio Orrery</b><span>Old Docks, Unit 4 (demo address) · hello@orrery.example</span>
        <A.LegalBar owner="Studio Orrery (demo)" links={[{ label: 'Privacy', href: '#' }]} />
      </footer>
      <style>{`
.og{overflow:clip}
.og h1,.og h2,.og h3{margin:0;font-family:var(--aui-font-display)}
.og p{margin:0}
.og-sun{background:var(--aui-c-accent);color:var(--aui-c-accent-fg)}
.og-top{display:flex;justify-content:space-between;align-items:center;gap:20px;padding:22px 36px;font-size:18px;font-weight:650}
.og-brand,.og-top a{color:inherit;text-decoration:none;min-height:44px;display:inline-flex;align-items:center}
.og-brand{font-weight:800}
.og-top nav{display:flex;gap:28px}.og-top nav a:hover{text-decoration:underline}
.og-hero{display:flow-root}
.og h1{font-size:30.5cqi;font-weight:900;letter-spacing:-.085em;line-height:1;margin:-.02em 0 .02em 28px}
.og h1>span{display:flex;align-items:baseline;white-space:nowrap;position:relative}
.og h1 .aui-toy{width:.86em;height:.86em;flex:none;background:none;margin:0 -.05em -.09em -.03em;align-self:flex-end;position:relative;bottom:.27em}
.og h1 .aui-toy__floor{display:none}
.og h1 .aui-toy>svg{--toy:var(--aui-c-accent-fg)!important}
.og-ring{position:absolute;left:-.1em;bottom:.33em;width:1.04em;height:.3em;border:.035em solid var(--aui-c-accent-fg);border-radius:50%;rotate:-14deg;pointer-events:none;clip-path:polygon(0 50%,100% 50%,100% 100%,0 100%)}
.og-row{display:grid;grid-template-columns:1.1fr 1fr 1fr 1fr;border-top:4px solid}
.og-row>*{padding:22px 24px 30px;min-height:240px;display:flex;flex-direction:column;justify-content:space-between;font-size:20px;font-weight:650;line-height:1.2;color:inherit;text-decoration:none}
.og-row>*+*{border-inline-start:4px solid}
.og-row p{font-size:23px;letter-spacing:-.02em}
.og-row a{transition:background .15s}.og-row a:not(:nth-child(3)):hover{background:color-mix(in oklab,var(--aui-c-accent) 82%,var(--aui-c-accent-fg))}
.og-row a:nth-child(3){background:var(--aui-c-accent-fg);color:var(--aui-c-accent)}
.og-row a:focus-visible{outline:4px solid var(--aui-c-accent-fg);outline-offset:-8px}
.og-row a:nth-child(3):focus-visible{outline-color:var(--aui-c-accent)}
.og-row small{font-size:16px;font-weight:500;display:block;margin-top:4px}
.og-label{font-size:16px!important;font-weight:700;text-transform:uppercase;letter-spacing:.08em!important;font-family:var(--aui-font-ui)!important}
.og-caps{padding:70px 0 60px;border-bottom:4px solid var(--aui-c-text)}
.og-caps__label{display:flex;align-items:center;gap:10px;padding:0 36px 22px;font-family:var(--aui-font-ui);font-size:16px;font-weight:700;text-transform:uppercase;letter-spacing:.08em}
.og-line{overflow-x:auto;scrollbar-width:none;cursor:grab;user-select:none;touch-action:pan-x pan-y}
.og-line:active{cursor:grabbing}
.og-line:focus-visible{outline:4px solid var(--aui-c-accent);outline-offset:-4px}
.og-line p{white-space:nowrap;padding:0 36px;font-family:var(--aui-font-display);font-size:clamp(80px,13cqi,190px);font-weight:900;letter-spacing:-.06em;line-height:1}
.og-line b{color:var(--aui-c-accent);font-size:.4em;vertical-align:middle;padding-inline:.25em}
.og-svc{padding:100px 36px}
.og-svc>.og-label{margin-bottom:26px}
.og-svc__row{border-top:4px solid var(--aui-c-text)}.og-svc__row:last-child{border-bottom:4px solid var(--aui-c-text)}
.og-svc h3 button{all:unset;box-sizing:border-box;width:100%;cursor:pointer;display:flex;align-items:center;gap:28px;padding:22px 0;font-family:var(--aui-font-display);font-size:clamp(56px,9.5cqi,140px);font-weight:900;letter-spacing:-.06em;line-height:1}
.og-svc h3 small{font-family:var(--aui-font-code);font-size:18px;font-weight:600;letter-spacing:0;align-self:flex-start;padding-top:.6em}
.og-svc h3 svg{margin-inline-start:auto;flex:none;transition:rotate .2s;rotate:-90deg}
.og-svc__row[data-open] h3 svg{rotate:0deg}
.og-svc h3 button:hover{color:color-mix(in oklab,var(--aui-c-text) 70%,var(--aui-c-canvas))}
.og-svc h3 button:focus-visible{outline:4px solid var(--aui-c-accent);outline-offset:4px}
.og-svc__row[data-open] h3 button{color:var(--aui-c-text)}
.og-svc__body{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:40px;padding:6px 0 44px 64px}
.og-svc__body[hidden]{display:none}
.og-svc__body p{font-size:24px;line-height:1.35;max-width:30ch}
.og-svc__body ul{list-style:none;margin:0;padding:0;display:grid;gap:0;font-size:19px;font-weight:600}
.og-svc__body li{padding:12px 0;border-bottom:2px solid var(--aui-c-border-strong)}
.og-work{padding:100px 36px;background:var(--aui-c-surface)}
.og-work h2,.og-mail h2{font-size:clamp(48px,7cqi,104px);font-weight:900;letter-spacing:-.06em;line-height:.95;margin-bottom:44px}
.og-windows{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr) minmax(0,.8fr);gap:26px;align-items:stretch}
.og-windows li:nth-child(1){grid-row:span 2}
.og-windows li:nth-child(2){grid-column:span 2}
.og-windows a{display:flex;flex-direction:column;height:100%;color:inherit;text-decoration:none;border:4px solid var(--aui-c-text);background:var(--aui-c-text);transition:translate .15s}
.og-windows .aui-toy{flex:none;height:270px}
.og-windows li:nth-child(1) .aui-toy{flex:1;height:auto;min-height:560px}
.og-windows span{padding:14px 18px 16px;color:var(--aui-c-text-inverse);font-size:17px}
.og-windows b{display:block;font-family:var(--aui-font-display);font-size:24px;letter-spacing:-.03em}
.og-windows a:hover{translate:0 -4px}
.og-windows a:focus-visible{outline:4px solid var(--aui-c-accent);outline-offset:4px}
.og-proc{padding:100px 36px 120px}
.og-orbit{position:relative;margin:70px 90px 40px;height:440px}
.og-orbit__path{position:absolute;inset:0;border:4px dashed var(--aui-c-border-strong);border-radius:50%}
.og-planet{position:absolute;width:120px;height:120px;translate:-50% -50%;transition:left .5s cubic-bezier(.3,.7,.2,1),top .5s cubic-bezier(.3,.7,.2,1);z-index:1;pointer-events:none}
.og-planet .aui-toy{width:100%;height:100%;background:none}.og-planet .aui-toy__floor{display:none}
.og-stop{all:unset;box-sizing:border-box;position:absolute;z-index:2;cursor:pointer;display:grid;gap:2px;justify-items:center;min-width:132px;padding:12px 18px;border-radius:14px;background:var(--aui-c-surface-elevated);color:var(--aui-c-text);font-family:var(--aui-font-display);font-size:22px;font-weight:800;letter-spacing:-.02em;box-shadow:inset 0 0 0 3px var(--aui-c-text),0 6px 0 var(--aui-c-text);transition:translate .1s,box-shadow .1s}
.og-stop small{font-family:var(--aui-font-code);font-size:13px;font-weight:600}
.og-stop[data-at='0']{left:0;top:50%;translate:-50% 40px}.og-stop[data-at='1']{left:50%;top:0;translate:70px -50%}.og-stop[data-at='2']{left:100%;top:50%;translate:-50% 40px}.og-stop[data-at='3']{left:50%;top:100%;translate:70px -50%}
.og-stop[aria-pressed='true']{background:var(--aui-c-accent);color:var(--aui-c-accent-fg);box-shadow:inset 0 0 0 3px var(--aui-c-text),0 2px 0 var(--aui-c-text)}
.og-stop:focus-visible{outline:3px solid var(--aui-c-text);outline-offset:4px}
.og-orbit__say{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:14px;text-align:center;padding:60px 18%}
.og-orbit__say h3{font-size:clamp(44px,6cqi,84px);font-weight:900;letter-spacing:-.06em;line-height:1}
.og-orbit__say p{font-size:20px;line-height:1.4;max-width:34ch}
.og-team{padding:100px 36px;background:var(--aui-c-surface)}
.og-team ul{list-style:none;margin:36px 0 0;padding:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:24px}
.og-team li{display:grid;gap:4px;align-content:start;font-size:16px}
.og-team img{width:100%;height:auto;aspect-ratio:1;border-radius:50%;margin-bottom:12px;box-shadow:0 0 0 4px var(--aui-c-text)}
.og-team b{font-family:var(--aui-font-display);font-size:22px;letter-spacing:-.03em}
.og-team span{color:var(--aui-c-text-muted)}
.og-team p{margin-top:8px!important;font-size:17px;line-height:1.35}
.og-mail{--og-bg:var(--aui-c-text);--og-fg:var(--aui-c-text-inverse);background:var(--og-bg);color:var(--og-fg);padding:110px 36px 120px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:56px;align-items:start}
.og-mail form{display:grid;gap:22px;--aui-c-text:var(--og-fg);--aui-c-text-muted:color-mix(in oklab,var(--og-fg) 78%,var(--og-bg));--aui-c-surface:color-mix(in oklab,var(--og-bg) 90%,var(--og-fg));--aui-c-surface-elevated:color-mix(in oklab,var(--og-bg) 86%,var(--og-fg));--aui-c-surface-sunken:color-mix(in oklab,var(--og-bg) 94%,var(--og-fg));--aui-c-canvas:var(--og-bg);--aui-c-border:color-mix(in oklab,var(--og-bg) 70%,var(--og-fg));--aui-c-border-strong:color-mix(in oklab,var(--og-bg) 45%,var(--og-fg))}
.og-mail .aui-btn{justify-self:start}
.og-foot{display:flex;flex-wrap:wrap;align-items:center;gap:10px 28px;padding:24px 36px;background:var(--aui-c-accent);color:var(--aui-c-accent-fg);font-size:16px}
.og-foot b{font-family:var(--aui-font-display);font-size:24px;font-weight:900;letter-spacing:-.04em}
.og-foot .aui-legalbar{margin-inline-start:auto}.og-foot .aui-legalbar,.og-foot .aui-legalbar *{color:inherit}
@media (prefers-reduced-motion:reduce){.og-planet,.og-svc h3 svg,.og-windows a,.og-stop,.og-row a{transition:none}}
@container aui-root (max-width:1000px){.og-team ul{grid-template-columns:repeat(3,minmax(0,1fr))}.og-orbit{margin-inline:70px}}
@container aui-root (max-width:760px){
 .og-top{padding:14px 18px;font-size:16px}.og-top nav a:not(:last-child){display:none}
 .og h1{font-size:32cqi;margin:6px 0 10px 10px}
 .og-row{grid-template-columns:minmax(0,1fr)}
 .og-row>*{min-height:0;flex-direction:row;justify-content:flex-start;gap:20px;align-items:center;padding:20px 18px}
 .og-row>*+*{border-inline-start:0;border-top:4px solid}.og-row p{font-size:21px}.og-row svg{width:52px;height:52px;flex:none}
 .og-caps{padding:50px 0 40px}.og-caps__label{padding:0 18px 16px}.og-line p{padding:0 18px;font-size:76px}
 .og-svc{padding:64px 18px}
 .og-svc h3 button{font-size:48px;gap:14px;padding:16px 0}.og-svc h3 svg{width:36px;height:36px}.og-svc h3 small{font-size:14px}
 .og-svc__body{grid-template-columns:minmax(0,1fr);gap:18px;padding:0 0 30px}.og-svc__body p{font-size:19px}
 .og-work{padding:64px 18px}.og-work h2,.og-mail h2{font-size:48px;margin-bottom:28px}
 .og-windows{grid-template-columns:minmax(0,1fr);gap:20px}.og-windows li:nth-child(n){grid-row:auto;grid-column:auto}
 .og-windows .aui-toy,.og-windows li:nth-child(1) .aui-toy{min-height:0;flex:none;height:auto;aspect-ratio:4/3}.og-windows li:nth-child(1) .aui-toy{aspect-ratio:1}
 .og-proc{padding:64px 18px}
 .og-orbit{height:auto;margin:30px 0 0;display:grid;grid-template-columns:48px minmax(0,1fr);gap:14px 16px}
 .og-orbit__path{display:none}
 .og-stop[data-at='0']::after,.og-stop[data-at='1']::after,.og-stop[data-at='2']::after{content:"";position:absolute;left:24px;top:100%;height:14px;border-left:4px dashed var(--aui-c-border-strong)}
 .og-planet{display:none}
 .og-stop{position:relative;left:auto!important;top:auto!important;translate:none!important;grid-column:1/-1;justify-items:start;display:flex;gap:12px;align-items:baseline;margin-left:0;min-width:0;width:fit-content}
 .og-stop[aria-pressed='true']{translate:0 4px!important}
 .og-orbit__say{position:relative;inset:auto;grid-column:1/-1;grid-row:5;place-content:start;justify-items:start;text-align:left;padding:18px 0 0}
 .og-orbit__say p{font-size:18px}
 .og-team{padding:64px 18px}.og-team ul{grid-template-columns:minmax(0,1fr);gap:22px}
 .og-team li{grid-template-columns:84px minmax(0,1fr);column-gap:16px}.og-team img{grid-row:span 4;width:84px;margin:0}
 .og-team p{margin-top:2px!important}
 .og-mail{grid-template-columns:minmax(0,1fr);gap:26px;padding:64px 18px 72px}.og-mail .aui-btn{justify-self:stretch}
 .og-foot{padding:22px 18px}.og-foot .aui-legalbar{margin-inline-start:0}
}
`}</style>
    </div>
  );
}
export { Agency };

// ── template metadata (not copied into exported starters) ──
export const meta: TemplateMeta = {
  slug: 'agency',
  name: 'Agency landing page',
  description: 'A studio whose name fills the screen with its O drawn as a planet: a line of everything they make that you drag, four huge service rows where the pressed one opens, four windows of work in unequal sizes, the process as a planet at four points of its path, five faces in a row and one enquiry form on black.',
  tags: ['business', 'personal'],
  recommendedPalettes: ['gallery-mono-yellow', 'charcoal-ember', 'swiss-grid'],
  stylePack: 'press-it',
  sections: ['Header', 'Hero', 'Capabilities', 'Services', 'Work', 'Process', 'Team', 'Contact', 'Footer'],
  lang: 'en',
  layout: 'page',
  theme: { typography: { display: '"Mona Sans Variable", system-ui, sans-serif', body: '"Mona Sans Variable", system-ui, sans-serif', ui: '"Mona Sans Variable", system-ui, sans-serif', displayWeight: 800, displayTracking: -0.045, bodyWeight: 450 } },
  ...usage('agency'),
};
