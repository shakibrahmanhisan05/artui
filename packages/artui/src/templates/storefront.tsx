// E-commerce flow: promo bar, store header, product page, filters + results, cart drawer, checkout bar, footer.
// "Fieldhouse", its products and prices are made-up demo content (no ratings or reviews: they would be invented).
import { useState } from 'react';
import * as A from '../index';
import { Truck, Shield, Gift, RotateCcw } from '@tarunno/articon/react';
import { DemoNotice } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

const products = [
  { id: 'p1', name: 'Trail shell jacket', price: 149, compareAt: 189 },
  { id: 'p2', name: 'Merino base layer', price: 79, stock: 3 },
  { id: 'p3', name: 'Ridge 28L daypack', price: 119 },
  { id: 'p4', name: 'Alpine wool beanie', price: 32 },
  { id: 'p5', name: 'Canyon hiking boot', price: 189, compareAt: 220 },
  { id: 'p6', name: 'Packable down vest', price: 129 },
];
export default function Storefront() {
  const [cart, setCart] = useState<A.CartLine[]>([{ id: 'p2', name: 'Merino base layer', variant: 'Night · S', price: 79, quantity: 1 }]);
  const [open, setOpen] = useState(false);
  const [brands, setBrands] = useState<string[]>(['a']);
  const [price, setPrice] = useState<[number, number]>([0, 220]);
  const [sort, setSort] = useState('pop');
  const [color, setColor] = useState('moss'); const [size, setSize] = useState('m');
  const add = (p: typeof products[number]) => new Promise<void>((r) => setTimeout(() => { setCart((c) => c.some((l) => l.id === p.id) ? c.map((l) => l.id === p.id ? { ...l, quantity: l.quantity + 1 } : l) : [...c, { id: p.id, name: p.name, price: p.price, quantity: 1 }]); r(); }, 500));
  const count = cart.reduce((a, l) => a + l.quantity, 0), subtotal = cart.reduce((a, l) => a + l.price * l.quantity, 0);
  return (
    <div>
      <DemoNotice />
      <div data-section="header"><A.PromoBar dismissible>Free shipping and returns on orders over $80</A.PromoBar>
      <A.CommerceNavbar brand={<b style={{ letterSpacing: '-0.02em' }}>Fieldhouse</b>} cartCount={count} wishlistCount={2} onCart={() => setOpen(true)} categories={[{ label: 'New', href: '#' }, { label: 'Jackets', href: '#', current: true }, { label: 'Layers', href: '#' }, { label: 'Packs', href: '#' }, { label: 'Footwear', href: '#' }, { label: 'Sale', href: '#' }]} search={<A.SearchField label="Search products" hideLabel placeholder="Search jackets, packs, boots…" />} /></div>
      <main className="aui-container" style={{ paddingBlock: 'var(--aui-s-7)' }}>
        <A.Breadcrumbs items={[{ label: 'Shop', href: '#' }, { label: 'Jackets', href: '#' }, { label: 'Trail shell jacket' }]} />
        <section data-section="product" aria-label="Trail shell jacket" className="aui-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))', gap: 'var(--aui-s-9)', marginBlock: 'var(--aui-s-6) var(--aui-s-11)' }}>
          <A.Carousel label="Product photos" slides={[1, 2, 3].map((i) => ({ id: String(i), content: <A.ScenePlaceholder scene={(['still-life', 'abstract', 'nature'] as const)[i - 1]} ratio="4 / 5" label={`Trail shell jacket, view ${i} (demo illustration)`} /> }))} thumbnails={[1, 2, 3].map((i) => <A.ScenePlaceholder key={i} scene={(['still-life', 'abstract', 'nature'] as const)[i - 1]} ratio="1" />)} />
          <A.Stack gap={5}>
            <A.Stack gap={2}><h1 style={{ fontSize: 'var(--aui-fs-3xl)', margin: 0 }}>Trail shell jacket</h1><p className="aui-muted" style={{ margin: 0 }}>Waterproof, breathable and repairable. Made for wet hills.</p></A.Stack>
            <A.ProductPrice price={149} compareAt={189} size="lg" />
            <A.ProductVariantPicker color={color} size={size} onColor={setColor} onSize={setSize} sizeGuide={<a href="#">Size guide</a>} colors={[{ value: 'moss', label: 'Moss', color: '#56704a' /* product colour */ }, { value: 'clay', label: 'Clay', color: '#b36a4c' /* product colour */ }, { value: 'night', label: 'Night', color: '#1d2433' /* product colour */, available: false }]} sizes={['xs', 's', 'm', 'l', 'xl'].map((s, i) => ({ value: s, label: s.toUpperCase(), available: i !== 4 }))} />
            <A.StockStatus quantity={4} />
            <A.Inline gap={3} align="stretch"><A.ProductQuantity /><div style={{ flex: 1 }}><A.AddToCartButton onAdd={() => add(products[0])} /></div><A.WishlistButton product="Trail shell jacket" /></A.Inline>
            <A.Accordion type="multiple" items={[{ id: 'd', title: 'Details', content: 'Three-layer recycled nylon, fully taped seams, helmet-compatible hood.' }, { id: 's', title: 'Shipping & returns', content: 'Ships in 1–2 business days. Free returns within 30 days.' }]} />
            <A.FeatureGrid columns={2} features={[{ icon: Truck, title: 'Free shipping', description: 'Over $80' }, { icon: RotateCcw, title: 'Free returns', description: 'Within 30 days' }, { icon: Shield, title: '2-year warranty', description: 'Repairs included' }, { icon: Gift, title: 'Gift wrap', description: 'At checkout' }]} />
          </A.Stack>
        </section>
        <section data-section="results" aria-label="Jackets and layers"><A.SidebarLayout sideWidth="240px" side={<A.FilterSidebar onClear={() => { setBrands([]); setPrice([0, 220]); }} facets={[{ id: 'b', label: 'Brand', value: brands, onChange: setBrands, options: [{ value: 'a', label: 'Larkfell', count: 24 }, { value: 'b', label: 'Quernstone', count: 12 }, { value: 'c', label: 'Tamsel', count: 7 }] }]} price={{ min: 0, max: 220, value: price, onChange: setPrice }} />}>
          <A.Stack gap={5}>
            <A.ProductResultsHeader count={products.length} sort={<A.SortMenu value={sort} onValueChange={setSort} options={[{ value: 'pop', label: 'Popular' }, { value: 'low', label: 'Price: low to high' }, { value: 'new', label: 'Newest' }]} />} />
            <A.FilterChipsBar filters={brands.map((b) => ({ id: b, label: `Brand: ${{ a: 'Larkfell', b: 'Quernstone', c: 'Tamsel' }[b]}` }))} onRemove={(id) => setBrands(brands.filter((b) => b !== id))} onClear={() => setBrands([])} />
            <A.Grid min="190px" gap={5}>{products.filter((p) => p.price >= price[0] && p.price <= price[1]).sort((a, b) => sort === 'low' ? a.price - b.price : 0).map((p) => <A.ProductCard key={p.id} {...p} href="#" badge={p.compareAt ? <A.Badge tone="danger" variant="solid" size="sm">Sale</A.Badge> : undefined} onAdd={() => add(p)} />)}</A.Grid>
          </A.Stack>
        </A.SidebarLayout></section>
        <section data-section="offers" className="sf-offers"><A.SectionHeading title="This week" />
          <A.Grid min="280px" gap={5}>
            <A.OfferCard title="Layering bundle" href="#" description="Base layer, vest and beanie together." price={209} compareAt={240} media={<A.ScenePlaceholder scene="still-life" ratio="16 / 9" />} />
            <A.OfferCard title="Repair week" href="#" description="Free seam repair on any jacket we sold you." media={<A.ScenePlaceholder scene="workspace" ratio="16 / 9" />} />
          </A.Grid>
        </section>
      </main>
      <div data-section="footer"><A.CommerceFooter brand={<b>Fieldhouse</b>} tagline="Gear that lasts, repaired when it doesn't." trust={<><span>Secure checkout</span><span>Carbon-neutral delivery</span><span>Repairs for life</span></>} groups={[{ title: 'Help', links: [{ label: 'Shipping', href: '#' }, { label: 'Returns', href: '#' }, { label: 'Repairs', href: '#' }] }, { title: 'Shop', links: [{ label: 'Jackets', href: '#' }, { label: 'Packs', href: '#' }] }, { title: 'Company', links: [{ label: 'Stores', href: '#' }, { label: 'Careers', href: '#' }] }]} legal={<A.LegalBar owner="Fieldhouse Outfitters (demo)" links={[{ label: 'Privacy', href: '#' }, { label: 'Terms', href: '#' }]} end={<A.CurrencySwitcher value="USD" onValueChange={() => {}} options={[{ value: 'USD', label: 'US dollar', short: '$ USD' }, { value: 'EUR', label: 'Euro', short: '€ EUR' }]} />} />} /></div>
      <div className="aui-mobile-only"><A.BottomCheckoutBar total={A.money(subtotal)} action={<A.Button onClick={() => setOpen(true)}>View cart ({count})</A.Button>} /></div>
      <A.CartDrawer open={open} onOpenChange={setOpen} lines={cart} subtotal={subtotal} onQuantity={(id, q) => setCart(cart.map((l) => l.id === id ? { ...l, quantity: q } : l))} onRemove={(id) => setCart(cart.filter((l) => l.id !== id))} />
      <style>{`.sf-offers{margin-top:var(--aui-s-11)}`}</style>
    </div>
  );
}
export { Storefront };

// ── template metadata (not copied into exported starters) ──
export const meta: TemplateMeta = {
  slug: 'storefront',
  name: 'E-commerce storefront',
  description: 'Online shop: promo bar, store header with search, a product page with variants and add-to-cart, faceted results, offers, a cart drawer and a mobile checkout bar.',
  tags: ['commerce'],
  recommendedPalettes: ['universal-khaki-ink', 'food-market-tomato-basil', 'espresso-noir-caramel'],
  stylePack: 'commerce-conversion',
  sections: ['Header', 'Product', 'Results', 'Offers', 'Footer'],
  lang: 'en',
  layout: 'page',
  ...usage('storefront'),
};
