// Bangladeshi cash-on-delivery storefront, English by default and Bangla with locale="bn": delivery promo, header,
// hero, trust points, products in taka (Bangla digits in Bangla), delivery charges by zone, a COD checkout (zone, contact
// with BD phone and address, confirm), optional advance payment by mobile wallet, FAQ and footer. "Nakshi Ghor" / "নকশি ঘর",
// its products, prices, delivery fees and the wallet entries are made-up demo content: the wallets are unnamed
// ("Wallet A/B/C", "ওয়ালেট ক/খ/গ") with placeholder numbers.
// Icons: the general Articon set (the Bangladesh icon pack can replace them later).
import { useMemo, useState } from 'react';
import * as A from '../index';
import { Truck, Phone, ShoppingBag, Banknote, ShieldCheck, RotateCcw, Search, Plus, Check, Store, MessageCircle } from '@tarunno/articon/react';
import { DemoNotice } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

const bn = (n: number | string) => A.toBanglaDigits(n);

const BN = {
  digits: 'bn' as A.DigitSet,
  num: (n: number | string): string => bn(n),
  products: [
    { id: 'gamchha', name: `হাতে বোনা গামছা (${bn(2)}টি)`, note: 'সুতি, নরম, দ্রুত শুকায়', price: 450, scene: 'abstract' as const },
    { id: 'kantha', name: 'নকশি কাঁথার কুশন কভার', note: `হাতের সেলাই, ${bn(16)}×${bn(16)} ইঞ্চি`, price: 690, compareAt: 850, scene: 'still-life' as const },
    { id: 'jute', name: 'পাটের শপিং ব্যাগ', note: 'মজবুত হাতল, ভেতরে পকেট', price: 380, scene: 'nature' as const },
    { id: 'clay', name: 'মাটির পানির জগ', note: `হাতে গড়া, ${bn('1.5')} লিটার`, price: 520, scene: 'food' as const },
    { id: 'saree', name: 'সুতি তাঁতের শাড়ি', note: 'হালকা, প্রতিদিন পরার জন্য', price: 1850, scene: 'bd-river' as const },
    { id: 'mat', name: 'শীতলপাটি (ছোট)', note: 'বসার বা নামাজের জন্য', price: 980, scene: 'campus' as const },
  ],
  zones: [
    { id: 'dhaka', label: 'ঢাকার ভেতরে', description: 'সিটি কর্পোরেশন এলাকা', fee: 60, eta: { min: 1, max: 2, unit: 'day' } },
    { id: 'suburb', label: 'ঢাকার আশেপাশে', description: 'সাভার, গাজীপুর, নারায়ণগঞ্জ, কেরানীগঞ্জ', fee: 100, eta: { min: 2, max: 3, unit: 'day' } },
    { id: 'outside', label: 'ঢাকার বাইরে', description: 'সব জেলা ও উপজেলা সদর', fee: 130, eta: { min: 3, max: 5, unit: 'day' } },
  ] as A.DeliveryZone[],
  wallets: [
    { id: 'a', name: 'ওয়ালেট ক', number: '01XXXXXXXXX', note: 'পার্সোনাল নম্বর (ডেমো)' },
    { id: 'b', name: 'ওয়ালেট খ', number: '01XXXXXXXXX', note: 'পার্সোনাল নম্বর (ডেমো)' },
    { id: 'c', name: 'ওয়ালেট গ', number: '01XXXXXXXXX', note: 'মার্চেন্ট নম্বর (ডেমো)' },
  ] as A.MobileWallet[],
  promo: 'সারা দেশে ক্যাশ অন ডেলিভারি',
  mainMenu: 'প্রধান মেনু',
  menu: 'মেনু',
  shop: 'নকশি ঘর',
  nav: { new: 'নতুন', home: 'ঘর সাজানো', clothing: 'পোশাক', delivery: 'ডেলিভারি', faq: 'প্রশ্ন' },
  search: 'খুঁজুন',
  bag: (n: number) => `ব্যাগ, ${bn(n)}টি পণ্য`,
  hero: {
    kicker: 'দেশি হাতের কাজ, সরাসরি কারিগরের কাছ থেকে',
    title: 'হাতে বোনা, ঘরে পৌঁছে দেওয়া।',
    lead: 'গামছা, কাঁথা, পাট আর মাটির জিনিস। পণ্য হাতে পেয়ে, দেখে তারপর টাকা দিন। অর্ডার পাঠানোর আগে আমরা ফোন করে নিশ্চিত করি।',
    shopNow: 'কেনাকাটা শুরু করুন',
    charges: 'ডেলিভারি চার্জ দেখুন',
    media: 'নদী, নৌকা আর গ্রামের ছবি (ডেমো ইলাস্ট্রেশন)',
  },
  trust: {
    cod: { title: 'ক্যাশ অন ডেলিভারি', description: 'পণ্য হাতে পেয়ে টাকা দিন।' },
    phone: { title: 'ফোনে নিশ্চিত', description: 'পাঠানোর আগে একবার কল করি।' },
    returns: { title: `${bn(7)} দিনে ফেরত`, description: 'ত্রুটি থাকলে বদলে দেব।' },
    packing: { title: 'নিরাপদ প্যাকিং', description: 'ভাঙার মতো জিনিস আলাদা করে মোড়ানো।' },
  },
  productsTitle: 'নতুন এসেছে',
  productsDescription: 'সব দাম টাকায়, ভ্যাটসহ। ডেলিভারি চার্জ আলাদা।',
  oldPrice: 'আগের দাম ',
  inBagMore: (qty: number, name: string) => `ব্যাগে আছে (${bn(qty)}): ${name}, আরও একটি যোগ করুন`,
  addNamed: (name: string) => `${name} ব্যাগে যোগ করুন`,
  inBag: (qty: number) => `ব্যাগে আছে (${bn(qty)})`,
  add: 'ব্যাগে যোগ করুন',
  deliveryTitle: 'ডেলিভারি চার্জ ও সময়',
  deliveryDescription: 'আপনার এলাকা বাছুন, চার্জ আর সময় দেখুন।',
  zoneLegend: 'ডেলিভারি এলাকা',
  orderTitle: 'অর্ডার করুন',
  orderDescription: (n: number) => `ব্যাগে ${bn(n)}টি পণ্য। চার ধাপে অর্ডার শেষ।`,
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
  tagline: 'দেশি হাতের কাজ, সারা দেশে ক্যাশ অন ডেলিভারি।',
  footerCod: 'ক্যাশ অন ডেলিভারি',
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
    { id: 'gamchha', name: 'Handwoven gamchha towels (2)', note: 'Cotton, soft, dries fast', price: 450, scene: 'abstract' as const },
    { id: 'kantha', name: 'Nakshi kantha cushion cover', note: 'Hand-stitched, 16×16 inches', price: 690, compareAt: 850, scene: 'still-life' as const },
    { id: 'jute', name: 'Jute shopping bag', note: 'Strong handles, inside pocket', price: 380, scene: 'nature' as const },
    { id: 'clay', name: 'Clay water jug', note: 'Hand-shaped, 1.5 litres', price: 520, scene: 'food' as const },
    { id: 'saree', name: 'Cotton handloom saree', note: 'Light, made for daily wear', price: 1850, scene: 'bd-river' as const },
    { id: 'mat', name: 'Shital pati mat (small)', note: 'For sitting or prayer', price: 980, scene: 'campus' as const },
  ],
  zones: [
    { id: 'dhaka', label: 'Inside Dhaka', description: 'City corporation area', fee: 60, eta: { min: 1, max: 2, unit: 'day' } },
    { id: 'suburb', label: 'Around Dhaka', description: 'Savar, Gazipur, Narayanganj, Keraniganj', fee: 100, eta: { min: 2, max: 3, unit: 'day' } },
    { id: 'outside', label: 'Outside Dhaka', description: 'All district and upazila towns', fee: 130, eta: { min: 3, max: 5, unit: 'day' } },
  ],
  wallets: [
    { id: 'a', name: 'Wallet A', number: '01XXXXXXXXX', note: 'Personal number (demo)' },
    { id: 'b', name: 'Wallet B', number: '01XXXXXXXXX', note: 'Personal number (demo)' },
    { id: 'c', name: 'Wallet C', number: '01XXXXXXXXX', note: 'Merchant number (demo)' },
  ],
  promo: 'Cash on delivery across the country',
  mainMenu: 'Main menu',
  menu: 'Menu',
  shop: 'Nakshi Ghor',
  nav: { new: 'New', home: 'Home decor', clothing: 'Clothing', delivery: 'Delivery', faq: 'Questions' },
  search: 'Search',
  bag: (n) => `Bag, ${n} ${n === 1 ? 'item' : 'items'}`,
  hero: {
    kicker: 'Local handmade goods, straight from the maker',
    title: 'Woven by hand, delivered home.',
    lead: 'Gamchha, kantha, jute and clay goods. Get your parcel, check it, then pay. We call to confirm before we send your order.',
    shopNow: 'Start shopping',
    charges: 'See delivery charges',
    media: 'A river, boats and a village (demo illustration)',
  },
  trust: {
    cod: { title: 'Cash on delivery', description: 'Pay when the parcel reaches you.' },
    phone: { title: 'Confirmed by phone', description: 'We call once before sending.' },
    returns: { title: '7-day returns', description: 'We replace anything faulty.' },
    packing: { title: 'Safe packing', description: 'Breakable items are wrapped separately.' },
  },
  productsTitle: 'New arrivals',
  productsDescription: 'All prices in taka, VAT included. Delivery is extra.',
  oldPrice: 'Old price ',
  inBagMore: (qty, name) => `In bag (${qty}): ${name}, add one more`,
  addNamed: (name) => `Add to bag: ${name}`,
  inBag: (qty) => `In bag (${qty})`,
  add: 'Add to bag',
  deliveryTitle: 'Delivery charges and time',
  deliveryDescription: 'Pick your area to see the charge and time.',
  zoneLegend: 'Delivery area',
  orderTitle: 'Place your order',
  orderDescription: (n) => `${n} ${n === 1 ? 'item' : 'items'} in your bag. Order in four steps.`,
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
  tagline: 'Local handmade goods, cash on delivery across the country.',
  footerCod: 'Cash on delivery',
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
  const [placed, setPlaced] = useState<A.CODOrder | null>(null);
  const items: A.CODItem[] = useMemo(() => products.filter((p) => cart[p.id]).map((p) => ({ id: p.id, name: p.name, qty: cart[p.id]!, price: p.price })), [cart, products]);
  const count = items.reduce((a, i) => a + i.qty, 0);
  const add = (id: string) => setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 }));
  return (
    <div className="tpl-bd" lang={locale}>
      <DemoNotice lang={locale} />
      <div data-section="header">
        <A.PromoBar icon={Truck} tone="brand">{t.promo}</A.PromoBar>
        <A.SiteHeader position="sticky" label={t.mainMenu} menuLabel={t.menu} brand={<a href="#top" className="tpl-bd__brand"><Store size={22} aria-hidden="true" /> {t.shop}</a>}
          items={[{ label: t.nav.new, href: '#products' }, { label: t.nav.home, href: '#products' }, { label: t.nav.clothing, href: '#products' }, { label: t.nav.delivery, href: '#delivery' }, { label: t.nav.faq, href: '#faq' }]}
          actions={<><A.IconButton label={t.search} icon={Search} variant="ghost" tone="neutral" /><A.Button size="sm" variant="soft" icon={ShoppingBag} href="#checkout" aria-label={t.bag(count)}>{num(count)}</A.Button></>} />
      </div>
      <main id="top">
        <section data-section="hero">
          <A.Hero layout="split" kicker={t.hero.kicker} title={t.hero.title}
            lead={t.hero.lead}
            actions={<><A.Button size="lg" href="#products" icon={ShoppingBag}>{t.hero.shopNow}</A.Button><A.Button size="lg" variant="outline" tone="neutral" href="#delivery" icon={Truck}>{t.hero.charges}</A.Button></>}
            media={<A.ScenePlaceholder scene="bd-river" ratio="5 / 4" label={t.hero.media} />} />
        </section>
        <section data-section="trust" className="aui-container tpl-bd__pad-sm">
          <A.FeatureGrid columns={4} features={[
            { icon: Banknote, ...t.trust.cod },
            { icon: Phone, ...t.trust.phone },
            { icon: RotateCcw, ...t.trust.returns },
            { icon: ShieldCheck, ...t.trust.packing },
          ]} />
        </section>
        <section id="products" data-section="products" className="aui-container tpl-bd__pad">
          <A.SectionHeading title={t.productsTitle} description={t.productsDescription} />
          <ul className="tpl-bd__grid">
            {products.map((p) => (
              <li key={p.id}>
                <A.Card pad="none" className="tpl-bd__card">
                  <A.ScenePlaceholder scene={p.scene} ratio="4 / 3" />
                  <div className="tpl-bd__body">
                    <h3>{p.name}</h3>
                    <p className="aui-muted">{p.note}</p>
                    <p className="tpl-bd__price"><strong>{taka(p.price)}</strong>{p.compareAt && <s className="aui-muted"><span className="aui-vh">{t.oldPrice}</span>{taka(p.compareAt)}</s>}</p>
                    <A.Button size="sm" variant={cart[p.id] ? 'soft' : 'solid'} icon={cart[p.id] ? Check : Plus} onClick={() => add(p.id)} aria-label={cart[p.id] ? t.inBagMore(cart[p.id]!, p.name) : t.addNamed(p.name)}>{cart[p.id] ? t.inBag(cart[p.id]!) : t.add}</A.Button>
                  </div>
                </A.Card>
              </li>
            ))}
          </ul>
        </section>
        <section id="delivery" data-section="delivery" className="tpl-bd__band">
          <div className="aui-container tpl-bd__two">
            <div>
              <A.SectionHeading title={t.deliveryTitle} description={t.deliveryDescription} />
              <A.DeliveryZonePicker zones={zones} defaultValue="dhaka" locale={locale} digits={digits} hideLegend legend={t.zoneLegend} />
            </div>
            <A.CODNotice locale={locale} digits={digits} showCall />
          </div>
        </section>
        <section id="checkout" data-section="checkout" className="aui-container tpl-bd__pad">
          <A.SectionHeading title={t.orderTitle} description={t.orderDescription(count)} />
          <div className="tpl-bd__two tpl-bd__two--wide">
            {placed
              ? <A.CompletionBanner title={t.placedTitle} description={t.placedDescription(taka(placed.total), A.formatBDPhone(placed.phone, { digits }))} actions={<A.Button variant="outline" tone="neutral" onClick={() => { setPlaced(null); setCart({}); }}>{t.shopAgain}</A.Button>} />
              : items.length
                ? <A.CashOnDeliveryCheckout key={items.map((i) => i.id + i.qty).join()} items={items} zones={zones} locale={locale} digits={digits} onPlaceOrder={(o) => new Promise<void>((r) => setTimeout(() => { setPlaced(o); r(); }, 600))} />
                : <A.EmptyState size="sm" title={t.emptyTitle} description={t.emptyDescription} actions={<A.Button size="sm" href="#products">{t.seeProducts}</A.Button>} />}
            <A.Card pad="md" className="tpl-bd__wallet">
              <h3>{t.walletTitle}</h3>
              <p className="aui-muted">{t.walletBody}</p>
              <A.MobileWalletPicker wallets={t.wallets} amount={130} locale={locale} digits={digits} legend={t.walletLegend} />
            </A.Card>
          </div>
        </section>
        <section id="faq" data-section="faq" className="tpl-bd__band">
          <div className="aui-container tpl-bd__narrow">
            <A.FAQSection title={t.faqTitle} items={t.faq} />
          </div>
        </section>
      </main>
      <div data-section="footer">
        <A.CommerceFooter brand={<span className="tpl-bd__brand"><Store size={20} aria-hidden="true" /> {t.shop}</span>} tagline={t.tagline}
          trust={<><span><Banknote size={16} aria-hidden="true" /> {t.footerCod}</span><span><Truck size={16} aria-hidden="true" /> {t.footerDistricts}</span><span><MessageCircle size={16} aria-hidden="true" /> {t.footerPhone}</span></>}
          groups={[{ title: t.footer.help, links: [{ label: t.footer.delivery, href: '#delivery' }, { label: t.footer.returns, href: '#faq' }, { label: t.footer.track, href: '#' }] }, { title: t.footer.shop, links: [{ label: t.footer.makers, href: '#' }, { label: t.footer.wholesale, href: '#' }] }]}
          legal={<A.LegalBar owner={t.owner} label={t.legalLabel} formatNumber={num} links={[{ label: t.footer.privacy, href: '#' }, { label: t.footer.terms, href: '#' }]} />} />
      </div>
      <style>{`
.tpl-bd__brand{display:inline-flex;align-items:center;gap:var(--aui-s-2);font-weight:700;color:inherit;text-decoration:none}
.tpl-bd__pad{padding-block:var(--aui-s-10)}.tpl-bd__pad-sm{padding-block:var(--aui-s-8)}
.tpl-bd__band{background:var(--aui-c-surface-sunken);padding-block:var(--aui-s-10)}
.tpl-bd__narrow{max-width:860px}
.tpl-bd__grid{list-style:none;margin:0;padding:0;display:grid;gap:var(--aui-s-3);grid-template-columns:repeat(2,minmax(0,1fr))}
@container aui-root (min-width: 720px){.tpl-bd__grid{gap:var(--aui-s-5);grid-template-columns:repeat(3,minmax(0,1fr))}}
.tpl-bd__card{height:100%;overflow:hidden;display:grid;grid-template-rows:auto 1fr}
.tpl-bd__body{display:grid;gap:var(--aui-s-2);align-content:start;justify-items:start;padding:var(--aui-s-3)}
@container aui-root (min-width: 720px){.tpl-bd__body{padding:var(--aui-s-4)}}
.tpl-bd__body h3{margin:0;font-size:var(--aui-fs-md)}.tpl-bd__body p{margin:0}
.tpl-bd__price{display:flex;gap:var(--aui-s-2);align-items:baseline;font-size:var(--aui-fs-lg)}
.tpl-bd__price s{font-size:var(--aui-fs-sm)}
.tpl-bd__two{display:grid;gap:var(--aui-s-7);grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr));align-items:start}
.tpl-bd__two--wide{grid-template-columns:minmax(0,3fr) minmax(0,2fr)}
@container aui-root (max-width: 880px){.tpl-bd__two--wide{grid-template-columns:minmax(0,1fr)}}
.tpl-bd__wallet{display:grid;gap:var(--aui-s-3)}.tpl-bd__wallet h3{margin:0;font-size:var(--aui-fs-lg)}.tpl-bd__wallet>p{margin:0}
`}</style>
    </div>
  );
}
export { BdCodStorefront };

// ── template metadata (not copied into exported starters) ──
export const meta: TemplateMeta = {
  slug: 'bd-cod-storefront',
  name: 'Bangladeshi COD storefront',
  description: 'Online shop for Bangladesh, in English or in Bangla with locale="bn": prices in taka, delivery charges by zone, a cash-on-delivery checkout with Bangladeshi phone and address fields, optional mobile-wallet advance payment and FAQ.',
  tags: ['commerce', 'bangladesh'],
  recommendedPalettes: ['dhaka-rickshaw-art', 'monsoon-teal-marigold', 'jamdani-ivory-indigo'],
  stylePack: 'press-it',
  sections: ['Header', 'Hero', 'Trust', 'Products', 'Delivery', 'Checkout', 'FAQ', 'Footer'],
  lang: 'en',
  layout: 'page',
  theme: { typography: { script: 'auto', display: '"Bricolage Grotesque Variable", system-ui, sans-serif', body: '"Bricolage Grotesque Variable", system-ui, sans-serif', ui: '"Bricolage Grotesque Variable", system-ui, sans-serif', displayWeight: 800, displayTracking: -0.045, bodyWeight: 450 } },
  ...usage('bd-cod-storefront'),
};
