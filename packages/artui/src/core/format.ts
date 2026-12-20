/**
 * Number, money and date formatting with Bangla digits (০–৯) and South Asian (lakh/crore) grouping.
 *
 * One helper for the whole package: every Bangladesh component renders its numbers through `formatNumber`, `formatBDT`
 * or `formatDate`, so the digit set is decided in one place. Hand-written (no `Intl` number formatting) so the output is
 * identical in every browser and in Node, whatever ICU data is installed.
 *
 * Import path: `@tarunno/artui/core/format` (also re-exported from the package root).
 */

/** Which digit set to print: `latin` 0–9 or `bn` ০–৯. */
export type DigitSet = 'latin' | 'bn';
/** `western` groups by thousands (1,500,000); `south-asian` by lakh and crore (15,00,000); `none` prints no separators. */
export type Grouping = 'western' | 'south-asian' | 'none';

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';

/** Replace every Latin digit with its Bangla equivalent. Other characters are left alone. */
export function toBanglaDigits(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => BN_DIGITS[+d]);
}

/**
 * Replace every Bangla digit (০–৯) with its Latin equivalent, so user input such as "০১৭০০০০০০০০০" can be validated
 * and stored as "01700000000". Other characters are left alone.
 */
export function parseBanglaDigits(input: string): string {
  return String(input).replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
}

/** Print digits in the chosen set. Latin input is converted when `digits` is `bn`; Bangla input is converted when it is `latin`. */
export function localizeDigits(input: string | number, digits: DigitSet = 'latin'): string {
  const s = String(input);
  return digits === 'bn' ? toBanglaDigits(s) : parseBanglaDigits(s);
}

export interface FormatNumberOptions {
  /** Digit set. Default `latin`. */
  digits?: DigitSet;
  /** Default `western`. */
  grouping?: Grouping;
  /** Default 0. */
  minimumFractionDigits?: number;
  /** Default 3 (trailing zeros beyond `minimumFractionDigits` are dropped). */
  maximumFractionDigits?: number;
}

/** Insert group separators into a string of integer digits. */
export function groupDigits(integer: string, grouping: Grouping = 'western'): string {
  if (grouping === 'none' || integer.length <= 3) return integer;
  if (grouping === 'western') return integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  // south-asian: the last three digits, then pairs (1,50,00,000).
  const head = integer.slice(0, -3), tail = integer.slice(-3);
  return head.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + tail;
}

/** Round to `max` decimals with a decimal string (no float artefacts for ordinary prices), then keep at least `min`. */
function toFixedTrim(abs: number, min: number, max: number): { int: string; frac: string } {
  // Number.prototype.toFixed switches to exponent notation at 1e21; money never gets there, but never print "1e+21".
  const fixed = abs >= 1e21 ? BigInt(Math.round(abs)).toString() : abs.toFixed(Math.min(100, max));
  const [int, f = ''] = fixed.split('.');
  let frac = f;
  while (frac.length > min && frac.endsWith('0')) frac = frac.slice(0, -1);
  return { int, frac };
}

/**
 * `formatNumber(1500000, { grouping: 'south-asian', digits: 'bn' })` → `১৫,০০,০০০`.
 * NaN and infinite values print an em dash rather than "NaN".
 */
export function formatNumber(n: number, opts: FormatNumberOptions = {}): string {
  const { digits = 'latin', grouping = 'western', minimumFractionDigits = 0, maximumFractionDigits = 3 } = opts;
  if (!Number.isFinite(n)) return '—';
  const min = Math.max(0, minimumFractionDigits), max = Math.max(min, maximumFractionDigits);
  const { int, frac } = toFixedTrim(Math.abs(n), min, max);
  const body = groupDigits(int, grouping) + (frac ? '.' + frac : '');
  const negative = n < 0 && /[1-9]/.test(int + frac);
  return localizeDigits((negative ? '-' : '') + body, digits);
}

export interface FormatBDTOptions extends Omit<FormatNumberOptions, 'maximumFractionDigits'> {
  /** The currency symbol, or `false` for the bare number. Default `৳`. */
  symbol?: string | false;
  /** Default 2 (so ৳1,500.50 keeps its paisa and ৳1,500 stays whole). */
  maximumFractionDigits?: number;
}

/**
 * Bangladeshi taka. South Asian grouping is the default because that is how Bangladeshi readers write money:
 * `formatBDT(150000)` → `৳1,50,000`; `formatBDT(150000, { digits: 'bn' })` → `৳১,৫০,০০০`;
 * `formatBDT(150000, { grouping: 'western' })` → `৳150,000`.
 */
export function formatBDT(n: number, opts: FormatBDTOptions = {}): string {
  const { symbol = '৳', grouping = 'south-asian', maximumFractionDigits = 2, ...rest } = opts;
  const num = formatNumber(n, { ...rest, grouping, maximumFractionDigits });
  if (num === '—') return num;
  const neg = num.startsWith('-');
  return (neg ? '-' : '') + (symbol || '') + (neg ? num.slice(1) : num);
}

export interface FormatDateOptions {
  digits?: DigitSet;
  /** BCP 47 tag for month names. Default `en` (or `bn` when `digits` is `bn`). */
  locale?: string;
  /** Default `Asia/Dhaka`. */
  timeZone?: string;
  /** Default `{ day: 'numeric', month: 'long', year: 'numeric' }`. */
  format?: Intl.DateTimeFormatOptions;
}

/**
 * Gregorian date with the chosen digit set: `formatDate(d, { digits: 'bn', locale: 'bn' })` → `২২ ডিসেম্বর ২০২৬`.
 * The Bengali calendar (বঙ্গাব্দ) is out of scope for 1.0 (ENHANCE-ARTUI §3, POST).
 */
export function formatDate(date: Date | number | string, opts: FormatDateOptions = {}): string {
  const { digits = 'latin', timeZone = 'Asia/Dhaka', format = { day: 'numeric', month: 'long', year: 'numeric' } } = opts;
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '—';
  const locale = opts.locale ?? (digits === 'bn' ? 'bn' : 'en');
  let out: string;
  try { out = new Intl.DateTimeFormat(`${locale}-u-nu-latn`, { timeZone, ...format }).format(d); }
  catch { out = new Intl.DateTimeFormat('en-u-nu-latn', { timeZone: 'UTC', ...format }).format(d); }
  return localizeDigits(out, digits);
}
