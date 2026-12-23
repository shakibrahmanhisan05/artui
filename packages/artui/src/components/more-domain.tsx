/**
 * Domain components completing the catalogue: commerce (bundles, shipping, returns, subscriptions, cart page,
 * offers), account settings, developer tools (request builder, webhooks, config editor), education, health,
 * HR, hospitality, nonprofit, sports and games, plus touch-target and horizontal-scroller utilities.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { cx, inlineKey, isRtl, useControllable, useDir, useWidth } from '../react/hooks';
import { useAnnounce, useCue, renderIcon, type IconSource } from '../react/theme';
import * as G from '../react/glyphs';
import { Button, IconButton, CopyButton } from './buttons';
import { TextField, Textarea, NativeSelect, NumberField, Checkbox, CheckboxGroup, Switch, FormSection, FormRow, FormActions, Fieldset, RatingInput, SegmentedControl, PasswordField } from './forms';
import { Select, DatePicker, DateRangePicker, TimeSlotPicker, type DateRange } from './pickers';
import { Dialog, ConfirmDialog } from './overlays';
import { Tabs, Stepper, Breadcrumbs } from './navparts';
import { Card, ProfileCard } from './surfaces';
import { Hero, highlight, FeatureGrid, StatsStrip, Blockquote } from './content';
import { Badge, StatusBadge, ProgressBar, Alert, InlineError, InlineSuccess, EmptyState, LiveIndicator, Spinner, Tag, type StatusKind } from './feedback';
import { Avatar, AvatarGroup, ImagePlaceholder } from './media';
import { money, ProductPrice, CartLineItem, PriceBreakdown, PromoCodeField, type CartLine } from './commerce';
import { JsonViewer } from './data';
import { SessionList, SecretField, type Session } from './apps';
import { VideoPlayer } from './extras';
import { LessonList } from './apps';
import { AvatarUploader } from './more-media';
import { CameraCapture } from './more-inputs';

// ── Commerce ────────────────────────────────────────────────────────────────
export interface BundleItem { id: string; name: string; price: number; image?: ReactNode; optional?: boolean }
/** A bundle of products with its saving spelled out. Optional items can be left out and the price updates. */
export function ProductBundleCard({ title, items, discount = 0.1, currency = 'USD', onAdd, locale }: { title: ReactNode; items: BundleItem[]; discount?: number; currency?: string; onAdd: (ids: string[]) => void; locale?: string }) {
  const [on, setOn] = useState(() => items.map((i) => i.id));
  const chosen = items.filter((i) => on.includes(i.id));
  const full = chosen.reduce((a, i) => a + i.price, 0), price = chosen.length > 1 ? full * (1 - discount) : full;
  const m = (v: number) => money(v, currency, locale);
  return (
    <Card className="aui-bundle" pad="md">
      <h3 className="aui-bundle__title">{title}</h3>
      <ul className="aui-bundle__items">
        {items.map((it, k) => (
          <li key={it.id} data-off={!on.includes(it.id) || undefined}>
            {k > 0 && <span className="aui-bundle__plus" aria-hidden="true"><G.Plus size={14} /></span>}
            <span className="aui-bundle__media">{it.image}</span>
            {it.optional ? <Checkbox label={<><span className="aui-bundle__name">{it.name}</span> <span className="aui-num aui-muted">{m(it.price)}</span></>} checked={on.includes(it.id)} onCheckedChange={(c) => setOn(c ? [...on, it.id] : on.filter((x) => x !== it.id))} />
              : <span><span className="aui-bundle__name">{it.name}</span> <span className="aui-num aui-muted">{m(it.price)}</span></span>}
          </li>
        ))}
      </ul>
      <div className="aui-bundle__foot">
        <div><ProductPrice price={price} compareAt={chosen.length > 1 ? full : undefined} currency={currency} size="lg" />{chosen.length > 1 && <p className="aui-muted">You save {m(full - price)} ({Math.round(discount * 100)}%) buying these together.</p>}</div>
        <Button disabled={!chosen.length} onClick={() => onAdd(on)}>Add {chosen.length} to cart</Button>
      </div>
    </Card>
  );
}
/** Build your own bundle: pick items, see the tier you've reached and what one more item would save. */
export function BundleBuilder({ catalog, tiers = [{ count: 3, discount: 0.1 }, { count: 5, discount: 0.15 }], currency = 'USD', onAdd, max = 6, locale }: { catalog: BundleItem[]; tiers?: { count: number; discount: number }[]; currency?: string; onAdd: (ids: string[]) => void; max?: number; locale?: string }) {
  const [sel, setSel] = useState<string[]>([]);
  const announce = useAnnounce();
  const m = (v: number) => money(v, currency, locale);
  const tier = [...tiers].reverse().find((t) => sel.length >= t.count), next = tiers.find((t) => sel.length < t.count);
  const full = catalog.filter((c) => sel.includes(c.id)).reduce((a, c) => a + c.price, 0), total = full * (1 - (tier?.discount ?? 0));
  const toggle = (id: string) => { const n = sel.includes(id) ? sel.filter((x) => x !== id) : sel.length < max ? [...sel, id] : sel; setSel(n); const t = [...tiers].reverse().find((x) => n.length >= x.count); announce(`${n.length} chosen${t ? `, ${Math.round(t.discount * 100)}% off` : ''}`); };
  return (
    <section className="aui-bbuilder" aria-label="Build a bundle">
      <ul className="aui-bbuilder__grid">{catalog.map((c) => { const picked = sel.includes(c.id); return (
        <li key={c.id}><button type="button" className="aui-bbuilder__item" aria-pressed={picked} disabled={!picked && sel.length >= max} onClick={() => toggle(c.id)}>
          <span className="aui-bbuilder__media">{c.image}</span><span className="aui-bbuilder__name">{c.name}</span><span className="aui-num">{m(c.price)}</span>
          <span className="aui-bbuilder__check" aria-hidden="true">{picked ? <G.Check size={14} /> : <G.Plus size={14} />}</span>
        </button></li>
      ); })}</ul>
      <aside className="aui-bbuilder__sum" aria-label="Your bundle">
        <p><strong className="aui-num">{sel.length}</strong> of up to {max} chosen</p>
        <ProgressBar label="Bundle progress" hideLabel showValue={false} value={sel.length} max={tiers[tiers.length - 1].count} segments={tiers[tiers.length - 1].count} />
        <p className="aui-muted">{tier ? `${Math.round(tier.discount * 100)}% off applied.` : ''} {next ? `Add ${next.count - sel.length} more for ${Math.round(next.discount * 100)}% off.` : 'Best price reached.'}</p>
        <ProductPrice price={total} compareAt={tier ? full : undefined} currency={currency} size="lg" />
        <Button fullWidth disabled={!sel.length} onClick={() => onAdd(sel)}>Add bundle to cart</Button>
      </aside>
    </section>
  );
}
export interface ShippingQuote { id: string; name: string; price: number; days: [number, number]; carrier?: string }
/** Country and postcode in, real delivery options out (from your rates API), with loading, empty and error states. */
export function ShippingEstimator({ countries, estimate, currency = 'USD', defaultCountry, locale }: { countries: { value: string; label: string }[]; estimate: (country: string, postcode: string) => Promise<ShippingQuote[]>; currency?: string; defaultCountry?: string; locale?: string }) {
  const [c, setC] = useState(defaultCountry ?? countries[0]?.value);
  const [pc, setPc] = useState('');
  const [st, setSt] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [qs, setQs] = useState<ShippingQuote[]>([]);
  const run = async () => { if (!pc.trim()) return; setSt('loading'); try { setQs(await estimate(c, pc.trim())); setSt('done'); } catch { setSt('error'); } };
  const arrive = (d: number) => { const x = new Date(); x.setDate(x.getDate() + d); return x.toLocaleDateString(locale, { weekday: 'short', month: 'short', day: 'numeric' }); };
  return (
    <section className="aui-shipest" aria-label="Estimate shipping">
      <form className="aui-shipest__form" onSubmit={(e) => { e.preventDefault(); void run(); }}>
        <NativeSelect label="Country" value={c} onChange={(e) => setC(e.target.value)} options={countries} size="sm" />
        <TextField label="Postcode" size="sm" value={pc} onChange={(e) => setPc(e.target.value)} autoComplete="postal-code" />
        <Button type="submit" size="sm" variant="outline" tone="neutral" loading={st === 'loading'}>Estimate</Button>
      </form>
      <div aria-live="polite">
        {st === 'error' && <InlineError>We couldn’t get shipping rates. Try again in a moment.</InlineError>}
        {st === 'done' && !qs.length && <p className="aui-muted">We don’t deliver to that postcode yet.</p>}
        {st === 'done' && qs.length > 0 && <ul className="aui-shipest__list">{qs.map((q) => <li key={q.id}><span><strong>{q.name}</strong>{q.carrier && <span className="aui-muted"> · {q.carrier}</span>}<br /><span className="aui-muted">Arrives {arrive(q.days[0])}{q.days[1] !== q.days[0] ? ` – ${arrive(q.days[1])}` : ''}</span></span><span className="aui-num">{q.price === 0 ? 'Free' : money(q.price, currency, locale)}</span></li>)}</ul>}
      </div>
    </section>
  );
}
export interface ReturnableItem { id: string; name: string; quantity: number; price: number; image?: ReactNode; returnable?: boolean; reasonIfNot?: string }
/** Step-by-step return: choose items and reasons, pick refund or exchange and how to send it back, review, submit. */
export function ReturnRequest({ orderNumber, items, reasons, windowEnds, currency = 'USD', onSubmit, locale }: { orderNumber: string; items: ReturnableItem[]; reasons: string[]; windowEnds: Date; currency?: string; onSubmit: (r: { items: { id: string; quantity: number; reason: string }[]; resolution: string; method: string }) => Promise<void>; locale?: string }) {
  const [step, setStep] = useState(0);
  const [sel, setSel] = useState<Record<string, { quantity: number; reason: string }>>({});
  const [resolution, setResolution] = useState('refund');
  const [method, setMethod] = useState('dropoff');
  const [st, setSt] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const chosen = Object.entries(sel), missing = chosen.some(([, v]) => !v.reason);
  const total = chosen.reduce((a, [id, v]) => a + (items.find((i) => i.id === id)?.price ?? 0) * v.quantity, 0);
  if (st === 'done') return <EmptyState tone="success" title="Return requested" description={`We emailed your ${method === 'dropoff' ? 'drop-off code' : 'pickup confirmation'}. ${resolution === 'refund' ? `Your refund of ${money(total, currency, locale)} starts when we receive the items.` : 'We’ll send your exchange when the items arrive.'}`} />;
  return (
    <section className="aui-return" aria-label={`Return items from order ${orderNumber}`}>
      <Stepper current={step} steps={[{ label: 'Items' }, { label: 'Refund or exchange' }, { label: 'Review' }]} />
      <p className="aui-muted">Returns for order {orderNumber} are open until {windowEnds.toLocaleDateString(locale, { dateStyle: 'long' })}.</p>
      {step === 0 && <div className="aui-stack">{items.map((it) => { const s = sel[it.id]; return (
        <div key={it.id} className="aui-return__item" data-disabled={it.returnable === false || undefined}>
          <Checkbox label={<span>{it.name} <span className="aui-muted aui-num">× {it.quantity}</span></span>} description={it.returnable === false ? it.reasonIfNot ?? 'Not returnable' : undefined} disabled={it.returnable === false} checked={!!s} onCheckedChange={(c) => { const n = { ...sel }; if (c) n[it.id] = { quantity: it.quantity, reason: '' }; else delete n[it.id]; setSel(n); }} />
          {s && <FormRow>{it.quantity > 1 && <NumberField label="Quantity" size="sm" min={1} max={it.quantity} value={s.quantity} onValueChange={(q) => setSel({ ...sel, [it.id]: { ...s, quantity: q ?? 1 } })} />}<NativeSelect label="Reason" size="sm" placeholder="Choose a reason" value={s.reason} onChange={(e) => setSel({ ...sel, [it.id]: { ...s, reason: e.target.value } })} options={reasons.map((r) => ({ value: r, label: r }))} error={!s.reason ? 'Choose a reason' : undefined} /></FormRow>}
        </div>
      ); })}</div>}
      {step === 1 && <div className="aui-stack">
        <SegmentedControl showLabel label="What would you like?" value={resolution} onValueChange={setResolution} options={[{ value: 'refund', label: 'Refund' }, { value: 'exchange', label: 'Exchange' }, { value: 'credit', label: 'Store credit' }]} />
        <SegmentedControl showLabel label="How will you send it?" value={method} onValueChange={setMethod} options={[{ value: 'dropoff', label: 'Drop off' }, { value: 'pickup', label: 'Courier pickup' }]} />
      </div>}
      {step === 2 && <PriceBreakdown currency={currency} rows={chosen.map(([id, v]) => ({ label: `${items.find((i) => i.id === id)?.name} × ${v.quantity} — ${v.reason}`, value: (items.find((i) => i.id === id)?.price ?? 0) * v.quantity }))} total={total} note={resolution === 'refund' ? 'Refunded to your original payment method.' : resolution === 'credit' ? 'Added to your account as store credit.' : 'Exchanged at no extra cost.'} />}
      {st === 'error' && <InlineError>Couldn’t submit your return. Try again.</InlineError>}
      <FormActions align="between">
        <Button variant="ghost" tone="neutral" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</Button>
        {step < 2 ? <Button disabled={step === 0 && (!chosen.length || missing)} onClick={() => setStep(step + 1)}>Continue</Button>
          : <Button loading={st === 'busy'} onClick={async () => { setSt('busy'); try { await onSubmit({ items: chosen.map(([id, v]) => ({ id, ...v })), resolution, method }); setSt('done'); } catch { setSt('error'); } }}>Request return</Button>}
      </FormActions>
    </section>
  );
}
export interface Plan { id: string; name: string; price: number; interval: 'month' | 'year'; seats?: number; features?: string[] }
/** Current plan, seats and renewal; change plan with a real proration preview from your billing API; pause or cancel with confirmation. */
export function SubscriptionManager({ current, plans, renewsOn, seatsUsed, previewChange, onChange, onCancel, currency = 'USD', locale }: { current: string; plans: Plan[]; renewsOn: Date; seatsUsed?: number; previewChange: (planId: string) => Promise<{ dueToday: number; nextInvoice: number }>; onChange: (planId: string) => Promise<void>; onCancel: (reason: string) => Promise<void>; currency?: string; locale?: string }) {
  const [pick, setPick] = useState<string | null>(null);
  const [prev, setPrev] = useState<{ dueToday: number; nextInvoice: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [cancel, setCancel] = useState(false);
  const [reason, setReason] = useState('');
  const announce = useAnnounce();
  const cur = plans.find((p) => p.id === current)!;
  const m = (v: number) => money(v, currency, locale);
  useEffect(() => { setPrev(null); if (pick) void previewChange(pick).then(setPrev); }, [pick]); // eslint-disable-line
  return (
    <section className="aui-subs" aria-label="Subscription">
      <Card pad="md" className="aui-subs__current">
        <div className="aui-subs__row"><div><p className="aui-muted">Current plan</p><h3>{cur.name}</h3></div><p className="aui-num"><strong>{m(cur.price)}</strong> / {cur.interval}</p></div>
        <p className="aui-muted">Renews on {renewsOn.toLocaleDateString(locale, { dateStyle: 'long' })}.</p>
        {cur.seats && seatsUsed !== undefined && <ProgressBar label="Seats used" value={seatsUsed} max={cur.seats} valueText={`${seatsUsed} of ${cur.seats}`} tone={seatsUsed / cur.seats > 0.9 ? 'warning' : 'brand'} />}
      </Card>
      <h4>Change plan</h4>
      <ul className="aui-subs__plans">{plans.filter((p) => p.id !== current).map((p) => (
        <li key={p.id}><button type="button" className="aui-subs__plan" aria-pressed={pick === p.id} onClick={() => setPick(p.id)}><span><strong>{p.name}</strong><br /><span className="aui-muted">{p.features?.slice(0, 2).join(' · ')}</span></span><span className="aui-num">{m(p.price)} / {p.interval}</span></button></li>
      ))}</ul>
      {pick && <Alert tone="info" title={prev ? `${m(prev.dueToday)} due today` : 'Working out the cost…'}>{prev ? `Then ${m(prev.nextInvoice)} on your next invoice. Unused time on ${cur.name} is credited.` : <Spinner size={16} label="Calculating proration" />}</Alert>}
      <FormActions align="between">
        <Button variant="ghost" tone="danger" onClick={() => setCancel(true)}>Cancel subscription</Button>
        <Button disabled={!pick || !prev} loading={busy} onClick={async () => { setBusy(true); try { await onChange(pick!); announce('Plan changed'); setPick(null); } finally { setBusy(false); } }}>Confirm change</Button>
      </FormActions>
      <ConfirmDialog open={cancel} onOpenChange={setCancel} tone="danger" title="Cancel your subscription?" confirmLabel="Cancel subscription" cancelLabel="Keep subscription" onConfirm={async () => { await onCancel(reason); announce('Subscription cancelled'); }}>
        <p>You keep {cur.name} until {renewsOn.toLocaleDateString(locale, { dateStyle: 'long' })}. After that your workspace becomes read-only.</p>
        <Textarea label="What could we do better? (optional)" value={reason} onChange={(e) => setReason(e.target.value)} rows={3} />
      </ConfirmDialog>
    </section>
  );
}
/** A full cart: lines with quantity and remove, promo code, totals and checkout — or an empty state. */
export function CartPage({ lines, onQuantity, onRemove, onCheckout, promo, shipping, taxRate = 0, currency = 'USD', onApplyPromo, onRemovePromo }: { lines: CartLine[]; onQuantity: (id: string, q: number) => void; onRemove: (id: string) => void; onCheckout: () => void; promo?: { code: string; amount: number; description?: string } | null; shipping?: number | null; taxRate?: number; currency?: string; onApplyPromo: (code: string) => Promise<{ ok: boolean; message?: string }>; onRemovePromo?: () => void }) {
  if (!lines.length) return <EmptyState title="Your cart is empty" description="Items you add will show up here." actions={<Button href="#">Continue shopping</Button>} />;
  const sub = lines.reduce((a, l) => a + l.price * l.quantity, 0), disc = promo?.amount ?? 0, tax = (sub - disc) * taxRate;
  return (
    <section className="aui-cartpage" aria-label="Cart">
      <div><h2>Cart <span className="aui-muted aui-num">({lines.reduce((a, l) => a + l.quantity, 0)})</span></h2>
        <ul className="aui-cartpage__lines">{lines.map((l) => <CartLineItem key={l.id} line={l} currency={currency} onQuantity={(q) => onQuantity(l.id, q)} onRemove={() => onRemove(l.id)} />)}</ul>
      </div>
      <aside className="aui-cartpage__sum" aria-label="Order summary">
        <PromoCodeField onApply={onApplyPromo} applied={promo ? { code: promo.code, description: promo.description } : null} onRemove={onRemovePromo} />
        <PriceBreakdown currency={currency} rows={[{ label: 'Subtotal', value: sub }, ...(promo ? [{ label: promo.code, value: -disc, kind: 'discount' as const }] : []), { label: 'Shipping', value: shipping ?? 0, kind: shipping === null || shipping === undefined ? 'pending' as const : undefined }, ...(taxRate ? [{ label: 'Tax', value: tax }] : [])]} total={sub - disc + (shipping ?? 0) + tax} note="Taxes are estimated until checkout." />
        <Button fullWidth size="lg" onClick={onCheckout}>Check out</Button>
      </aside>
    </section>
  );
}
/** A promotional offer: what you get, the price, when it ends, and a code you can copy. */
export function OfferCard({ title, href, media, price, compareAt, currency, ends, code, description }: { title: ReactNode; href: string; media?: ReactNode; price?: number; compareAt?: number; currency?: string; ends?: Date; code?: string; description?: ReactNode }) {
  const left = ends ? Math.ceil((+ends - Date.now()) / 864e5) : null;
  return (
    <Card as="article" interactive className="aui-offer" pad="none">
      {media && <Card.Media ratio="16 / 10">{media}</Card.Media>}
      <div className="aui-offer__body">
        {left !== null && <p className="aui-card__eyebrow">{left > 0 ? `Ends in ${left} day${left === 1 ? '' : 's'}` : 'Ended'}</p>}
        <h3 className="aui-offer__title"><Card.Link href={href}>{title}</Card.Link></h3>
        {description && <p className="aui-muted">{description}</p>}
        <div className="aui-offer__meta">{price !== undefined && <ProductPrice price={price} compareAt={compareAt} currency={currency} />}{code && <span className="aui-offer__code"><span className="aui-num">{code}</span><CopyButton value={code} iconOnly label={`Copy code ${code}`} size="xs" /></span>}</div>
      </div>
    </Card>
  );
}

// ── Account settings ────────────────────────────────────────────────────────
/** Profile details: photo, name, email, phone and time zone, with save and unsaved-change awareness. */
export function AccountDetailsForm({ value, onSave, timezones }: { value: { name: string; email: string; phone?: string; timezone: string; photo?: string }; onSave: (v: { name: string; email: string; phone?: string; timezone: string; photo?: string }) => Promise<void>; timezones: string[] }) {
  const [v, setV] = useState(value);
  const [st, setSt] = useState<'idle' | 'busy' | 'saved' | 'error'>('idle');
  const dirty = JSON.stringify(v) !== JSON.stringify(value);
  const bad = !/^\S+@\S+\.\S+$/.test(v.email);
  return (
    <form onSubmit={async (e) => { e.preventDefault(); if (bad) return; setSt('busy'); try { await onSave(v); setSt('saved'); } catch { setSt('error'); } }}>
      <FormSection title="Account details" description="This is how people in your workspace see you.">
        <AvatarUploader name={v.name} src={v.photo} onChange={(_, url) => setV({ ...v, photo: url })} onRemove={() => setV({ ...v, photo: undefined })} />
        <FormRow><TextField label="Full name" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} autoComplete="name" required /><TextField label="Email" type="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} autoComplete="email" required error={bad ? 'Enter a full email address' : undefined} /></FormRow>
        <FormRow><TextField label="Phone" type="tel" optional value={v.phone ?? ''} onChange={(e) => setV({ ...v, phone: e.target.value })} autoComplete="tel" /><NativeSelect label="Time zone" value={v.timezone} onChange={(e) => setV({ ...v, timezone: e.target.value })} options={timezones.map((t) => ({ value: t, label: t.replace(/_/g, ' ') }))} /></FormRow>
        <FormActions>{st === 'saved' && !dirty && <InlineSuccess>Saved</InlineSuccess>}{st === 'error' && <InlineError>Couldn’t save. Try again.</InlineError>}<Button variant="ghost" tone="neutral" disabled={!dirty} onClick={() => setV(value)}>Discard</Button><Button type="submit" disabled={!dirty} loading={st === 'busy'}>Save changes</Button></FormActions>
      </FormSection>
    </form>
  );
}
/** Password, two-step verification, passkeys and signed-in devices in one settings section. */
export function SecuritySettings({ twoFactor, onTwoFactor, passkeys, onAddPasskey, onRemovePasskey, sessions, onRevoke, onRevokeOthers, onChangePassword }: { twoFactor: boolean; onTwoFactor: (on: boolean) => void; passkeys: { id: string; name: string; added: string }[]; onAddPasskey: () => void; onRemovePasskey: (id: string) => void; sessions: Session[]; onRevoke: (id: string) => void; onRevokeOthers?: () => void; onChangePassword: (current: string, next: string) => Promise<void> }) {
  const [pw, setPw] = useState(false);
  const [cur, setCur] = useState(''); const [next, setNext] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const announce = useAnnounce();
  return (
    <div className="aui-stack aui-settings">
      <FormSection title="Password" description="Use at least 12 characters. A passphrase is easiest to remember."><div><Button variant="outline" tone="neutral" onClick={() => setPw(true)}>Change password</Button></div></FormSection>
      <FormSection title="Two-step verification" description="Ask for a code from your authenticator app when you sign in on a new device."><Switch label="Require a verification code" checked={twoFactor} onCheckedChange={onTwoFactor} stateText={['On', 'Off']} /></FormSection>
      <FormSection title="Passkeys" description="Sign in with your fingerprint, face or device PIN instead of a password.">
        {passkeys.length ? <ul className="aui-settings__list">{passkeys.map((p) => <li key={p.id}><span><strong>{p.name}</strong><br /><span className="aui-muted">Added {p.added}</span></span><Button size="sm" variant="ghost" tone="danger" onClick={() => onRemovePasskey(p.id)}>Remove</Button></li>)}</ul> : <p className="aui-muted">No passkeys yet.</p>}
        <div><Button size="sm" variant="outline" tone="neutral" icon={<G.Plus />} onClick={onAddPasskey}>Add a passkey</Button></div>
      </FormSection>
      <FormSection title="Where you’re signed in"><SessionList sessions={sessions} onRevoke={onRevoke} onRevokeOthers={onRevokeOthers} /></FormSection>
      <Dialog open={pw} onOpenChange={setPw} title="Change password" size="sm" footer={<><Button variant="ghost" tone="neutral" onClick={() => setPw(false)}>Cancel</Button><Button onClick={async () => { if (next.length < 12) return setErr('Use at least 12 characters.'); try { await onChangePassword(cur, next); setPw(false); announce('Password changed'); setCur(''); setNext(''); setErr(null); } catch { setErr('Your current password is incorrect.'); } }}>Change password</Button></>}>
        <div className="aui-stack"><PasswordField label="Current password" value={cur} onChange={(e) => setCur(e.target.value)} autoComplete="current-password" /><PasswordField label="New password" newPassword showStrength value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" error={err ?? undefined} /></div>
      </Dialog>
    </div>
  );
}
/** Plan usage, payment method, billing email and past invoices. */
export function BillingSettings({ plan, usage, card, billingEmail, invoices, onUpdateCard, onEmail }: { plan: { name: string; price: string; renews: string }; usage: { label: string; used: number; limit: number; unit?: string }[]; card?: { brand: string; last4: string; expires: string }; billingEmail: string; invoices: { id: string; date: string; amount: string; status: 'paid' | 'due' | 'failed'; href: string }[]; onUpdateCard: () => void; onEmail: (e: string) => void }) {
  const [email, setEmail] = useState(billingEmail);
  return (
    <div className="aui-stack aui-settings">
      <FormSection title="Plan and usage" description={`${plan.name} · ${plan.price} · renews ${plan.renews}`}>
        {usage.map((u) => <ProgressBar key={u.label} label={u.label} value={u.used} max={u.limit} valueText={`${u.used.toLocaleString()} of ${u.limit.toLocaleString()}${u.unit ? ' ' + u.unit : ''}`} tone={u.used / u.limit > 0.9 ? 'warning' : 'brand'} />)}
      </FormSection>
      <FormSection title="Payment method">
        {card ? <div className="aui-paycard"><span className="aui-paycard__brand">{card.brand}</span><span className="aui-num">•••• {card.last4}</span><span className="aui-muted">Expires {card.expires}</span><Button size="sm" variant="outline" tone="neutral" onClick={onUpdateCard}>Update</Button></div> : <Button onClick={onUpdateCard}>Add a payment method</Button>}
      </FormSection>
      <FormSection title="Billing email" description="Invoices and receipts go here."><form className="aui-inline" style={{ ['--gap' as any]: 'var(--aui-s-3)', alignItems: 'flex-end' }} onSubmit={(e) => { e.preventDefault(); onEmail(email); }}><TextField label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /><Button type="submit" variant="outline" tone="neutral" disabled={email === billingEmail}>Save</Button></form></FormSection>
      <FormSection title="Invoices">
        <ul className="aui-settings__list">{invoices.map((i) => <li key={i.id}><span className="aui-num">{i.date}</span><span className="aui-num">{i.amount}</span><StatusBadge status={i.status === 'paid' ? 'success' : i.status === 'due' ? 'pending' : 'error'}>{i.status[0].toUpperCase() + i.status.slice(1)}</StatusBadge><a href={i.href}>View<span className="aui-vh"> invoice from {i.date}</span></a></li>)}</ul>
      </FormSection>
    </div>
  );
}

// ── Developer tools ─────────────────────────────────────────────────────────
type KV = { id: string; key: string; value: string; on: boolean };
const kvRow = (): KV => ({ id: Math.random().toString(36).slice(2, 8), key: '', value: '', on: true });
function KVEditor({ label, rows, onRows, keyLabel = 'Key', valueLabel = 'Value' }: { label: string; rows: KV[]; onRows: (r: KV[]) => void; keyLabel?: string; valueLabel?: string }) {
  return (
    <div className="aui-kv-edit" role="group" aria-label={label}>
      {rows.map((r, i) => (
        <div key={r.id} className="aui-kv-edit__row">
          <Checkbox label={<span className="aui-vh">Include {r.key || `row ${i + 1}`}</span>} checked={r.on} onCheckedChange={(on) => onRows(rows.map((x) => (x.id === r.id ? { ...x, on } : x)))} />
          <TextField label={`${keyLabel} ${i + 1}`} hideLabel size="sm" placeholder={keyLabel} value={r.key} onChange={(e) => onRows(rows.map((x) => (x.id === r.id ? { ...x, key: e.target.value } : x)))} />
          <TextField label={`${valueLabel} ${i + 1}`} hideLabel size="sm" placeholder={valueLabel} value={r.value} onChange={(e) => onRows(rows.map((x) => (x.id === r.id ? { ...x, value: e.target.value } : x)))} />
          <IconButton label={`Remove ${r.key || `row ${i + 1}`}`} icon={<G.Close />} size="sm" variant="ghost" tone="neutral" onClick={() => onRows(rows.filter((x) => x.id !== r.id))} />
        </div>
      ))}
      <div><Button size="sm" variant="ghost" tone="neutral" icon={<G.Plus />} onClick={() => onRows([...rows, kvRow()])}>Add {keyLabel.toLowerCase()}</Button></div>
    </div>
  );
}
export interface HttpRequest { method: string; url: string; params: { key: string; value: string }[]; headers: { key: string; value: string }[]; body?: string; auth: { type: 'none' | 'bearer' | 'basic'; token?: string; user?: string; pass?: string } }
export interface HttpResponse { status: number; statusText?: string; ms: number; headers: Record<string, string>; body: string }
/** An HTTP client: method, URL, params, headers, JSON body (validated), auth — and the response with status, time, headers and formatted body. */
export function RequestBuilder({ onSend, defaultUrl = 'https://api.example.com/v1/invoices', defaultMethod = 'GET' }: { onSend: (r: HttpRequest) => Promise<HttpResponse>; defaultUrl?: string; defaultMethod?: string }) {
  const [method, setMethod] = useState(defaultMethod);
  const [url, setUrl] = useState(defaultUrl);
  const [params, setParams] = useState<KV[]>([{ ...kvRow(), key: 'limit', value: '20' }]);
  const [headers, setHeaders] = useState<KV[]>([{ ...kvRow(), key: 'Accept', value: 'application/json' }]);
  const [body, setBody] = useState('{\n  "amount": 1840\n}');
  const [auth, setAuth] = useState<HttpRequest['auth']>({ type: 'bearer', token: '' });
  const [tab, setTab] = useState('params');
  const [res, setRes] = useState<HttpResponse | null>(null);
  const [st, setSt] = useState<'idle' | 'busy' | 'error'>('idle');
  const bodyErr = useMemo(() => { if (!['POST', 'PUT', 'PATCH'].includes(method) || !body.trim()) return null; try { JSON.parse(body); return null; } catch (e) { return (e as Error).message; } }, [body, method]);
  const urlErr = /^https?:\/\/\S+$/.test(url) ? null : 'Enter a full URL starting with http:// or https://';
  const full = useMemo(() => { try { const u = new URL(url); params.filter((p) => p.on && p.key).forEach((p) => u.searchParams.set(p.key, p.value)); return u.toString(); } catch { return url; } }, [url, params]);
  const send = async () => { if (urlErr || bodyErr) return; setSt('busy'); try { setRes(await onSend({ method, url: full, params: params.filter((p) => p.on && p.key), headers: headers.filter((h) => h.on && h.key), body: ['POST', 'PUT', 'PATCH'].includes(method) ? body : undefined, auth })); setSt('idle'); } catch { setSt('error'); } };
  let parsed: unknown = null; try { parsed = res ? JSON.parse(res.body) : null; } catch { parsed = null; }
  return (
    <section className="aui-reqb" aria-label="Request builder">
      <form className="aui-reqb__line" onSubmit={(e) => { e.preventDefault(); void send(); }}>
        <NativeSelect label="Method" hideLabel size="md" value={method} onChange={(e) => setMethod(e.target.value)} options={['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((m) => ({ value: m, label: m }))} className="aui-reqb__method" />
        <TextField label="Request URL" hideLabel value={url} onChange={(e) => setUrl(e.target.value)} spellCheck={false} inputClassName="aui-num" error={urlErr ?? undefined} />
        <Button type="submit" loading={st === 'busy'} disabled={!!urlErr || !!bodyErr}>Send</Button>
      </form>
      <Tabs value={tab} onValueChange={setTab}>
        <Tabs.List label="Request"><Tabs.Trigger value="params">Params</Tabs.Trigger><Tabs.Trigger value="headers">Headers</Tabs.Trigger><Tabs.Trigger value="body">Body</Tabs.Trigger><Tabs.Trigger value="auth">Auth</Tabs.Trigger></Tabs.List>
        <Tabs.Panel value="params"><KVEditor label="Query parameters" rows={params} onRows={setParams} /><p className="aui-muted aui-num aui-reqb__url">{full}</p></Tabs.Panel>
        <Tabs.Panel value="headers"><KVEditor label="Headers" rows={headers} onRows={setHeaders} keyLabel="Header" /></Tabs.Panel>
        <Tabs.Panel value="body">{['POST', 'PUT', 'PATCH'].includes(method) ? <Textarea label="JSON body" value={body} onChange={(e) => setBody(e.target.value)} rows={6} spellCheck={false} className="aui-reqb__body" error={bodyErr ? `Not valid JSON: ${bodyErr}` : undefined} /> : <p className="aui-muted">{method} requests don’t send a body.</p>}</Tabs.Panel>
        <Tabs.Panel value="auth"><div className="aui-stack">
          <SegmentedControl showLabel label="Authentication" size="sm" value={auth.type} onValueChange={(t) => setAuth({ type: t as HttpRequest['auth']['type'] })} options={[{ value: 'none', label: 'None' }, { value: 'bearer', label: 'Bearer token' }, { value: 'basic', label: 'Basic' }]} />
          {auth.type === 'bearer' && <PasswordField label="Token" value={auth.token ?? ''} onChange={(e) => setAuth({ ...auth, token: e.target.value })} autoComplete="off" />}
          {auth.type === 'basic' && <FormRow><TextField label="Username" value={auth.user ?? ''} onChange={(e) => setAuth({ ...auth, user: e.target.value })} autoComplete="off" /><PasswordField label="Password" value={auth.pass ?? ''} onChange={(e) => setAuth({ ...auth, pass: e.target.value })} autoComplete="off" /></FormRow>}
        </div></Tabs.Panel>
      </Tabs>
      <section className="aui-reqb__res" aria-label="Response" aria-live="polite" aria-busy={st === 'busy' || undefined}>
        {st === 'error' && <InlineError>The request couldn’t be sent. Check the URL and your connection.</InlineError>}
        {!res && st !== 'error' && <p className="aui-muted">Send the request to see the response here.</p>}
        {res && <>
          <div className="aui-reqb__status"><StatusBadge status={res.status < 300 ? 'success' : res.status < 400 ? 'info' : res.status < 500 ? 'warning' : 'error'}>{res.status} {res.statusText}</StatusBadge><span className="aui-muted aui-num">{res.ms} ms · {new Blob([res.body]).size.toLocaleString()} B</span><CopyButton value={res.body} label="Copy body" /></div>
          {parsed !== null ? <JsonViewer value={parsed} label="Response body" defaultDepth={2} /> : <pre className="aui-code__pre" dir="ltr" tabIndex={0}>{res.body}</pre>}
          <details className="aui-reqb__headers"><summary>Response headers ({Object.keys(res.headers).length})</summary><dl className="aui-kv">{Object.entries(res.headers).map(([k, v]) => <div key={k}><dt className="aui-num">{k}</dt><dd className="aui-num">{v}</dd></div>)}</dl></details>
        </>}
      </section>
    </section>
  );
}
export interface WebhookValue { url: string; events: string[]; active: boolean; description?: string }
/** Webhook endpoint: HTTPS URL, events to send, signing secret (reveal, copy, rotate) and a test delivery with its result. */
export function WebhookEditor({ value, onSave, events, secret, onRotate, onTest }: { value: WebhookValue; onSave: (v: WebhookValue) => Promise<void>; events: { value: string; label: string; group: string }[]; secret: string; onRotate: () => Promise<void>; onTest: (v: WebhookValue) => Promise<{ status: number; ms: number }> }) {
  const [v, setV] = useState(value);
  const [rot, setRot] = useState(false);
  const [test, setTest] = useState<{ status: number; ms: number } | 'busy' | 'error' | null>(null);
  const [st, setSt] = useState<'idle' | 'busy' | 'saved'>('idle');
  const urlErr = /^https:\/\/\S+$/.test(v.url) ? null : 'Webhooks must use an https:// URL';
  const groups = [...new Set(events.map((e) => e.group))];
  return (
    <form className="aui-webhook" onSubmit={async (e) => { e.preventDefault(); if (urlErr || !v.events.length) return; setSt('busy'); await onSave(v); setSt('saved'); }}>
      <TextField label="Endpoint URL" type="url" value={v.url} onChange={(e) => setV({ ...v, url: e.target.value })} error={urlErr ?? undefined} inputClassName="aui-num" spellCheck={false} />
      <TextField label="Description" optional value={v.description ?? ''} onChange={(e) => setV({ ...v, description: e.target.value })} />
      <Fieldset legend="Events to send" error={!v.events.length ? 'Choose at least one event' : undefined}>
        <div className="aui-webhook__events">{groups.map((g) => <CheckboxGroup key={g} legend={g} value={v.events} onValueChange={(sel) => setV({ ...v, events: [...v.events.filter((x) => !events.some((e) => e.group === g && e.value === x)), ...sel.filter((x) => events.some((e) => e.group === g && e.value === x))] })} options={events.filter((e) => e.group === g).map((e) => ({ value: e.value, label: <code className="aui-num">{e.label}</code> }))} />)}</div>
      </Fieldset>
      <div className="aui-webhook__secret"><SecretField label="Signing secret" value={secret} hint="Verify the X-Signature header with this secret." /><Button size="sm" variant="outline" tone="neutral" onClick={() => setRot(true)}>Rotate secret</Button></div>
      <Switch label="Send events to this endpoint" checked={v.active} onCheckedChange={(active) => setV({ ...v, active })} stateText={['On', 'Off']} />
      <div className="aui-webhook__test" aria-live="polite">
        <Button size="sm" variant="outline" tone="neutral" disabled={!!urlErr} loading={test === 'busy'} onClick={async () => { setTest('busy'); try { setTest(await onTest(v)); } catch { setTest('error'); } }}>Send test event</Button>
        {test && test !== 'busy' && (test === 'error' ? <InlineError>Couldn’t reach the endpoint.</InlineError> : test.status < 300 ? <InlineSuccess>Delivered · {test.status} in {test.ms} ms</InlineSuccess> : <InlineError>Endpoint answered {test.status}.</InlineError>)}
      </div>
      <FormActions>{st === 'saved' && <InlineSuccess>Saved</InlineSuccess>}<Button type="submit" loading={st === 'busy'}>Save webhook</Button></FormActions>
      <ConfirmDialog open={rot} onOpenChange={setRot} tone="danger" title="Rotate the signing secret?" confirmLabel="Rotate secret" onConfirm={onRotate}>Requests signed with the old secret will fail verification after 24 hours. Update your server before then.</ConfirmDialog>
    </form>
  );
}
/** Finds the first JSON syntax error with its line and column (browsers word and place JSON.parse errors differently). */
export function jsonError(text: string): { index: number; line: number; column: number; message: string } | null {
  let i = 0;
  const fail = (message: string): never => { throw { index: i, message }; };
  const ws = () => { while (i < text.length && ' \t\n\r'.includes(text[i])) i++; };
  const str = () => { i++; while (i < text.length && text[i] !== '"') { if (text[i] === '\n') fail('Strings can’t contain line breaks'); if (text[i] === '\\') { i++; if (!'"\\/bfnrtu'.includes(text[i] ?? '')) fail('Unknown escape in string'); if (text[i] === 'u') { if (!/^[0-9a-fA-F]{4}$/.test(text.slice(i + 1, i + 5))) fail('Expected 4 hex digits after \\u'); i += 4; } } i++; } if (text[i] !== '"') fail('Unclosed string'); i++; };
  const num = () => { const m = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/.exec(text.slice(i)); if (!m) fail('Expected a value'); i += m![0].length; };
  const val = (): void => {
    ws(); const c = text[i];
    if (c === '{') { i++; ws(); if (text[i] === '}') { i++; return; } for (;;) { ws(); if (text[i] !== '"') fail(text[i] === '}' ? 'Trailing comma before }' : 'Expected a quoted key'); str(); ws(); if (text[i] !== ':') fail('Expected : after the key'); i++; val(); ws(); if (text[i] === ',') { i++; continue; } if (text[i] === '}') { i++; return; } fail('Expected , or }'); } }
    if (c === '[') { i++; ws(); if (text[i] === ']') { i++; return; } for (;;) { ws(); if (text[i] === ']') fail('Trailing comma before ]'); val(); ws(); if (text[i] === ',') { i++; continue; } if (text[i] === ']') { i++; return; } fail('Expected , or ]'); } }
    if (c === '"') return str();
    for (const w of ['true', 'false', 'null']) if (text.startsWith(w, i)) { i += w.length; return; }
    if (c === undefined) fail('Unexpected end of text');
    num();
  };
  try { val(); ws(); if (i < text.length) fail('Unexpected text after the value'); return null; }
  catch (e) { const { index, message } = e as { index: number; message: string }; const before = text.slice(0, index).split('\n'); return { index, line: before.length, column: before[before.length - 1].length + 1, message }; }
}
/**
 * Lightweight config editor: line numbers, highlighting, Tab indents (Escape then Tab leaves the field), live
 * JSON validation with the line of the error, Format, and Save / Revert against the last saved text.
 */
export function ConfigEditor({ label = 'Configuration', value, savedValue, onValueChange, onSave, language = 'json', height = 280 }: { label?: string; value: string; savedValue: string; onValueChange: (v: string) => void; onSave: (v: string) => Promise<void>; language?: 'json' | 'yaml' | 'text'; height?: number }) {
  const ta = useRef<HTMLTextAreaElement>(null);
  const pre = useRef<HTMLPreElement>(null);
  const [esc, setEsc] = useState(false);
  const [busy, setBusy] = useState(false);
  const announce = useAnnounce();
  const err = useMemo(() => { if (language !== 'json') return null; try { JSON.parse(value); return null; } catch { const e = jsonError(value); return e ? `Line ${e.line}, column ${e.column}: ${e.message}` : 'This isn’t valid JSON.'; } }, [value, language]);
  const lines = value.split('\n').length;
  const dirty = value !== savedValue;
  return (
    <section className="aui-cfg" aria-label={label}>
      <div className="aui-cfg__bar"><span className="aui-cfg__title">{label}</span>{dirty ? <Badge size="sm" tone="warning">Unsaved</Badge> : <Badge size="sm" tone="success">Saved</Badge>}
        {language === 'json' && <Button size="sm" variant="ghost" tone="neutral" disabled={!!err} onClick={() => { onValueChange(JSON.stringify(JSON.parse(value), null, 2)); announce('Formatted'); }}>Format</Button>}
        <Button size="sm" variant="ghost" tone="neutral" disabled={!dirty} onClick={() => onValueChange(savedValue)}>Revert</Button>
        <Button size="sm" disabled={!dirty || !!err} loading={busy} onClick={async () => { setBusy(true); try { await onSave(value); announce('Saved'); } finally { setBusy(false); } }}>Save</Button>
      </div>
      <div className="aui-cfg__editor" dir="ltr" style={{ height }} data-invalid={err ? '' : undefined}>
        <ol className="aui-cfg__gutter aui-num" aria-hidden="true">{Array.from({ length: lines }, (_, i) => <li key={i}>{i + 1}</li>)}</ol>
        <div className="aui-cfg__area">
          <pre ref={pre} className="aui-cfg__hl" aria-hidden="true"><code>{language === 'text' ? value : highlight(value, language)}{'\n'}</code></pre>
          <textarea ref={ta} aria-label={label} aria-invalid={!!err || undefined} aria-describedby="aui-cfg-help" spellCheck={false} value={value} wrap="off"
            onChange={(e) => onValueChange(e.target.value)} onScroll={(e) => { if (pre.current) { pre.current.scrollTop = e.currentTarget.scrollTop; pre.current.scrollLeft = e.currentTarget.scrollLeft; } }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') { setEsc(true); return; }
              if (e.key === 'Tab' && !esc) { e.preventDefault(); const t = e.currentTarget, s = t.selectionStart, en = t.selectionEnd; const n = value.slice(0, s) + '  ' + value.slice(en); onValueChange(n); requestAnimationFrame(() => t.setSelectionRange(s + 2, s + 2)); return; }
              if ((e.metaKey || e.ctrlKey) && e.key === 's') { e.preventDefault(); if (dirty && !err) void onSave(value).then(() => announce('Saved')); }
              setEsc(false);
            }} />
        </div>
      </div>
      <p id="aui-cfg-help" className="aui-muted aui-cfg__help">Tab indents. Press Escape, then Tab, to leave the editor. Ctrl or ⌘ + S saves.</p>
      {err && <InlineError>{err}</InlineError>}
    </section>
  );
}

// ── Education ───────────────────────────────────────────────────────────────
/** A lesson: the video, the lesson list, notes that save as you type, transcript, and “complete and continue”. */
export function LessonPlayer({ course, lesson, lessons, videoSrc, poster, captions, transcript, notes, onNotes, onComplete }: { course: string; lesson: string; lessons: React.ComponentProps<typeof LessonList>['lessons']; videoSrc: string; poster?: string; captions?: { src: string; srclang: string; label: string }[]; transcript?: ReactNode; notes: string; onNotes: (n: string) => void; onComplete: () => void }) {
  const [tab, setTab] = useState('overview');
  const done = lessons.filter((l) => l.status === 'done').length;
  return (
    <section className="aui-lessonplayer" aria-label={`${course}: ${lesson}`}>
      <div className="aui-lessonplayer__main">
        <VideoPlayer src={videoSrc} poster={poster} captions={captions} title={lesson} />
        <div className="aui-lessonplayer__head"><div><p className="aui-muted">{course}</p><h2>{lesson}</h2></div><Button onClick={onComplete} iconEnd={<G.ArrowRight />}>Complete and continue</Button></div>
        <Tabs value={tab} onValueChange={setTab}>
          <Tabs.List label="Lesson"><Tabs.Trigger value="overview">Notes</Tabs.Trigger>{transcript ? <Tabs.Trigger value="transcript">Transcript</Tabs.Trigger> : null}</Tabs.List>
          <Tabs.Panel value="overview"><Textarea label="Your notes" hint="Saved automatically as you type." value={notes} onChange={(e) => onNotes(e.target.value)} rows={5} autoGrow /></Tabs.Panel>
          {transcript ? <Tabs.Panel value="transcript"><div className="aui-player__transcript">{transcript}</div></Tabs.Panel> : null}
        </Tabs>
      </div>
      <aside className="aui-lessonplayer__side" aria-label="Lessons"><p className="aui-cmdk__glabel">Course progress</p><ProgressBar label="Course progress" value={done} max={lessons.length} valueText={`${done} of ${lessons.length} lessons`} /><LessonList lessons={lessons} /></aside>
    </section>
  );
}
export interface LearningModule { id: string; title: string; lessons: number; completed: number; locked?: boolean; description?: string }
/** Modules in order with progress, the current one highlighted and locked ones explained. */
export interface LearningPathLabels { continueHere: string; locked: string; progressLabel: (title: string) => string; progress: (completed: number, lessons: number) => string }
const LPATH_EN: LearningPathLabels = { continueHere: 'Continue here', locked: 'Unlocks when you finish the module before.', progressLabel: (t) => `${t} progress`, progress: (c, n) => `${c} of ${n} lessons` };
/** `labels` replaces the built-in English text (e.g. for a Bangla page); `formatNumber` the step numbers (e.g. Bangla digits). */
export function LearningPath({ modules, label = 'Learning path', labels, formatNumber = String }: { modules: LearningModule[]; label?: string; labels?: Partial<LearningPathLabels>; formatNumber?: (n: number) => string }) {
  const t = { ...LPATH_EN, ...labels };
  const cur = modules.findIndex((m) => !m.locked && m.completed < m.lessons);
  return (
    <ol className="aui-lpath" aria-label={label}>{modules.map((m, i) => { const st = m.locked ? 'locked' : m.completed >= m.lessons ? 'done' : i === cur ? 'current' : 'todo'; return (
      <li key={m.id} data-status={st} aria-current={st === 'current' ? 'step' : undefined}>
        <span className="aui-lpath__dot" aria-hidden="true">{st === 'done' ? <G.Check size={14} /> : st === 'locked' ? <G.Lock size={12} /> : formatNumber(i + 1)}</span>
        <div className="aui-lpath__body"><p className="aui-lpath__title">{m.title}{st === 'current' && <Badge size="sm" tone="brand">{t.continueHere}</Badge>}</p>{m.description && <p className="aui-muted">{m.description}</p>}
          {st === 'locked' ? <p className="aui-muted">{t.locked}</p> : <ProgressBar size="sm" hideLabel label={t.progressLabel(m.title)} value={m.completed} max={m.lessons} valueText={t.progress(m.completed, m.lessons)} />}
        </div>
      </li>
    ); })}</ol>
  );
}

// ── Health ──────────────────────────────────────────────────────────────────
/** A clinic in search results: open-now status, distance, services and the next appointment. */
export function ClinicCard({ name, href, address, distance, openNow, hours, services = [], nextSlot, onBook, media }: { name: string; href: string; address: string; distance?: string; openNow?: boolean; hours?: string; services?: string[]; nextSlot?: string; onBook?: () => void; media?: ReactNode }) {
  return (
    <Card className="aui-clinic" interactive pad="md" orientation={media ? 'horizontal' : 'vertical'}>
      {media && <Card.Media>{media}</Card.Media>}
      <div className="aui-clinic__body">
        <h3><Card.Link href={href}>{name}</Card.Link></h3>
        <p className="aui-muted">{address}{distance && ` · ${distance}`}</p>
        <p>{openNow !== undefined && <StatusBadge status={openNow ? 'active' : 'inactive'}>{openNow ? 'Open now' : 'Closed'}</StatusBadge>}{hours && <span className="aui-muted"> {hours}</span>}</p>
        {services.length > 0 && <ul className="aui-cluster aui-clinic__tags" aria-label="Services">{services.map((s) => <li key={s}><Tag>{s}</Tag></li>)}</ul>}
        {(nextSlot || onBook) && <div className="aui-clinic__foot">{nextSlot && <span>Next available: <strong>{nextSlot}</strong></span>}{onBook && <Button size="sm" onClick={onBook}>Book</Button>}</div>}
      </div>
    </Card>
  );
}
/** Patient at a glance: identity, allergies called out first, active conditions and medications, last visit. */
export function PatientSummary({ name, dob, sex, mrn, allergies, conditions, medications, lastVisit, locale }: { name: string; dob: Date; sex?: string; mrn: string; allergies: string[]; conditions: string[]; medications: number; lastVisit?: Date; locale?: string }) {
  const age = Math.floor((Date.now() - +dob) / (365.25 * 864e5));
  return (
    <Card className="aui-patient" pad="md">
      <div className="aui-patient__head"><Avatar name={name} size="lg" /><div><h3>{name}</h3><p className="aui-muted">{age} y{sex ? ` · ${sex}` : ''} · Born {dob.toLocaleDateString(locale, { dateStyle: 'medium' })}</p><p className="aui-muted aui-num">MRN {mrn}</p></div></div>
      <div className="aui-patient__allergy" data-none={!allergies.length || undefined}><G.Alert size={16} /><span><strong>Allergies:</strong> {allergies.length ? allergies.join(', ') : 'No known allergies'}</span></div>
      <dl className="aui-kv"><div><dt>Active conditions</dt><dd>{conditions.length ? conditions.join(', ') : 'None'}</dd></div><div><dt>Medications</dt><dd>{medications} active</dd></div>{lastVisit && <div><dt>Last visit</dt><dd>{lastVisit.toLocaleDateString(locale, { dateStyle: 'medium' })}</dd></div>}</dl>
    </Card>
  );
}
/** One provider's availability: pick a day, then a time, then book. */
export function AvailabilityCard({ provider, role, days, slotsFor, onBook }: { provider: string; role?: string; days: { value: string; label: string }[]; slotsFor: (day: string) => { value: string; label: string; disabled?: boolean }[]; onBook: (day: string, time: string) => void }) {
  const [day, setDay] = useState(days[0]?.value);
  const [time, setTime] = useState('');
  const slots = slotsFor(day);
  return (
    <Card className="aui-avail" pad="md">
      <ProfileCard name={provider} role={role} avatar={<Avatar name={provider} />} />
      <SegmentedControl showLabel label="Day" size="sm" value={day} onValueChange={(d) => { setDay(d); setTime(''); }} options={days} />
      {slots.some((s) => !s.disabled) ? <TimeSlotPicker label="Time" slots={slots} value={time} onValueChange={setTime} columns={3} /> : <p className="aui-muted">No times left on this day.</p>}
      <Button fullWidth disabled={!time} onClick={() => onBook(day, time)}>{time ? `Book ${slots.find((s) => s.value === time)?.label}` : 'Choose a time'}</Button>
    </Card>
  );
}

// ── Real estate, events, HR, hospitality, nonprofit ─────────────────────────
/** What's near a place, with distances — schools, transport, parks, shops. */
export const LocationHighlights = ({ title = 'Around here', items }: { title?: ReactNode; items: { icon?: IconSource; label: string; detail: string; distance: string }[] }) => (
  <section className="aui-lochl" aria-label={typeof title === 'string' ? title : 'Location highlights'}>
    <h3>{title}</h3>
    <ul>{items.map((i) => <li key={i.label}><span className="aui-lochl__icon" aria-hidden="true">{renderIcon(i.icon, { size: 20 }) ?? <G.Globe size={18} />}</span><span><strong>{i.label}</strong><br /><span className="aui-muted">{i.detail}</span></span><span className="aui-num aui-lochl__dist">{i.distance}</span></li>)}</ul>
  </section>
);
/** An event page header: breadcrumbs, title, date and place, and the registration call to action. */
export function EventHeader({ title, date, end, venue, online, breadcrumbs, onRegister, spotsLeft, media, locale }: { title: ReactNode; date: Date; end?: Date; venue?: string; online?: boolean; breadcrumbs?: { label: string; href?: string }[]; onRegister?: () => void; spotsLeft?: number; media?: ReactNode; locale?: string }) {
  const when = `${date.toLocaleDateString(locale, { weekday: 'long', month: 'long', day: 'numeric' })} · ${date.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' })}${end ? `–${end.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' })}` : ''}`;
  return (
    <header className="aui-eventhead">
      {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
      <Hero layout={media ? 'split' : 'centered'} headingLevel={1} title={title} kicker={when} media={media}
        lead={<span className="aui-eventhead__where"><G.Globe size={16} /> {[venue, online && 'Online'].filter(Boolean).join(' and ')}</span>}
        actions={onRegister && <>{<Button size="lg" onClick={onRegister} disabled={spotsLeft === 0}>{spotsLeft === 0 ? 'Fully booked' : 'Register'}</Button>}{spotsLeft !== undefined && spotsLeft > 0 && spotsLeft <= 20 && <span className="aui-muted">{spotsLeft} spots left</span>}</>} />
    </header>
  );
}
/** Request time off: type, dates (half days allowed), the balance it uses, reason and approver. */
export function LeaveRequestForm({ types, balance, approver, onSubmit }: { types: { value: string; label: string }[]; balance: Record<string, number>; approver: string; onSubmit: (v: { type: string; range: DateRange; halfStart: boolean; halfEnd: boolean; reason: string; days: number }) => Promise<void> }) {
  const [type, setType] = useState(types[0]?.value);
  const [range, setRange] = useState<DateRange>({ start: null, end: null });
  const [half, setHalf] = useState({ s: false, e: false });
  const [reason, setReason] = useState('');
  const [st, setSt] = useState<'idle' | 'busy' | 'done'>('idle');
  const days = useMemo(() => { if (!range.start || !range.end) return 0; let n = 0; for (let d = new Date(range.start); d <= range.end; d.setDate(d.getDate() + 1)) if (d.getDay() % 6) n++; return Math.max(0, n - (half.s ? 0.5 : 0) - (half.e && +range.end! !== +range.start! ? 0.5 : 0)); }, [range, half]);
  const left = balance[type] ?? 0, over = days > left;
  if (st === 'done') return <EmptyState tone="success" title="Request sent" description={`${approver} will review your ${days}-day request. You’ll get an email when it’s decided.`} />;
  return (
    <form className="aui-leave" onSubmit={async (e) => { e.preventDefault(); if (!days || over) return; setSt('busy'); await onSubmit({ type, range, halfStart: half.s, halfEnd: half.e, reason, days }); setSt('done'); }}>
      <Select label="Type of leave" value={type} onValueChange={(v) => setType(v ?? type)} options={types} />
      <DateRangePicker label="Dates" value={range} onValueChange={setRange} min={new Date()} />
      {range.start && <div className="aui-cluster"><Checkbox label="Start with a half day" checked={half.s} onCheckedChange={(s) => setHalf({ ...half, s })} />{range.end && +range.end !== +range.start && <Checkbox label="End with a half day" checked={half.e} onCheckedChange={(e) => setHalf({ ...half, e })} />}</div>}
      <p className={cx('aui-leave__balance', over && 'aui-leave__over')} aria-live="polite">{days ? `${days} working day${days === 1 ? '' : 's'} · ${left} available` : `${left} days available`}{over ? ` — that’s ${days - left} more than you have.` : ''}</p>
      <Textarea label="Reason" optional value={reason} onChange={(e) => setReason(e.target.value)} rows={3} />
      <p className="aui-muted">Approver: {approver}</p>
      <FormActions><Button type="submit" disabled={!days || over} loading={st === 'busy'}>Send request</Button></FormActions>
    </form>
  );
}
/** A payslip summary: gross pay, each deduction, net pay, and year-to-date totals. */
export function PayrollSummary({ period, payDate, gross, deductions, ytd, currency = 'USD', locale }: { period: string; payDate: Date; gross: number; deductions: { label: string; amount: number }[]; ytd?: { gross: number; net: number }; currency?: string; locale?: string }) {
  const m = (v: number) => money(v, currency, locale), net = gross - deductions.reduce((a, d) => a + d.amount, 0);
  return (
    <Card className="aui-payroll" pad="md">
      <div className="aui-payroll__head"><div><p className="aui-muted">Pay period</p><h3>{period}</h3></div><div><p className="aui-muted">Paid on</p><p>{payDate.toLocaleDateString(locale, { dateStyle: 'medium' })}</p></div></div>
      <dl className="aui-payroll__lines"><div><dt>Gross pay</dt><dd className="aui-num">{m(gross)}</dd></div>{deductions.map((d) => <div key={d.label} data-kind="deduction"><dt>{d.label}</dt><dd className="aui-num">−{m(d.amount)}</dd></div>)}<div className="aui-payroll__net"><dt>Net pay</dt><dd className="aui-num">{m(net)}</dd></div></dl>
      {ytd && <p className="aui-muted aui-num">Year to date: {m(ytd.gross)} gross · {m(ytd.net)} net</p>}
    </Card>
  );
}
/** Volunteer sign-up: shifts with spots left, contact details, skills and consent. */
export function VolunteerSignup({ shifts, skills, onSubmit }: { shifts: { value: string; label: string; spots: number }[]; skills: string[]; onSubmit: (v: { shifts: string[]; name: string; email: string; skills: string[] }) => Promise<void> }) {
  const [sel, setSel] = useState<string[]>([]);
  const [name, setName] = useState(''); const [email, setEmail] = useState('');
  const [sk, setSk] = useState<string[]>([]);
  const [ok, setOk] = useState(false);
  const [st, setSt] = useState<'idle' | 'busy' | 'done'>('idle');
  if (st === 'done') return <EmptyState tone="success" title="Thank you for signing up" description={`We’ve emailed ${email} the details for ${sel.length} shift${sel.length === 1 ? '' : 's'}.`} />;
  return (
    <form className="aui-stack aui-volunteer" onSubmit={async (e) => { e.preventDefault(); if (!sel.length || !ok) return; setSt('busy'); await onSubmit({ shifts: sel, name, email, skills: sk }); setSt('done'); }}>
      <CheckboxGroup legend="Choose shifts" value={sel} onValueChange={setSel} error={!sel.length ? undefined : undefined} options={shifts.map((s) => ({ value: s.value, label: s.label, description: s.spots ? `${s.spots} spot${s.spots === 1 ? '' : 's'} left` : 'Full', disabled: !s.spots }))} />
      <FormRow><TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" /><TextField label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" /></FormRow>
      <CheckboxGroup legend="Skills you can bring (optional)" orientation="horizontal" value={sk} onValueChange={setSk} options={skills.map((s) => ({ value: s, label: s }))} />
      <Checkbox label="I agree to be contacted about these shifts" checked={ok} onCheckedChange={setOk} />
      <FormActions><Button type="submit" disabled={!sel.length || !ok || !name || !email} loading={st === 'busy'}>Sign up</Button></FormActions>
    </form>
  );
}
export interface KitchenTicket { id: string; table: string; items: string[]; placedAt: Date; status: 'new' | 'preparing' | 'ready' | 'served'; notes?: string }
/** Kitchen display: tickets by status with time since ordered (late ones flagged in words) and a button to move each one on. */
export function KitchenStatus({ tickets, onAdvance, lateAfterMin = 15, now: nowProp }: { tickets: KitchenTicket[]; onAdvance: (id: string) => void; lateAfterMin?: number; now?: Date }) {
  const [now, setNow] = useState(() => nowProp ?? new Date());
  useEffect(() => { if (nowProp) return; const t = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(t); }, [nowProp]);
  const next: Record<KitchenTicket['status'], string> = { new: 'Start', preparing: 'Mark ready', ready: 'Mark served', served: '' };
  const kind: Record<KitchenTicket['status'], StatusKind> = { new: 'info', preparing: 'pending', ready: 'success', served: 'inactive' };
  const cue = useCue();
  return (
    <ul className="aui-kitchen" aria-label="Orders">{tickets.filter((t) => t.status !== 'served').map((t) => { const min = Math.floor((+now - +t.placedAt) / 6e4), late = min >= lateAfterMin && t.status !== 'ready'; return (
      <li key={t.id} className="aui-kitchen__ticket" data-status={t.status} data-late={late || undefined}>
        <header><strong>Table {t.table}</strong><StatusBadge status={kind[t.status]}>{t.status === 'new' ? 'New' : t.status === 'preparing' ? 'Preparing' : 'Ready'}</StatusBadge></header>
        <p className="aui-num aui-kitchen__time">{min} min{late && <strong> · late</strong>}</p>
        <ul>{t.items.map((i, k) => <li key={k}>{i}</li>)}</ul>
        {t.notes && <p className="aui-kitchen__notes"><G.Alert size={14} /> {t.notes}</p>}
        <Button size="sm" fullWidth variant={t.status === 'ready' ? 'outline' : 'solid'} tone={t.status === 'ready' ? 'neutral' : 'brand'} onClick={(e) => { onAdvance(t.id); cue('complete', e); }}>{next[t.status]}<span className="aui-vh"> for table {t.table}</span></Button>
      </li>
    ); })}</ul>
  );
}
/** Book a table: date, party size, available times, and notes — then a clear confirmation. */
export function ReservationForm({ timesFor, maxParty = 12, onSubmit, locale }: { timesFor: (date: Date, party: number) => { value: string; label: string; disabled?: boolean }[]; maxParty?: number; onSubmit: (v: { date: Date; party: number; time: string; name: string; notes: string }) => Promise<void>; locale?: string }) {
  const [date, setDate] = useState<Date | null>(null);
  const [party, setParty] = useState(2);
  const [time, setTime] = useState('');
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [st, setSt] = useState<'idle' | 'busy' | 'done'>('idle');
  const slots = date ? timesFor(date, party) : [];
  if (st === 'done' && date) return <EmptyState tone="success" title="Table booked" description={`${party} people on ${date.toLocaleDateString(locale, { weekday: 'long', month: 'long', day: 'numeric' })} at ${slots.find((s) => s.value === time)?.label ?? time}. We’ll hold the table for 15 minutes.`} />;
  return (
    <form className="aui-stack aui-reserve" onSubmit={async (e) => { e.preventDefault(); if (!date || !time || !name) return; setSt('busy'); await onSubmit({ date, party, time, name, notes }); setSt('done'); }}>
      <FormRow><DatePicker label="Date" value={date} onValueChange={(d) => { setDate(d); setTime(''); }} min={new Date()} /><NumberField label="People" value={party} onValueChange={(n) => { setParty(n ?? 2); setTime(''); }} min={1} max={maxParty} /></FormRow>
      {date && (slots.some((s) => !s.disabled) ? <TimeSlotPicker label="Time" slots={slots} value={time} onValueChange={setTime} /> : <p className="aui-muted">No tables for {party} on this day. Try another date or a smaller party.</p>)}
      <TextField label="Name for the booking" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
      <Textarea label="Notes" optional hint="Allergies, accessibility needs, celebrations." value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
      <FormActions><Button type="submit" disabled={!date || !time || !name} loading={st === 'busy'}>Book table</Button></FormActions>
    </form>
  );
}
/** A beneficiary's story, told with consent: portrait, quote, story, the impact in numbers, and how to help. */
export function BeneficiaryStory({ name, place, portrait, quote, children, stats = [], consent = 'Shared with permission.', cta }: { name: string; place?: string; portrait?: ReactNode; quote: ReactNode; children: ReactNode; stats?: { value: ReactNode; label: ReactNode }[]; consent?: ReactNode; cta?: ReactNode }) {
  return (
    <article className="aui-story">
      <figure className="aui-story__portrait">{portrait ?? <ImagePlaceholder seed={name} ratio="4 / 5" motif="portrait" />}<figcaption>{name}{place ? `, ${place}` : ''}</figcaption></figure>
      <div className="aui-story__body">
        <Blockquote source={name}>{quote}</Blockquote>
        <div className="aui-prose">{children}</div>
        {stats.length > 0 && <StatsStrip stats={stats} />}
        <p className="aui-muted aui-story__consent">{consent}</p>
        {cta && <div>{cta}</div>}
      </div>
    </article>
  );
}

// ── Sports & games ──────────────────────────────────────────────────────────
export interface TeamRef { name: string; short?: string; logo?: ReactNode }
/** A match: teams, score, status (scheduled, live with minute, final), competition and venue — status always in words. */
export function MatchCard({ home, away, homeScore, awayScore, status, minute, kickoff, competition, venue, href, locale }: { home: TeamRef; away: TeamRef; homeScore?: number; awayScore?: number; status: 'scheduled' | 'live' | 'final' | 'postponed'; minute?: number; kickoff: Date; competition?: string; venue?: string; href?: string; locale?: string }) {
  const result = status === 'final' && homeScore !== undefined && awayScore !== undefined ? (homeScore > awayScore ? home.name + ' won' : homeScore < awayScore ? away.name + ' won' : 'Draw') : '';
  const side = (t: TeamRef, s?: number, win?: boolean) => <div className="aui-match__team" data-win={win || undefined}>{t.logo ?? <Avatar name={t.name} size="sm" shape="square" decorative />}<span className="aui-match__name">{t.name}</span>{s !== undefined && status !== 'scheduled' && <span className="aui-match__score aui-num">{s}</span>}</div>;
  return (
    <Card className="aui-match" pad="sm" interactive={!!href} as="article">
      <header className="aui-match__head"><span className="aui-muted">{competition}</span>{status === 'live' ? <LiveIndicator label={minute ? `Live · ${minute}′` : 'Live'} /> : <span className="aui-muted">{status === 'final' ? 'Full time' : status === 'postponed' ? 'Postponed' : kickoff.toLocaleString(locale, { weekday: 'short', hour: 'numeric', minute: '2-digit' })}</span>}</header>
      {side(home, homeScore, status === 'final' && (homeScore ?? 0) > (awayScore ?? 0))}
      {side(away, awayScore, status === 'final' && (awayScore ?? 0) > (homeScore ?? 0))}
      <footer className="aui-match__foot">{venue && <span className="aui-muted">{venue}</span>}{href && <Card.Link href={href}><span className="aui-vh">{home.name} vs {away.name}{result ? `, ${result}` : ''}. </span>Match centre</Card.Link>}</footer>
    </Card>
  );
}
/** A team: crest, record, standing, roster and next match, with follow. */
export function TeamCard({ team, record, rank, league, roster = [], nextMatch, following, onFollow }: { team: TeamRef; record: { w: number; d?: number; l: number }; rank?: number; league?: string; roster?: string[]; nextMatch?: string; following?: boolean; onFollow?: () => void }) {
  return (
    <Card className="aui-team" pad="md">
      <div className="aui-team__head">{team.logo ?? <Avatar name={team.name} size="lg" shape="square" decorative />}<div><h3>{team.name}</h3><p className="aui-muted">{league}{rank ? ` · ${rank}${['th', 'st', 'nd', 'rd'][rank % 10 > 3 || [11, 12, 13].includes(rank % 100) ? 0 : rank % 10]} place` : ''}</p></div>{onFollow && <Button size="sm" variant={following ? 'outline' : 'solid'} tone={following ? 'neutral' : 'brand'} aria-pressed={!!following} onClick={onFollow}>Follow</Button>}</div>
      <dl className="aui-team__record"><div><dt>Won</dt><dd className="aui-num">{record.w}</dd></div>{record.d !== undefined && <div><dt>Drawn</dt><dd className="aui-num">{record.d}</dd></div>}<div><dt>Lost</dt><dd className="aui-num">{record.l}</dd></div></dl>
      {roster.length > 0 && <AvatarGroup people={roster.map((n) => ({ name: n }))} max={5} />}
      {nextMatch && <p className="aui-muted">Next: {nextMatch}</p>}
    </Card>
  );
}
export interface LobbyPlayer { id: string; name: string; ready: boolean; host?: boolean; role?: string; you?: boolean; connected?: boolean }
/** Pre-game lobby: who's in, who's ready (in words), invite link, your ready toggle, and host controls to start. */
export function MatchLobby({ players, capacity, inviteUrl, onReady, onStart, onKick, startsIn }: { players: LobbyPlayer[]; capacity: number; inviteUrl: string; onReady: (r: boolean) => void; onStart?: () => void; onKick?: (id: string) => void; startsIn?: number }) {
  const you = players.find((p) => p.you); const isHost = !!you?.host; const ready = players.filter((p) => p.ready).length;
  const allReady = ready === players.length && players.length > 1;
  return (
    <section className="aui-lobby" aria-label="Lobby">
      <header className="aui-lobby__head"><h3>Lobby <span className="aui-muted aui-num">{players.length}/{capacity}</span></h3><p role="status" className="aui-muted">{startsIn !== undefined ? `Starting in ${startsIn}…` : allReady ? 'Everyone is ready.' : `${ready} of ${players.length} ready`}</p></header>
      <ul className="aui-lobby__list">
        {players.map((p) => <li key={p.id} data-ready={p.ready || undefined} data-off={p.connected === false || undefined}><Avatar name={p.name} size="sm" status={p.connected === false ? 'offline' : 'online'} /><span className="aui-lobby__name">{p.name}{p.you && <span className="aui-muted"> (you)</span>}{p.host && <Badge size="sm" tone="neutral">Host</Badge>}</span>{p.role && <span className="aui-muted">{p.role}</span>}<StatusBadge status={p.connected === false ? 'inactive' : p.ready ? 'success' : 'pending'}>{p.connected === false ? 'Disconnected' : p.ready ? 'Ready' : 'Not ready'}</StatusBadge>{isHost && !p.you && onKick && <IconButton label={`Remove ${p.name}`} icon={<G.Close />} size="xs" variant="ghost" tone="neutral" onClick={() => onKick(p.id)} />}</li>)}
        {Array.from({ length: Math.max(0, capacity - players.length) }, (_, i) => <li key={'e' + i} className="aui-lobby__empty"><span className="aui-muted">Open slot</span></li>)}
      </ul>
      <div className="aui-lobby__invite"><TextField label="Invite link" readOnly value={inviteUrl} size="sm" inputClassName="aui-num" /><CopyButton value={inviteUrl} label="Copy link" /></div>
      <div className="aui-lobby__actions">
        {you && <Button variant={you.ready ? 'outline' : 'solid'} tone={you.ready ? 'neutral' : 'brand'} aria-pressed={you.ready} onClick={() => onReady(!you.ready)}>Ready</Button>}
        {isHost && onStart && <Button tone="success" disabled={!allReady} onClick={onStart}>{allReady ? 'Start game' : 'Waiting for players'}</Button>}
      </div>
    </section>
  );
}
/** Live stream bar: live status, viewer count, follow and share — numbers rounded for reading. */
export function SpectatorBar({ title, channel, viewers, live = true, following, onFollow, onShare, quality, onQuality }: { title: ReactNode; channel: string; viewers: number; live?: boolean; following?: boolean; onFollow?: () => void; onShare?: () => void; quality?: string; onQuality?: (q: string) => void }) {
  const fmt = (n: number) => (n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(n >= 1e4 ? 0 : 1) + 'K' : String(n));
  return (
    <div className="aui-spectator" role="group" aria-label="Stream">
      <Avatar name={channel} size="sm" />
      <div className="aui-spectator__main"><p className="aui-spectator__title">{title}</p><p className="aui-muted">{channel}</p></div>
      {live ? <LiveIndicator /> : <Badge tone="neutral">Offline</Badge>}
      <span className="aui-spectator__viewers"><G.Users size={16} /><span className="aui-num">{fmt(viewers)}</span><span className="aui-vh"> watching</span></span>
      {onQuality && <NativeSelect label="Quality" hideLabel size="sm" value={quality} onChange={(e) => onQuality(e.target.value)} options={['Auto', '1080p', '720p', '480p'].map((q) => ({ value: q, label: q }))} />}
      {onShare && <IconButton label="Share" icon={<G.External />} size="sm" variant="ghost" tone="neutral" onClick={onShare} />}
      {onFollow && <Button size="sm" aria-pressed={!!following} variant={following ? 'outline' : 'solid'} tone={following ? 'neutral' : 'brand'} onClick={onFollow}>Follow</Button>}
    </div>
  );
}
/** A player's stats at a glance, each compared with the average. */
export const GameStatPanel = ({ player, stats }: { player: string; stats: { label: string; value: number; average?: number; format?: (v: number) => string; higherIsBetter?: boolean }[] }) => (
  <section className="aui-gamestat" aria-label={`${player} statistics`}>
    <h3>{player}</h3>
    <dl>{stats.map((s) => { const f = s.format ?? ((v: number) => v.toLocaleString()); const better = s.average === undefined ? null : (s.value >= s.average) === (s.higherIsBetter ?? true); return (
      <div key={s.label}><dt>{s.label}</dt><dd className="aui-num">{f(s.value)}</dd>{s.average !== undefined && <dd className="aui-gamestat__cmp" data-better={better ? '' : undefined}><span className="aui-gamestat__bar" aria-hidden="true"><span style={{ width: `${Math.min(100, (s.value / Math.max(s.value, s.average) * 100))}%` }} /><i style={{ left: `${Math.min(100, s.average / Math.max(s.value, s.average) * 100)}%` }} /></span>{better ? 'Above' : 'Below'} average ({f(s.average)})</dd>}</div>
    ); })}</dl>
  </section>
);

// ── Mobile utilities ────────────────────────────────────────────────────────
/** Gives a small control a hit area of at least `size` px without changing how it looks. */
export const TouchTarget = ({ children, size = 44 }: { children: ReactNode; size?: number }) => <span className="aui-touch" style={{ ['--t' as any]: `${size}px` }}>{children}</span>;
/** A horizontal row that scrolls with snap points, with previous/next buttons and arrow keys. */
export function HorizontalScroller({ children, label, itemWidth = '240px' }: { children: ReactNode; label: string; itemWidth?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const w = useWidth(ref);
  const [edge, setEdge] = useState({ start: true, end: false });
  // Right-to-left scrolls towards negative scrollLeft; start/end and the buttons follow the reading direction.
  const dir = useDir(ref);
  const sync = () => { const el = ref.current; if (el) { const s = Math.abs(el.scrollLeft); setEdge({ start: s <= 2, end: s + el.clientWidth >= el.scrollWidth - 2 }); } };
  useEffect(sync, [w]);
  const by = (d: number) => ref.current?.scrollBy({ left: d * (isRtl(ref.current) ? -1 : 1) * (ref.current.clientWidth * 0.8), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  return (
    <section className="aui-hscroll" aria-label={label}>
      <div className="aui-hscroll__nav"><IconButton label={dir === 'rtl' ? 'Scroll right' : 'Scroll left'} icon={<G.ChevronLeft />} size="sm" variant="outline" tone="neutral" disabled={edge.start} onClick={() => by(-1)} /><IconButton label={dir === 'rtl' ? 'Scroll left' : 'Scroll right'} icon={<G.ChevronRight />} size="sm" variant="outline" tone="neutral" disabled={edge.end} onClick={() => by(1)} /></div>
      <div ref={ref} className="aui-hscroll__track" style={{ ['--w' as any]: itemWidth }} tabIndex={0} role="group" aria-label={`${label}, scrollable`} onScroll={sync} onKeyDown={(e) => { const k = inlineKey(e); if (k === 'ArrowRight') { e.preventDefault(); by(1); } else if (k === 'ArrowLeft') { e.preventDefault(); by(-1); } }} data-fade-start={!edge.start || undefined} data-fade-end={!edge.end || undefined}>{children}</div>
    </section>
  );
}

// ── Identity verification & performance review ──────────────────────────────
export type IdDoc = 'passport' | 'id-card' | 'driving-licence';
/**
 * The step where someone verifies their identity: choose a document, capture or upload it (front/back),
 * take a selfie, consent, submit. Your identity provider does the checking; this shows its real result.
 */
export function IdentityVerificationStep({ provider = 'our verification partner', onSubmit, status, retention = '30 days' }: { provider?: string; onSubmit: (v: { doc: IdDoc; front: Blob; back?: Blob; selfie: Blob }) => Promise<void>; status?: 'pending' | 'verified' | 'needs-attention' | 'failed'; retention?: string }) {
  const [step, setStep] = useState(0);
  const [doc, setDoc] = useState<IdDoc>('passport');
  const [files, setFiles] = useState<{ front?: Blob; back?: Blob; selfie?: Blob }>({});
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const two = doc !== 'passport';
  if (status) return status === 'verified' ? <EmptyState tone="success" title="You’re verified" description="Thanks — you can carry on." /> : status === 'pending' ? <EmptyState title="We’re checking your documents" description="This usually takes a few minutes. We’ll email you when it’s done." /> : <EmptyState tone="danger" title={status === 'failed' ? 'We couldn’t verify you' : 'We need a clearer photo'} description="Retake the photos in good light with all four corners visible." actions={<Button onClick={() => setStep(1)}>Try again</Button>} />;
  return (
    <section className="aui-idv" aria-label="Verify your identity">
      <Stepper current={step} steps={[{ label: 'Document' }, { label: 'Photos' }, { label: 'Selfie' }, { label: 'Consent' }]} />
      {step === 0 && <SegmentedControl showLabel label="Which document will you use?" value={doc} onValueChange={(d) => setDoc(d as IdDoc)} options={[{ value: 'passport', label: 'Passport' }, { value: 'id-card', label: 'ID card' }, { value: 'driving-licence', label: 'Driving licence' }]} />}
      {step === 1 && <div className="aui-stack"><p>Photograph the {two ? 'front of your' : 'photo page of your'} {doc.replace('-', ' ')}.</p><CameraCapture facing="environment" label="Document front" onCapture={(b) => setFiles({ ...files, front: b })} />{two && files.front && <><p>Now the back.</p><CameraCapture facing="environment" label="Document back" onCapture={(b) => setFiles({ ...files, back: b })} /></>}</div>}
      {step === 2 && <div className="aui-stack"><p>Take a selfie so we can match it to your document. Remove glasses and face the light.</p><CameraCapture facing="user" label="Selfie" onCapture={(b) => setFiles({ ...files, selfie: b })} /></div>}
      {step === 3 && <div className="aui-stack"><p>Your photos go to {provider} to check they’re genuine and match. They’re deleted after {retention}.</p><Checkbox label={`I agree to share these photos with ${provider} for identity verification`} checked={ok} onCheckedChange={setOk} /></div>}
      <FormActions align="between">
        <Button variant="ghost" tone="neutral" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</Button>
        {step < 3 ? <Button disabled={(step === 1 && (!files.front || (two && !files.back))) || (step === 2 && !files.selfie)} onClick={() => setStep(step + 1)}>Continue</Button>
          : <Button disabled={!ok} loading={busy} onClick={async () => { setBusy(true); try { await onSubmit({ doc, front: files.front!, back: files.back, selfie: files.selfie! }); } finally { setBusy(false); } }}>Submit for verification</Button>}
      </FormActions>
    </section>
  );
}
export interface RubricCriterion { id: string; label: string; descriptors: string[] }
/** A performance review against your rubric: a rating per criterion (with what each level means), strengths and growth notes, and status. */
export function PerformanceReviewCard({ employee, role, period, rubric, scores, onScore, strengths, growth, onNotes, status, onSubmit, readOnly }: { employee: string; role?: string; period: string; rubric: RubricCriterion[]; scores: Record<string, number>; onScore?: (id: string, v: number) => void; strengths: string; growth: string; onNotes?: (k: 'strengths' | 'growth', v: string) => void; status: 'draft' | 'submitted' | 'acknowledged'; onSubmit?: () => void; readOnly?: boolean }) {
  const done = rubric.filter((c) => scores[c.id]).length;
  const avg = done ? rubric.reduce((a, c) => a + (scores[c.id] ?? 0), 0) / done : 0;
  const ro = readOnly || status !== 'draft';
  return (
    <Card className="aui-review" pad="md">
      <header className="aui-review__head"><Avatar name={employee} /><div><h3>{employee}</h3><p className="aui-muted">{role ? `${role} · ` : ''}{period}</p></div><StatusBadge status={status === 'draft' ? 'draft' : status === 'submitted' ? 'pending' : 'success'}>{status === 'draft' ? 'Draft' : status === 'submitted' ? 'Submitted' : 'Acknowledged'}</StatusBadge></header>
      <ul className="aui-review__rubric">{rubric.map((c) => (
        <li key={c.id}><RatingInput label={c.label} max={c.descriptors.length} labels={c.descriptors} value={scores[c.id] ?? 0} onValueChange={(v) => onScore?.(c.id, v)} readOnly={ro} size={20} />{scores[c.id] ? <p className="aui-muted">{c.descriptors[scores[c.id] - 1]}</p> : !ro && <p className="aui-muted">Not rated yet</p>}</li>
      ))}</ul>
      <p className="aui-review__overall">Overall <strong className="aui-num">{done ? avg.toFixed(1) : '—'}</strong> <span className="aui-muted">({done} of {rubric.length} rated)</span></p>
      <Textarea label="Strengths" value={strengths} onChange={(e) => onNotes?.('strengths', e.target.value)} readOnly={ro} rows={2} autoGrow />
      <Textarea label="Areas to grow" value={growth} onChange={(e) => onNotes?.('growth', e.target.value)} readOnly={ro} rows={2} autoGrow />
      {!ro && onSubmit && <FormActions><Button disabled={done < rubric.length} onClick={onSubmit}>{done < rubric.length ? `Rate ${rubric.length - done} more to submit` : 'Submit review'}</Button></FormActions>}
    </Card>
  );
}

