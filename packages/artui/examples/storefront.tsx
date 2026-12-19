// E-commerce flow: promo bar, store header, PDP hero, filters + results, cart drawer, checkout bar, footer.
import { useState } from 'react';
import * as A from '../src';
import { Truck, Shield, Gift } from '@tarunno/articon/react';

const products = [
  { id: 'p1', name: 'Trail shell jacket', price: 149, compareAt: 189, rating: 4.6, reviews: 212 },
  { id: 'p2', name: 'Merino base layer', price: 79, rating: 4.8, reviews: 540, stock: 3 },
  { id: 'p3', name: 'Ridge 28L daypack', price: 119, rating: 4.5, reviews: 98 },
  { id: 'p4', name: 'Alpine wool beanie', price: 32, rating: 4.7, reviews: 301 },
  { id: 'p5', name: 'Canyon hiking boot', price: 189, compareAt: 220, rating: 4.4, reviews: 154 },
  { id: 'p6', name: 'Packable down vest', price: 129, rating: 4.6, reviews: 76 },
];
export function Storefront() {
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
      <A.PromoBar dismissible>Free shipping and returns on orders over $80</A.PromoBar>
      <A.CommerceNavbar brand={<b style={{ letterSpacing: '-0.02em' }}>Fieldhouse</b>} cartCount={count} wishlistCount={2} onCart={() => setOpen(true)} categories={[{ label: 'New', href: '#' }, { label: 'Jackets', href: '#', current: true }, { label: 'Layers', href: '#' }, { label: 'Packs', href: '#' }, { label: 'Footwear', href: '#' }, { label: 'Sale', href: '#' }]} search={<A.SearchField label="Search products" hideLabel placeholder="Search jackets, packs, boots…" />} />
      <main className="aui-container" style={{ paddingBlock: 'var(--aui-s-7)' }}>
        <A.Breadcrumbs items={[{ label: 'Shop', href: '#' }, { label: 'Jackets', href: '#' }, { label: 'Trail shell jacket' }]} />
        <section className="aui-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))', gap: 'var(--aui-s-9)', marginBlock: 'var(--aui-s-6) var(--aui-s-11)' }}>
          <A.Carousel label="Product photos" slides={[1, 2, 3].map((i) => ({ id: String(i), content: <A.ImagePlaceholder seed={'jacket' + i} ratio="4 / 5" motif={(['object', 'texture', 'object'] as const)[i - 1]} label={`Trail shell jacket, view ${i}`} /> }))} thumbnails={[1, 2, 3].map((i) => <A.ImagePlaceholder key={i} seed={'jacket' + i} ratio="1" motif={(['object', 'texture', 'object'] as const)[i - 1]} />)} />
          <A.Stack gap={5}>
            <A.Stack gap={2}><h1 style={{ fontSize: 'var(--aui-fs-3xl)' }}>Trail shell jacket</h1><A.ProductRating value={4.6} count={212} href="#reviews" /></A.Stack>
            <A.ProductPrice price={149} compareAt={189} size="lg" />
            <A.ProductVariantPicker color={color} size={size} onColor={setColor} onSize={setSize} sizeGuide={<a href="#">Size guide</a>} colors={[{ value: 'moss', label: 'Moss', color: '#56704a' }, { value: 'clay', label: 'Clay', color: '#b36a4c' }, { value: 'night', label: 'Night', color: '#1d2433', available: false }]} sizes={['xs', 's', 'm', 'l', 'xl'].map((s, i) => ({ value: s, label: s.toUpperCase(), available: i !== 4 }))} />
            <A.StockStatus quantity={4} />
            <A.Inline gap={3} align="stretch"><A.ProductQuantity /><div style={{ flex: 1 }}><A.AddToCartButton onAdd={() => add(products[0])} /></div><A.WishlistButton product="Trail shell jacket" /></A.Inline>
            <A.Accordion type="multiple" items={[{ id: 'd', title: 'Details', content: 'Three-layer recycled nylon, fully taped seams, helmet-compatible hood.' }, { id: 's', title: 'Shipping & returns', content: 'Ships in 1–2 business days. Free returns within 30 days.' }]} />
            <A.FeatureGrid columns={3} features={[{ icon: Truck, title: 'Free shipping', description: 'Over $80' }, { icon: Shield, title: '2-year warranty', description: 'Repairs included' }, { icon: Gift, title: 'Gift wrap', description: 'At checkout' }]} />
          </A.Stack>
        </section>
        <A.SidebarLayout sideWidth="240px" side={<A.FilterSidebar onClear={() => { setBrands([]); setPrice([0, 220]); }} facets={[{ id: 'b', label: 'Brand', value: brands, onChange: setBrands, options: [{ value: 'a', label: 'Arcadia', count: 24 }, { value: 'b', label: 'Bodhi', count: 12 }, { value: 'c', label: 'Coast', count: 7 }] }]} price={{ min: 0, max: 220, value: price, onChange: setPrice }} />}>
          <A.Stack gap={5}>
            <A.ProductResultsHeader count={products.length} sort={<A.SortMenu value={sort} onValueChange={setSort} options={[{ value: 'pop', label: 'Popular' }, { value: 'low', label: 'Price: low to high' }, { value: 'new', label: 'Newest' }]} />} />
            <A.FilterChipsBar filters={brands.map((b) => ({ id: b, label: `Brand: ${{ a: 'Arcadia', b: 'Bodhi', c: 'Coast' }[b]}` }))} onRemove={(id) => setBrands(brands.filter((b) => b !== id))} onClear={() => setBrands([])} />
            <A.Grid min="190px" gap={5}>{products.filter((p) => p.price >= price[0] && p.price <= price[1]).sort((a, b) => sort === 'low' ? a.price - b.price : 0).map((p) => <A.ProductCard key={p.id} {...p} href="#" badge={p.compareAt ? <A.Badge tone="danger" variant="solid" size="sm">Sale</A.Badge> : undefined} onAdd={() => add(p)} />)}</A.Grid>
          </A.Stack>
        </A.SidebarLayout>
        <section id="reviews" style={{ marginTop: 'var(--aui-s-11)' }}><A.SectionHeading title="Reviews" /><A.ReviewSummary average={4.6} total={212} distribution={[150, 40, 12, 6, 4]} /></section>
      </main>
      <A.CommerceFooter brand={<b>Fieldhouse</b>} tagline="Gear that lasts, repaired when it doesn't." trust={<><span>Secure checkout</span><span>Carbon-neutral delivery</span><span>Repairs for life</span></>} groups={[{ title: 'Help', links: [{ label: 'Shipping', href: '#' }, { label: 'Returns', href: '#' }, { label: 'Repairs', href: '#' }] }, { title: 'Shop', links: [{ label: 'Jackets', href: '#' }, { label: 'Packs', href: '#' }] }, { title: 'Company', links: [{ label: 'Stores', href: '#' }, { label: 'Careers', href: '#' }] }]} legal={<A.LegalBar owner="Fieldhouse Outfitters" links={[{ label: 'Privacy', href: '#' }, { label: 'Terms', href: '#' }]} end={<A.CurrencySwitcher value="USD" onValueChange={() => {}} options={[{ value: 'USD', label: 'US dollar', short: '$ USD' }, { value: 'EUR', label: 'Euro', short: '€ EUR' }]} />} />} />
      <div className="aui-mobile-only"><A.BottomCheckoutBar total={A.money(subtotal)} action={<A.Button onClick={() => setOpen(true)}>View cart ({count})</A.Button>} /></div>
      <A.CartDrawer open={open} onOpenChange={setOpen} lines={cart} subtotal={subtotal} onQuantity={(id, q) => setCart(cart.map((l) => l.id === id ? { ...l, quantity: q } : l))} onRemove={(id) => setCart(cart.filter((l) => l.id !== id))} />
    </div>
  );
}
