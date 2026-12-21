// Bangladeshi cash-on-delivery storefront, Bangla first: delivery promo, header, hero, trust points, products in taka
// with Bangla digits, delivery charges by zone, a COD checkout (zone, contact with BD phone and address, confirm),
// optional advance payment by mobile wallet, FAQ and footer. "নকশি ঘর", its products, prices, delivery fees and
// the wallet entries are made-up demo content: the wallets are unnamed ("ওয়ালেট ক/খ/গ") with placeholder numbers.
// Icons: the general Articon set (the Bangladesh icon pack can replace them later).
import { useMemo, useState } from 'react';
import * as A from '../index';
import { Truck, Phone, ShoppingBag, Banknote, ShieldCheck, RotateCcw, Search, Plus, Check, Store, MessageCircle } from '@tarunno/articon/react';
import { DemoNotice } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

const taka = (n: number) => A.formatBDT(n, { digits: 'bn', maximumFractionDigits: 0 });
const bn = (n: number | string) => A.toBanglaDigits(n);

const products = [
  { id: 'gamchha', name: `হাতে বোনা গামছা (${bn(2)}টি)`, note: 'সুতি, নরম, দ্রুত শুকায়', price: 450, scene: 'abstract' as const },
  { id: 'kantha', name: 'নকশি কাঁথার কুশন কভার', note: `হাতের সেলাই, ${bn(16)}×${bn(16)} ইঞ্চি`, price: 690, compareAt: 850, scene: 'still-life' as const },
  { id: 'jute', name: 'পাটের শপিং ব্যাগ', note: 'মজবুত হাতল, ভেতরে পকেট', price: 380, scene: 'nature' as const },
  { id: 'clay', name: 'মাটির পানির জগ', note: `হাতে গড়া, ${bn('1.5')} লিটার`, price: 520, scene: 'food' as const },
  { id: 'saree', name: 'সুতি তাঁতের শাড়ি', note: 'হালকা, প্রতিদিন পরার জন্য', price: 1850, scene: 'bd-river' as const },
  { id: 'mat', name: 'শীতলপাটি (ছোট)', note: 'বসার বা নামাজের জন্য', price: 980, scene: 'campus' as const },
];
const zones: A.DeliveryZone[] = [
  { id: 'dhaka', label: 'ঢাকার ভেতরে', description: 'সিটি কর্পোরেশন এলাকা', fee: 60, eta: { min: 1, max: 2, unit: 'day' } },
  { id: 'suburb', label: 'ঢাকার আশেপাশে', description: 'সাভার, গাজীপুর, নারায়ণগঞ্জ, কেরানীগঞ্জ', fee: 100, eta: { min: 2, max: 3, unit: 'day' } },
  { id: 'outside', label: 'ঢাকার বাইরে', description: 'সব জেলা ও উপজেলা সদর', fee: 130, eta: { min: 3, max: 5, unit: 'day' } },
];
const wallets: A.MobileWallet[] = [
  { id: 'a', name: 'ওয়ালেট ক', number: '01XXXXXXXXX', note: 'পার্সোনাল নম্বর (ডেমো)' },
  { id: 'b', name: 'ওয়ালেট খ', number: '01XXXXXXXXX', note: 'পার্সোনাল নম্বর (ডেমো)' },
  { id: 'c', name: 'ওয়ালেট গ', number: '01XXXXXXXXX', note: 'মার্চেন্ট নম্বর (ডেমো)' },
];

export default function BdCodStorefront() {
  const [cart, setCart] = useState<Record<string, number>>({ kantha: 1 });
  const [placed, setPlaced] = useState<A.CODOrder | null>(null);
  const items: A.CODItem[] = useMemo(() => products.filter((p) => cart[p.id]).map((p) => ({ id: p.id, name: p.name, qty: cart[p.id]!, price: p.price })), [cart]);
  const count = items.reduce((a, i) => a + i.qty, 0);
  const add = (id: string) => setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 }));
  return (
    <div className="tpl-bd" lang="bn">
      <DemoNotice lang="bn" />
      <div data-section="header">
        <A.PromoBar icon={Truck} tone="brand">সারা দেশে ক্যাশ অন ডেলিভারি</A.PromoBar>
        <A.SiteHeader position="sticky" label="প্রধান মেনু" menuLabel="মেনু" brand={<a href="#top" className="tpl-bd__brand"><Store size={22} aria-hidden="true" /> নকশি ঘর</a>}
          items={[{ label: 'নতুন', href: '#products' }, { label: 'ঘর সাজানো', href: '#products' }, { label: 'পোশাক', href: '#products' }, { label: 'ডেলিভারি', href: '#delivery' }, { label: 'প্রশ্ন', href: '#faq' }]}
          actions={<><A.IconButton label="খুঁজুন" icon={Search} variant="ghost" tone="neutral" /><A.Button size="sm" variant="soft" icon={ShoppingBag} href="#checkout" aria-label={`ব্যাগ, ${bn(count)}টি পণ্য`}>{bn(count)}</A.Button></>} />
      </div>
      <main id="top">
        <section data-section="hero">
          <A.Hero layout="split" kicker="দেশি হাতের কাজ, সরাসরি কারিগরের কাছ থেকে" title="হাতে বোনা, ঘরে পৌঁছে দেওয়া।"
            lead="গামছা, কাঁথা, পাট আর মাটির জিনিস। পণ্য হাতে পেয়ে, দেখে তারপর টাকা দিন। অর্ডার পাঠানোর আগে আমরা ফোন করে নিশ্চিত করি।"
            actions={<><A.Button size="lg" href="#products" icon={ShoppingBag}>কেনাকাটা শুরু করুন</A.Button><A.Button size="lg" variant="outline" tone="neutral" href="#delivery" icon={Truck}>ডেলিভারি চার্জ দেখুন</A.Button></>}
            media={<A.ScenePlaceholder scene="bd-river" ratio="5 / 4" label="নদী, নৌকা আর গ্রামের ছবি (ডেমো ইলাস্ট্রেশন)" />} />
        </section>
        <section data-section="trust" className="aui-container tpl-bd__pad-sm">
          <A.FeatureGrid columns={4} features={[
            { icon: Banknote, title: 'ক্যাশ অন ডেলিভারি', description: 'পণ্য হাতে পেয়ে টাকা দিন।' },
            { icon: Phone, title: 'ফোনে নিশ্চিত', description: 'পাঠানোর আগে একবার কল করি।' },
            { icon: RotateCcw, title: `${bn(7)} দিনে ফেরত`, description: 'ত্রুটি থাকলে বদলে দেব।' },
            { icon: ShieldCheck, title: 'নিরাপদ প্যাকিং', description: 'ভাঙার মতো জিনিস আলাদা করে মোড়ানো।' },
          ]} />
        </section>
        <section id="products" data-section="products" className="aui-container tpl-bd__pad">
          <A.SectionHeading title="নতুন এসেছে" description="সব দাম টাকায়, ভ্যাটসহ। ডেলিভারি চার্জ আলাদা।" />
          <ul className="tpl-bd__grid">
            {products.map((p) => (
              <li key={p.id}>
                <A.Card pad="none" className="tpl-bd__card">
                  <A.ScenePlaceholder scene={p.scene} ratio="4 / 3" />
                  <div className="tpl-bd__body">
                    <h3>{p.name}</h3>
                    <p className="aui-muted">{p.note}</p>
                    <p className="tpl-bd__price"><strong>{taka(p.price)}</strong>{p.compareAt && <s className="aui-muted"><span className="aui-vh">আগের দাম </span>{taka(p.compareAt)}</s>}</p>
                    <A.Button size="sm" variant={cart[p.id] ? 'soft' : 'solid'} icon={cart[p.id] ? Check : Plus} onClick={() => add(p.id)} aria-label={cart[p.id] ? `ব্যাগে আছে (${bn(cart[p.id]!)}): ${p.name}, আরও একটি যোগ করুন` : `${p.name} ব্যাগে যোগ করুন`}>{cart[p.id] ? `ব্যাগে আছে (${bn(cart[p.id]!)})` : 'ব্যাগে যোগ করুন'}</A.Button>
                  </div>
                </A.Card>
              </li>
            ))}
          </ul>
        </section>
        <section id="delivery" data-section="delivery" className="tpl-bd__band">
          <div className="aui-container tpl-bd__two">
            <div>
              <A.SectionHeading title="ডেলিভারি চার্জ ও সময়" description="আপনার এলাকা বাছুন, চার্জ আর সময় দেখুন।" />
              <A.DeliveryZonePicker zones={zones} defaultValue="dhaka" locale="bn" digits="bn" hideLegend legend="ডেলিভারি এলাকা" />
            </div>
            <A.CODNotice locale="bn" digits="bn" showCall />
          </div>
        </section>
        <section id="checkout" data-section="checkout" className="aui-container tpl-bd__pad">
          <A.SectionHeading title="অর্ডার করুন" description={`ব্যাগে ${bn(count)}টি পণ্য। চার ধাপে অর্ডার শেষ।`} />
          <div className="tpl-bd__two tpl-bd__two--wide">
            {placed
              ? <A.CompletionBanner title="অর্ডার পেয়েছি, ধন্যবাদ!" description={`মোট ${taka(placed.total)}। পাঠানোর আগে ${A.formatBDPhone(placed.phone, { digits: 'bn' })} নম্বরে ফোন করে নিশ্চিত করব।`} actions={<A.Button variant="outline" tone="neutral" onClick={() => { setPlaced(null); setCart({}); }}>আবার কেনাকাটা করুন</A.Button>} />
              : items.length
                ? <A.CashOnDeliveryCheckout key={items.map((i) => i.id + i.qty).join()} items={items} zones={zones} locale="bn" digits="bn" onPlaceOrder={(o) => new Promise<void>((r) => setTimeout(() => { setPlaced(o); r(); }, 600))} />
                : <A.EmptyState size="sm" title="ব্যাগ খালি" description="পছন্দের পণ্য ব্যাগে যোগ করুন, তারপর এখানে অর্ডার করুন।" actions={<A.Button size="sm" href="#products">পণ্য দেখুন</A.Button>} />}
            <A.Card pad="md" className="tpl-bd__wallet">
              <h3>আগে পেমেন্ট করতে চান? (ঐচ্ছিক)</h3>
              <p className="aui-muted">ঢাকার বাইরে বড় অর্ডারে মোবাইল ওয়ালেটে ডেলিভারি চার্জ আগে নিতে পারি। নম্বরগুলো ডেমো, আসল দোকানে নিজের নম্বর বসান।</p>
              <A.MobileWalletPicker wallets={wallets} amount={130} locale="bn" digits="bn" legend="ওয়ালেট বাছুন" />
            </A.Card>
          </div>
        </section>
        <section id="faq" data-section="faq" className="tpl-bd__band">
          <div className="aui-container tpl-bd__narrow">
            <A.FAQSection title="সাধারণ প্রশ্ন" items={[
              { q: 'পণ্য দেখে টাকা দেওয়া যাবে?', a: 'হ্যাঁ। ডেলিভারি ম্যানের সামনে প্যাকেট খুলে দেখে তারপর টাকা দিন।' },
              { q: 'ঢাকার বাইরে কত দিন লাগে?', a: `সাধারণত ${bn(3)}–${bn(5)} দিন। দূরের উপজেলায় এক-দুই দিন বেশি লাগতে পারে।` },
              { q: 'পণ্য পছন্দ না হলে?', a: `ত্রুটি থাকলে ${bn(7)} দিনের মধ্যে জানান, আমরা বদলে দেব বা টাকা ফেরত দেব।` },
              { q: 'ফোনে অর্ডার করা যায়?', a: 'যায়। নিচের নম্বরে কল বা মেসেজ করুন, আমরা অর্ডার লিখে নেব।' },
            ]} />
          </div>
        </section>
      </main>
      <div data-section="footer">
        <A.CommerceFooter brand={<span className="tpl-bd__brand"><Store size={20} aria-hidden="true" /> নকশি ঘর</span>} tagline="দেশি হাতের কাজ, সারা দেশে ক্যাশ অন ডেলিভারি।"
          trust={<><span><Banknote size={16} aria-hidden="true" /> ক্যাশ অন ডেলিভারি</span><span><Truck size={16} aria-hidden="true" /> {bn(64)} জেলায় ডেলিভারি</span><span><MessageCircle size={16} aria-hidden="true" /> ফোন: {bn('01')}XXXXXXXXX (ডেমো)</span></>}
          groups={[{ title: 'সাহায্য', links: [{ label: 'ডেলিভারি', href: '#delivery' }, { label: 'ফেরত ও বদল', href: '#faq' }, { label: 'অর্ডার ট্র্যাক', href: '#' }] }, { title: 'দোকান', links: [{ label: 'আমাদের কারিগর', href: '#' }, { label: 'পাইকারি অর্ডার', href: '#' }] }]}
          legal={<A.LegalBar owner="নকশি ঘর (ডেমো দোকান)" label="আইনি তথ্য" formatNumber={bn} links={[{ label: 'গোপনীয়তা', href: '#' }, { label: 'শর্তাবলি', href: '#' }]} />} />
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
  description: 'Bangla-first online shop for Bangladesh: prices in taka with Bangla digits, delivery charges by zone, a cash-on-delivery checkout with Bangladeshi phone and address fields, optional mobile-wallet advance payment and FAQ.',
  tags: ['commerce', 'bangladesh'],
  recommendedPalettes: ['dhaka-rickshaw-art', 'monsoon-teal-marigold', 'jamdani-ivory-indigo'],
  stylePack: 'commerce-conversion',
  sections: ['Header', 'Hero', 'Trust', 'Products', 'Delivery', 'Checkout', 'FAQ', 'Footer'],
  lang: 'bn',
  layout: 'page',
  theme: { typography: { script: 'auto' } },
  ...usage('bd-cod-storefront'),
};
