// "Basil & Ember": orders on a rail. A grill restaurant where every dish is a paper slip hanging from the kitchen's rail:
// tear one off and it goes on your order; your order is the stack of slips you tore off with the total printed under it;
// the tables are keys on a plan of the room; the hours are a torn card. "Basil & Ember", its dishes and prices are made-up demo content.
import { useState, type CSSProperties } from 'react';
import * as A from '../index';
import { Beef, Cake, Carrot, Clock, Cookie, Fish, Flame, IceCreamCone, MapPin, Pizza, Salad, Sandwich, ShoppingBag, Soup, X } from '@tarunno/articon/react';
import { DemoNotice, Toy, type ToyPart, type ToyProps } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

type Dish = { id: string; course: string; name: string; description: string; price: number; ground: NonNullable<ToyProps['ground']>; toy: ToyPart; tag?: string };
const COURSES = [{ id: 'small', label: 'Small plates', note: 'To share, or not.' }, { id: 'fire', label: 'From the fire', note: 'Over charcoal and vine cuttings.' }, { id: 'pies', label: 'Pies and bowls', note: 'Out of the oven when it’s hot.' }, { id: 'sweet', label: 'Something sweet', note: 'Made in the morning.' }];
const DISHES: Dish[] = [
  { id: 'd1', course: 'small', name: 'Charred carrots', description: 'Lime butter, chilli crumbs.', price: 7, ground: 'mint', toy: { icon: Carrot, ink: 'accent2', size: 60, tilt: -20 }, tag: 'Vegetarian' },
  { id: 'd2', course: 'small', name: 'Everything green', description: 'Whatever came from the farm today.', price: 9, ground: 'sky', toy: { icon: Salad, ink: 'accent', size: 62 }, tag: 'Vegan' },
  { id: 'd3', course: 'small', name: 'Flatbread and two dips', description: 'Whipped feta, roasted pepper.', price: 9, ground: 'accent2', toy: { icon: Sandwich, ink: 'brand', size: 60 }, tag: 'Vegetarian' },
  { id: 'd4', course: 'fire', name: 'Ember chicken thigh', description: 'Garlic yoghurt, herb salad, pickled onion.', price: 17, ground: 'accent', toy: { icon: Flame, ink: 'brand', size: 58 } },
  { id: 'd5', course: 'fire', name: 'Whole bream', description: 'Over vine cuttings, with lemon.', price: 21, ground: 'mint', toy: { icon: Fish, ink: 'accent', size: 66, tilt: -8 } },
  { id: 'd6', course: 'fire', name: 'Lamb kofta', description: 'Tahini, tomato and cucumber, warm pitta.', price: 19, ground: 'accent2', toy: { icon: Beef, ink: 'brand', size: 60 } },
  { id: 'd7', course: 'pies', name: 'Burnt corner pie', description: 'Smoked tomato, basil.', price: 13, ground: 'accent2', toy: { icon: Pizza, ink: 'brand', size: 62 }, tag: 'Vegetarian' },
  { id: 'd8', course: 'pies', name: 'Spiced lentil soup', description: 'Red lentils, crispy shallots.', price: 12, ground: 'pink', toy: { icon: Soup, ink: 'accent', size: 60 }, tag: 'Vegan' },
  { id: 'd9', course: 'sweet', name: 'Ash ice cream', description: 'Tastes better than it sounds.', price: 6, ground: 'pink', toy: { icon: IceCreamCone, ink: 'brand', size: 62 } },
  { id: 'd10', course: 'sweet', name: 'Burnt honey cake', description: 'Crème fraîche, orange zest.', price: 7, ground: 'sky', toy: { icon: Cake, ink: 'accent2', size: 60 } },
  { id: 'd11', course: 'sweet', name: 'Two warm cookies', description: 'Brown butter, sea salt.', price: 4, ground: 'accent', toy: { icon: Cookie, ink: 'brand', size: 58 } },
];
const HERO = ['d5', 'd7', 'd2', 'd9'].map((id) => DISHES.find((d) => d.id === id)!);
const MODS = [
  { id: 'size', name: 'Portion', required: true, max: 1, options: [{ id: 'reg', label: 'Regular' }, { id: 'large', label: 'Large', price: 3 }] },
  { id: 'extras', name: 'Extras', max: 3, options: [{ id: 'bread', label: 'Extra flatbread', price: 2 }, { id: 'pickles', label: 'House pickles', price: 1.5 }, { id: 'chilli', label: 'Chilli oil', price: 0.5 }] },
];
const TABLES = [
  { id: '1', seats: 2, where: 'by the window', x: 9, y: 34, taken: false }, { id: '2', seats: 2, where: 'by the window', x: 9, y: 70, taken: true },
  { id: '3', seats: 4, where: 'in the middle', x: 31, y: 34, taken: false }, { id: '4', seats: 4, where: 'in the middle', x: 31, y: 70, taken: false },
  { id: '5', seats: 6, where: 'by the fire', x: 57, y: 34, taken: true }, { id: '6', seats: 8, where: 'the long table', x: 57, y: 70, taken: false },
  { id: '7', seats: 2, where: 'at the bar', x: 85, y: 52, taken: false },
];
const TIMES = ['17:30', '18:30', '19:00', '20:00', '21:00'];
const usd = (n: number) => A.money(n, 'USD', 'en-US');
type Line = { key: string; dish: Dish; mods: Record<string, string[]>; qty: number; unit: number };
const modPrice = (mods: Record<string, string[]>) => MODS.flatMap((g) => g.options.filter((o) => mods[g.id]?.includes(o.id))).reduce((a, o) => a + (o.price ?? 0), 0);

export default function Restaurant() {
  const [lines, setLines] = useState<Line[]>([{ key: 'd4-reg', dish: DISHES[3]!, mods: { size: ['reg'] }, qty: 1, unit: 17 }]);
  const [editing, setEditing] = useState<Dish | null>(null);
  const [mods, setMods] = useState<Record<string, string[]>>({ size: ['reg'] });
  const [type, setType] = useState('delivery');
  const [table, setTable] = useState<string | null>(null);
  const [time, setTime] = useState('19:00');
  const [booked, setBooked] = useState<string | null>(null);
  const count = lines.reduce((a, l) => a + l.qty, 0);
  const subtotal = lines.reduce((a, l) => a + l.unit * l.qty, 0);
  const fee = type === 'delivery' ? 3.5 : 0;
  const open = (d: Dish) => { setMods({ size: ['reg'] }); setEditing(d); };
  const addLine = () => {
    if (!editing) return;
    const key = `${editing.id}-${Object.values(mods).flat().sort().join('.')}`;
    const unit = editing.price + modPrice(mods);
    setLines((ls) => ls.some((l) => l.key === key) ? ls.map((l) => l.key === key ? { ...l, qty: l.qty + 1 } : l) : [...ls, { key, dish: editing, mods, qty: 1, unit }]);
    setEditing(null);
  };
  return (
    <div className="be">
      <DemoNotice />
      <header className="be-top" data-section="header">
        <a href="#top" className="be-brand">Basil &amp; Ember</a>
        <nav aria-label="Main"><a href="#menu">Menu</a><a href="#book">Book a table</a><a href="#visit">Visit</a></nav>
        <A.Button size="sm" tone="neutral" icon={ShoppingBag} href="#order">Order ({count})</A.Button>
      </header>
      <main id="top">
        <section className="be-hero" data-section="hero" aria-labelledby="be-h">
          <h1 id="be-h">The fire is lit at six.</h1>
          <ul className="be-rail be-rail--hero" aria-label="Tonight, from the rail">
            {HERO.map((d) => <li key={d.id}><a href={`#${d.course}`} className="be-slip"><Toy ground={d.ground} parts={[d.toy]} /><b>{d.name}</b><span>{d.description}</span><span className="be-price">{usd(d.price)}</span></a></li>)}
          </ul>
        </section>

        <section className="be-menu" id="menu" data-section="menu" aria-labelledby="be-m">
          <h2 id="be-m">Tear a slip off the rail</h2>
          {COURSES.map((c) => (
            <section key={c.id} id={c.id} className="be-course" aria-labelledby={`be-${c.id}`}>
              <div className="be-course__name"><h3 id={`be-${c.id}`}>{c.label}</h3><p>{c.note}</p></div>
              <ul className="be-rail">
                {DISHES.filter((d) => d.course === c.id).map((d) => (
                  <li key={d.id}><div className="be-slip">
                    <Toy ground={d.ground} parts={[d.toy]} />
                    <b>{d.name}</b><span>{d.description}</span>{d.tag && <span className="be-tag">{d.tag}</span>}
                    <span className="be-slip__end"><span className="be-price">{usd(d.price)}</span><A.Button size="sm" aria-label={`Add ${d.name}`} onClick={() => open(d)}>Add</A.Button></span>
                  </div></li>
                ))}
              </ul>
            </section>
          ))}
        </section>

        <section className="be-order" id="order" data-section="order" aria-labelledby="be-o">
          <div className="be-order__say">
            <h2 id="be-o">Your order</h2>
            <p>The slips you tore off. Change your mind and take one back.</p>
            <A.OrderTypePicker value={type} onValueChange={setType} />
          </div>
          <div className="be-order__pile">
            {lines.length ? (
              <ul className="be-torn">
                {lines.map((l) => (
                  <li key={l.key}>
                    <span><strong>{l.qty} × {l.dish.name}</strong><small>{MODS.flatMap((g) => g.options.filter((o) => l.mods[g.id]?.includes(o.id)).map((o) => o.label)).join(', ')}</small></span>
                    <span className="be-num">{usd(l.unit * l.qty)}</span>
                    <A.IconButton size="sm" variant="ghost" tone="neutral" label={`Remove ${l.dish.name}`} icon={X} onClick={() => setLines(lines.filter((x) => x.key !== l.key))} />
                  </li>
                ))}
              </ul>
            ) : <p className="be-empty">No slips yet. The rail is above.</p>}
            <div className="be-total">
              <p><span>Dishes</span><span className="be-num">{usd(subtotal)}</span></p>
              <p><span>{type === 'delivery' ? 'Delivery' : 'Pickup'}</span><span className="be-num">{fee ? usd(fee) : 'Free'}</span></p>
              <p><span>Ready in</span><span>{type === 'delivery' ? '35–45 min' : '20 min'}</span></p>
              <p className="be-total__pay"><span>To pay</span><span className="be-num">{usd(subtotal + fee)}</span></p>
              <A.Button size="lg" fullWidth disabled={!lines.length}>Send it to the kitchen</A.Button>
            </div>
          </div>
        </section>

        <section className="be-book" id="book" data-section="reservations" aria-labelledby="be-b">
          <div className="be-book__say">
            <h2 id="be-b">Pick your table</h2>
            <p>Every table in the room is a key. The pressed-in ones are taken tonight.</p>
          </div>
          <div className="be-room" role="group" aria-label="Tables tonight">
            <span className="be-room__fire" aria-hidden="true"><Flame variant="solid" size={22} />The fire</span>
            {TABLES.map((t) => (
              <button key={t.id} type="button" className="be-table" data-seats={t.seats} style={{ '--x': `${t.x}%`, '--y': `${t.y}%` } as CSSProperties}
                aria-pressed={table === t.id} disabled={t.taken} onClick={() => { setTable(t.id); setBooked(null); }}>
                <b>Table {t.id}</b>{' '}<small>{t.taken ? 'taken' : `${t.seats} seats`}</small><A.VisuallyHidden>{`, ${t.where}`}</A.VisuallyHidden>
              </button>
            ))}
          </div>
          <form className="be-book__form" onSubmit={(e) => { e.preventDefault(); if (table) setBooked(`Table ${table} is yours at ${time}. We keep it for fifteen minutes.`); }}>
            <A.ChoiceChips label="Time" options={TIMES.map((v) => ({ value: v, label: v }))} value={time} onValueChange={(v: string) => setTime(v)} />
            <A.TextField label="Name for the table" autoComplete="name" />
            <A.Button type="submit" size="lg" disabled={!table}>{table ? `Book table ${table}` : 'Pick a table first'}</A.Button>
            {booked && <A.Alert tone="success" title="Booked">{booked}</A.Alert>}
          </form>
        </section>

        <section className="be-visit" id="visit" data-section="visit" aria-labelledby="be-v">
          <div className="be-hours">
            <h2 id="be-v">When the fire is lit</h2>
            <dl>{[['Tuesday to Thursday', '17:00–23:00'], ['Friday and Saturday', '17:00–00:00'], ['Sunday', '12:00–17:00'], ['Monday', 'Closed']].map(([d, h]) => <div key={d}><dt>{d}</dt><dd>{h}</dd></div>)}</dl>
            <p><Clock size={20} aria-hidden="true" /> Last orders at 22:15.</p>
          </div>
          <div className="be-where">
            <p className="be-addr"><MapPin variant="solid" size={30} aria-hidden="true" /><span>21 Market Row<small>by the river, behind the fish market (demo address)</small></span></p>
            <div className="be-map" role="img" aria-label="A drawn map: Market Row runs along the river, and Basil & Ember is on the corner"><i className="be-map__river" /><i className="be-map__road" /><i className="be-map__road be-map__road--2" /><span className="be-map__pin"><MapPin variant="solid" size={44} /></span></div>
          </div>
        </section>
      </main>
      <a href="#order" className="be-peek"><ShoppingBag variant="solid" size={24} aria-hidden="true" /><span>Your order · {count} {count === 1 ? 'dish' : 'dishes'}</span><b>{usd(subtotal + fee)}</b></a>
      <footer className="be-foot" data-section="footer"><b>Basil &amp; Ember</b><span>A demo restaurant, made up for this page.</span><a href="#book">Book a table</a></footer>
      <A.Dialog open={!!editing} onOpenChange={(o) => { if (!o) setEditing(null); }} title={editing?.name ?? ''} description={editing ? `${editing.description} From ${usd(editing.price)}.` : undefined}
        footer={<><A.Button variant="ghost" tone="neutral" onClick={() => setEditing(null)}>Cancel</A.Button><A.Button onClick={addLine}>Add · {usd((editing?.price ?? 0) + modPrice(mods))}</A.Button></>}>
        <A.ModifierPicker groups={MODS} value={mods} onValueChange={setMods} />
      </A.Dialog>
      <style>{`
.be{overflow:clip}
.be h1,.be h2,.be h3{font-family:var(--aui-font-display);font-weight:800;letter-spacing:-.05em;margin:0;line-height:.95}
.be p{margin:0}
.be-top{display:flex;align-items:center;gap:28px;padding:18px 40px;background:var(--aui-c-brand);color:var(--aui-c-brand-fg)}
.be-brand{font-family:var(--aui-font-display);font-weight:800;font-size:22px;letter-spacing:-.03em;color:inherit;text-decoration:none}
.be-top nav{display:flex;gap:24px;margin-inline-start:auto}.be-top nav a{color:inherit;font-weight:650;min-height:44px;display:inline-flex;align-items:center}
.be-hero{background:var(--aui-c-brand);color:var(--aui-c-brand-fg);padding-bottom:70px}
.be h1{font-size:clamp(60px,10.6cqi,152px);line-height:.82;letter-spacing:-.06em;padding:14px 40px 46px}
.be-rail{list-style:none;margin:0;position:relative;padding:0 40px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:22px;align-items:start}
.be-rail::before{content:"";position:absolute;inset:0 0 auto;height:16px;background:linear-gradient(color-mix(in oklab,var(--aui-c-surface) 88%,var(--aui-c-text)),color-mix(in oklab,var(--aui-c-surface) 55%,var(--aui-c-text)));box-shadow:0 4px 0 color-mix(in oklab,var(--aui-c-surface) 35%,var(--aui-c-text))}
.be-slip{position:relative;display:flex;flex-direction:column;gap:4px;margin-top:8px;background:var(--aui-c-surface-elevated);color:var(--aui-c-text);padding:26px 16px 30px;text-decoration:none;font-size:16px;line-height:1.35;--b:12px;mask:conic-gradient(from -45deg at bottom,transparent,black 1deg 89deg,transparent 90deg) 50%/calc(2*var(--b)) 100%;-webkit-mask:conic-gradient(from -45deg at bottom,transparent,black 1deg 89deg,transparent 90deg) 50%/calc(2*var(--b)) 100%;transform-origin:50% 0;transition:rotate .18s}
.be-slip .aui-toy{height:170px;margin-bottom:12px;flex:none}
.be-slip b{font-family:var(--aui-font-display);font-size:23px;line-height:1.05;letter-spacing:-.03em}
.be-slip>span{color:var(--aui-c-text-muted)}
.be-price{font-family:var(--aui-font-display);font-size:28px;font-weight:800;letter-spacing:-.04em;color:var(--aui-c-text)!important}
a.be-slip .be-price{margin-top:10px}
a.be-slip:hover,a.be-slip:focus-visible{rotate:-2deg}
a.be-slip:focus-visible{outline:3px solid var(--aui-c-brand-fg);outline-offset:4px}
.be-rail--hero li:nth-child(2) .be-slip{padding-bottom:56px}.be-rail--hero li:nth-child(3) .be-slip{padding-bottom:40px}
.be-tag{align-self:flex-start;margin-top:6px;padding:2px 10px;border-radius:999px;background:var(--aui-c-accent);color:var(--aui-c-accent-fg)!important;font-size:13.5px;font-weight:700}
.be-slip__end{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:auto;padding-top:14px}
.be-menu{padding:100px 40px 70px}
.be-menu>h2,.be-order h2,.be-book h2,.be-hours h2{font-size:clamp(40px,5cqi,70px)}
.be-course{display:grid;grid-template-columns:220px minmax(0,1fr);gap:28px;margin-top:56px}
.be-course__name{padding-top:26px}.be-course h3{font-size:30px}.be-course__name p{margin-top:8px!important;color:var(--aui-c-text-muted);font-size:16px}
.be-course .be-rail{padding:0;grid-template-columns:repeat(3,minmax(0,1fr));align-items:stretch}
.be-course .be-slip{height:calc(100% - 8px)}.be-course .be-slip .aui-toy{height:140px}
.be-order{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:56px;padding:90px 40px;background:var(--aui-c-surface-sunken)}
.be-order__say{display:grid;gap:18px;align-content:start}.be-order__say>p{font-size:19px;max-width:34ch}
.be-order__pile{display:grid;justify-items:center}
.be-torn{list-style:none;margin:0;padding:0;width:min(100%,460px);display:grid}
.be-torn li{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:12px;align-items:center;padding:18px 18px 26px;margin-top:-10px;background:var(--aui-c-surface-elevated);font-size:17px;rotate:-1.5deg;--b:10px;mask:conic-gradient(from -45deg at bottom,transparent,black 1deg 89deg,transparent 90deg) 50%/calc(2*var(--b)) 100%;-webkit-mask:conic-gradient(from -45deg at bottom,transparent,black 1deg 89deg,transparent 90deg) 50%/calc(2*var(--b)) 100%;box-shadow:inset 0 3px 0 var(--aui-c-border)}
.be-torn li:nth-child(even){rotate:1.2deg}.be-torn li:first-child{margin-top:0}
.be-torn li>span:first-child{display:grid;gap:2px}.be-torn small{color:var(--aui-c-text-muted);font-size:14px}
.be-num{font-variant-numeric:tabular-nums;font-weight:700}
.be-empty{padding:30px;color:var(--aui-c-text-muted);font-size:18px}
.be-total{width:min(100%,460px);display:grid;gap:8px;margin-top:18px;padding:22px 22px 24px;font-family:var(--aui-font-code);font-size:15px;border-top:3px dashed var(--aui-c-border-strong)}
.be-total p{display:flex;justify-content:space-between;gap:12px}
.be-total__pay{font-size:21px;font-weight:800;padding:10px 0 12px;text-transform:uppercase}
.be-book{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr);grid-template-rows:auto 1fr;gap:26px 56px;padding:100px 40px}
.be-book__say{display:grid;gap:16px;align-content:start}.be-book__say p{font-size:19px;max-width:34ch}
.be-room{grid-column:2;grid-row:1/span 2;position:relative;aspect-ratio:16/11;border-radius:22px;background:var(--aui-c-surface);box-shadow:inset 0 0 0 3px var(--aui-c-border-strong),0 6px 0 var(--aui-c-border-strong)}
.be-room__fire{position:absolute;left:50%;top:0;translate:-50% 0;display:inline-flex;align-items:center;gap:8px;padding:8px 26px 10px;border-radius:0 0 16px 16px;background:var(--aui-c-brand);color:var(--aui-c-brand-fg);font-weight:750}
.be-table{all:unset;box-sizing:border-box;position:absolute;left:var(--x);top:var(--y);translate:-50% -50%;display:grid;place-content:center;gap:2px;text-align:center;cursor:pointer;width:104px;height:92px;border-radius:18px;background:var(--aui-c-surface-elevated);color:var(--aui-c-text);box-shadow:inset 0 0 0 2px var(--aui-c-border-strong),0 7px 0 var(--aui-c-border-strong);transition:translate .1s,box-shadow .1s}
.be-table[data-seats='2']{width:92px;height:92px;border-radius:50%}
.be-table[data-seats='6']{width:170px}.be-table[data-seats='8']{width:200px}
.be-table b{font-size:17px}.be-table small{font-size:14px;color:var(--aui-c-text-muted)}.be-table small::first-letter{text-transform:uppercase}
.be-table:hover:not(:disabled){translate:-50% calc(-50% - 2px)}
.be-table[aria-pressed='true']{background:var(--aui-c-brand);color:var(--aui-c-brand-fg);box-shadow:0 3px 0 oklch(from var(--aui-c-brand) calc(l*.62) c h);translate:-50% calc(-50% + 4px)}
.be-table[aria-pressed='true'] small{color:inherit}
.be-table:disabled{cursor:not-allowed;background:var(--aui-c-surface-sunken);box-shadow:inset 0 4px 0 var(--aui-c-border-strong);translate:-50% calc(-50% + 6px)}
.be-table:focus-visible{outline:3px solid var(--aui-c-text);outline-offset:4px}
.be-book__form{display:grid;gap:18px;align-content:start;max-width:440px}
.be-book__form .aui-btn{justify-self:start}
.be-visit{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:48px;padding:90px 40px 100px;background:var(--aui-c-accent);color:var(--aui-c-accent-fg)}
.be-hours{display:grid;gap:18px;padding:40px 34px 34px;background:var(--aui-c-surface-elevated);color:var(--aui-c-text);rotate:-1.5deg;align-self:start;--b:12px;mask:conic-gradient(from 135deg at top,transparent,black 1deg 89deg,transparent 90deg) 50%/calc(2*var(--b)) 100%;-webkit-mask:conic-gradient(from 135deg at top,transparent,black 1deg 89deg,transparent 90deg) 50%/calc(2*var(--b)) 100%}
.be-hours h2{font-size:clamp(34px,3.6cqi,50px)}
.be-hours dl{margin:0;display:grid}.be-hours dl div{display:flex;justify-content:space-between;gap:16px;padding:12px 0;border-bottom:2px solid var(--aui-c-border);font-size:18px}.be-hours dd{margin:0;font-weight:750;font-variant-numeric:tabular-nums;white-space:nowrap}
.be-hours>p{display:flex;align-items:center;gap:8px;color:var(--aui-c-text-muted)}
.be-where{display:grid;gap:20px;align-content:start}
.be-addr{display:flex;gap:14px;align-items:flex-start;font-family:var(--aui-font-display);font-size:34px;font-weight:800;letter-spacing:-.04em;line-height:1}.be-addr small{display:block;font-family:var(--aui-font-body);font-size:17px;font-weight:500;letter-spacing:0;margin-top:8px}
.be-map{position:relative;aspect-ratio:16/10;border-radius:20px;overflow:hidden;background:var(--aui-c-surface);box-shadow:inset 0 0 0 3px var(--aui-c-text),0 6px 0 var(--aui-c-text)}
.be-map i{position:absolute;display:block}
.be-map__river{left:-10%;right:-10%;bottom:12%;height:22%;background:var(--aui-c-info-text,var(--aui-c-brand));opacity:.35;rotate:-6deg;border-radius:40%}
.be-map__road{left:0;right:0;top:38%;height:22px;background:var(--aui-c-surface-sunken);box-shadow:inset 0 0 0 2px var(--aui-c-border-strong)}
.be-map__road--2{left:58%;right:auto;top:0;bottom:0;width:22px;height:auto}
.be-map__pin{position:absolute;left:58%;top:38%;translate:-30% -88%;color:var(--aui-c-brand)}
.be-peek{display:none}
.be-foot{display:flex;flex-wrap:wrap;gap:10px 26px;align-items:center;padding:24px 40px;background:var(--aui-c-brand);color:var(--aui-c-brand-fg);font-size:16px}
.be-foot b{font-family:var(--aui-font-display);font-size:22px}.be-foot span{flex:1}.be-foot a{color:inherit;font-weight:700;min-height:44px;display:inline-flex;align-items:center}
@media (prefers-reduced-motion:reduce){.be-slip,.be-table{transition:none}}
@container aui-root (max-width:760px){
 .be-top{padding:12px 16px;gap:12px}.be-top nav{display:none}.be-top .aui-btn{margin-inline-start:auto}.be-brand{font-size:19px}
 .be h1{font-size:72px;padding:10px 18px 30px}
 .be-hero{padding-bottom:40px}
 .be-rail,.be-course .be-rail{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;padding:0 18px 20px;gap:14px;scrollbar-width:none}
 .be-rail::before{display:none}
 .be-rail,.be-course .be-rail{background:linear-gradient(color-mix(in oklab,var(--aui-c-surface) 88%,var(--aui-c-text)),color-mix(in oklab,var(--aui-c-surface) 55%,var(--aui-c-text))) 0 0/100% 16px no-repeat local,linear-gradient(color-mix(in oklab,var(--aui-c-surface) 35%,var(--aui-c-text)) 0 0) 0 16px/100% 4px no-repeat local}
 .be-rail li{flex:0 0 218px;scroll-snap-align:start;scroll-margin-inline-start:18px}
 .be-slip .aui-toy{height:140px}
 .be-menu{padding:64px 0 40px}.be-menu>h2{padding:0 18px}
 .be-course{grid-template-columns:minmax(0,1fr);gap:14px;margin-top:40px}.be-course__name{padding:0 18px}.be-course h3{font-size:26px}
 .be-order{grid-template-columns:minmax(0,1fr);gap:28px;padding:64px 16px}
 .be-book{grid-template-columns:minmax(0,1fr);grid-template-rows:none;gap:22px;padding:64px 16px}
 .be-room{grid-column:auto;grid-row:auto;aspect-ratio:auto;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 14px;padding:62px 14px 22px}
 .be-table{position:relative;left:auto;top:auto;translate:none;width:auto!important;height:84px}
 .be-table[data-seats='2']{border-radius:42px}
 .be-table:hover:not(:disabled){translate:0 -2px}.be-table[aria-pressed='true']{translate:0 4px}.be-table:disabled{translate:0 6px}
 .be-book__form .aui-btn{justify-self:stretch}
 .be-visit{grid-template-columns:minmax(0,1fr);gap:30px;padding:64px 16px 70px}
 .be-hours{padding:34px 18px 26px;rotate:-1deg}.be-hours dl div{font-size:16px;align-items:baseline}.be-addr{font-size:28px}
 .be-peek{position:sticky;bottom:calc(10px + var(--tpl-bar-room, 0px));z-index:6;margin:0 12px;display:flex;align-items:center;gap:12px;min-height:60px;padding:0 18px;border-radius:16px 16px 6px 6px;background:var(--aui-c-text);color:var(--aui-c-text-inverse);text-decoration:none;font-weight:700;box-shadow:0 5px 0 color-mix(in oklab,var(--aui-c-text) 70%,black)}
 .be-peek span{flex:1}
 .be-foot{padding:22px 16px}
}
`}</style>
    </div>
  );
}
export { Restaurant };

// ── template metadata (not copied into exported starters) ──
export const meta: TemplateMeta = {
  slug: 'restaurant',
  name: 'Restaurant and food ordering',
  description: 'A grill restaurant where the menu hangs from the kitchen’s rail: every dish is a paper slip with its own picture, in courses; adding one opens portion and extras; your order is the stack of slips with the total printed under it; tables are keys on a plan of the room; the hours are a torn card beside a drawn map.',
  tags: ['commerce', 'business'],
  recommendedPalettes: ['food-market-tomato-basil', 'terracotta-linen', 'espresso-noir-caramel'],
  stylePack: 'press-it',
  sections: ['Header', 'Hero', 'Menu', 'Order', 'Reservations', 'Visit', 'Footer'],
  lang: 'en',
  layout: 'page',
  theme: { typography: { display: '"Bricolage Grotesque Variable", system-ui, sans-serif', body: '"Bricolage Grotesque Variable", system-ui, sans-serif', ui: '"Bricolage Grotesque Variable", system-ui, sans-serif', displayWeight: 800, displayTracking: -0.045, bodyWeight: 450 } },
  ...usage('restaurant'),
};
