// Restaurant and food ordering: header, hero, menu with category navigation and an add-to-order dialog with modifiers,
// order summary with delivery or pickup, table reservations, visit details and footer.
// "Basil & Ember", its dishes and prices are made-up demo content.
import { useState } from 'react';
import * as A from '../index';
import { UtensilsCrossed, ShoppingBag, Clock, MapPin, Phone, Leaf, Flame, CalendarDays, X } from '@tarunno/articon/react';
import { DemoNotice } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

type Dish = { id: string; cat: string; name: string; description: string; price: number; tags?: string[]; scene?: A.SceneName };
const CATS = [{ id: 'small', label: 'Small plates' }, { id: 'mains', label: 'From the grill' }, { id: 'bowls', label: 'Bowls' }, { id: 'sweet', label: 'Something sweet' }];
const DISHES: Dish[] = [
  { id: 'd1', cat: 'small', name: 'Charred corn, lime butter', description: 'Smoked salt, chilli crumbs.', price: 7, tags: ['Vegetarian'] },
  { id: 'd2', cat: 'small', name: 'Crispy chickpeas', description: 'Cumin, sumac and a squeeze of lemon.', price: 6, tags: ['Vegan'] },
  { id: 'd3', cat: 'small', name: 'Flatbread and two dips', description: 'Whipped feta, roasted pepper.', price: 9, tags: ['Vegetarian'], scene: 'food' },
  { id: 'd4', cat: 'mains', name: 'Ember chicken thigh', description: 'Garlic yoghurt, herb salad, pickled onion.', price: 17, scene: 'food' },
  { id: 'd5', cat: 'mains', name: 'Grilled aubergine', description: 'Miso glaze, sesame, spring onion.', price: 15, tags: ['Vegan'] },
  { id: 'd6', cat: 'mains', name: 'Lamb kofta', description: 'Tahini, tomato and cucumber, warm pitta.', price: 19 },
  { id: 'd7', cat: 'bowls', name: 'Green rice bowl', description: 'Herb rice, greens, soft egg, chilli oil.', price: 13, tags: ['Vegetarian'] },
  { id: 'd8', cat: 'bowls', name: 'Spiced lentil bowl', description: 'Red lentils, crispy shallots, flatbread.', price: 12, tags: ['Vegan'] },
  { id: 'd9', cat: 'sweet', name: 'Burnt honey cake', description: 'Crème fraîche, orange zest.', price: 7 },
  { id: 'd10', cat: 'sweet', name: 'Cardamom rice pudding', description: 'Pistachio, rose syrup.', price: 6, tags: ['Vegetarian'] },
];
const MODS = [
  { id: 'size', name: 'Portion', required: true, max: 1, options: [{ id: 'reg', label: 'Regular' }, { id: 'large', label: 'Large', price: 3 }] },
  { id: 'extras', name: 'Extras', max: 3, options: [{ id: 'bread', label: 'Extra flatbread', price: 2 }, { id: 'pickles', label: 'House pickles', price: 1.5 }, { id: 'chilli', label: 'Chilli oil', price: 0.5 }] },
];
const usd = (n: number) => A.money(n, 'USD', 'en-US');
type Line = { key: string; dish: Dish; mods: Record<string, string[]>; qty: number; unit: number };
const modPrice = (mods: Record<string, string[]>) => MODS.flatMap((g) => g.options.filter((o) => mods[g.id]?.includes(o.id))).reduce((a, o) => a + (o.price ?? 0), 0);

export default function Restaurant() {
  const [lines, setLines] = useState<Line[]>([{ key: 'd4-reg', dish: DISHES[3]!, mods: { size: ['reg'] }, qty: 1, unit: 17 }]);
  const [editing, setEditing] = useState<Dish | null>(null);
  const [mods, setMods] = useState<Record<string, string[]>>({ size: ['reg'] });
  const [type, setType] = useState('delivery');
  const [booked, setBooked] = useState<string | null>(null);
  const subtotal = lines.reduce((a, l) => a + l.unit * l.qty, 0);
  const fee = type === 'delivery' ? 3.5 : 0;
  const addLine = () => {
    if (!editing) return;
    const key = `${editing.id}-${Object.values(mods).flat().sort().join('.')}`;
    const unit = editing.price + modPrice(mods);
    setLines((ls) => ls.some((l) => l.key === key) ? ls.map((l) => l.key === key ? { ...l, qty: l.qty + 1 } : l) : [...ls, { key, dish: editing, mods, qty: 1, unit }]);
    setEditing(null);
  };
  return (
    <div className="tpl-rs">
      <DemoNotice />
      <div data-section="header">
        <A.SiteHeader position="sticky" brand={<a href="#top" className="tpl-rs__brand"><UtensilsCrossed size={22} aria-hidden="true" /> Basil &amp; Ember</a>}
          items={[{ label: 'Menu', href: '#menu' }, { label: 'Order', href: '#order' }, { label: 'Book a table', href: '#book' }, { label: 'Visit', href: '#visit' }]}
          actions={<A.Button size="sm" icon={ShoppingBag} href="#order">Order ({lines.reduce((a, l) => a + l.qty, 0)})</A.Button>} />
      </div>
      <main id="top">
        <section data-section="hero">
          <A.Hero layout="split" kicker="Neighbourhood grill · open every evening" title="Small plates, live fire, long tables."
            lead="Seasonal vegetables and good meat cooked over charcoal. Order for delivery or pickup, or book a table for tonight."
            actions={<><A.Button size="lg" href="#menu">See the menu</A.Button><A.Button size="lg" variant="outline" tone="neutral" icon={CalendarDays} href="#book">Book a table</A.Button></>}
            media={<A.ScenePlaceholder scene="food" ratio="5 / 4" label="Illustration of shared plates on a table (demo)" />} />
        </section>
        <section id="menu" data-section="menu" className="aui-container tpl-rs__pad">
          <A.SectionHeading title="Menu" description="Prices include tax. Tell us about allergies when you order." />
          <div className="tpl-rs__menu">
            <A.MenuCategoryNav categories={CATS} />
            <div className="tpl-rs__cats">
              {CATS.map((c) => (
                <section key={c.id} id={c.id} aria-labelledby={`${c.id}-h`}>
                  <h3 id={`${c.id}-h`} className="tpl-rs__cat">{c.label}</h3>
                  <div className="tpl-rs__items">
                    {DISHES.filter((d) => d.cat === c.id).map((d) => <A.MenuItemCard key={d.id} name={d.name} description={d.description} price={usd(d.price)} tags={d.tags} image={d.scene ? <A.ScenePlaceholder scene={d.scene} ratio="1" /> : undefined} onAdd={() => { setMods({ size: ['reg'] }); setEditing(d); }} />)}
                  </div>
                </section>
              ))}
            </div>
          </div>
        </section>
        <section id="order" data-section="order" className="tpl-rs__band">
          <div className="aui-container tpl-rs__two">
            <A.Stack gap={5}>
              <A.SectionHeading title="Your order" />
              <A.OrderTypePicker value={type} onValueChange={setType} />
              {lines.length ? (
                <ul className="tpl-rs__lines">
                  {lines.map((l) => (
                    <li key={l.key}>
                      <span><strong>{l.qty} × {l.dish.name}</strong><span className="aui-muted">{MODS.flatMap((g) => g.options.filter((o) => l.mods[g.id]?.includes(o.id)).map((o) => o.label)).join(', ')}</span></span>
                      <span className="aui-num">{usd(l.unit * l.qty)}</span>
                      <A.IconButton size="sm" variant="ghost" tone="neutral" label={`Remove ${l.dish.name}`} icon={X} onClick={() => setLines(lines.filter((x) => x.key !== l.key))} />
                    </li>
                  ))}
                </ul>
              ) : <A.EmptyState size="sm" title="Nothing in your order yet" description="Add dishes from the menu." />}
            </A.Stack>
            <A.SummaryCard title="Total" rows={[{ label: 'Subtotal', value: usd(subtotal) }, { label: type === 'delivery' ? 'Delivery' : 'Pickup', value: fee ? usd(fee) : 'Free' }, { label: 'Ready in', value: type === 'delivery' ? '35–45 min' : '20 min' }, { label: 'To pay', value: <strong>{usd(subtotal + fee)}</strong> }]} action={<A.Button disabled={!lines.length}>Checkout</A.Button>} />
          </div>
        </section>
        <section id="book" data-section="reservations" className="aui-container tpl-rs__pad tpl-rs__two">
          <A.Stack gap={4}>
            <A.SectionHeading title="Book a table" description="Tables for up to 8 online. For larger groups, call us." />
            <A.Inline gap={5} wrap className="tpl-rs__facts"><span><Clock size={18} aria-hidden="true" /> Tue–Sun, 17:00–23:00</span><span><Leaf size={18} aria-hidden="true" /> Vegan options on every course</span><span><Flame size={18} aria-hidden="true" /> Open kitchen</span></A.Inline>
            {booked && <A.Alert tone="success" title="Table booked">{booked}</A.Alert>}
          </A.Stack>
          <A.Card pad="lg">
            <A.ReservationForm maxParty={8} locale="en-GB" timesFor={(_d, party) => ['17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00'].map((t, i) => ({ value: t, label: t, disabled: party > 4 && i % 3 === 1 }))}
              onSubmit={(v) => new Promise<void>((r) => setTimeout(() => { setBooked(`${v.party} people on ${v.date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} at ${v.time}. See you then, ${v.name || 'friend'}.`); r(); }, 500))} />
          </A.Card>
        </section>
        <section id="visit" data-section="visit" className="tpl-rs__band">
          <div className="aui-container tpl-rs__two">
            <A.ScenePlaceholder scene="city" ratio="16 / 9" label="Illustration of the street outside (demo)" />
            <A.Stack gap={4}>
              <A.SectionHeading title="Visit us" />
              <A.ContactDetails items={[{ icon: MapPin, label: 'Address', value: '21 Market Row (demo address)' }, { icon: Phone, label: 'Phone', value: '000 000 0000 (demo)' }, { icon: Clock, label: 'Kitchen', value: 'Last orders 22:15' }]} />
            </A.Stack>
          </div>
        </section>
      </main>
      <div data-section="footer">
        <A.SiteFooter brand={<span className="tpl-rs__brand"><UtensilsCrossed size={20} aria-hidden="true" /> Basil &amp; Ember</span>} tagline="Neighbourhood grill (demo restaurant)."
          groups={[{ title: 'Eat', links: [{ label: 'Menu', href: '#menu' }, { label: 'Order', href: '#order' }, { label: 'Gift cards', href: '#' }] }, { title: 'Visit', links: [{ label: 'Book a table', href: '#book' }, { label: 'Private dining', href: '#' }, { label: 'Allergens', href: '#' }] }]}
          legal={<A.LegalBar owner="Basil & Ember (demo)" links={[{ label: 'Privacy', href: '#' }, { label: 'Terms', href: '#' }]} />} />
      </div>
      <A.Dialog open={!!editing} onOpenChange={(o) => { if (!o) setEditing(null); }} title={editing?.name ?? ''} description={editing ? `${editing.description} From ${usd(editing.price)}.` : undefined}
        footer={<><A.Button variant="ghost" tone="neutral" onClick={() => setEditing(null)}>Cancel</A.Button><A.Button onClick={addLine}>Add · {usd((editing?.price ?? 0) + modPrice(mods))}</A.Button></>}>
        <A.ModifierPicker groups={MODS} value={mods} onValueChange={setMods} />
      </A.Dialog>
      <style>{`
.tpl-rs__brand{display:inline-flex;align-items:center;gap:var(--aui-s-2);font-weight:700;color:inherit;text-decoration:none}
.tpl-rs__pad{padding-block:var(--aui-s-10)}
.tpl-rs__band{background:var(--aui-c-surface-sunken);padding-block:var(--aui-s-10)}
.tpl-rs__menu{display:grid;gap:var(--aui-s-6);grid-template-columns:minmax(0,1fr)}
.tpl-rs__cats{display:grid;gap:var(--aui-s-8)}
.tpl-rs__cat{margin:0 0 var(--aui-s-4);font-family:var(--aui-font-display);font-size:var(--aui-fs-xl)}
.tpl-rs__items{display:grid;gap:var(--aui-s-4);grid-template-columns:repeat(auto-fill,minmax(min(340px,100%),1fr))}
.tpl-rs__two{display:grid;gap:var(--aui-s-8);grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr));align-items:start}
.tpl-rs__lines{list-style:none;margin:0;padding:0;display:grid}
.tpl-rs__lines li{display:grid;grid-template-columns:1fr auto auto;gap:var(--aui-s-3);align-items:center;padding-block:var(--aui-s-3);border-top:var(--aui-bw) solid var(--aui-c-divider)}
.tpl-rs__lines li>span:first-child{display:grid;gap:2px}.tpl-rs__lines .aui-muted{font-size:var(--aui-fs-sm)}
.tpl-rs__facts{color:var(--aui-c-text-muted)}.tpl-rs__facts span{display:inline-flex;align-items:center;gap:var(--aui-s-2)}
`}</style>
    </div>
  );
}
export { Restaurant };

// ── template metadata (not copied into exported starters) ──
export const meta: TemplateMeta = {
  slug: 'restaurant',
  name: 'Restaurant and food ordering',
  description: 'Restaurant site with a categorised menu, an add-to-order dialog with portion and extras, delivery or pickup, an order summary, table reservations and visit details.',
  tags: ['commerce', 'business'],
  recommendedPalettes: ['food-market-tomato-basil', 'terracotta-linen', 'espresso-noir-caramel'],
  stylePack: 'press-it',
  sections: ['Header', 'Hero', 'Menu', 'Order', 'Reservations', 'Visit', 'Footer'],
  lang: 'en',
  layout: 'page',
  theme: { typography: { display: '"Bricolage Grotesque Variable", system-ui, sans-serif', body: '"Bricolage Grotesque Variable", system-ui, sans-serif', ui: '"Bricolage Grotesque Variable", system-ui, sans-serif', displayWeight: 800, displayTracking: -0.045, bodyWeight: 450 } },
  ...usage('restaurant'),
};
