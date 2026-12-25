// "Kitebase": the inbox empties. One shared inbox for a small shop; the page is a pile of letters that gets shorter.
// The headline is the number 0, the letters drop into the slot under it, the channel keys drop more on the pile, and the
// day runs from a full pile at 9:00 to none at 17:00. "Kitebase", its people and its prices are made-up demo content.
import { useRef, useState, type CSSProperties } from 'react';
import * as A from '../index';
import { ArrowRight, Check, Clock, Coffee, Hand, Inbox, Mail, MessageSquare, PartyPopper, Phone, Send, Store } from '@tarunno/articon/react';
import { DemoNotice, face } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

// Drawn people (data-URL pictures can't read theme colours, so their inks are fixed).
const LENA = face({ skin: 3, hair: 'curls', ink: '#2A1B3D', shirt: '#FF7DB9', ground: '#E9F056', glasses: true }); /* product colour */
const DAYO = face({ skin: 4, hair: 'curls', shirt: '#F2C811', ground: '#1D4ED8' }); /* product colour */
const MEI = face({ skin: 1, hair: 'bob', shirt: '#E4572E', ground: '#F2C811' }); /* product colour */
const RAFI = face({ skin: 2, hair: 'crop', shirt: '#FFFFFF', ground: '#17A398', beard: true }); /* product colour */

type Channel = 'mail' | 'chat' | 'phone' | 'shop';
const CHANNELS: { id: Channel; label: string; icon: typeof Mail }[] = [
  { id: 'mail', label: 'Mail', icon: Mail }, { id: 'chat', label: 'Chat', icon: MessageSquare }, { id: 'phone', label: 'Phone', icon: Phone }, { id: 'shop', label: 'Shop', icon: Store },
];
const SAYS: Record<Channel, string[]> = {
  mail: ['Order 2210 hasn’t moved since Monday.', 'Can I have the invoice with our tax number on it?'],
  chat: ['Do you ship to the islands?', 'Is the large one wider than the medium?'],
  phone: ['Voicemail: can I change the size before it ships?', 'Missed call: please ring back about the refund.'],
  shop: ['Left at the counter: gift wrap for Friday, please.', 'Left at the counter: a jacket to mend.'],
};
interface Letter { id: number; ch: Channel; text: string }
const START: Letter[] = [{ id: 1, ch: 'mail', text: SAYS.mail[0]! }, { id: 2, ch: 'chat', text: SAYS.chat[0]! }, { id: 3, ch: 'shop', text: SAYS.shop[0]! }];
const ICON: Record<Channel, typeof Mail> = { mail: Mail, chat: MessageSquare, phone: Phone, shop: Store };
const ROAD: [typeof Mail, string, string][] = [
  [Mail, 'It lands', 'Whatever it came by, it arrives on the same pile, with everything this customer has written before.'],
  [Hand, 'Someone takes it', 'Whoever is free presses Mine. Everyone else sees the name, so nobody answers it twice.'],
  [Send, 'It goes back the way it came', 'The answer leaves by mail, chat or text, from the shop’s own name, and the pile is one shorter.'],
];
const DAY: [string, typeof Mail, number, string][] = [
  ['09:00', Coffee, 12, 'Twelve letters from the night. Lena takes the mail, Rafi the chat.'],
  ['12:00', Clock, 5, 'Five left, and each one has a name on it already.'],
  ['17:00', PartyPopper, 0, 'Nothing left. Lights off, phones down.'],
];

const plans = (period: string): A.PricingPlan[] => {
  const yearly = period === 'yearly';
  return [
    { name: 'Stall', price: '$0', period: 'forever', description: 'One shop, two people answering.', features: ['Mail and chat', 'One pile', 'Replies from your own address', { label: 'Phone and counter notes', included: false }], cta: <A.Button variant="outline" tone="neutral" fullWidth>Start free</A.Button> },
    { name: 'Shop', price: yearly ? '$10' : '$12', period: yearly ? 'per person who answers / month, billed yearly' : 'per person who answers / month', description: 'Every channel, and a pile that empties by five.', features: ['Mail, chat, phone and counter', 'Mine: nobody answers twice', 'Saved replies', 'Customer history on every letter'], cta: <A.Button fullWidth>Try it free for 14 days</A.Button>, highlighted: true, badge: 'Recommended' },
    { name: 'Two shops', price: yearly ? '$20' : '$24', period: yearly ? 'per person who answers / month, billed yearly' : 'per person who answers / month', description: 'Two counters, one pile, separate signatures.', features: ['Everything in Shop', 'A pile per shop, or one for both', 'Opening hours per shop', 'Export everything, any time'], cta: <A.Button variant="outline" tone="neutral" fullWidth>Talk to us</A.Button> },
  ];
};

export default function SaasLanding() {
  const [pile, setPile] = useState<Letter[]>(START);
  const [sent, setSent] = useState(false);
  const next = useRef(4);
  const turn = useRef<Record<Channel, number>>({ mail: 1, chat: 1, phone: 0, shop: 1 });
  const drop = (ch: Channel) => {
    const said = SAYS[ch][turn.current[ch] % SAYS[ch].length]!; turn.current[ch] += 1;
    setPile((p) => [...p, { id: next.current++, ch, text: said }]);
  };
  const shown = pile.slice(-5);
  return (
    <div className="kb">
      <DemoNotice />
      <header className="kb-top" data-section="header">
        <a href="#top" className="kb-brand"><Inbox variant="solid" size={30} />Kitebase</a>
        <A.Button size="sm" variant="outline" tone="neutral" href="#start">Sign in</A.Button>
      </header>
      <main id="top">
        <section className="kb-hero" data-section="hero" aria-labelledby="kb-h">
          <div className="kb-in">
            <p className="kb-zero" aria-hidden="true">0</p>
            <div className="kb-say">
              <h1 id="kb-h">Everyone answered. By five.</h1>
              <p>One inbox for the whole shop. Whoever is free picks the next letter off the pile, and nobody answers twice.</p>
              <A.Button size="xl" tone="accent" iconEnd={ArrowRight} href="#start">Empty your inbox</A.Button>
            </div>
          </div>
          <ul className="kb-slot" aria-label="The last three letters of the day">
            {[[LENA, 'Lena', '16:42', 'Is the blue one back in stock?'], [DAYO, 'Dayo', '16:47', 'My parcel says Oslo. I live in Porto.'], [MEI, 'Mei', '16:55', 'Can I pay half now, half on Friday?']].map(([src, n, h, m]) => (
              <li key={n} className="kb-slip"><A.Avatar name={n!} src={src} size={52} /><b>{n}</b><span className="kb-time">{h}</span><p>{m}</p></li>
            ))}
          </ul>
        </section>

        <section className="kb-chan" data-section="channels" aria-labelledby="kb-c">
          <div className="kb-chan__say">
            <h2 id="kb-c">Mail, chat, the phone and the counter. One pile.</h2>
            <p>Press a key. That’s a customer writing to you, and their letter lands on the same pile as everyone else’s.</p>
            <div className="kb-keys" role="group" aria-label="A customer writes by">
              {CHANNELS.map((c) => <A.Button key={c.id} size="xl" variant="outline" tone="neutral" icon={c.icon} onClick={() => drop(c.id)}>{c.label}</A.Button>)}
            </div>
          </div>
          <div className="kb-pile">
            <p className="kb-count" aria-live="polite">{pile.length ? <><b>{pile.length}</b> {pile.length === 1 ? 'letter' : 'letters'} on the pile</> : <><b>0</b> Nothing left. Go home.</>}</p>
            <ol className="kb-stack" aria-label="The pile, newest last">
              {shown.map((l, i) => { const I = ICON[l.ch]; return <li key={l.id} className="kb-letter" style={{ '--i': i - shown.length + 1 } as CSSProperties}><I variant="solid" size={26} /><span>{l.text}</span></li>; })}
              {pile.length === 0 && <li className="kb-letter" data-done=""><PartyPopper variant="solid" size={26} /><span>The pile is empty.</span></li>}
            </ol>
            <A.Button size="lg" tone="accent" icon={Check} disabled={!pile.length} onClick={() => setPile((p) => p.slice(0, -1))}>Answer the top one</A.Button>
          </div>
        </section>

        <section className="kb-road" id="features" data-section="features" aria-labelledby="kb-r">
          <h2 id="kb-r">One letter’s way through the shop</h2>
          <ol>
            {ROAD.map(([I, t, d], i) => (
              <li key={t}><span className="kb-stop"><I variant="solid" size={40} /></span><span className="kb-n">{i + 1}</span><h3>{t}</h3><p>{d}</p></li>
            ))}
          </ol>
        </section>

        <section className="kb-day" id="how" data-section="how-it-works" aria-labelledby="kb-d">
          <h2 id="kb-d">The same pile, three times a day</h2>
          <ol>
            {DAY.map(([h, I, n, d]) => (
              <li key={h} data-empty={n === 0 || undefined}>
                <div className="kb-heap" aria-hidden="true">{n ? Array.from({ length: n }, (_, k) => <i key={k} style={{ '--k': k } as CSSProperties} />) : <I variant="solid" size={64} />}</div>
                <p className="kb-hour"><I variant="solid" size={26} />{h}</p>
                <p className="kb-left"><b>{n}</b> {n === 1 ? 'letter' : 'letters'}</p>
                <p>{d}</p>
              </li>
            ))}
          </ol>
          <p className="kb-who"><A.Avatar name="Rafi" src={RAFI} size={44} /><span>Rafi answers chat at a bike shop in Porto. He is drawn, and so is the shop.</span></p>
        </section>

        <section className="kb-price" id="pricing" data-section="pricing">
          <A.PricingSection title="Pay for the people who answer" periods={[{ value: 'monthly', label: 'Monthly' }, { value: 'yearly', label: 'Yearly' }]} plans={plans} />
          <p className="kb-note">Prices are demo values. Taxes may apply.</p>
        </section>

        <section className="kb-faq" id="faq" data-section="faq">
          <A.FAQSection title="Letters we get about Kitebase" items={[
            { q: 'Can we bring the letters we already have?', a: 'Yes. Point your shop’s mailbox at Kitebase and the last 90 days come with it, answered or not.' },
            { q: 'Do customers see that it’s Kitebase?', a: 'No. Answers leave from your shop’s own address and number, signed by whoever wrote them.' },
            { q: 'What if two of us press Mine at once?', a: 'The first press wins, and the second person sees the name a moment later. Nobody writes the same answer twice.' },
            { q: 'What happens when the trial ends?', a: 'You keep the free Stall plan with all your letters. Nothing is deleted and nothing is charged without a card.' },
          ]} />
        </section>

        <section className="kb-cta" id="start" data-section="call-to-action" aria-labelledby="kb-s">
          <p className="kb-zero kb-zero--whole" aria-hidden="true">0</p>
          <div>
            <h2 id="kb-s">Start with a full inbox. Leave with none.</h2>
            {sent
              ? <A.Alert tone="success" title="Check your inbox" icon={Check}>We sent a sign-in link. It works for 30 minutes.</A.Alert>
              : <form className="kb-signup" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
                  <A.EmailField label="Your shop’s email" required autoComplete="email" />
                  <A.Button type="submit" size="lg" tone="accent">Create workspace</A.Button>
                </form>}
            <p className="kb-small">Free for two people. No card to start.</p>
          </div>
        </section>
      </main>
      <footer className="kb-foot" data-section="footer">
        <a href="#top" className="kb-brand"><Inbox variant="solid" size={22} />Kitebase</a>
        <span>A demo company, made up for this page.</span>
        <nav aria-label="Footer"><a href="#">Privacy</a><a href="#">Terms</a><a href="#faq">Questions</a></nav>
      </footer>
      <style>{`
.kb{overflow:clip}
.kb h1,.kb h2,.kb h3{font-family:var(--aui-font-display);font-weight:800;letter-spacing:-.045em;line-height:.98;margin:0}
.kb p{margin:0}
.kb-top{display:flex;justify-content:space-between;align-items:center;padding:20px 40px}
.kb-brand{display:inline-flex;gap:10px;align-items:center;font-weight:750;font-size:21px;letter-spacing:-.03em;color:inherit;text-decoration:none}
.kb-in{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);min-height:600px;align-items:end;padding:0 40px;gap:40px}
.kb-zero{font-family:var(--aui-font-display);font-size:clamp(300px,47cqi,640px);font-weight:800;line-height:.72;letter-spacing:-.08em;color:var(--aui-c-brand);margin:0 0 0 -.05em!important}
.kb h1{font-size:clamp(44px,5.2cqi,72px);margin-bottom:22px}
.kb-say{padding-bottom:70px;align-self:center}.kb-say p{font-size:20px;line-height:1.45;max-width:34ch;margin-bottom:28px}
.kb-slot{list-style:none;margin:0;background:var(--aui-c-brand);color:var(--aui-c-brand-fg);padding:26px 40px 38px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;box-shadow:inset 0 10px 0 oklch(from var(--aui-c-brand) calc(l*.7) c h)}
.kb-slip{background:var(--aui-c-surface);color:var(--aui-c-text);border-radius:14px;padding:16px 18px;display:grid;grid-template-columns:52px 1fr auto;gap:4px 14px;align-items:center;margin-top:-64px;box-shadow:0 5px 0 oklch(from var(--aui-c-brand) calc(l*.62) c h);font-size:16px}
.kb-slip:nth-child(1){rotate:-3deg}.kb-slip:nth-child(3){rotate:2.5deg;margin-top:-48px}
.kb-slip b{font-size:17px}.kb-slip p{grid-column:2/-1;color:var(--aui-c-text-muted)}.kb-time{font-variant-numeric:tabular-nums;color:var(--aui-c-text-muted)}
@media (prefers-reduced-motion:no-preference){.kb-slip{animation:kb-drop .7s cubic-bezier(.3,1.5,.5,1) both}.kb-slip:nth-child(2){animation-delay:.12s}.kb-slip:nth-child(3){animation-delay:.24s}.kb-letter:last-child{animation:kb-drop .45s cubic-bezier(.3,1.5,.5,1) both}}
@keyframes kb-drop{from{translate:0 -70px;opacity:0}}
.kb-chan{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:56px;padding:110px 40px 90px;align-items:center}
.kb-chan h2,.kb-road h2,.kb-day h2,.kb-cta h2{font-size:clamp(38px,4.6cqi,64px)}
.kb-chan__say>p{font-size:20px;line-height:1.45;max-width:36ch;margin:20px 0 30px}
.kb-keys{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.kb-keys .aui-btn{--h:84px;font-size:20px;justify-content:flex-start;padding-inline:22px;gap:14px}
.kb-keys .aui-btn svg{width:32px;height:32px}
.kb-pile{display:grid;gap:18px;justify-items:start;padding:30px;border-radius:28px;background:var(--aui-c-brand);color:var(--aui-c-brand-fg);box-shadow:0 8px 0 oklch(from var(--aui-c-brand) calc(l*.68) c h)}
.kb-count{font-size:20px;font-weight:650;display:flex;align-items:baseline;gap:10px}.kb-count b{font-family:var(--aui-font-display);font-size:64px;font-weight:800;letter-spacing:-.06em;line-height:.9}
.kb-stack{list-style:none;margin:0;padding:0;display:grid;width:100%;min-height:300px;align-content:end}
.kb-letter{display:grid;grid-template-columns:44px 1fr;gap:14px;align-items:center;min-height:68px;padding:12px 18px;background:var(--aui-c-surface);color:var(--aui-c-text);border-radius:12px;font-size:17px;font-weight:560;box-shadow:0 4px 0 oklch(from var(--aui-c-brand) calc(l*.6) c h);margin-top:-10px;rotate:calc(var(--i,0) * 1deg - .5deg);transform-origin:50% 100%}
.kb-letter:nth-child(even){rotate:calc(var(--i,0) * -1deg + .8deg)}
.kb-letter svg{width:44px;height:44px;padding:9px;border-radius:12px;background:var(--aui-c-text);color:var(--aui-c-text-inverse)}
.kb-letter[data-done] svg{background:var(--aui-c-accent);color:var(--aui-c-accent-fg)}
.kb-road{padding:100px 40px 110px;background:var(--aui-c-text);color:var(--aui-c-text-inverse)}
.kb-road ol{list-style:none;margin:56px 0 0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:40px;position:relative}
.kb-road ol::before{content:"";position:absolute;left:0;right:0;top:34px;height:22px;border-radius:11px;background:color-mix(in oklab,var(--aui-c-text-inverse) 16%,var(--aui-c-text));box-shadow:inset 0 0 0 0 transparent}
.kb-road ol::after{content:"";position:absolute;left:20px;right:20px;top:44px;height:3px;background:repeating-linear-gradient(90deg,var(--aui-c-accent) 0 22px,transparent 22px 40px)}
.kb-road li{position:relative;z-index:1;display:grid;gap:14px;align-content:start}
.kb-stop{display:grid;place-items:center;width:90px;height:90px;border-radius:50%;background:var(--aui-c-accent);color:var(--aui-c-accent-fg);box-shadow:0 6px 0 oklch(from var(--aui-c-accent) calc(l*.68) c h)}
.kb-n{position:absolute;left:70px;top:-6px;display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--aui-c-text-inverse);color:var(--aui-c-text);font-weight:800}
.kb-road h3{font-size:30px;margin-top:8px}.kb-road p{font-size:18px;line-height:1.5;max-width:32ch;opacity:.86}
.kb-day{padding:110px 40px 100px}
.kb-day ol{list-style:none;margin:48px 0 0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
.kb-day li{display:grid;gap:12px;align-content:start;padding:26px;border-radius:24px;background:var(--aui-c-surface);box-shadow:0 6px 0 var(--aui-c-border-strong)}
.kb-day li[data-empty]{background:var(--aui-c-brand);color:var(--aui-c-brand-fg);box-shadow:0 6px 0 oklch(from var(--aui-c-brand) calc(l*.68) c h)}
.kb-heap{height:230px;display:flex;flex-direction:column-reverse;align-items:center;justify-content:flex-start;padding-bottom:6px;border-bottom:6px solid currentColor}
.kb-heap i{display:block;width:72%;height:16px;margin-top:-1px;border-radius:5px;background:var(--aui-c-surface-elevated);box-shadow:inset 0 0 0 2px var(--aui-c-text),0 3px 0 var(--aui-c-text);rotate:calc((var(--k) * 37 % 7 - 3) * 1deg);translate:calc((var(--k) * 23 % 9 - 4) * 2px) 0}
.kb-day li[data-empty] .kb-heap{justify-content:center;color:var(--aui-c-brand-fg)}
.kb-hour{display:flex;align-items:center;gap:10px;font-size:20px;font-weight:700;font-variant-numeric:tabular-nums}
.kb-left b{font-family:var(--aui-font-display);font-size:58px;font-weight:800;letter-spacing:-.05em;line-height:.9;margin-inline-end:6px}.kb-left{font-size:20px;font-weight:650}
.kb-day li>p:last-child{font-size:17px;line-height:1.5}
.kb-who{display:flex;align-items:center;gap:14px;margin-top:28px!important;font-size:16px;color:var(--aui-c-text-muted)}
.kb-price{padding:70px 40px 40px;background:var(--aui-c-surface-sunken)}
.kb-price .aui-pricegrid{align-items:end}
.kb-price .aui-pricing[data-highlight]{padding-block:44px 40px}
.kb-note{text-align:center;font-size:15px;color:var(--aui-c-text-muted);margin-top:24px!important}
.kb-faq{padding:90px 40px;max-width:900px;margin-inline:auto}
.kb-faq .aui-accordion{display:grid;gap:18px}
.kb-faq .aui-disclosure{position:relative;border:0!important;padding:34px 26px 6px;border-radius:10px;background:var(--aui-c-surface);box-shadow:0 5px 0 var(--aui-c-border-strong),inset 0 0 0 2px var(--aui-c-border-strong)}
.kb-faq .aui-disclosure::before{content:"";position:absolute;left:2px;right:2px;top:2px;height:28px;background:color-mix(in oklab,var(--aui-c-brand) 14%,var(--aui-c-surface));clip-path:polygon(0 0,100% 0,50% 100%);transform-origin:50% 0;transition:scale .25s}
.kb-faq .aui-disclosure[data-open]::before{scale:1 -1}
.kb-faq .aui-disclosure::after{content:"";position:absolute;right:20px;top:12px;width:30px;height:36px;border-radius:3px;background:var(--aui-c-accent);box-shadow:0 0 0 3px var(--aui-c-surface),0 0 0 5px var(--aui-c-accent)}
.kb-faq .aui-disclosure__btn{font-size:20px;font-weight:700;padding-inline-end:56px}
.kb-faq .aui-disclosure__body{font-size:18px;line-height:1.55;color:var(--aui-c-text)}
.kb-cta{display:grid;grid-template-columns:auto minmax(0,1fr);gap:56px;align-items:center;padding:80px 40px 100px}
.kb-zero--whole{font-size:clamp(220px,28cqi,400px);line-height:.8;text-shadow:0 12px 0 oklch(from var(--aui-c-brand) calc(l*.7) c h)}
.kb-cta h2{margin-bottom:26px}
.kb-signup{display:flex;flex-wrap:wrap;gap:14px;align-items:end;max-width:620px}
.kb-signup>:first-child{flex:1 1 280px}
.kb-small{font-size:16px;color:var(--aui-c-text-muted);margin-top:16px!important}
.kb-foot{display:flex;flex-wrap:wrap;align-items:center;gap:10px 28px;padding:22px 40px;border-top:4px solid var(--aui-c-text);font-size:16px}
.kb-foot>span{color:var(--aui-c-text-muted);flex:1}
.kb-foot nav{display:flex;gap:22px}.kb-foot nav a{color:inherit;font-weight:600;min-height:44px;display:inline-flex;align-items:center}
@container aui-root (max-width:760px){
 .kb-top{padding:14px 18px}
 .kb-in{grid-template-columns:minmax(0,1fr);padding:0 18px;min-height:0;gap:10px}
 .kb-zero{font-size:270px;order:2;margin-top:10px!important}
 .kb-say{padding:22px 0 0}.kb h1{font-size:44px}.kb-say p{font-size:18px}
 .kb-slot{grid-template-columns:minmax(0,1fr);padding:0 18px 26px;gap:12px}
 .kb-slip{margin-top:0!important}.kb-slip:first-child{margin-top:-30px!important}
 .kb-chan{grid-template-columns:minmax(0,1fr);padding:64px 18px;gap:30px}
 .kb-keys .aui-btn{--h:68px;font-size:17px;padding-inline:14px}
 .kb-pile{position:sticky;top:8px;padding:20px 16px;border-radius:22px}
 .kb-stack{min-height:0}
 .kb-road{padding:64px 18px}
 .kb-road ol{grid-template-columns:minmax(0,1fr);gap:34px;margin-top:36px;padding-left:4px}
 .kb-road ol::before{left:30px;right:auto;top:0;bottom:0;width:22px;height:auto}
 .kb-road ol::after{left:40px;right:auto;top:10px;bottom:10px;width:3px;height:auto;background:repeating-linear-gradient(180deg,var(--aui-c-accent) 0 22px,transparent 22px 40px)}
 .kb-road li{grid-template-columns:82px 1fr;column-gap:16px}.kb-road li>:is(h3,p){grid-column:2}.kb-stop{width:82px;height:82px;grid-row:1/span 3}
 .kb-n{left:58px}.kb-road h3{font-size:26px;margin-top:0}
 .kb-day{padding:64px 18px}
 .kb-day ol{grid-template-columns:minmax(0,1fr);gap:16px;margin-top:30px}
 .kb-day li{grid-template-columns:120px 1fr;column-gap:18px;padding:20px}.kb-heap{grid-row:1/span 4;height:170px}.kb-heap i{height:11px}
 .kb-left b{font-size:44px}
 .kb-price{padding:56px 18px 30px}
 .kb-faq{padding:64px 18px}
 .kb-faq .aui-disclosure{padding:30px 16px 4px}.kb-faq .aui-disclosure__btn{font-size:18px}
 .kb-cta{grid-template-columns:minmax(0,1fr);gap:10px;padding:56px 18px 70px}
 .kb-zero--whole{font-size:200px}
 .kb-foot{padding:20px 18px}
}
`}</style>
    </div>
  );
}
export { SaasLanding };

// ── template metadata (not copied into exported starters) ──
export const meta: TemplateMeta = {
  slug: 'saas-landing',
  name: 'SaaS landing page',
  description: 'A landing page for a shared shop inbox where the pile of letters empties: a giant 0 with the day’s last letters dropping into its slot, channel keys that add letters to a live pile, one letter’s way as a road with three stops, the pile through the day, pricing, letters you open for the FAQ, and sign-up.',
  tags: ['business'],
  recommendedPalettes: ['indigo-raspberry', 'cloud-dancer-persimmon', 'cool-blue-jade'],
  stylePack: 'press-it',
  sections: ['Hero', 'Channels', 'Features', 'How it works', 'Pricing', 'FAQ', 'Call to action', 'Footer'],
  lang: 'en',
  layout: 'page',
  theme: { typography: { display: '"Bricolage Grotesque Variable", system-ui, sans-serif', body: '"Bricolage Grotesque Variable", system-ui, sans-serif', ui: '"Bricolage Grotesque Variable", system-ui, sans-serif', displayWeight: 800, displayTracking: -0.045, bodyWeight: 450 } },
  ...usage('saas-landing'),
};
