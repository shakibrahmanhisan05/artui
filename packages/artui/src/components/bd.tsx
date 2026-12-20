'use client';
/**
 * Bangladesh components (ENHANCE-ARTUI §3): BDPhoneField, BDAddressFields, DeliveryZonePicker, MobileWalletPicker,
 * CODNotice and the CashOnDeliveryCheckout recipe. Bangla and English strings are built in (`locale`), numbers go through
 * core/format (`digits`), and nothing here ships a third-party brand mark: wallet names, numbers and logos are passed in by the app.
 */
import { forwardRef, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { cx, useControllable } from '../react/hooks';
import { useAnnounce } from '../react/theme';
import * as G from '../react/glyphs';
import { BD_PHONE_PATTERN, BD_STRINGS, fill, formatBDPhone, formatEta, normalizeBDPhone, type BDLocale, type BDStrings } from '../core/bd';
import { formatBDT, formatNumber, localizeDigits, parseBanglaDigits, type DigitSet, type Grouping } from '../core/format';
import { Button } from './buttons';
import { Fieldset, FormRow, NativeSelect, RadioCardGroup, TextField, type Option } from './forms';
import { BD_DIVISIONS, districtsOf, geoName, upazilasOf, BD_DISTRICTS, BD_UPAZILAS } from './bd-geo';

/** Props shared by every Bangladesh component. */
export interface BDLocaleProps {
  /** Built-in strings and the default digit set. Default `en`. */
  locale?: BDLocale;
  /** Digit set for numbers the component prints. Default: Bangla digits when `locale` is `bn`, Latin otherwise. */
  digits?: DigitSet;
}
const useBD = (locale: BDLocale = 'en', digits?: DigitSet): { s: BDStrings; digits: DigitSet; locale: BDLocale } => ({ s: BD_STRINGS[locale], digits: digits ?? (locale === 'bn' ? 'bn' : 'latin'), locale });

// ── BDPhoneField ───────────────────────────────────────────────────────────

export interface BDPhoneInfo {
  /** The national 11-digit form (`01700000000`) when the input could be normalised, else the digits typed. */
  normalized: string;
  valid: boolean;
}
export interface BDPhoneFieldProps extends BDLocaleProps {
  label?: ReactNode;
  /** Replaces the default operator-neutral hint. */
  hint?: ReactNode;
  /** An error from outside (for example the server). Shown instead of the built-in message. */
  error?: ReactNode;
  /** What the person typed (controlled). */
  value?: string;
  defaultValue?: string;
  /** Called with the text as typed and its normalised form. */
  onValueChange?: (value: string, info: BDPhoneInfo) => void;
  /** Mark the field required: an empty value is then an error once the person leaves the field. */
  required?: boolean;
  /** When the built-in error appears. Default `blur`. */
  validateOn?: 'blur' | 'change';
  /** On blur, rewrite a valid number as `01700 000000` in the chosen digit set. Default true. */
  formatOnBlur?: boolean;
  /** Form field name. The submitted value is the normalised number, whatever was typed. */
  name?: string;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  id?: string;
  placeholder?: string;
  hideLabel?: boolean;
  /** Override the built-in messages. */
  messages?: { required?: ReactNode; invalid?: ReactNode };
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
}

/**
 * Bangladeshi mobile number field. Accepts +880, 880, spaces, hyphens and Bangla digits, validates `^01[3-9]\d{8}$`
 * and shows the S-37 message when it does not match. The hint is operator-neutral: it never names a mobile operator.
 */
export const BDPhoneField = forwardRef<HTMLInputElement, BDPhoneFieldProps>(function BDPhoneField(
  { locale = 'en', digits, label, hint, error, value, defaultValue, onValueChange, required, validateOn = 'blur', formatOnBlur = true, name, disabled, size, id, placeholder, hideLabel, messages, onBlur }, ref) {
  const { s, digits: dg } = useBD(locale, digits);
  const [raw, setRaw] = useControllable(value, defaultValue ?? '', (v) => onValueChange?.(v, info(v)));
  const [touched, setTouched] = useState(false);
  const info = (v: string): BDPhoneInfo => { const normalized = normalizeBDPhone(v); return { normalized, valid: BD_PHONE_PATTERN.test(normalized) }; };
  const { normalized, valid } = info(raw);
  const typed = raw.trim() !== '';
  const show = touched || validateOn === 'change';
  const builtIn = show && !valid ? (typed ? (messages?.invalid ?? s.phoneError) : required ? (messages?.required ?? s.required) : undefined) : undefined;
  return (
    <div className="aui-bd aui-bd-phone" lang={locale}>
      <TextField
        ref={ref} id={id} type="tel" inputMode="tel" autoComplete="tel-national" spellCheck={false} dir="ltr" maxLength={24}
        label={<>{label ?? s.phoneLabel}{required && <span aria-hidden="true"> *</span>}</>} hideLabel={hideLabel}
        hint={hint ?? s.phoneHint} error={error ?? builtIn} aria-required={required || undefined} disabled={disabled} size={size}
        placeholder={placeholder ?? localizeDigits(s.phonePlaceholder, dg)}
        value={raw}
        onChange={(e) => { setRaw(e.target.value); }}
        onBlur={(e) => { setTouched(true); if (formatOnBlur && valid) { const f = formatBDPhone(normalized, { digits: dg }); if (f !== raw) setRaw(f); } onBlur?.(e); }}
      />
      {name && <input type="hidden" name={name} value={normalized} />}
    </div>
  );
});

// ── BDAddressFields ────────────────────────────────────────────────────────

export interface BDAddressValue {
  /** Division code (see BD_DIVISIONS). */
  division: string;
  /** District code (see BD_DISTRICTS). */
  district: string;
  /** Upazila code (see BD_UPAZILAS), or free text when `upazila="text"`. */
  upazila: string;
  /** House, road and area. */
  line: string;
}
export const EMPTY_BD_ADDRESS: BDAddressValue = { division: '', district: '', upazila: '', line: '' };

export interface BDAddressFieldsProps extends BDLocaleProps {
  legend?: ReactNode;
  value?: BDAddressValue;
  defaultValue?: BDAddressValue;
  onValueChange?: (value: BDAddressValue) => void;
  /** Error messages by field, for example from `validateBDAddress`. */
  errors?: Partial<Record<keyof BDAddressValue, ReactNode>>;
  /** `select` lists the upazilas of the chosen district; `text` shows a free-text field instead. Default `select`. */
  upazila?: 'select' | 'text';
  /** Mark division, district and address required (and upazila too when `requireUpazila`). Default true. */
  required?: boolean;
  requireUpazila?: boolean;
  /** Prefix for form field names: `shipping` gives `shipping.division`, `shipping.district`… */
  name?: string;
  disabled?: boolean;
  id?: string;
}

const byCode = (rows: readonly (readonly [string, string, string])[], code: string) => rows.find((r) => r[0] === code);

/** The address as one line in the chosen language: `House 12, Mirpur, Dhaka, Dhaka`. Names come from the bundled data. */
export function formatBDAddress(v: BDAddressValue, locale: BDLocale = 'en'): string {
  const up = byCode(BD_UPAZILAS, v.upazila);
  return [v.line.trim(), up ? geoName(up, locale) : v.upazila.trim(), (() => { const d = byCode(BD_DISTRICTS, v.district); return d ? geoName(d, locale) : ''; })(), (() => { const d = byCode(BD_DIVISIONS, v.division); return d ? geoName(d, locale) : ''; })()].filter(Boolean).join(', ');
}

/** Errors for an address: the required message on every empty required field. */
export function validateBDAddress(v: BDAddressValue, opts: { locale?: BDLocale; requireUpazila?: boolean } = {}): Partial<Record<keyof BDAddressValue, string>> {
  const s = BD_STRINGS[opts.locale ?? 'en'];
  const e: Partial<Record<keyof BDAddressValue, string>> = {};
  if (!v.division) e.division = s.required;
  if (!v.district) e.district = s.required;
  if (opts.requireUpazila && !v.upazila.trim()) e.upazila = s.required;
  if (!v.line.trim()) e.line = s.required;
  return e;
}

/**
 * Division → district → upazila cascading selects plus a free-text address line. The data (8 divisions, 64 districts, 495
 * upazilas) is bundled from an MIT-licensed dataset (see docs/BANGLA.md); choosing a division clears the district and upazila.
 */
export function BDAddressFields({ locale = 'en', digits, legend, value, defaultValue, onValueChange, errors = {}, upazila = 'select', required = true, requireUpazila = false, name, disabled, id }: BDAddressFieldsProps) {
  const { s } = useBD(locale, digits);
  const [v, setV] = useControllable(value, defaultValue ?? EMPTY_BD_ADDRESS, onValueChange);
  const auto = useId().replace(/[^a-zA-Z0-9]/g, '');
  const base = id ?? 'bda' + auto;
  const divisions = useMemo(() => BD_DIVISIONS.map((r): Option => ({ value: r[0], label: geoName(r, locale) })), [locale]);
  const districts = useMemo(() => (v.division ? districtsOf(v.division) : []).map((r): Option => ({ value: r[0], label: geoName(r, locale) })), [v.division, locale]);
  const upazilas = useMemo(() => (v.district ? upazilasOf(v.district) : []).map((r): Option => ({ value: r[0], label: geoName(r, locale) })), [v.district, locale]);
  const nm = (k: keyof BDAddressValue) => (name ? `${name}.${k}` : undefined);
  const mark = (on: boolean) => on && <span aria-hidden="true"> *</span>;
  return (
    <Fieldset legend={legend ?? s.addressLegend} className="aui-bd aui-bd-address" lang={locale} disabled={disabled}>
      <FormRow>
        <NativeSelect id={`${base}-division`} name={nm('division')} label={<>{s.division}{mark(required)}</>} aria-required={required || undefined} autoComplete="address-level1"
          placeholder={s.chooseDivision} options={divisions} value={v.division} error={errors.division}
          onChange={(e) => setV({ ...v, division: e.target.value, district: '', upazila: upazila === 'select' ? '' : v.upazila })} />
        <NativeSelect id={`${base}-district`} name={nm('district')} label={<>{s.district}{mark(required)}</>} aria-required={required || undefined} autoComplete="address-level2"
          placeholder={v.division ? s.chooseDistrict : s.divisionFirst} options={districts} value={v.district} disabled={!v.division} error={errors.district}
          onChange={(e) => setV({ ...v, district: e.target.value, upazila: upazila === 'select' ? '' : v.upazila })} />
        {upazila === 'select'
          ? <NativeSelect id={`${base}-upazila`} name={nm('upazila')} label={<>{s.upazila}{mark(requireUpazila)}{!requireUpazila && <span className="aui-field__opt"> {s.optional}</span>}</>} aria-required={requireUpazila || undefined} autoComplete="address-level3"
              placeholder={v.district ? s.chooseUpazila : s.districtFirst} options={upazilas} value={v.upazila} disabled={!v.district} error={errors.upazila}
              onChange={(e) => setV({ ...v, upazila: e.target.value })} />
          : <TextField id={`${base}-upazila`} name={nm('upazila')} label={<>{s.upazila}{mark(requireUpazila)}{!requireUpazila && <span className="aui-field__opt"> {s.optional}</span>}</>} autoComplete="address-level3" aria-required={requireUpazila || undefined}
              value={v.upazila} error={errors.upazila} onChange={(e) => setV({ ...v, upazila: e.target.value })} />}
      </FormRow>
      <TextField id={`${base}-line`} name={nm('line')} label={<>{s.line}{mark(required)}</>} aria-required={required || undefined} autoComplete="address-line1" placeholder={s.linePlaceholder}
        value={v.line} error={errors.line} onChange={(e) => setV({ ...v, line: e.target.value })} />
    </Fieldset>
  );
}

// ── DeliveryZonePicker ─────────────────────────────────────────────────────

export interface DeliveryZone {
  id: string;
  /** Short name, for example "Inside Dhaka". */
  label: ReactNode;
  description?: ReactNode;
  /** Delivery fee in taka. Zero prints "Free". Leave it out to show no fee. */
  fee?: number;
  /** Arrival time: ready-made text, or a range that is written in the chosen digit set. */
  eta?: string | { min: number; max?: number; unit?: 'hour' | 'day' };
  disabled?: boolean;
}
export interface DeliveryZonePickerProps extends BDLocaleProps {
  /** The zones, fees and times: all data comes from the app, none is built in. */
  zones: DeliveryZone[];
  legend?: ReactNode;
  value?: string;
  defaultValue?: string;
  onValueChange?: (zoneId: string, zone: DeliveryZone) => void;
  hint?: ReactNode;
  error?: ReactNode;
  /** Hide the legend visually (it stays the group's accessible name). */
  hideLegend?: boolean;
  /** Number of card columns. */
  columns?: number;
  name?: string;
  /** Currency symbol, or `false` for none. Default ৳. */
  symbol?: string | false;
  grouping?: Grouping;
}

function zoneFeeText(z: DeliveryZone, s: BDStrings, digits: DigitSet, symbol: string | false | undefined, grouping: Grouping | undefined): string | undefined {
  if (z.fee === undefined) return undefined;
  return z.fee === 0 ? s.zoneFree : formatBDT(z.fee, { digits, symbol, grouping });
}
function zoneEtaText(z: DeliveryZone, s: BDStrings, locale: BDLocale, digits: DigitSet): string | undefined {
  if (!z.eta) return undefined;
  return typeof z.eta === 'string' ? z.eta : fill(s.zoneEta, { eta: formatEta(z.eta, locale, digits) });
}

/** Radio cards for choosing a delivery area, each with its fee and arrival time. Native radios in a fieldset: arrows move, Space selects. */
export function DeliveryZonePicker({ locale = 'en', digits, zones, legend, value, defaultValue, onValueChange, hint, error, hideLegend, columns, name, symbol, grouping }: DeliveryZonePickerProps) {
  const { s, digits: dg } = useBD(locale, digits);
  const options = zones.map((z): Option => {
    const eta = zoneEtaText(z, s, locale, dg);
    const fee = zoneFeeText(z, s, dg, symbol, grouping);
    return {
      value: z.id, label: z.label, disabled: z.disabled,
      description: z.description || eta ? <>{z.description}{z.description && eta ? ' · ' : ''}{eta}</> : undefined,
      meta: fee !== undefined ? <><span className="aui-vh">{s.zoneFee}: </span>{fee}</> : undefined,
    };
  });
  if (!zones.length) return <p className="aui-bd aui-muted" lang={locale}>{s.zoneEmpty}</p>;
  return (
    <div className="aui-bd aui-bd-zones" lang={locale}>
      <RadioCardGroup legend={legend ?? s.zoneLegend} options={options} value={value} defaultValue={defaultValue} name={name} columns={columns} hint={hint} error={error} hideLegend={hideLegend}
        onValueChange={(id) => { const z = zones.find((x) => x.id === id); if (z) onValueChange?.(id, z); }} />
    </div>
  );
}

// ── MobileWalletPicker ─────────────────────────────────────────────────────

export interface MobileWallet {
  id: string;
  /** Plain-text name, passed in by the app. The package ships no wallet names or marks. */
  name: string;
  /** Optional logo the app supplies (an `<img>` or SVG). Decorative: the name is the label. */
  logo?: ReactNode;
  /** The number to send money to. Printed in the chosen digit set; the copy button copies it with Latin digits. */
  number?: string;
  /** One line under the name, for example the account type. */
  note?: ReactNode;
  disabled?: boolean;
}
export interface MobileWalletPickerProps extends BDLocaleProps {
  wallets: MobileWallet[];
  legend?: ReactNode;
  /** The chosen wallet id. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (walletId: string, wallet: MobileWallet) => void;
  /** The transaction ID the person typed. */
  trxId?: string;
  defaultTrxId?: string;
  onTrxIdChange?: (trxId: string) => void;
  /** Amount to send, in taka. Printed with `formatBDT`. */
  amount?: number;
  /** Replace the three default "how to pay" steps. */
  steps?: ReactNode[];
  /** Accepted transaction ID shape. Default: 6–24 letters or digits. Wallets differ, so the default is deliberately loose. */
  trxPattern?: RegExp;
  /** Hide the transaction ID field (for flows that confirm payment elsewhere). */
  hideTrxField?: boolean;
  /** Error for the wallet choice. */
  error?: ReactNode;
  /** Error for the transaction ID. Built in when the field is left invalid. */
  trxError?: ReactNode;
  required?: boolean;
  name?: string;
  symbol?: string | false;
  grouping?: Grouping;
}
const TRX_DEFAULT = /^[A-Za-z0-9]{6,24}$/;

/** Brand-neutral mobile wallet list with "send money, then enter the transaction ID" instructions and a TrxID field. */
export function MobileWalletPicker({ locale = 'en', digits, wallets, legend, value, defaultValue, onValueChange, trxId, defaultTrxId, onTrxIdChange, amount, steps, trxPattern = TRX_DEFAULT, hideTrxField, error, trxError, required, name, symbol, grouping }: MobileWalletPickerProps) {
  const { s, digits: dg } = useBD(locale, digits);
  const [chosen, setChosen] = useControllable(value, defaultValue ?? '', (id) => { const w = wallets.find((x) => x.id === id); if (w) onValueChange?.(id, w); });
  const [trx, setTrx] = useControllable(trxId, defaultTrxId ?? '', onTrxIdChange);
  const [touched, setTouched] = useState(false);
  const [copied, setCopied] = useState(false);
  const announce = useAnnounce();
  const panelId = useId();
  const wallet = wallets.find((w) => w.id === chosen);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const lines = steps ?? [s.walletStep1, s.walletStep2, s.walletStep3];
  const trxBad = touched && (required || trx !== '') && !trxPattern.test(trx);
  const options = wallets.map((w): Option => ({ value: w.id, label: w.name, description: w.note, disabled: w.disabled, icon: w.logo }));
  const copy = async () => {
    if (!wallet?.number) return;
    const text = parseBanglaDigits(wallet.number);
    try { await navigator.clipboard.writeText(text); } catch { /* clipboard unavailable: the number stays visible and selectable */ }
    setCopied(true); announce(s.walletCopied); clearTimeout(timer.current); timer.current = setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="aui-bd aui-bd-wallets" lang={locale}>
      <RadioCardGroup legend={legend ?? s.walletLegend} options={options} value={chosen} name={name} error={error}
        onValueChange={(id) => { setChosen(id); const w = wallets.find((x) => x.id === id); if (w) announce(fill(s.walletSelected, { name: w.name })); }} />
      <div id={panelId} className="aui-bd-wallets__panel" data-open={wallet ? '' : undefined} hidden={!wallet}>
        {wallet && (
          <>
            <h4 className="aui-bd-wallets__title">{s.walletSteps}</h4>
            <ol className="aui-bd-wallets__steps">{lines.map((l, i) => <li key={i}>{l}</li>)}</ol>
            {(wallet.number || amount !== undefined) && (
              <dl className="aui-bd-wallets__facts">
                {wallet.number && (
                  <div><dt>{s.walletNumber}</dt><dd><bdi className="aui-num aui-bd-wallets__number" dir="ltr">{localizeDigits(wallet.number, dg)}</bdi>
                    <button type="button" className="aui-bd-wallets__copy" onClick={copy} data-copied={copied || undefined} aria-label={`${s.walletCopy}: ${wallet.name}`}>
                      {copied ? <G.Check size={14} /> : <G.Copy size={14} />}<span>{copied ? s.walletCopied : s.walletCopy}</span>
                    </button></dd></div>
                )}
                {amount !== undefined && <div><dt>{s.walletAmount}</dt><dd className="aui-num">{formatBDT(amount, { digits: dg, symbol, grouping })}</dd></div>}
              </dl>
            )}
            {!hideTrxField && (
              <TextField label={<>{s.trxLabel}{required && <span aria-hidden="true"> *</span>}</>} hint={s.trxHint} error={trxError ?? (trxBad ? s.trxError : undefined)} aria-required={required || undefined}
                name={name ? `${name}.trxId` : undefined} autoComplete="off" spellCheck={false} autoCapitalize="characters" dir="ltr" maxLength={32}
                value={trx} onChange={(e) => setTrx(parseBanglaDigits(e.target.value).replace(/\s+/g, ''))} onBlur={() => setTouched(true)} />
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ── CODNotice ──────────────────────────────────────────────────────────────

const CashGlyph = () => <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="6.5" width="18" height="11" rx="2" /><circle cx="12" cy="12" r="2.6" /><path d="M6.5 10v.01M17.5 14v.01" /></svg>;
const PhoneGlyph = () => <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M6.6 3.5h2.8l1.5 4-1.9 1.3a10 10 0 0 0 5.2 5.2l1.3-1.9 4 1.5v2.8a1.9 1.9 0 0 1-2 1.9A14.7 14.7 0 0 1 4.7 5.5a1.9 1.9 0 0 1 1.9-2z" /></svg>;

export interface CODNoticeProps extends BDLocaleProps {
  /** Amount to pay on delivery, in taka. */
  amount?: number;
  title?: ReactNode;
  /** Replaces the default one-line explanation. */
  children?: ReactNode;
  /** Show the "we will call to confirm" line. Default true. */
  showCall?: boolean;
  symbol?: string | false;
  grouping?: Grouping;
  className?: string;
}
/** A calm notice for cash-on-delivery orders: pay in cash on arrival, and we call first. A static note, not a live alert. */
export function CODNotice({ locale = 'en', digits, amount, title, children, showCall = true, symbol, grouping, className }: CODNoticeProps) {
  const { s, digits: dg } = useBD(locale, digits);
  const id = useId();
  return (
    <aside className={cx('aui-bd aui-codnotice', className)} lang={locale} role="note" aria-labelledby={id + 't'}>
      <span className="aui-codnotice__icon" aria-hidden="true"><CashGlyph /></span>
      <div className="aui-codnotice__body">
        <p id={id + 't'} className="aui-codnotice__title">{title ?? s.codTitle}</p>
        <p className="aui-codnotice__text">{children ?? s.codBody}{amount !== undefined && <> {fill(s.codAmount, { amount: formatBDT(amount, { digits: dg, symbol, grouping }) })}</>}</p>
        {showCall && <p className="aui-codnotice__call"><PhoneGlyph /><span>{s.codCall}</span></p>}
      </div>
    </aside>
  );
}

// ── CashOnDeliveryCheckout ─────────────────────────────────────────────────

export interface CODItem {
  id: string;
  name: string;
  qty: number;
  /** Unit price in taka. */
  price: number;
  /** A small picture or placeholder. Decorative. */
  image?: ReactNode;
  /** Size, colour… */
  variant?: string;
}
export interface CODOrder {
  items: CODItem[];
  zoneId: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  name: string;
  /** National 11-digit number. */
  phone: string;
  address: BDAddressValue;
}
export interface CODCheckoutDraft { zoneId: string; name: string; phone: string; address: BDAddressValue }
export interface CashOnDeliveryCheckoutProps extends BDLocaleProps {
  items: CODItem[];
  /** Delivery areas with their fees. Every fee comes from here. */
  zones: DeliveryZone[];
  /** Called when the person confirms. The button shows a busy state until a returned promise settles; a rejection keeps the form open. */
  onPlaceOrder: (order: CODOrder) => void | Promise<void>;
  /** Current step, 0–3 (summary, delivery area, contact, confirm). Uncontrolled when omitted. */
  step?: number;
  defaultStep?: number;
  onStepChange?: (step: number) => void;
  defaultValue?: Partial<CODCheckoutDraft>;
  title?: ReactNode;
  symbol?: string | false;
  grouping?: Grouping;
  /** Upazila becomes required. Default false. */
  requireUpazila?: boolean;
}

/**
 * Cash-on-delivery checkout in four steps: order summary → delivery area → contact and address → confirm, then a
 * "we will call to confirm" message. Nothing is charged online. Focus moves to the step heading on every step change.
 */
export function CashOnDeliveryCheckout({ locale = 'en', digits, items, zones, onPlaceOrder, step, defaultStep = 0, onStepChange, defaultValue, title, symbol, grouping, requireUpazila = false }: CashOnDeliveryCheckoutProps) {
  const { s, digits: dg } = useBD(locale, digits);
  const [cur, setCur] = useControllable(step, defaultStep, onStepChange);
  const [zoneId, setZoneId] = useState(defaultValue?.zoneId ?? '');
  const [name, setName] = useState(defaultValue?.name ?? '');
  const [phone, setPhone] = useState(defaultValue?.phone ?? '');
  const [address, setAddress] = useState<BDAddressValue>(defaultValue?.address ?? EMPTY_BD_ADDRESS);
  const [errors, setErrors] = useState<{ zone?: string; name?: string; phone?: string; address?: Partial<Record<keyof BDAddressValue, string>> }>({});
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [placed, setPlaced] = useState<CODOrder | null>(null);
  const head = useRef<HTMLHeadingElement>(null);
  const root = useRef<HTMLElement>(null);
  const first = useRef(true);
  const announce = useAnnounce();
  const id = useId();

  const zone = zones.find((z) => z.id === zoneId);
  const subtotal = items.reduce((t, i) => t + i.qty * i.price, 0);
  const fee = zone?.fee ?? 0;
  const total = subtotal + fee;
  const money = (n: number) => formatBDT(n, { digits: dg, symbol, grouping });
  const stepNames = [s.stepSummary, s.stepZone, s.stepContact, s.stepConfirm];

  // Focus the step heading after a step change (not on first render) so keyboard and screen-reader users land on the new content.
  useEffect(() => { if (first.current) { first.current = false; return; } head.current?.focus(); }, [cur, placed]);

  const phoneNorm = normalizeBDPhone(phone);
  const validate = (at: number) => {
    const e: typeof errors = {};
    if (at === 1 && !zoneId) e.zone = s.zoneRequired;
    if (at === 2) {
      if (name.trim().length < 2) e.name = s.required;
      if (!phone.trim()) e.phone = s.required; else if (!BD_PHONE_PATTERN.test(phoneNorm)) e.phone = s.phoneError;
      const a = validateBDAddress(address, { locale, requireUpazila }); if (Object.keys(a).length) e.address = a;
    }
    setErrors(e);
    const bad = Object.keys(e).length > 0;
    if (bad) { announce(s.fixFields, 'assertive'); setTimeout(() => root.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(), 0); }
    return !bad;
  };
  const go = (to: number) => { setFailed(false); setCur(Math.max(0, Math.min(3, to))); };
  const next = () => { if (validate(cur)) go(cur + 1); };
  const place = async () => {
    const order: CODOrder = { items, zoneId, subtotal, deliveryFee: fee, total, name: name.trim(), phone: phoneNorm, address };
    setBusy(true); setFailed(false);
    try { await onPlaceOrder(order); setPlaced(order); announce(fill(s.placedBody, { phone: formatBDPhone(phoneNorm, { digits: dg }) })); }
    catch { setFailed(true); }
    finally { setBusy(false); }
  };

  const totals = (
    <dl className="aui-codcheckout__totals">
      <div><dt>{s.subtotal}</dt><dd className="aui-num">{money(subtotal)}</dd></div>
      <div><dt>{s.delivery}</dt><dd className="aui-num">{zone ? (fee === 0 ? s.zoneFree : money(fee)) : '—'}</dd></div>
      <div className="aui-codcheckout__grand"><dt>{s.total}</dt><dd className="aui-num">{money(total)}</dd></div>
    </dl>
  );

  if (placed) {
    return (
      <section className="aui-bd aui-codcheckout" lang={locale} aria-labelledby={id + 'h'} data-state="placed">
        <div className="aui-codcheckout__done">
          <span className="aui-codcheckout__tick" aria-hidden="true"><G.Check size={22} /></span>
          <h3 id={id + 'h'} ref={head} tabIndex={-1} className="aui-codcheckout__heading">{s.placedTitle}</h3>
          <p role="status">{fill(s.placedBody, { phone: formatBDPhone(placed.phone, { digits: dg }) })}</p>
          <p className="aui-muted">{s.payOnDelivery}: <span className="aui-num">{money(placed.total)}</span></p>
        </div>
      </section>
    );
  }

  return (
    <section ref={root} className="aui-bd aui-codcheckout" lang={locale} aria-label={s.checkoutLabel} data-step={cur}>
      {title && <h2 className="aui-codcheckout__title">{title}</h2>}
      <ol className="aui-codcheckout__steps" aria-label={s.stepWord}>
        {stepNames.map((n, i) => (
          <li key={n} data-state={i < cur ? 'done' : i === cur ? 'current' : 'todo'} aria-current={i === cur ? 'step' : undefined}>
            <span className="aui-codcheckout__marker" aria-hidden="true">{i < cur ? <G.Check size={12} /> : localizeDigits(i + 1, dg)}</span>
            <span className="aui-codcheckout__stepname">{n}</span>
          </li>
        ))}
      </ol>
      <p className="aui-codcheckout__count aui-label">{s.stepWord} {localizeDigits(cur + 1, dg)} {s.of} {localizeDigits(4, dg)}</p>

      <div className="aui-codcheckout__panel" key={cur}>
        <h3 id={id + 'h'} ref={head} tabIndex={-1} className="aui-codcheckout__heading">{[s.summaryTitle, s.zoneLegend, s.contactLegend, s.confirmTitle][cur]}</h3>

        {cur === 0 && (
          <>
            <ul className="aui-codcheckout__items">
              {items.map((i) => (
                <li key={i.id}>
                  {i.image && <span className="aui-codcheckout__img" aria-hidden="true">{i.image}</span>}
                  <span className="aui-codcheckout__itemname">{i.name}{i.variant && <span className="aui-muted"> · {i.variant}</span>}<span className="aui-muted aui-codcheckout__qty"> × {formatNumber(i.qty, { digits: dg })}</span></span>
                  <span className="aui-num">{money(i.qty * i.price)}</span>
                </li>
              ))}
            </ul>
            {totals}
          </>
        )}

        {cur === 1 && (
          <>
            <DeliveryZonePicker locale={locale} digits={dg} zones={zones} value={zoneId} legend={s.zoneLegend} hideLegend symbol={symbol} grouping={grouping} error={errors.zone}
              onValueChange={(z) => { setZoneId(z); setErrors((e) => ({ ...e, zone: undefined })); }} />
            {totals}
          </>
        )}

        {cur === 2 && (
          <div className="aui-codcheckout__contact">
            <TextField label={<>{s.name}<span aria-hidden="true"> *</span></>} aria-required autoComplete="name" value={name} error={errors.name} onChange={(e) => setName(e.target.value)} />
            <BDPhoneField locale={locale} digits={dg} required value={phone} onValueChange={(v) => setPhone(v)} error={errors.phone} />
            <BDAddressFields locale={locale} digits={dg} value={address} onValueChange={setAddress} errors={errors.address} requireUpazila={requireUpazila} />
          </div>
        )}

        {cur === 3 && (
          <>
            <p className="aui-muted">{s.confirmLead}</p>
            <dl className="aui-codcheckout__review">
              <div><dt>{s.stepZone}</dt><dd>{zone?.label}{zone && <span className="aui-muted"> · {zone.fee === undefined ? '' : zone.fee === 0 ? s.zoneFree : money(zone.fee)}</span>}</dd></div>
              <div><dt>{s.contactSection}</dt><dd>{name} · <bdi dir="ltr" className="aui-num">{formatBDPhone(phoneNorm, { digits: dg })}</bdi></dd></div>
              <div><dt>{s.deliverTo}</dt><dd>{formatBDAddress(address, locale)}</dd></div>
            </dl>
            {totals}
            <CODNotice locale={locale} digits={dg} amount={total} symbol={symbol} grouping={grouping} />
            {failed && <p className="aui-field__error" role="alert"><G.ErrorCircle size={14} />{s.placeFailed}</p>}
          </>
        )}
      </div>

      <div className="aui-codcheckout__actions">
        {cur > 0 && <Button variant="outline" tone="neutral" onClick={() => go(cur - 1)} disabled={busy}>{s.back}</Button>}
        {cur < 3
          ? <Button onClick={next}>{s.next}</Button>
          : <Button onClick={place} loading={busy}>{busy ? s.placing : s.place}</Button>}
      </div>
    </section>
  );
}
