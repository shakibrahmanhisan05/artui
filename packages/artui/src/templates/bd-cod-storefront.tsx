// "Nakshi Ghor": a painted rickshaw panel. A Bangladeshi cash-on-delivery shop, English by default and Bangla with
// locale="bn": scalloped trim, three loud colours, products in painted arches with their prices as stamps, delivery as two
// tickets you press, the order as four steps on one tall slip (cash on delivery first, a wallet only if you want), the
// questions as painted doors. "Nakshi Ghor" / "নকশি ঘর", its products, prices, delivery fees and the wallet entries are
// made-up demo content: the wallets are unnamed ("Wallet A/B/C", "ওয়ালেট ক/খ/গ") with placeholder numbers.
import { useMemo, useState } from 'react';
import * as A from '../index';
import { Banknote, Bath, Check, Leaf, Milk, MessageCircle, Phone, Plus, RotateCcw, Shirt, ShoppingBag, Sofa, Store, Ticket, Truck } from '@tarunno/articon/react';
import { DemoNotice, Toy, type ToyPart, type ToyProps } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

const bn = (n: number | string) => A.toBanglaDigits(n);
type Zone = A.DeliveryZone & { label: string; description: string; fee: number; eta: { min: number; max: number; unit: 'day' } };
const LOOK: Record<string, { ground: NonNullable<ToyProps['ground']>; parts: ToyPart[] }> = {
  gamchha: { ground: 'sky', parts: [{ icon: Bath, ink: 'brand', size: 58 }] },
  kantha: { ground: 'accent2', parts: [{ icon: Sofa, ink: 'brand', size: 62 }] },
  jute: { ground: 'mint', parts: [{ icon: ShoppingBag, ink: 'accent2', size: 58 }] },
  clay: { ground: 'pink', parts: [{ icon: Milk, ink: 'brand', size: 58, tilt: -8 }] },
  saree: { ground: 'accent', parts: [{ icon: Shirt, ink: 'accent2', size: 64 }] },
  mat: { ground: 'sky', parts: [{ icon: Leaf, ink: 'accent', size: 60, tilt: 14 }] },
};
const HERO = ['kantha', 'saree', 'jute'];

const BN = {
  digits: 'bn' as A.DigitSet,
  num: (n: number | string): string => bn(n),
  products: [
    { id: 'gamchha', name: `হাতে বোনা গামছা (${bn(2)}টি)`, note: 'সুতি, নরম, দ্রুত শুকায়', price: 450 },
    { id: 'kantha', name: 'নকশি কাঁথার কুশন কভার', note: `হাতের সেলাই, ${bn(16)}×${bn(16)} ইঞ্চি`, price: 690, compareAt: 850 },
    { id: 'jute', name: 'পাটের শপিং ব্যাগ', note: 'মজবুত হাতল, ভেতরে পকেট', price: 380 },
    { id: 'clay', name: 'মাটির পানির জগ', note: `হাতে গড়া, ${bn('1.5')} লিটার`, price: 520 },
    { id: 'saree', name: 'সুতি তাঁতের শাড়ি', note: 'হালকা, প্রতিদিন পরার জন্য', price: 1850 },
    { id: 'mat', name: 'শীতলপাটি (ছোট)', note: 'বসার বা নামাজের জন্য', price: 980 },
  ] as { id: string; name: string; note: string; price: number; compareAt?: number }[],
  zones: [
    { id: 'dhaka', label: 'ঢাকার ভেতরে', description: 'সিটি কর্পোরেশন এলাকা', fee: 60, eta: { min: 1, max: 2, unit: 'day' } },
    { id: 'outside', label: 'ঢাকার বাইরে', description: 'সব জেলা ও উপজেলা সদর', fee: 130, eta: { min: 3, max: 5, unit: 'day' } },
  ] as Zone[],
  wallets: [
    { id: 'a', name: 'ওয়ালেট ক', number: '01XXXXXXXXX', note: 'পার্সোনাল নম্বর (ডেমো)' },
    { id: 'b', name: 'ওয়ালেট খ', number: '01XXXXXXXXX', note: 'পার্সোনাল নম্বর (ডেমো)' },
    { id: 'c', name: 'ওয়ালেট গ', number: '01XXXXXXXXX', note: 'মার্চেন্ট নম্বর (ডেমো)' },
  ] as A.MobileWallet[],
  mainMenu: 'প্রধান মেনু',
  shop: 'নকশি ঘর',
  nav: { products: 'পণ্য', delivery: 'ডেলিভারি', faq: 'প্রশ্ন' },
  call: 'ফোনে অর্ডার',
  bag: (n: number) => `ব্যাগ, ${bn(n)}টি পণ্য`,
  hero: {
    title: 'যশোরে হাতে সেলাই, টাকা দিন দরজায়',
    lead: 'পছন্দের জিনিস বাছুন, ঠিকানা দিন, আর টাকা দেওয়ার আগে নিজের হাতে ধরে দেখুন।',
    order: 'ক্যাশ অন ডেলিভারিতে অর্ডার করুন',
    picks: 'দোকানের তিনটি জিনিস',
  },
  trust: {
    label: 'এখানে কেনাকাটা যেভাবে',
    fast: (a: number, b: number, fee: string) => `ঢাকার ভেতরে ${bn(a)}–${bn(b)} দিনে, ${fee}`,
    check: 'পার্সেল খুলে দেখে তারপর টাকা',
    back: `ত্রুটি থাকলে ${bn(7)} দিনে ফেরত`,
  },
  productsTitle: 'নতুন এসেছে',
  productsDescription: 'সব দাম টাকায়, ভ্যাটসহ। ডেলিভারি চার্জ আলাদা।',
  oldPrice: 'আগের দাম ',
  inBagMore: (qty: number, name: string) => `ব্যাগে আছে (${bn(qty)}): ${name}, আরও একটি যোগ করুন`,
  addNamed: (name: string) => `${name} ব্যাগে যোগ করুন`,
  inBag: (qty: number) => `ব্যাগে আছে (${bn(qty)})`,
  add: 'ব্যাগে যোগ করুন',
  deliveryTitle: 'ডেলিভারি চার্জ ও সময়',
  deliveryDescription: 'দুটি টিকিট। আপনারটি চাপুন, নিচের অর্ডার সেই এলাকা দিয়েই শুরু হবে।',
  days: (a: number, b: number) => `${bn(a)}–${bn(b)} দিনে পৌঁছাবে`,
  fee: 'ডেলিভারি চার্জ',
  yours: 'আপনার এলাকা',
  orderTitle: 'অর্ডার করুন',
  orderDescription: (n: number) => `ব্যাগে ${bn(n)}টি পণ্য। চার ধাপে অর্ডার শেষ।`,
  cod: 'ক্যাশ অন ডেলিভারি',
  placedTitle: 'অর্ডার পেয়েছি, ধন্যবাদ!',
  placedDescription: (total: string, phone: string) => `মোট ${total}। পাঠানোর আগে ${phone} নম্বরে ফোন করে নিশ্চিত করব।`,
  shopAgain: 'আবার কেনাকাটা করুন',
  emptyTitle: 'ব্যাগ খালি',
  emptyDescription: 'পছন্দের পণ্য ব্যাগে যোগ করুন, তারপর এখানে অর্ডার করুন।',
  seeProducts: 'পণ্য দেখুন',
  walletTitle: 'আগে পেমেন্ট করতে চান? (ঐচ্ছিক)',
  walletBody: 'ঢাকার বাইরে বড় অর্ডারে মোবাইল ওয়ালেটে ডেলিভারি চার্জ আগে নিতে পারি। নম্বরগুলো ডেমো, আসল দোকানে নিজের নম্বর বসান।',
  walletLegend: 'ওয়ালেট বাছুন',
  faqTitle: 'সাধারণ প্রশ্ন',
  faq: [
    { q: 'পণ্য দেখে টাকা দেওয়া যাবে?', a: 'হ্যাঁ। ডেলিভারি ম্যানের সামনে প্যাকেট খুলে দেখে তারপর টাকা দিন।' },
    { q: 'ঢাকার বাইরে কত দিন লাগে?', a: `সাধারণত ${bn(3)}–${bn(5)} দিন। দূরের উপজেলায় এক-দুই দিন বেশি লাগতে পারে।` },
    { q: 'পণ্য পছন্দ না হলে?', a: `ত্রুটি থাকলে ${bn(7)} দিনের মধ্যে জানান, আমরা বদলে দেব বা টাকা ফেরত দেব।` },
    { q: 'ফোনে অর্ডার করা যায়?', a: 'যায়। নিচের নম্বরে কল বা মেসেজ করুন, আমরা অর্ডার লিখে নেব।' },
  ],
  go: 'ক্যাশ অন ডেলিভারিতে অর্ডার',
  tagline: 'দেশি হাতের কাজ, সারা দেশে ক্যাশ অন ডেলিভারি।',
  footerDistricts: `${bn(64)} জেলায় ডেলিভারি`,
  footerPhone: `ফোন: ${bn('01')}XXXXXXXXX (ডেমো)`,
  footer: { help: 'সাহায্য', delivery: 'ডেলিভারি', returns: 'ফেরত ও বদল', track: 'অর্ডার ট্র্যাক', shop: 'দোকান', makers: 'আমাদের কারিগর', wholesale: 'পাইকারি অর্ডার', privacy: 'গোপনীয়তা', terms: 'শর্তাবলি' },
  owner: 'নকশি ঘর (ডেমো দোকান)',
  legalLabel: 'আইনি তথ্য',
};

const EN: typeof BN = {
  digits: 'latin',
  num: (n) => String(n),
  products: [
    { id: 'gamchha', name: 'Handwoven gamchha towels (2)', note: 'Cotton, soft, dries fast', price: 450 },
    { id: 'kantha', name: 'Nakshi kantha cushion cover', note: 'Hand-stitched, 16×16 inches', price: 690, compareAt: 850 },
    { id: 'jute', name: 'Jute shopping bag', note: 'Strong handles, inside pocket', price: 380 },
    { id: 'clay', name: 'Clay water jug', note: 'Hand-shaped, 1.5 litres', price: 520 },
    { id: 'saree', name: 'Cotton handloom saree', note: 'Light, made for daily wear', price: 1850 },
    { id: 'mat', name: 'Shital pati mat (small)', note: 'For sitting or prayer', price: 980 },
  ],
  zones: [
    { id: 'dhaka', label: 'Inside Dhaka', description: 'City corporation area', fee: 60, eta: { min: 1, max: 2, unit: 'day' } },
    { id: 'outside', label: 'Outside Dhaka', description: 'Every district and upazila town', fee: 130, eta: { min: 3, max: 5, unit: 'day' } },
  ],
  wallets: [
    { id: 'a', name: 'Wallet A', number: '01XXXXXXXXX', note: 'Personal number (demo)' },
    { id: 'b', name: 'Wallet B', number: '01XXXXXXXXX', note: 'Personal number (demo)' },
    { id: 'c', name: 'Wallet C', number: '01XXXXXXXXX', note: 'Merchant number (demo)' },
  ],
  mainMenu: 'Main menu',
  shop: 'Nakshi Ghor',
  nav: { products: 'Products', delivery: 'Delivery', faq: 'Questions' },
  call: 'Call to order',
  bag: (n) => `Bag, ${n} ${n === 1 ? 'item' : 'items'}`,
  hero: {
    title: 'Stitched in Jashore, paid at your door',
    lead: 'Pick a piece, give us your address, and hold it in your hands before you pay a taka.',
    order: 'Order with cash on delivery',
    picks: 'Three pieces from the shop',
  },
  trust: {
    label: 'How buying works here',
    fast: (a, b, fee) => `Inside Dhaka in ${a}–${b} days, ${fee}`,
    check: 'Open the parcel, then pay',
    back: 'Seven days to send back anything faulty',
  },
  productsTitle: 'New arrivals',
  productsDescription: 'All prices in taka, VAT included. Delivery is extra.',
  oldPrice: 'Old price ',
  inBagMore: (qty, name) => `In bag (${qty}): ${name}, add one more`,
  addNamed: (name) => `Add to bag: ${name}`,
  inBag: (qty) => `In bag (${qty})`,
  add: 'Add to bag',
  deliveryTitle: 'Delivery charges and time',
  deliveryDescription: 'Two tickets. Press yours and the order below starts with it.',
  days: (a, b) => `Arrives in ${a}–${b} days`,
  fee: 'Delivery charge',
  yours: 'Your area',
  orderTitle: 'Place your order',
  orderDescription: (n) => `${n} ${n === 1 ? 'item' : 'items'} in your bag. Order in four steps.`,
  cod: 'Cash on delivery',
  placedTitle: 'Order received, thank you!',
  placedDescription: (total, phone) => `Total ${total}. We will call ${phone} to confirm before sending.`,
  shopAgain: 'Shop again',
  emptyTitle: 'Your bag is empty',
  emptyDescription: 'Add something you like to the bag, then order here.',
  seeProducts: 'See products',
  walletTitle: 'Want to pay in advance? (optional)',
  walletBody: 'For large orders outside Dhaka we can take the delivery charge first by mobile wallet. These numbers are demo: use your own in a real shop.',
  walletLegend: 'Choose a wallet',
  faqTitle: 'Common questions',
  faq: [
    { q: 'Can I check the item before paying?', a: 'Yes. Open the parcel in front of the delivery person, then pay.' },
    { q: 'How long does delivery take outside Dhaka?', a: 'Usually 3–5 days. Far upazilas can take a day or two longer.' },
    { q: 'What if I do not like the item?', a: 'If it is faulty, tell us within 7 days and we will replace it or refund you.' },
    { q: 'Can I order by phone?', a: 'Yes. Call or message the number below and we will write down your order.' },
  ],
  go: 'Order with cash on delivery',
  tagline: 'Local handmade goods, cash on delivery across the country.',
  footerDistricts: 'Delivery to 64 districts',
  footerPhone: 'Phone: 01XXXXXXXXX (demo)',
  footer: { help: 'Help', delivery: 'Delivery', returns: 'Returns and exchanges', track: 'Track order', shop: 'Shop', makers: 'Our makers', wholesale: 'Wholesale orders', privacy: 'Privacy', terms: 'Terms' },
  owner: 'Nakshi Ghor (demo shop)',
  legalLabel: 'Legal',
};

const COPY = { en: EN, bn: BN };

export default function BdCodStorefront({ locale = 'en' }: { locale?: 'en' | 'bn' }) {
  const t = COPY[locale];
  const { digits, num, products, zones } = t;
  const taka = (n: number) => A.formatBDT(n, { digits, maximumFractionDigits: 0 });
  const [cart, setCart] = useState<Record<string, number>>({ kantha: 1 });
  const [zone, setZone] = useState('dhaka');
  const [placed, setPlaced] = useState<A.CODOrder | null>(null);
  const items: A.CODItem[] = useMemo(() => products.filter((p) => cart[p.id]).map((p) => ({ id: p.id, name: p.name, qty: cart[p.id]!, price: p.price })), [cart, products]);
  const count = items.reduce((a, i) => a + i.qty, 0);
  const subtotal = items.reduce((a, i) => a + i.qty * i.price, 0);
  const add = (id: string) => setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 }));
  const dhaka = zones[0]!;
  return (
    <div className="tpl-bd ng" lang={locale}>
      <DemoNotice lang={locale} />
      <div className="ng-paint">
        <header className="ng-top" data-section="header">
          <a href="#top" className="ng-brand"><Store variant="solid" size={30} aria-hidden="true" />{t.shop}</a>
          <nav aria-label={t.mainMenu}><a href="#products">{t.nav.products}</a><a href="#delivery">{t.nav.delivery}</a><a href="#faq">{t.nav.faq}</a></nav>
          <span className="ng-top__keys">
            <A.Button className="ng-call" size="sm" tone="neutral" icon={Phone} href="#call">{t.call}</A.Button>
            <A.Button size="sm" tone="accent" icon={ShoppingBag} href="#checkout" aria-label={t.bag(count)}>{num(count)}</A.Button>
          </span>
        </header>
        <i className="ng-scal" aria-hidden="true" />
      </div>
      <main id="top">
          <section className="ng-hero ng-paint" data-section="hero" aria-labelledby="ng-h">
            <div>
              <h1 id="ng-h">{t.hero.title}</h1>
              <p>{t.hero.lead}</p>
              <A.Button size="xl" tone="accent" icon={ShoppingBag} href="#products">{t.hero.order}</A.Button>
            </div>
            <ul className="ng-arches" aria-label={t.hero.picks}>
              {HERO.map((id) => { const p = products.find((x) => x.id === id)!; return <li key={id}><a href="#products"><Toy ground={LOOK[id]!.ground} parts={LOOK[id]!.parts} />{p.name}<b>{taka(p.price)}</b></a></li>; })}
            </ul>
          </section>
        <section className="ng-trust" data-section="trust" aria-label={t.trust.label}>
          <ul>
            <li><Truck variant="solid" size={34} aria-hidden="true" />{t.trust.fast(dhaka.eta.min, dhaka.eta.max, taka(dhaka.fee))}</li>
            <li><Banknote variant="solid" size={34} aria-hidden="true" />{t.trust.check}</li>
            <li><RotateCcw variant="solid" size={34} aria-hidden="true" />{t.trust.back}</li>
          </ul>
        </section>

        <section id="products" className="ng-shop" data-section="products" aria-labelledby="ng-p">
          <div className="ng-shop__head"><h2 id="ng-p">{t.productsTitle}</h2><p>{t.productsDescription}</p></div>
          <ul className="ng-grid">
            {products.map((p) => (
              <li key={p.id}>
                <article className="ng-card">
                  <Toy ground={LOOK[p.id]!.ground} parts={LOOK[p.id]!.parts} />
                  <span className="ng-stamp">{taka(p.price)}</span>
                  <h3>{p.name}</h3>
                  <p>{p.note}</p>
                  <div className="ng-card__end">
                    {p.compareAt ? <s><span className="aui-vh">{t.oldPrice}</span>{taka(p.compareAt)}</s> : <span />}
                    <A.Button size="sm" tone="accent" variant={cart[p.id] ? 'soft' : 'solid'} icon={cart[p.id] ? Check : Plus} onClick={() => add(p.id)} aria-label={cart[p.id] ? t.inBagMore(cart[p.id]!, p.name) : t.addNamed(p.name)}>{cart[p.id] ? t.inBag(cart[p.id]!) : t.add}</A.Button>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </section>

        <section id="delivery" className="ng-del" data-section="delivery" aria-labelledby="ng-d">
          <div className="ng-del__head"><h2 id="ng-d">{t.deliveryTitle}</h2><p>{t.deliveryDescription}</p></div>
          <div className="ng-tickets">
            {zones.map((z) => (
              <button key={z.id} type="button" className="ng-ticket" aria-pressed={zone === z.id} onClick={() => setZone(z.id)}>
                <span className="ng-ticket__main">
                  <Ticket variant="solid" size={34} aria-hidden="true" />
                  <b>{z.label}</b>
                  <span>{z.description}</span>
                  <strong>{t.days(z.eta.min, z.eta.max)}</strong>
                </span>
                <span className="ng-ticket__stub"><small>{t.fee}</small><b>{taka(z.fee)}</b>{zone === z.id && <em>{t.yours}</em>}</span>
              </button>
            ))}
          </div>
        </section>

        <section id="checkout" className="ng-buy" data-section="checkout" aria-labelledby="ng-o">
          <div className="ng-buy__head"><h2 id="ng-o">{t.orderTitle}</h2><p>{t.orderDescription(count)}</p></div>
          <div className="ng-slip">
            <i className="ng-teeth ng-teeth--top" aria-hidden="true" />
            <span className="ng-cod"><Banknote variant="solid" size={24} aria-hidden="true" />{t.cod}</span>
            {placed
              ? <A.CompletionBanner title={t.placedTitle} description={t.placedDescription(taka(placed.total), A.formatBDPhone(placed.phone, { digits }))} actions={<A.Button variant="outline" tone="neutral" onClick={() => { setPlaced(null); setCart({}); }}>{t.shopAgain}</A.Button>} />
              : items.length
                ? <A.CashOnDeliveryCheckout key={`${zone}:${items.map((i) => i.id + i.qty).join()}`} items={items} zones={zones} defaultValue={{ zoneId: zone }} locale={locale} digits={digits} onPlaceOrder={(o) => new Promise<void>((r) => setTimeout(() => { setPlaced(o); r(); }, 600))} />
                : <A.EmptyState size="sm" title={t.emptyTitle} description={t.emptyDescription} actions={<A.Button size="sm" href="#products">{t.seeProducts}</A.Button>} />}
            <i className="ng-teeth ng-teeth--bottom" aria-hidden="true" />
          </div>
          <div className="ng-wallet">
            <h3>{t.walletTitle}</h3>
            <p>{t.walletBody}</p>
            <A.MobileWalletPicker wallets={t.wallets} amount={130} locale={locale} digits={digits} legend={t.walletLegend} />
          </div>
        </section>

        <section id="faq" className="ng-faq" data-section="faq">
          <A.FAQSection title={t.faqTitle} items={t.faq} />
        </section>
      </main>
      <a href="#checkout" className="ng-go"><ShoppingBag variant="solid" size={24} aria-hidden="true" /><span>{t.go}</span><b>{taka(subtotal)}</b></a>
      <div className="ng-foot" id="call" data-section="footer">
        <i className="ng-scal" aria-hidden="true" />
        <div className="ng-foot__in">
          <A.CommerceFooter brand={<span className="ng-brand ng-brand--foot"><Store variant="solid" size={24} aria-hidden="true" />{t.shop}</span>} tagline={t.tagline}
            trust={<><span><Banknote size={16} aria-hidden="true" /> {t.cod}</span><span><Truck size={16} aria-hidden="true" /> {t.footerDistricts}</span><span><MessageCircle size={16} aria-hidden="true" /> {t.footerPhone}</span></>}
            groups={[{ title: t.footer.help, links: [{ label: t.footer.delivery, href: '#delivery' }, { label: t.footer.returns, href: '#faq' }, { label: t.footer.track, href: '#' }] }, { title: t.footer.shop, links: [{ label: t.footer.makers, href: '#' }, { label: t.footer.wholesale, href: '#' }] }]}
            legal={<A.LegalBar owner={t.owner} label={t.legalLabel} formatNumber={num} links={[{ label: t.footer.privacy, href: '#' }, { label: t.footer.terms, href: '#' }]} />} />
        </div>
      </div>
      <style>{`
.ng{overflow:clip}
.ng h1,.ng h2,.ng h3{font-family:var(--aui-font-display);font-weight:800;letter-spacing:-.045em;margin:0;line-height:.95}
.ng[lang='bn'] h1,.ng[lang='bn'] h2,.ng[lang='bn'] h3{letter-spacing:0;line-height:1.3}
.ng p{margin:0}
.ng-paint{background:var(--aui-c-brand);color:var(--aui-c-brand-fg)}
.ng-top{display:flex;align-items:center;gap:26px;padding:14px 36px}
.ng-brand{display:inline-flex;align-items:center;gap:10px;font-family:var(--aui-font-display);font-weight:800;font-size:22px;letter-spacing:-.02em;color:inherit;text-decoration:none;min-height:44px}
.ng-top nav{display:flex;gap:22px;margin-inline-start:auto}.ng-top nav a{color:inherit;font-weight:650;min-height:44px;display:inline-flex;align-items:center}
.ng-top__keys{display:flex;gap:10px}
.ng-scal{display:block;height:24px;background:radial-gradient(circle at 50% 0,var(--aui-c-accent2) 0 15px,transparent 15.5px) 0 0/36px 24px repeat-x}
.ng-hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:40px;padding:30px 36px 60px;align-items:center}
.ng h1{font-size:clamp(50px,6.6cqi,92px);line-height:.92;margin-bottom:22px}
.ng[lang='bn'] h1{font-size:clamp(40px,5.2cqi,72px);line-height:1.25}
.ng-hero p{font-size:20px;line-height:1.45;max-width:32ch;margin-bottom:28px}
.ng-arches{list-style:none;margin:0;padding:18px 0 0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
.ng-arches a{display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;box-sizing:border-box;color:var(--aui-c-text);text-decoration:none;background:var(--aui-c-surface);border-radius:999px 999px 18px 18px;padding:10px 10px 16px;text-align:center;font-weight:700;font-size:17px;line-height:1.2;box-shadow:0 6px 0 oklch(from var(--aui-c-brand) calc(l*.66) c h);transition:translate .15s}
.ng-arches .aui-toy{height:300px;width:100%;border-radius:999px 999px 12px 12px;margin-bottom:8px;flex:none}
.ng-arches b{font-family:var(--aui-font-display);font-size:26px;letter-spacing:-.03em;color:var(--aui-c-brand)}
.ng-arches li:nth-child(2){translate:0 -18px}
.ng-arches a:hover{translate:0 -4px}
.ng-arches a:focus-visible{outline:3px solid var(--aui-c-brand-fg);outline-offset:4px}
.ng-trust{background:var(--aui-c-accent2);color:var(--aui-c-accent2-fg);padding:24px 36px}
.ng-trust ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;justify-content:space-between;gap:14px 40px}
.ng-trust li{display:flex;gap:12px;align-items:center;font-family:var(--aui-font-display);font-weight:750;font-size:22px;letter-spacing:-.02em}
.ng[lang='bn'] .ng-trust li{letter-spacing:0}
.ng-shop{padding:100px 36px 110px}
.ng-shop__head{display:flex;justify-content:space-between;align-items:end;gap:24px;margin-bottom:60px}
.ng-shop h2,.ng-del h2,.ng-buy h2{font-size:clamp(40px,5cqi,68px)}
.ng-shop__head p{font-size:18px;max-width:34ch;color:var(--aui-c-text-muted)}
.ng-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:64px 32px}
.ng-grid li:nth-child(3n+2){translate:0 -24px}
.ng-card{position:relative;display:flex;flex-direction:column;gap:6px;height:100%;box-sizing:border-box;padding:12px 12px 18px;border:4px solid var(--aui-c-brand);border-radius:999px 999px 22px 22px;background:var(--aui-c-surface-elevated);box-shadow:inset 0 0 0 4px var(--aui-c-accent2),0 8px 0 oklch(from var(--aui-c-brand) calc(l*.62) c h)}
.ng-card .aui-toy{height:270px;border-radius:999px 999px 12px 12px;margin-bottom:12px;flex:none}
.ng-card h3{font-size:24px;letter-spacing:-.03em;line-height:1.05;padding-inline:8px}
.ng-card>p{color:var(--aui-c-text-muted);font-size:16px;padding-inline:8px}
.ng-stamp{position:absolute;right:-16px;top:226px;rotate:6deg;padding:14px 16px 12px;background:var(--aui-c-brand);color:var(--aui-c-brand-fg);font-family:var(--aui-font-display);font-weight:800;font-size:25px;letter-spacing:-.02em;mask:radial-gradient(circle 4px at 5px 5px,transparent 96%,black) -5px -5px/10px 10px round,linear-gradient(black 0 0) 5px 5px/calc(100% - 10px) calc(100% - 10px) no-repeat;-webkit-mask:radial-gradient(circle 4px at 5px 5px,transparent 96%,black) -5px -5px/10px 10px round,linear-gradient(black 0 0) 5px 5px/calc(100% - 10px) calc(100% - 10px) no-repeat}
.ng-grid li:nth-child(even) .ng-stamp{rotate:-5deg}
.ng-card__end{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:auto;padding:16px 8px 0}
.ng-card s{color:var(--aui-c-text-muted);font-size:17px}
.ng-del{background:var(--aui-c-accent);color:var(--aui-c-accent-fg);padding:96px 36px 104px}
.ng-del__head{display:grid;gap:16px;margin-bottom:44px}.ng-del__head p{font-size:19px;max-width:46ch}
.ng-tickets{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:32px}
.ng-ticket{all:unset;box-sizing:border-box;width:100%;cursor:pointer;display:grid;grid-template-columns:minmax(0,1fr) 200px;background:var(--aui-c-surface-elevated);color:var(--aui-c-text);border-radius:18px;box-shadow:0 9px 0 oklch(from var(--aui-c-accent) calc(l*.55) c h);transition:translate .1s,box-shadow .1s}
.ng-ticket:hover{translate:0 -2px}
.ng-ticket[aria-pressed='true']{translate:0 6px;box-shadow:0 3px 0 oklch(from var(--aui-c-accent) calc(l*.55) c h),inset 0 0 0 5px var(--aui-c-accent2)}
.ng-ticket:focus-visible{outline:3px solid var(--aui-c-accent-fg);outline-offset:5px}
.ng-ticket__main{display:grid;gap:6px;justify-items:start;padding:30px 30px 28px;font-size:17px}
.ng-ticket__main svg{color:var(--aui-c-brand);margin-bottom:4px}
.ng-ticket__main b{font-family:var(--aui-font-display);font-size:36px;letter-spacing:-.04em;line-height:1}
.ng[lang='bn'] .ng-ticket__main b{letter-spacing:0;line-height:1.3}
.ng-ticket__main>span{color:var(--aui-c-text-muted)}
.ng-ticket__main strong{font-size:20px;margin-top:8px}
.ng-ticket__stub{position:relative;display:grid;place-content:center;justify-items:center;gap:6px;padding:20px 12px;border-inline-start:3px dashed var(--aui-c-border-strong);text-align:center}
.ng-ticket__stub::before,.ng-ticket__stub::after{content:"";position:absolute;left:-18px;width:34px;height:34px;border-radius:50%;background:var(--aui-c-accent)}
.ng-ticket__stub::before{top:-17px}.ng-ticket__stub::after{bottom:-17px}
.ng-ticket__stub small{font-size:14.5px;color:var(--aui-c-text-muted)}
.ng-ticket__stub b{font-family:var(--aui-font-display);font-size:46px;letter-spacing:-.04em;line-height:1;color:var(--aui-c-brand)}
.ng-ticket__stub em{font-style:normal;font-weight:750;font-size:14.5px;padding:3px 10px;border-radius:999px;background:var(--aui-c-accent2);color:var(--aui-c-accent2-fg)}
.ng-buy{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:40px 48px;align-items:start;padding:96px 36px 110px;background:var(--aui-c-accent2);color:var(--aui-c-accent2-fg)}
.ng-buy__head{grid-column:1/-1;display:grid;gap:12px}.ng-buy__head p{font-size:20px;font-weight:650}
.ng-slip{position:relative;display:grid;background:var(--aui-c-surface-elevated);color:var(--aui-c-text);padding:56px 36px 44px;margin-block:12px}
.ng-slip .aui-codcheckout{max-width:none}
.ng-teeth{position:absolute;left:0;right:0;height:13px;background:var(--aui-c-surface-elevated);--b:12px}
.ng-teeth--top{top:-12px;mask:conic-gradient(from 135deg at top,transparent,black 1deg 89deg,transparent 90deg) 50%/calc(2*var(--b)) 100%;-webkit-mask:conic-gradient(from 135deg at top,transparent,black 1deg 89deg,transparent 90deg) 50%/calc(2*var(--b)) 100%}
.ng-teeth--bottom{bottom:-12px;mask:conic-gradient(from -45deg at bottom,transparent,black 1deg 89deg,transparent 90deg) 50%/calc(2*var(--b)) 100%;-webkit-mask:conic-gradient(from -45deg at bottom,transparent,black 1deg 89deg,transparent 90deg) 50%/calc(2*var(--b)) 100%}
.ng-cod{position:absolute;top:-16px;right:26px;rotate:-6deg;display:inline-flex;align-items:center;gap:8px;padding:12px 16px 11px;background:var(--aui-c-brand);color:var(--aui-c-brand-fg);font-weight:800;font-size:16px;mask:radial-gradient(circle 4px at 5px 5px,transparent 96%,black) -5px -5px/10px 10px round,linear-gradient(black 0 0) 5px 5px/calc(100% - 10px) calc(100% - 10px) no-repeat;-webkit-mask:radial-gradient(circle 4px at 5px 5px,transparent 96%,black) -5px -5px/10px 10px round,linear-gradient(black 0 0) 5px 5px/calc(100% - 10px) calc(100% - 10px) no-repeat}
.ng-wallet{display:grid;gap:14px;padding:30px 28px;border:4px solid var(--aui-c-brand);border-radius:22px;background:var(--aui-c-surface);color:var(--aui-c-text);box-shadow:inset 0 0 0 4px var(--aui-c-accent2)}
.ng-wallet h3{font-size:24px;letter-spacing:-.03em;line-height:1.1}.ng-wallet>p{color:var(--aui-c-text-muted)}
.ng-faq{background:var(--aui-c-brand);color:var(--aui-c-brand-fg);padding:96px 36px 80px}
.ng-faq .aui-faq{padding:0;max-width:none}
.ng-faq h2{color:inherit;font-size:clamp(40px,5cqi,68px)}
.ng-faq .aui-accordion{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:26px;align-items:start;margin-top:44px;border:0}
.ng-faq .aui-disclosure{position:relative;border:0!important;border-radius:999px 999px 14px 14px;background:var(--aui-c-accent);color:var(--aui-c-accent-fg);display:flex;flex-direction:column;justify-content:flex-end;min-height:360px;box-sizing:border-box;padding:120px 24px 22px;box-shadow:inset 0 0 0 5px var(--aui-c-accent2),inset 0 0 0 9px var(--aui-c-accent),inset 0 0 0 11px var(--aui-c-accent2),0 8px 0 oklch(from var(--aui-c-brand) calc(l*.6) c h);transition:background .2s,color .2s}
.ng-faq .aui-disclosure::before{content:"";position:absolute;left:50%;top:44px;translate:-50% 0;width:46px;height:46px;border-radius:50%;background:radial-gradient(circle,var(--aui-c-brand) 0 6px,var(--aui-c-accent2) 6.5px 11px,transparent 11.5px),repeating-conic-gradient(var(--aui-c-accent2) 0 22.5deg,transparent 0 45deg);mask:radial-gradient(circle,black 22px,transparent 22.5px);-webkit-mask:radial-gradient(circle,black 22px,transparent 22.5px)}
.ng-faq .aui-disclosure[data-open]{background:var(--aui-c-surface-elevated);color:var(--aui-c-text)}
.ng-faq .aui-disclosure__btn{color:inherit;font-family:var(--aui-font-display);font-size:20px;font-weight:750;line-height:1.2;background:none;align-items:flex-end}
.ng-faq .aui-disclosure__body{color:inherit;font-size:17px}
.ng-go{display:none}
.ng-foot{background:var(--aui-c-brand)}
.ng-foot__in{background:var(--aui-c-surface)}
.ng-brand--foot{min-height:0;color:var(--aui-c-text)}
@container aui-root (max-width:1100px){.ng-faq .aui-accordion{grid-template-columns:repeat(2,minmax(0,1fr))}.ng-faq .aui-disclosure{min-height:300px}}
@media (prefers-reduced-motion:reduce){.ng-arches a,.ng-ticket,.ng-faq .aui-disclosure{transition:none}}
@container aui-root (max-width:760px){
 .ng-top{padding:10px 16px;gap:10px}.ng-top nav,.ng-call{display:none!important}.ng-top__keys{margin-inline-start:auto}.ng-brand{font-size:19px}
 .ng-hero{grid-template-columns:minmax(0,1fr);gap:22px;padding:20px 18px 36px}
 .ng h1{font-size:50px}.ng[lang='bn'] h1{font-size:38px}
 .ng-hero p{font-size:18px}
 .ng-arches{display:flex;overflow-x:auto;margin-inline:-18px;padding:26px 18px 14px;scroll-snap-type:x mandatory;scrollbar-width:none}
 .ng-arches li{flex:0 0 200px;scroll-snap-align:center}.ng-arches .aui-toy{height:230px}.ng-arches li:nth-child(2){translate:none}
 .ng-trust{padding:20px 18px}.ng-trust ul{flex-direction:column;gap:12px}.ng-trust li{font-size:19px}
 .ng-shop{padding:64px 0 70px}.ng-shop__head{display:grid;padding:0 18px;margin-bottom:22px}
 .ng-grid{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:16px;padding:16px 18px 26px;scrollbar-width:none}
 .ng-grid li{flex:0 0 82%;scroll-snap-align:center}.ng-grid li:nth-child(3n+2){translate:none}
 .ng-card .aui-toy{height:240px}.ng-stamp{top:200px;right:-8px;font-size:22px}
 .ng-del{padding:64px 16px 72px}.ng-tickets{grid-template-columns:minmax(0,1fr);gap:26px}
 .ng-ticket{grid-template-columns:minmax(0,1fr) 116px}.ng-ticket__main{padding:22px 18px}.ng-ticket__main b{font-size:28px}.ng-ticket__stub b{font-size:30px}
 .ng-buy{grid-template-columns:minmax(0,1fr);padding:64px 12px 72px}.ng-buy__head{padding-inline:6px}
 .ng-slip{padding:52px 16px 32px}.ng-cod{right:14px}
 .ng-wallet{padding:24px 18px}
 .ng-faq{padding:64px 16px 56px}.ng-faq .aui-accordion{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.ng-faq .aui-disclosure{min-height:250px;padding:92px 14px 14px}.ng-faq .aui-disclosure::before{top:30px}.ng-faq .aui-disclosure__btn{font-size:16.5px;padding-inline:0}.ng-faq .aui-disclosure[data-open]{grid-column:1/-1}
 .ng-go{position:sticky;bottom:calc(10px + var(--tpl-bar-room, 0px));z-index:6;margin:0 12px;display:flex;align-items:center;gap:12px;min-height:60px;padding:0 18px;border-radius:16px 16px 6px 6px;background:var(--aui-c-accent);color:var(--aui-c-accent-fg);text-decoration:none;font-weight:750;box-shadow:0 5px 0 oklch(from var(--aui-c-accent) calc(l*.55) c h)}
 .ng-go span{flex:1}
}
`}</style>
    </div>
  );
}
export { BdCodStorefront };

// ── template metadata (not copied into exported starters) ──
export const meta: TemplateMeta = {
  slug: 'bd-cod-storefront',
  name: 'Bangladeshi COD storefront',
  description: 'A shop painted like a rickshaw panel, in English or in Bangla with locale="bn": scalloped trim, products in painted arches with their taka prices as stamps, delivery inside and outside Dhaka as two tickets you press, a four-step cash-on-delivery order on one tall slip with Bangladeshi phone and address fields, an optional mobile-wallet advance and questions behind painted doors.',
  tags: ['commerce', 'bangladesh'],
  recommendedPalettes: ['dhaka-rickshaw-art', 'monsoon-teal-marigold', 'jamdani-ivory-indigo'],
  stylePack: 'press-it',
  sections: ['Header', 'Hero', 'Trust', 'Products', 'Delivery', 'Checkout', 'FAQ', 'Footer'],
  lang: 'en',
  layout: 'page',
  theme: { typography: { script: 'auto', display: '"Bricolage Grotesque Variable", system-ui, sans-serif', body: '"Bricolage Grotesque Variable", system-ui, sans-serif', ui: '"Bricolage Grotesque Variable", system-ui, sans-serif', displayWeight: 800, displayTracking: -0.045, bodyWeight: 450 } },
  ...usage('bd-cod-storefront'),
};
