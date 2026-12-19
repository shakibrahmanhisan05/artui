'use client';
import { useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useControllable } from '../react/hooks';
import { useAnnounce, useCue, type IconSource } from '../react/theme';
import * as G from '../react/glyphs';
import { Button, ToggleButton, type ButtonProps } from './buttons';
import { Checkbox, CheckboxGroup, ColorSwatchPicker, FormField, RadioCardGroup, RangeSlider, TextField, type Option } from './forms';
import { Drawer, DropdownMenu } from './overlays';
import { Card } from './surfaces';
import { Badge, CompletionBanner } from './feedback';
import { ViewSwitcher } from './navparts';
import { ImagePlaceholder } from './media';

export const money = (v: number, currency = 'USD', locale?: string) => new Intl.NumberFormat(locale, { style: 'currency', currency }).format(v);

/** Price with optional compare-at price; savings stated in text ("Was $X, now $Y, save Z%"). */
export function ProductPrice({ price, compareAt, currency = 'USD', size = 'md', unit }: { price: number; compareAt?: number; currency?: string; size?: 'sm' | 'md' | 'lg'; unit?: string }) {
  const sale = compareAt !== undefined && compareAt > price;
  return (
    <p className="aui-price" data-size={size} data-sale={sale || undefined}>
      {sale && <span className="aui-vh">Sale price </span>}<span className="aui-price__now aui-num">{money(price, currency)}</span>{unit && <span className="aui-price__unit"> / {unit}</span>}
      {sale && <><span className="aui-vh">, regular price </span><s className="aui-price__was aui-num">{money(compareAt!, currency)}</s><DiscountLabel percent={Math.round((1 - price / compareAt!) * 100)} /></>}
    </p>
  );
}
export const DiscountLabel = ({ percent, children }: { percent?: number; children?: ReactNode }) => <Badge tone="danger" variant="solid" size="sm" className="aui-discount">{children ?? `Save ${percent}%`}</Badge>;
export function StockStatus({ quantity, lowAt = 5, backorder }: { quantity: number; lowAt?: number; backorder?: string }) {
  const s = quantity <= 0 ? (backorder ? 'backorder' : 'out') : quantity <= lowAt ? 'low' : 'in';
  const text = { in: 'In stock', low: `Only ${quantity} left`, out: 'Out of stock', backorder: `Back in stock ${backorder}` }[s];
  return <span className="aui-statusline" data-tone={s === 'in' ? 'success' : s === 'low' ? 'warning' : s === 'out' ? 'danger' : 'info'}><span className="aui-dot" aria-hidden="true" />{text}</span>;
}
/** Quantity stepper: number input with −/+ buttons; bounds announced; never below `min`. */
export function ProductQuantity({ value, defaultValue = 1, onValueChange, min = 1, max = 99, label = 'Quantity', size = 'md' }: { value?: number; defaultValue?: number; onValueChange?: (v: number) => void; min?: number; max?: number; label?: string; size?: 'sm' | 'md' }) {
  const [v, setV] = useControllable(value, defaultValue, onValueChange);
  const id = useId();
  const set = (n: number) => setV(Math.max(min, Math.min(max, n)));
  return (
    <div className="aui-qty" data-size={size}>
      <label htmlFor={id} className="aui-vh">{label}</label>
      <button type="button" aria-label={`Decrease ${label.toLowerCase()}`} disabled={v <= min} onClick={() => set(v - 1)}><G.Minus size={14} /></button>
      <input id={id} className="aui-num" role="spinbutton" inputMode="numeric" autoComplete="off" value={v} aria-valuenow={v} aria-valuemin={min} aria-valuemax={max} onChange={(e) => { const n = parseInt(e.target.value.replace(/\D/g, ''), 10); if (!isNaN(n)) set(n); }} onKeyDown={(e) => { if (e.key === 'ArrowUp') { e.preventDefault(); set(v + 1); } if (e.key === 'ArrowDown') { e.preventDefault(); set(v - 1); } }} />
      <button type="button" aria-label={`Increase ${label.toLowerCase()}`} disabled={v >= max} onClick={() => set(v + 1)}><G.Plus size={14} /></button>
    </div>
  );
}
/** Add-to-cart: shows progress while the real `onAdd` promise runs, then "Added" with a check, then resets. */
export function AddToCartButton({ onAdd, label = 'Add to cart', addedLabel = 'Added to cart', disabled, ...r }: Omit<ButtonProps, 'onClick'> & { onAdd: () => Promise<void> | void; label?: string; addedLabel?: string }) {
  const [st, setSt] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const cue = useCue();
  const go = async (e: React.MouseEvent) => {
    const ev = e.nativeEvent; setSt('loading');
    try { await onAdd(); setSt('success'); cue('success', ev, 'cart'); setTimeout(() => setSt('idle'), 2000); } catch { setSt('error'); cue('error', ev, 'cart'); setTimeout(() => setSt('idle'), 2400); }
  };
  return <Button size="lg" fullWidth status={st} statusLabel={st === 'success' ? addedLabel : st === 'error' ? "Couldn't add to cart" : undefined} disabled={disabled} sound="off" onClick={go} {...r}>{st === 'success' ? addedLabel : st === 'error' ? 'Try again' : label}</Button>;
}
export const BuyNowButton = (p: ButtonProps) => <Button size="lg" fullWidth variant="outline" tone="neutral" {...p}>{p.children ?? 'Buy now'}</Button>;
/** Save-for-later toggle (aria-pressed); the label names the product so the action is unambiguous. */
export function WishlistButton({ product, saved, defaultSaved, onSavedChange, icon }: { product: string; saved?: boolean; defaultSaved?: boolean; onSavedChange?: (s: boolean) => void; icon?: IconSource }) {
  const [s, setS] = useControllable(saved, defaultSaved ?? false, onSavedChange);
  return <ToggleButton pressed={s} onPressedChange={setS} variant="ghost" tone={s ? 'danger' : 'neutral'} shape="round" aria-label={`Save ${product}`} icon={icon ?? <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" fill={s ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>} className="aui-wishlist" />;
}
export const BookmarkAction = WishlistButton;
export interface Variant { value: string; label: string; available?: boolean; color?: string }
/** Variant picker: colours as named swatches, sizes as radio chips; unavailable options remain visible and say so. */
export function ProductVariantPicker({ colors, sizes, color, size, onColor, onSize, sizeGuide }: { colors?: Variant[]; sizes?: Variant[]; color?: string; size?: string; onColor?: (v: string) => void; onSize?: (v: string) => void; sizeGuide?: ReactNode }) {
  const name = useId();
  const cue = useCue();
  return (
    <div className="aui-variants">
      {colors && <ColorSwatchPicker label="Colour" swatches={colors.map((c) => ({ value: c.value, color: c.color ?? 'var(--aui-c-border)', name: c.label + (c.available === false ? ' (sold out)' : '') }))} value={color} onValueChange={onColor} />}
      {sizes && (
        <fieldset className="aui-sizes">
          <legend className="aui-field__label">Size{size && <span className="aui-muted">: {sizes.find((s) => s.value === size)?.label}</span>}</legend>
          {sizeGuide && <span className="aui-sizes__guide">{sizeGuide}</span>}
          <div className="aui-sizes__row">{sizes.map((s) => (
            <label key={s.value} className="aui-sizechip" data-checked={size === s.value || undefined} data-unavailable={s.available === false || undefined}>
              <input type="radio" className="aui-vh" name={name} value={s.value} checked={size === s.value} disabled={s.available === false} onChange={(e) => { onSize?.(s.value); cue('select', e); }} />
              {s.label}{s.available === false && <span className="aui-vh"> (sold out)</span>}
            </label>
          ))}</div>
        </fieldset>
      )}
    </div>
  );
}
/** Read-only rating: stars + numeric value + count, all in text for assistive tech. */
export function ProductRating({ value, count, href, size = 14 }: { value: number; count?: number; href?: string; size?: number }) {
  const inner = <><span className="aui-rating-ro__stars" aria-hidden="true">{Array.from({ length: 5 }, (_, i) => <span key={i} className="aui-rating-ro__star" style={{ ['--f' as any]: Math.max(0, Math.min(1, value - i)) }}><G.Star size={size} /><G.Star size={size} filled /></span>)}</span><span className="aui-num">{value.toFixed(1)}</span>{count !== undefined && <span className="aui-muted aui-num">({count.toLocaleString()})</span>}<span className="aui-vh">{`Rated ${value.toFixed(1)} out of 5${count !== undefined ? `, ${count} reviews` : ''}`}</span></>;
  return href ? <a href={href} className="aui-rating-ro">{inner}</a> : <span className="aui-rating-ro">{inner}</span>;
}
export const SellerRating = ProductRating;
export function ReviewSummary({ average, total, distribution }: { average: number; total: number; distribution: number[] }) {
  return (
    <div className="aui-reviewsum">
      <div className="aui-reviewsum__avg"><span className="aui-num">{average.toFixed(1)}</span><ProductRating value={average} count={total} size={16} /></div>
      <ul className="aui-reviewsum__bars" aria-label="Rating distribution">{distribution.map((n, i) => { const stars = 5 - i; return <li key={stars}><span className="aui-num">{stars} star</span><span className="aui-reviewsum__bar" aria-hidden="true"><span style={{ width: `${(n / (total || 1)) * 100}%` }} /></span><span className="aui-num aui-muted">{n}</span></li>; })}</ul>
    </div>
  );
}
export interface CartLine { id: string; name: string; variant?: string; price: number; quantity: number; image?: ReactNode; href?: string }
export function CartLineItem({ line, currency = 'USD', onQuantity, onRemove }: { line: CartLine; currency?: string; onQuantity?: (q: number) => void; onRemove?: () => void }) {
  return (
    <li className="aui-cartline">
      <div className="aui-cartline__img">{line.image ?? <ImagePlaceholder seed={line.name} ratio="1" motif="object" />}</div>
      <div className="aui-cartline__body">
        <p className="aui-cartline__name">{line.href ? <a href={line.href}>{line.name}</a> : line.name}</p>
        {line.variant && <p className="aui-muted aui-cartline__variant">{line.variant}</p>}
        <div className="aui-cartline__row">{onQuantity ? <ProductQuantity value={line.quantity} onValueChange={onQuantity} size="sm" label={`Quantity of ${line.name}`} min={1} /> : <span className="aui-muted">Qty {line.quantity}</span>}{onRemove && <button type="button" className="aui-linkbtn aui-cartline__remove" onClick={onRemove}>Remove<span className="aui-vh"> {line.name}</span></button>}</div>
      </div>
      <p className="aui-cartline__price aui-num">{money(line.price * line.quantity, currency)}</p>
    </li>
  );
}
/** Totals block: line rows, discounts as negatives with labels, and a bold total. */
export function PriceBreakdown({ rows, total, currency = 'USD', note }: { rows: { label: ReactNode; value: number; kind?: 'discount' | 'pending' }[]; total: number; currency?: string; note?: ReactNode }) {
  return (
    <div className="aui-breakdown"><dl className="aui-breakdown__list">
      {rows.map((r, i) => <div key={i} data-kind={r.kind}><dt>{r.label}</dt><dd className="aui-num">{r.kind === 'pending' ? 'Calculated at next step' : r.kind === 'discount' ? `−${money(Math.abs(r.value), currency)}` : money(r.value, currency)}</dd></div>)}
      <div className="aui-breakdown__total"><dt>Total</dt><dd className="aui-num">{money(total, currency)}</dd></div>
    </dl>{note && <p className="aui-breakdown__note">{note}</p>}</div>
  );
}
export const CartSummary = PriceBreakdown; export const OrderSummary = PriceBreakdown; export const TaxBreakdown = PriceBreakdown; export const ReceiptView = PriceBreakdown;
/** Promo code: apply with real validation result; applied code becomes a removable chip. */
export function PromoCodeField({ onApply, applied, onRemove, label = 'Promo code' }: { onApply: (code: string) => Promise<{ ok: boolean; message?: string }>; applied?: { code: string; description?: string } | null; onRemove?: () => void; label?: string }) {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string>();
  const announce = useAnnounce();
  if (applied) return <div className="aui-promo-applied" role="status"><Badge tone="success" icon={<G.Check />}>{applied.code}</Badge><span className="aui-muted">{applied.description}</span>{onRemove && <button type="button" className="aui-linkbtn" onClick={onRemove}>Remove<span className="aui-vh"> code {applied.code}</span></button>}</div>;
  const submit = async (e: FormEvent) => { e.preventDefault(); if (!code.trim()) return; setBusy(true); setErr(undefined); const r = await onApply(code.trim()); setBusy(false); if (!r.ok) setErr(r.message ?? 'That code is not valid'); else { announce(`Code ${code} applied`); setCode(''); } };
  return (
    <form className="aui-promo" onSubmit={submit} noValidate>
      <TextField label={label} value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} error={err} autoCapitalize="characters" spellCheck={false} fieldClassName="aui-promo__field" />
      <Button type="submit" variant="outline" tone="neutral" loading={busy} className="aui-promo__btn">Apply</Button>
    </form>
  );
}
export const GiftCardField = (p: React.ComponentProps<typeof PromoCodeField>) => <PromoCodeField label="Gift card number" {...p} />;
export const ShippingMethodPicker = ({ options, ...p }: { options: { value: string; label: string; eta: string; price: string; disabled?: boolean }[]; value?: string; defaultValue?: string; onValueChange?: (v: string) => void }) => <RadioCardGroup legend="Shipping method" columns={1} options={options.map((o) => ({ value: o.value, label: o.label, description: o.eta, meta: o.price, disabled: o.disabled }))} {...p} />;
export const PaymentMethodPicker = ({ options, ...p }: { options: { value: string; label: string; description?: string; icon?: IconSource }[]; value?: string; defaultValue?: string; onValueChange?: (v: string) => void }) => <RadioCardGroup legend="Payment method" columns={1} options={options} {...p} />;
/** Cart drawer: line items with quantity edits, summary and checkout; empty state with a way back. */
export function CartDrawer({ open, onOpenChange, lines, onQuantity, onRemove, subtotal, currency = 'USD', checkoutHref = '#', onContinue }: { open: boolean; onOpenChange: (o: boolean) => void; lines: CartLine[]; onQuantity: (id: string, q: number) => void; onRemove: (id: string) => void; subtotal: number; currency?: string; checkoutHref?: string; onContinue?: () => void }) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} title={`Cart (${lines.reduce((a, l) => a + l.quantity, 0)})`} size="md" className="aui-cartdrawer"
      footer={lines.length ? <div className="aui-cartdrawer__foot"><PriceBreakdown rows={[{ label: 'Subtotal', value: subtotal }, { label: 'Shipping', value: 0, kind: 'pending' }]} total={subtotal} currency={currency} /><Button href={checkoutHref} size="lg" fullWidth>Checkout</Button></div> : undefined}>
      {lines.length ? <ul className="aui-cartlines">{lines.map((l) => <CartLineItem key={l.id} line={l} currency={currency} onQuantity={(q) => onQuantity(l.id, q)} onRemove={() => onRemove(l.id)} />)}</ul>
        : <div className="aui-empty"><p className="aui-empty__title">Your cart is empty</p><p className="aui-empty__desc">Items you add will show up here.</p><Button variant="outline" tone="neutral" onClick={() => { onOpenChange(false); onContinue?.(); }}>Continue shopping</Button></div>}
    </Drawer>
  );
}
export const MobileCartSheet = CartDrawer;
export const SortMenu = ({ options, value, onValueChange, label = 'Sort by' }: { options: Option[]; value: string; onValueChange: (v: string) => void; label?: string }) => (
  <DropdownMenu label={label} placement="bottom-end" items={options.map((o) => ({ type: 'radio', group: 'sort', value: o.value, checked: o.value === value, label: o.label, textValue: typeof o.label === 'string' ? o.label : o.value, onSelect: () => onValueChange(o.value) }))}
    trigger={<button type="button" className="aui-btn" data-variant="outline" data-tone="neutral" data-size="sm"><span className="aui-btn__content">{label}: {options.find((o) => o.value === value)?.label}<G.ChevronDown size={14} /></span></button>} />
);
export const MobileSortSheet = SortMenu;
/** Results header: count (live), sort, view switch, and an optional filter trigger for narrow screens. */
export function ProductResultsHeader({ count, query, sort, view, onFilters }: { count: number; query?: string; sort?: ReactNode; view?: { value: string; onValueChange: (v: string) => void }; onFilters?: () => void }) {
  return (
    <div className="aui-resultshead">
      <p role="status" className="aui-resultshead__count"><strong className="aui-num">{count.toLocaleString()}</strong> result{count === 1 ? '' : 's'}{query && <> for “{query}”</>}</p>
      <div className="aui-resultshead__tools">
        {onFilters && <Button size="sm" variant="outline" tone="neutral" className="aui-resultshead__filters" onClick={onFilters}>Filters</Button>}
        {sort}
        {view && <ViewSwitcher value={view.value} onValueChange={view.onValueChange} views={[{ value: 'grid', label: 'Grid' }, { value: 'list', label: 'List' }]} />}
      </div>
    </div>
  );
}
/** Faceted filters: groups of checkboxes and a price range in disclosures; result counts in labels. */
export function FilterSidebar({ facets, price, onClear }: { facets: { id: string; label: string; options: (Option & { count?: number })[]; value: string[]; onChange: (v: string[]) => void }[]; price?: { min: number; max: number; value: [number, number]; onChange: (v: [number, number]) => void; currency?: string }; onClear?: () => void }) {
  return (
    <aside className="aui-filters" aria-label="Filters">
      <div className="aui-filters__head"><h2>Filters</h2>{onClear && <button type="button" className="aui-linkbtn" onClick={onClear}>Clear all</button>}</div>
      {facets.map((f) => <details key={f.id} className="aui-filters__group" open><summary>{f.label}{f.value.length > 0 && <Badge size="sm" tone="brand">{f.value.length}</Badge>}</summary><CheckboxGroup legend={<span className="aui-vh">{f.label}</span>} options={f.options.map((o) => ({ ...o, label: <>{o.label}{o.count !== undefined && <span className="aui-muted aui-num"> ({o.count})</span>}</> }))} value={f.value} onValueChange={f.onChange} /></details>)}
      {price && <details className="aui-filters__group" open><summary>Price</summary><RangeSlider label="Price range" hideLabel value={price.value} onValueChange={price.onChange} min={price.min} max={price.max} step={5} format={(v) => money(v, price.currency ?? 'USD').replace(/\.00$/, '')} /></details>}
    </aside>
  );
}
export const ProductFilterBar = FilterSidebar; export const JobFilterPanel = FilterSidebar; export const MobileFilterSheet = FilterSidebar;
/** Product tile: media link, name, price, rating, stock, wishlist, quick add. */
export function ProductCard({ name, href, price, compareAt, rating, reviews, image, badge, onAdd, stock, currency }: { name: string; href: string; price: number; compareAt?: number; rating?: number; reviews?: number; image?: ReactNode; badge?: ReactNode; onAdd?: () => Promise<void> | void; stock?: number; currency?: string }) {
  return (
    <Card as="article" pad="none" className="aui-productcard" interactive>
      <div className="aui-productcard__media">{image ?? <ImagePlaceholder seed={name} ratio="4 / 5" motif="object" />}{badge && <span className="aui-productcard__badge">{badge}</span>}<span className="aui-productcard__wish"><WishlistButton product={name} /></span></div>
      <div className="aui-productcard__body">
        <h3 className="aui-productcard__name"><Card.Link href={href}>{name}</Card.Link></h3>
        <ProductPrice price={price} compareAt={compareAt} currency={currency} size="sm" />
        {rating !== undefined && <ProductRating value={rating} count={reviews} />}
        {stock !== undefined && stock <= 5 && <StockStatus quantity={stock} />}
        {onAdd && <AddToCartButton onAdd={onAdd} size="sm" variant="soft" tone="neutral" label="Add" addedLabel="Added" />}
      </div>
    </Card>
  );
}
export const ProductMiniCard = ProductCard;
export function OrderConfirmation({ orderNumber, email, children, actions }: { orderNumber: string; email?: string; children?: ReactNode; actions?: ReactNode }) {
  return <div className="aui-orderconf"><CompletionBanner title={`Order ${orderNumber} confirmed`} description={email ? `A receipt is on its way to ${email}.` : undefined} actions={actions} />{children}</div>;
}
export const PaymentConfirmation = OrderConfirmation;
/** Sticky compare tray: selected items (max N) with remove and Compare action. */
export function CompareTray({ items, max = 4, onRemove, onCompare, onClear }: { items: { id: string; name: string }[]; max?: number; onRemove: (id: string) => void; onCompare: () => void; onClear: () => void }) {
  if (!items.length) return null;
  return (
    <div className="aui-bottombar aui-comparetray" data-position="sticky" role="region" aria-label="Compare products">
      <p className="aui-bottombar__summary aui-num">{items.length} of {max} selected</p>
      <ul className="aui-comparetray__items">{items.map((i) => <li key={i.id}><span className="aui-chip" data-removable="">{i.name}<button type="button" className="aui-chip__remove" aria-label={`Remove ${i.name} from comparison`} onClick={() => onRemove(i.id)}><G.Close size={12} /></button></span></li>)}</ul>
      <div className="aui-bottombar__actions"><Button size="sm" variant="ghost" tone="neutral" onClick={onClear}>Clear</Button><Button size="sm" disabled={items.length < 2} onClick={onCompare}>Compare</Button></div>
    </div>
  );
}
/** Donation picker: preset amounts as radio cards, a custom amount field, and frequency. */
export function DonationAmountPicker({ amounts, currency = 'USD', value, onValueChange, frequency, onFrequency, impact }: { amounts: number[]; currency?: string; value?: number | null; onValueChange?: (v: number | null) => void; frequency?: 'once' | 'monthly'; onFrequency?: (f: 'once' | 'monthly') => void; impact?: (v: number) => ReactNode }) {
  const [v, setV] = useControllable<number | null>(value, amounts[1] ?? null, onValueChange);
  const [custom, setCustom] = useState('');
  const name = useId();
  const cue = useCue();
  return (
    <div className="aui-donate">
      {onFrequency && <div className="aui-donate__freq"><RecurringDonationControl value={frequency ?? 'once'} onValueChange={onFrequency} /></div>}
      <fieldset className="aui-donate__amounts"><legend className="aui-field__label">Amount</legend>
        <div className="aui-donate__grid">{amounts.map((a) => <label key={a} className="aui-slot" data-checked={v === a && !custom || undefined}><input type="radio" className="aui-vh" name={name} checked={v === a && !custom} onChange={(e) => { setCustom(''); setV(a); cue('select', e); }} /><span className="aui-num">{money(a, currency).replace(/\.00$/, '')}</span></label>)}</div>
      </fieldset>
      <TextField label="Other amount" inputMode="decimal" prefix={money(0, currency).replace(/[\d.,\s]/g, '')} value={custom} onChange={(e) => { const t = e.target.value.replace(/[^\d.]/g, ''); setCustom(t); setV(t ? parseFloat(t) : null); }} />
      {v !== null && impact && <p className="aui-donate__impact" role="status">{impact(v)}</p>}
    </div>
  );
}
export function RecurringDonationControl({ value, onValueChange }: { value: 'once' | 'monthly'; onValueChange: (v: 'once' | 'monthly') => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const opts: ['once' | 'monthly', string][] = [['once', 'One time'], ['monthly', 'Monthly']];
  return <div ref={ref} role="radiogroup" aria-label="Frequency" className="aui-segmented" data-full=""><span className="aui-indicator" aria-hidden="true" style={{ ['--ind-o' as any]: 1, ['--ind-w' as any]: 'calc(50% - 3px)', ['--ind-h' as any]: 'calc(100% - 6px)', ['--ind-x' as any]: value === 'once' ? '3px' : '50%', ['--ind-y' as any]: '3px' }} />{opts.map(([k, l]) => <button key={k} type="button" role="radio" aria-checked={value === k} tabIndex={value === k ? 0 : -1} className="aui-segmented__item" onClick={() => onValueChange(k)} onKeyDown={(e) => { if (e.key.startsWith('Arrow')) { e.preventDefault(); onValueChange(value === 'once' ? 'monthly' : 'once'); (e.currentTarget.parentElement!.querySelector(`[aria-checked="false"]`) as HTMLElement)?.focus(); } }}>{l}</button>)}</div>;
}
/** Ticket tiers with per-tier quantity, availability, and a live total. */
export function TicketTierPicker({ tiers, value, onValueChange, currency = 'USD', maxPerOrder = 10 }: { tiers: { id: string; name: string; price: number; description?: string; remaining?: number }[]; value: Record<string, number>; onValueChange: (v: Record<string, number>) => void; currency?: string; maxPerOrder?: number }) {
  const total = tiers.reduce((a, t) => a + (value[t.id] ?? 0) * t.price, 0), count = Object.values(value).reduce((a, b) => a + b, 0);
  return (
    <div className="aui-tiers">
      <ul>{tiers.map((t) => <li key={t.id} className="aui-tier" data-soldout={t.remaining === 0 || undefined}><div><p className="aui-tier__name">{t.name}</p>{t.description && <p className="aui-muted">{t.description}</p>}{t.remaining !== undefined && <p className="aui-tier__left">{t.remaining === 0 ? 'Sold out' : t.remaining < 20 ? `${t.remaining} left` : ''}</p>}</div><p className="aui-tier__price aui-num">{t.price ? money(t.price, currency) : 'Free'}</p>{t.remaining !== 0 ? <ProductQuantity value={value[t.id] ?? 0} min={0} max={Math.min(t.remaining ?? maxPerOrder, maxPerOrder - count + (value[t.id] ?? 0))} onValueChange={(q) => onValueChange({ ...value, [t.id]: q })} label={`${t.name} tickets`} size="sm" /> : <span />}</li>)}</ul>
      <p className="aui-tiers__total" role="status"><span className="aui-num">{count} ticket{count === 1 ? '' : 's'}</span><strong className="aui-num">{money(total, currency)}</strong></p>
    </div>
  );
}
/** Guests popover content: steppers for adults/children/rooms with constraints and a text summary. */
export function GuestSelector({ value, onValueChange, limits = { adults: [1, 16], children: [0, 10], rooms: [1, 8] } }: { value: { adults: number; children: number; rooms: number }; onValueChange: (v: { adults: number; children: number; rooms: number }) => void; limits?: Record<'adults' | 'children' | 'rooms', [number, number]> }) {
  const rows: ['adults' | 'children' | 'rooms', string, string][] = [['adults', 'Adults', 'Ages 13+'], ['children', 'Children', 'Ages 0–12'], ['rooms', 'Rooms', '']];
  return <div className="aui-guests">{rows.map(([k, l, d]) => <div key={k} className="aui-guests__row"><div><p className="aui-guests__label">{l}</p>{d && <p className="aui-muted">{d}</p>}</div><ProductQuantity value={value[k]} min={limits[k][0]} max={limits[k][1]} onValueChange={(n) => onValueChange({ ...value, [k]: n })} label={l} size="sm" /></div>)}<p className="aui-vh" role="status">{value.adults} adults, {value.children} children, {value.rooms} rooms</p></div>;
}
/** Modifier groups for a menu item: required single-choice and optional multi-choice with limits. */
export function ModifierPicker({ groups, value, onValueChange, currency = 'USD' }: { groups: { id: string; name: string; required?: boolean; max?: number; options: { id: string; label: string; price?: number }[] }[]; value: Record<string, string[]>; onValueChange: (v: Record<string, string[]>) => void; currency?: string }) {
  return (
    <div className="aui-modifiers">{groups.map((g) => {
      const sel = value[g.id] ?? []; const single = g.required && (g.max ?? 1) === 1;
      return (
        <fieldset key={g.id} className="aui-modgroup"><legend><span className="aui-field__label">{g.name}</span> <Badge size="sm" tone={g.required ? (sel.length ? 'success' : 'warning') : 'neutral'}>{g.required ? (sel.length ? 'Done' : 'Required') : g.max ? `Up to ${g.max}` : 'Optional'}</Badge></legend>
          {single ? <RadioCardGroup legend={g.name} hideLegend columns={1} value={sel[0]} onValueChange={(v) => onValueChange({ ...value, [g.id]: [v] })} options={g.options.map((o) => ({ value: o.id, label: o.label, meta: o.price ? `+${money(o.price, currency)}` : undefined }))} />
            : <div className="aui-choicelist">{g.options.map((o) => <Checkbox key={o.id} label={<>{o.label}{o.price ? <span className="aui-muted"> +{money(o.price, currency)}</span> : null}</>} checked={sel.includes(o.id)} disabled={!sel.includes(o.id) && g.max !== undefined && sel.length >= g.max} onCheckedChange={(c) => onValueChange({ ...value, [g.id]: c ? [...sel, o.id] : sel.filter((x) => x !== o.id) })} />)}</div>}
        </fieldset>
      );
    })}</div>
  );
}
export function OrderTypePicker({ value, onValueChange, options = [{ value: 'delivery', label: 'Delivery' }, { value: 'pickup', label: 'Pickup' }] }: { value: string; onValueChange: (v: string) => void; options?: Option[] }) {
  return <FormField label="Order type" hideLabel><div className="aui-ordertype">{options.map((o) => <button key={o.value} type="button" className="aui-chip" data-interactive="" aria-pressed={value === o.value} data-selected={value === o.value || undefined} onClick={() => onValueChange(o.value)}>{o.label}</button>)}</div></FormField>;
}
