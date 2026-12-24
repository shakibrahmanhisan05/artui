// "Fieldhouse": a shop you pick things off a shelf in. One idea: every product stands on its own painted board, and the price
// is a stamp on the board. Phone: the board fills the first screen and the Add key stays under the thumb.
// Names, products and prices are made-up demo content (no ratings or reviews: they would be invented).
import { useState } from 'react';
import * as A from '../index';
import { Backpack, Binoculars, Cloud, Coffee, Compass, CookingPot, Droplets, Flame, Footprints, Map as MapIcon, Mountain, RotateCcw, ShoppingBag, Shirt, TentTree, Truck, Wrench } from '@tarunno/articon/react';
import { DemoNotice, Toy, type ToyPart } from './kit';
import type { TemplateMeta } from './types';
import { usage } from './usage';

type Ground = 'brand' | 'accent' | 'sky' | 'text' | 'mint' | 'pink';
interface Item { id: string; name: string; short: string; weight: string; price: number; was?: number; icon: ToyPart['icon']; ground: Ground; ink: ToyPart['ink']; wide?: boolean; tilt?: number }
const shelf: Item[] = [
  { id: 'pack', name: 'Ridge pack, 28 litres', short: 'Ridge pack', weight: '1.3 kg', price: 119, icon: Backpack, ground: 'brand', ink: 'accent', wide: true, tilt: -5 },
  { id: 'mug', name: 'Tin mug', short: 'Tin mug', weight: '120 g', price: 18, icon: Coffee, ground: 'accent', ink: 'accent2' },
  { id: 'tent', name: 'Two-person tent', short: 'Two-person tent', weight: '2.6 kg', price: 240, icon: TentTree, ground: 'sky', ink: 'brand' },
  { id: 'compass', name: 'Brass compass', short: 'Compass', weight: '90 g', price: 32, icon: Compass, ground: 'text', ink: 'accent' },
  { id: 'pot', name: 'Camp pot, 1.5 litres', short: 'Camp pot', weight: '0.4 kg', price: 46, was: 58, icon: CookingPot, ground: 'mint', ink: 'text' },
  { id: 'glasses', name: 'Field glasses', short: 'Field glasses', weight: '0.6 kg', price: 94, icon: Binoculars, ground: 'pink', ink: 'text', wide: true, tilt: 4 },
];
const night = [{ icon: Backpack, name: 'Ridge pack', weight: '1.3 kg', price: 119 }, { icon: TentTree, name: 'Two-person tent', weight: '2.6 kg', price: 240 }, { icon: CookingPot, name: 'Camp pot', weight: '0.4 kg', price: 46 }, { icon: Flame, name: 'Stove', weight: '0.3 kg', price: 38 }, { icon: MapIcon, name: 'Paper map', weight: '80 g', price: 12 }, { icon: Footprints, name: 'Dry socks', weight: '90 g', price: 14 }];
const sum = night.reduce((n, x) => n + x.price, 0);
const VIEWS = [{ icon: Shirt, label: 'Front' }, { icon: Droplets, label: 'In the rain' }, { icon: Mountain, label: 'On the hill' }];
const thumb = (icon: ToyPart['icon'], ground: Ground, ink: ToyPart['ink']) => <Toy ground={ground} sky={74} parts={[{ icon, ink, size: 66, y: 48 }]} />;

export default function Storefront() {
  const [cart, setCart] = useState<A.CartLine[]>([{ id: 'mug', name: 'Tin mug', price: 18, quantity: 2, image: thumb(Coffee, 'accent', 'accent2') }]);
  const [open, setOpen] = useState(false);
  const [color, setColor] = useState('moss'); const [size, setSize] = useState('m'); const [view, setView] = useState(0);
  const put = (line: Omit<A.CartLine, 'quantity'>) => new Promise<void>((done) => setTimeout(() => {
    setCart((c) => (c.some((l) => l.id === line.id) ? c.map((l) => (l.id === line.id ? { ...l, quantity: l.quantity + 1 } : l)) : [...c, { ...line, quantity: 1 }])); done();
  }, 500));
  const count = cart.reduce((n, l) => n + l.quantity, 0), subtotal = cart.reduce((n, l) => n + l.price * l.quantity, 0);
  return (
    <div className="fh">
      <DemoNotice />
      <div data-section="header"><A.SiteHeader position="static" brand={<a href="#" className="fh-brand"><TentTree variant="solid" size={30} />Fieldhouse</a>}
        items={[{ label: 'New', href: '#' }, { label: 'Wear', href: '#', current: true }, { label: 'Carry', href: '#' }, { label: 'Cook', href: '#' }, { label: 'Repairs', href: '#repairs' }]}
        actions={<A.Button tone="accent" icon={ShoppingBag} size="sm" data-keep="" aria-label={`Bag, ${count} ${count === 1 ? 'item' : 'items'}`} onClick={() => setOpen(true)}>{count}</A.Button>} /></div>
      <main>
        <section className="fh-board" data-section="product" aria-labelledby="fh-t">
          <div className="fh-stage">
            {view === 0 && <Toy ground="accent" sky={76} parts={[{ icon: Cloud, ink: 'surface', size: 20, x: 18, y: 18, shade: false }, { icon: Cloud, ink: 'surface', size: 14, x: 82, y: 30, shade: false }, { icon: Shirt, ink: 'brand', size: 74, y: 47 }]} label="A thick green rain shell (demo picture)" />}
            {view === 1 && <Toy ground="sky" sky={80} parts={[{ icon: Cloud, ink: 'text', size: 30, x: 50, y: 20, shade: false }, ...[24, 38, 62, 77].map((x, i) => ({ icon: Droplets, ink: 'brand' as const, size: 11, x, y: 36 + (i % 2) * 8, shade: false })), { icon: Shirt, ink: 'brand', size: 58, y: 58 }]} label="The shell in the rain (demo picture)" />}
            {view === 2 && <Toy ground="brand" sky={82} parts={[{ icon: Mountain, ink: 'mint', size: 88, x: 58, y: 44, shade: false }, { icon: Shirt, ink: 'accent', size: 42, x: 32, y: 64 }]} label="The shell on a hill (demo picture)" />}
            <p className="fh-stamp"><b>$149</b><s>$189</s></p>
            <div className="fh-views" role="group" aria-label="Views">{VIEWS.map((v, i) => <button key={v.label} type="button" className="aui-btn aui-choicekey" data-icon-only="" data-checked={i === view || undefined} aria-pressed={i === view} aria-label={v.label} onClick={() => setView(i)}><v.icon variant="solid" size={26} /></button>)}</div>
          </div>
          <div className="fh-buy">
            <h1 id="fh-t">Rain shell with two real pockets</h1>
            <p className="fh-lead">Taped seams, a hood that fits over a helmet, and pockets you can reach with a pack on.</p>
            <A.ProductVariantPicker color={color} size={size} onColor={setColor} onSize={setSize}
              colors={[{ value: 'moss', label: 'Moss', color: '#006D77' /* product colour */ }, { value: 'clay', label: 'Clay', color: '#C2410C' /* product colour */ }, { value: 'night', label: 'Night', color: '#10201E' /* product colour */ }]}
              sizes={[{ value: 'xs', label: 'XS' }, { value: 's', label: 'S' }, { value: 'm', label: 'M' }, { value: 'l', label: 'L' }, { value: 'xl', label: 'XL', available: false }]} />
            <A.StockStatus quantity={4} />
            <div className="fh-add"><A.AddToCartButton size="xl" fullWidth label="Put it in the bag" addedLabel="It’s in the bag" onAdd={() => put({ id: `shell-${color}-${size}`, name: 'Rain shell', variant: `${color[0]!.toUpperCase()}${color.slice(1)}, ${size.toUpperCase()}`, price: 149, image: thumb(Shirt, 'accent', 'brand') })} /></div>
            <ul className="fh-facts"><li><Truck variant="solid" size={40} /><span><b>Leaves today</b>Order before 3 pm</span></li><li><RotateCcw variant="solid" size={40} /><span><b>30 days to decide</b>Free to send back</span></li><li><Wrench variant="solid" size={40} /><span><b>Mended for free</b>For as long as you own it</span></li></ul>
          </div>
        </section>
        <section className="fh-shelf" data-section="shelf" aria-labelledby="fh-s">
          <h2 id="fh-s">On the shelf this week</h2>
          <ul className="fh-grid">{shelf.map((p) => (
            <li key={p.id} className="fh-item" data-wide={p.wide || undefined}>
              <button type="button" onClick={() => void put({ id: p.id, name: p.name, price: p.price, image: thumb(p.icon, p.ground, p.ink) })}>
                <Toy ground={p.ground} sky={74} parts={[{ icon: p.icon, ink: p.ink, size: p.wide ? 66 : 60, y: 48, tilt: p.tilt ?? 0 }]} />
                <span className="fh-item__name">{p.name}</span>{' '}<span className="fh-item__price" data-sale={p.was || undefined}>${p.price}</span><span className="aui-vh">, put it in the bag</span>
              </button>
            </li>))}</ul>
        </section>
        <section className="fh-pack" data-section="one-night-out" aria-labelledby="fh-p">
          <div><h2 id="fh-p">One night out, all of it</h2><p>Six things, 4.8 kilos, one price. Leave out what you already own.</p>
            <div className="fh-pack__row"><span className="fh-pack__sum">${sum}</span><A.Button size="lg" tone="accent" onClick={() => void put({ id: 'night', name: 'One night out, six things', price: sum, image: thumb(TentTree, 'sky', 'brand') })}>Pack it for me</A.Button></div></div>
          <ol className="fh-list">{night.map(({ icon: I, name, weight }) => <li key={name}><I variant="solid" size={34} /><span>{name}</span><b>{weight}</b></li>)}</ol>
        </section>
        <section className="fh-mend" id="repairs" data-section="repairs"><Toy ground="accent" sky={100} parts={[{ icon: Wrench, ink: 'brand', size: 74, tilt: -12 }]} /><div><h2>Ripped it? Good. That means you used it.</h2><p>Post it to us with a note. We mend it, wash it and send it home.</p><A.Button size="lg" variant="outline" tone="neutral" href="#repairs">Start a repair</A.Button></div></section>
      </main>
      <footer className="fh-foot" data-section="footer"><p className="fh-word" aria-hidden="true">Fieldhouse</p><nav aria-label="Footer"><a href="#">Shipping</a><a href="#">Returns</a><a href="#repairs">Repairs</a><a href="#">Shops</a></nav></footer>
      <A.CartDrawer open={open} onOpenChange={setOpen} lines={cart} subtotal={subtotal} onQuantity={(id, q) => setCart(cart.map((l) => (l.id === id ? { ...l, quantity: q } : l)))} onRemove={(id) => setCart(cart.filter((l) => l.id !== id))} />
      <style>{`
.fh h1,.fh h2{font-weight:820;letter-spacing:-.045em;line-height:.95}
.fh-board{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);min-height:760px}
.fh-stage{position:relative}
.fh-stage .aui-toy{position:absolute;inset:0}
.fh-stamp{position:absolute;right:6%;top:9%;margin:0;padding:14px 20px 16px;background:var(--aui-c-accent-fg);color:var(--aui-c-accent);rotate:5deg;border-radius:14px;display:grid;font-size:20px;line-height:1.1;box-shadow:0 6px 0 oklch(from var(--aui-c-accent) calc(l*.66) c calc(h - 14))}
.fh-stamp b{font-size:58px;font-weight:840;letter-spacing:-.05em;line-height:.95}
.fh-views{position:absolute;left:28px;bottom:26px;display:flex;gap:12px}
.fh-views .aui-btn{--h:64px}
.fh-buy{display:flex;flex-direction:column;justify-content:center;gap:26px;padding:56px clamp(24px,5cqi,80px)}
.fh-buy h1{font-size:clamp(46px,5.6cqi,84px)}
.fh-lead{font-size:21px;line-height:1.45;max-width:34ch}
.fh-add .aui-btn{--h:72px;font-size:21px}
.fh-facts{list-style:none;margin:6px 0 0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
.fh-facts li{display:grid;gap:10px;align-content:start;font-size:15px;color:var(--aui-c-text-muted)}
.fh-facts svg{color:var(--aui-c-brand)}
.fh-facts b{display:block;color:var(--aui-c-text);font-size:17px;letter-spacing:-.01em}
.fh-shelf{padding:88px clamp(18px,4cqi,64px) 40px}
.fh-shelf h2,.fh-pack h2{font-size:clamp(40px,5.4cqi,76px);margin-bottom:34px}
.fh-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px}
.fh-item{font-size:18px;font-weight:660;margin-bottom:22px}
.fh-item[data-wide]{grid-column:span 2}
.fh-item .aui-toy{grid-area:pic;height:340px;border-radius:var(--aui-r-surface);transition:translate 160ms cubic-bezier(.3,1.6,.5,1)}
.fh-item:hover .aui-toy{translate:0 -4px}
.fh-item__price{padding:4px 10px 5px;border-radius:8px;background:var(--aui-c-text);color:var(--aui-c-text-inverse);font-weight:780;letter-spacing:-.02em}
.fh-item__price[data-sale]{background:var(--aui-c-accent);color:var(--aui-c-accent-fg)}
.fh-pack{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:48px;margin:40px clamp(18px,4cqi,64px);padding:clamp(28px,4.5cqi,64px);border-radius:28px;background:var(--aui-c-brand);color:var(--aui-c-brand-fg);align-items:center}
.fh-pack p{font-size:20px;max-width:30ch}
.fh-pack__row{display:flex;flex-wrap:wrap;align-items:center;gap:22px;margin-top:28px}
.fh-pack__sum{font-size:62px;font-weight:840;letter-spacing:-.05em;line-height:1}
.fh-list{list-style:none;margin:0;padding:10px 24px 6px;background:var(--aui-c-surface);color:var(--aui-c-text);border-radius:20px;box-shadow:0 6px 0 oklch(from var(--aui-c-brand) calc(l*.7) c h)}
.fh-list li{display:grid;grid-template-columns:44px 1fr auto;align-items:center;min-height:64px;font-size:19px;font-weight:600}
.fh-list li+li{background:radial-gradient(circle,color-mix(in oklab,var(--aui-c-text) 34%,transparent) 1.1px,transparent 1.5px) 0 0/7px 3px repeat-x}
.fh-list svg{color:var(--aui-c-brand)}
.fh-list b{font-weight:560;color:var(--aui-c-text-muted)}
.fh-mend{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.6fr);background:var(--aui-c-accent);color:var(--aui-c-accent-fg);align-items:center;margin-top:88px}
.fh-mend .aui-toy{height:460px}
.fh-mend>div{padding:56px clamp(20px,4cqi,64px) 56px 0}
.fh-mend h2{font-size:clamp(38px,5cqi,72px);margin-bottom:18px}
.fh-mend p{font-size:20px;max-width:38ch;margin-bottom:26px}
.fh-foot{padding:48px clamp(18px,4cqi,64px) 28px;background:var(--aui-c-text);color:var(--aui-c-text-inverse);font-size:15px}
.fh-word{font-size:clamp(76px,18.4cqi,260px);font-weight:860;letter-spacing:-.07em;line-height:.82;color:var(--aui-c-accent);margin:0 0 34px -.04em}
.fh-foot nav{display:flex;flex-wrap:wrap;gap:8px 28px;margin-bottom:18px}
.fh-foot a{color:inherit;font-size:18px;font-weight:600;min-height:44px;display:inline-flex;align-items:center}
@container aui-root (max-width:900px){
 .fh-board{grid-template-columns:minmax(0,1fr);min-height:0}
 .fh-stage{height:440px}
 .fh-buy{padding:28px 20px 40px;gap:22px}
 .fh-buy h1{font-size:46px}
 .fh-lead{font-size:18px}
 .fh-stamp b{font-size:46px}
 .fh-views{left:16px;bottom:18px}.fh-views .aui-btn{--h:56px}
 .fh-add{position:sticky;bottom:0;z-index:5;margin-inline:-20px;padding:14px 20px 16px;background:linear-gradient(transparent,var(--aui-c-canvas) 22px)}
 @media (max-height:720px){.fh-add{position:static;padding-block:0;margin-inline:0;background:none}}
 .fh-facts{grid-template-columns:minmax(0,1fr);gap:16px}.fh-facts li{grid-template-columns:52px 1fr;align-items:center}
 .fh-shelf{padding-top:56px}
 .fh-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
 .fh-item .aui-toy{height:190px}.fh-item[data-wide] .aui-toy{height:230px}
 .fh-item{font-size:16px;margin-bottom:12px}
 .fh-pack{grid-template-columns:minmax(0,1fr);margin-inline:0;border-radius:0;padding:48px 20px;gap:32px}
 .fh-list{padding-inline:16px}
 .fh-mend{grid-template-columns:minmax(0,1fr);margin-top:0}.fh-mend .aui-toy{height:260px}.fh-mend>div{padding:0 20px 48px}
}
.fh h1,.fh h2,.fh p{margin-top:0}
.fh-brand{display:inline-flex;align-items:center;gap:10px;font-size:22px;font-weight:800;letter-spacing:-.04em;color:inherit;text-decoration:none}
.fh-grid{list-style:none;margin:0;padding:0}
.fh-item>button{all:unset;box-sizing:border-box;display:grid;grid-template:"pic pic" auto "name price" auto / 1fr auto;gap:14px 12px;width:100%;align-items:center;cursor:pointer;border-radius:var(--aui-r-surface)}
.fh-item>button:focus-visible{outline:3px solid var(--aui-c-text);outline-offset:4px}
.fh-item>button:active .aui-toy{translate:0 3px}
`}</style>
    </div>
  );
}
export { Storefront };

// ── template metadata (not copied into exported starters) ──
export const meta: TemplateMeta = {
  slug: 'storefront',
  name: 'E-commerce storefront',
  description: 'An outdoor shop as a shelf you pick from: a painted product board with a price stamp, colour and size keys, a shelf of products, a pack list with one price, repairs, and a working bag drawer.',
  tags: ['commerce'],
  recommendedPalettes: ['transformative-teal', 'food-market-tomato-basil', 'cobalt-citrus'],
  stylePack: 'press-it',
  sections: ['Header', 'Product', 'Shelf', 'One night out', 'Repairs', 'Footer'],
  lang: 'en',
  layout: 'page',
  theme: { typography: { display: '"Mona Sans Variable", system-ui, sans-serif', body: '"Mona Sans Variable", system-ui, sans-serif', ui: '"Mona Sans Variable", system-ui, sans-serif', displayWeight: 820, displayTracking: -0.04, bodyWeight: 450 } },
  ...usage('storefront'),
};
