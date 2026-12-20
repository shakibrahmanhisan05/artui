/**
 * Bangladesh helpers shared by the Bangladesh components: phone normalisation and validation, and the built-in
 * English and Bangla strings.
 *
 * Bangla strings are drafts written for ArtUI and are proofread by the owner before launch; every one of them can be
 * overridden with props, so an app can always supply its own wording.
 */
import { localizeDigits, parseBanglaDigits, type DigitSet } from './format';

export type BDLocale = 'en' | 'bn';

/** A Bangladeshi mobile number in national form: 11 digits, `01`, then 3–9, then eight more digits. */
export const BD_PHONE_PATTERN = /^01[3-9]\d{8}$/;

/**
 * Normalise what a person typed into the national 11-digit form when it can be recognised.
 * Accepts Bangla or Latin digits, spaces, hyphens, dots and brackets, and the country code written as `+880`, `880` or `00880`.
 *   "+880 1700-000000" → "01700000000"      "০১৭০০ ০০০০০০" → "01700000000"
 * Anything that cannot be an 11-digit national number is returned as its digits only, so validation then fails visibly.
 */
export function normalizeBDPhone(input: string): string {
  const digits = parseBanglaDigits(String(input ?? '')).replace(/[^\d]/g, '');
  const plus = /^\s*\+/.test(String(input ?? ''));
  let d = digits;
  if (d.startsWith('00880')) d = d.slice(5);
  else if (d.startsWith('880') && (plus || d.length > 11)) d = d.slice(3);
  else if (plus && d.startsWith('88') && d.length > 11) d = d.slice(2);
  if (d.length === 10 && d.startsWith('1')) d = '0' + d; // +880 1700… written without the trunk zero
  return d;
}

/** True when `normalizeBDPhone(input)` matches `^01[3-9]\d{8}$`. */
export function isValidBDPhone(input: string): boolean {
  return BD_PHONE_PATTERN.test(normalizeBDPhone(input));
}

/** `01700000000` → `01700 000000` (national) or `+880 1700 000000` (international). Unrecognised input is returned as typed. */
export function formatBDPhone(input: string, opts: { digits?: DigitSet; international?: boolean } = {}): string {
  const n = normalizeBDPhone(input);
  if (!BD_PHONE_PATTERN.test(n)) return String(input);
  const out = opts.international ? `+880 ${n.slice(1, 5)} ${n.slice(5)}` : `${n.slice(0, 5)} ${n.slice(5)}`;
  return localizeDigits(out, opts.digits ?? 'latin');
}

export interface BDStrings {
  required: string;
  phoneLabel: string; phoneHint: string; phonePlaceholder: string; phoneError: string;
  addressLegend: string; division: string; district: string; upazila: string; line: string; linePlaceholder: string;
  optional: string; chooseDivision: string; chooseDistrict: string; chooseUpazila: string; districtFirst: string; divisionFirst: string;
  zoneLegend: string; zoneFee: string; zoneFree: string; zoneEta: string; zoneEmpty: string; zoneRequired: string;
  walletLegend: string; walletSteps: string; walletStep1: string; walletStep2: string; walletStep3: string; walletNumber: string; walletAmount: string; walletCopy: string; walletCopied: string; walletSelected: string;
  trxLabel: string; trxHint: string; trxError: string;
  codTitle: string; codBody: string; codCall: string; codAmount: string;
  checkoutLabel: string; stepWord: string; of: string; stepSummary: string; stepZone: string; stepContact: string; stepConfirm: string;
  summaryTitle: string; subtotal: string; delivery: string; total: string; qty: string; contactLegend: string; name: string; back: string; next: string; place: string; placing: string;
  confirmTitle: string; confirmLead: string; placedTitle: string; placedBody: string; placeFailed: string; fixFields: string; payOnDelivery: string; deliverTo: string; contactSection: string;
  hours: string; days: string;
}

export const BD_STRINGS: Record<BDLocale, BDStrings> = {
  en: {
    required: 'This field is required.',
    phoneLabel: 'Mobile number', phoneHint: 'For delivery updates. Example: 01XXXXXXXXX', phonePlaceholder: '01XXXXXXXXX',
    phoneError: 'Enter an 11-digit mobile number starting with 01.',
    addressLegend: 'Delivery address', division: 'Division', district: 'District', upazila: 'Upazila', line: 'Address', linePlaceholder: 'House, road, area',
    optional: '(optional)', chooseDivision: 'Choose a division', chooseDistrict: 'Choose a district', chooseUpazila: 'Choose an upazila', districtFirst: 'Choose a district first', divisionFirst: 'Choose a division first',
    zoneLegend: 'Delivery area', zoneFee: 'Delivery fee', zoneFree: 'Free', zoneEta: 'Arrives in {eta}', zoneEmpty: 'No delivery areas are available.', zoneRequired: 'Choose a delivery area.',
    walletLegend: 'Pay with a mobile wallet', walletSteps: 'How to pay', walletStep1: 'Open your wallet app and send the amount to the number below.', walletStep2: 'Copy the transaction ID from the confirmation message.', walletStep3: 'Enter it below and confirm your order.',
    walletNumber: 'Send to', walletAmount: 'Amount', walletCopy: 'Copy number', walletCopied: 'Number copied', walletSelected: '{name} selected. Payment steps are below.',
    trxLabel: 'Transaction ID', trxHint: 'Letters and digits from the confirmation message', trxError: 'Enter the transaction ID from your confirmation message.',
    codTitle: 'Cash on delivery', codBody: 'Pay in cash when your order arrives.', codCall: 'We will call to confirm your order before we ship it.', codAmount: 'Keep {amount} ready.',
    checkoutLabel: 'Cash on delivery checkout', stepWord: 'Step', of: 'of', stepSummary: 'Summary', stepZone: 'Delivery area', stepContact: 'Contact', stepConfirm: 'Confirm',
    summaryTitle: 'Your order', subtotal: 'Subtotal', delivery: 'Delivery', total: 'Total to pay', qty: 'Qty', contactLegend: 'Who should we call?', name: 'Full name', back: 'Back', next: 'Continue', place: 'Place order', placing: 'Placing order…',
    confirmTitle: 'Check and confirm', confirmLead: 'Nothing is charged online. You pay in cash on delivery.', placedTitle: 'Order received', placedBody: 'We will call {phone} to confirm your order.',
    placeFailed: "We couldn't place your order. Please try again.", fixFields: 'Please fix the highlighted fields.', payOnDelivery: 'Pay on delivery', deliverTo: 'Deliver to', contactSection: 'Contact',
    hours: '{n} hr', days: '{n} days',
  },
  bn: {
    required: 'এই ঘরটি পূরণ করতে হবে।',
    phoneLabel: 'মোবাইল নম্বর', phoneHint: 'ডেলিভারির আপডেটের জন্য। যেমন: ০১XXXXXXXXX', phonePlaceholder: '০১XXXXXXXXX',
    phoneError: '০১ দিয়ে শুরু ১১ অঙ্কের মোবাইল নম্বর দিন।',
    addressLegend: 'ডেলিভারির ঠিকানা', division: 'বিভাগ', district: 'জেলা', upazila: 'উপজেলা', line: 'ঠিকানা', linePlaceholder: 'বাসা, রাস্তা, এলাকা',
    optional: '(ঐচ্ছিক)', chooseDivision: 'বিভাগ বাছুন', chooseDistrict: 'জেলা বাছুন', chooseUpazila: 'উপজেলা বাছুন', districtFirst: 'আগে জেলা বাছুন', divisionFirst: 'আগে বিভাগ বাছুন',
    zoneLegend: 'ডেলিভারি এলাকা', zoneFee: 'ডেলিভারি চার্জ', zoneFree: 'ফ্রি', zoneEta: '{eta} লাগবে', zoneEmpty: 'কোনো ডেলিভারি এলাকা নেই।', zoneRequired: 'একটি ডেলিভারি এলাকা বাছুন।',
    walletLegend: 'মোবাইল ওয়ালেটে পেমেন্ট করুন', walletSteps: 'কীভাবে পেমেন্ট করবেন', walletStep1: 'আপনার ওয়ালেট অ্যাপ খুলে নিচের নম্বরে টাকা পাঠান।', walletStep2: 'কনফার্মেশন মেসেজ থেকে ট্রানজ্যাকশন আইডি কপি করুন।', walletStep3: 'নিচে সেই আইডি দিয়ে অর্ডার নিশ্চিত করুন।',
    walletNumber: 'যে নম্বরে পাঠাবেন', walletAmount: 'টাকার পরিমাণ', walletCopy: 'নম্বর কপি করুন', walletCopied: 'নম্বর কপি হয়েছে', walletSelected: '{name} বাছাই করা হয়েছে। পেমেন্টের ধাপগুলো নিচে।',
    trxLabel: 'ট্রানজ্যাকশন আইডি', trxHint: 'কনফার্মেশন মেসেজের অক্ষর ও সংখ্যা', trxError: 'কনফার্মেশন মেসেজ থেকে ট্রানজ্যাকশন আইডি দিন।',
    codTitle: 'ক্যাশ অন ডেলিভারি', codBody: 'অর্ডার হাতে পেয়ে নগদে টাকা দিন।', codCall: 'পাঠানোর আগে আমরা ফোন করে আপনার অর্ডার নিশ্চিত করব।', codAmount: '{amount} হাতে রাখুন।',
    checkoutLabel: 'ক্যাশ অন ডেলিভারি চেকআউট', stepWord: 'ধাপ', of: '/', stepSummary: 'সারসংক্ষেপ', stepZone: 'ডেলিভারি এলাকা', stepContact: 'যোগাযোগ', stepConfirm: 'নিশ্চিত করুন',
    summaryTitle: 'আপনার অর্ডার', subtotal: 'মোট দাম', delivery: 'ডেলিভারি', total: 'মোট দিতে হবে', qty: 'পরিমাণ', contactLegend: 'কাকে ফোন করব?', name: 'পুরো নাম', back: 'পিছনে', next: 'এগিয়ে যান', place: 'অর্ডার করুন', placing: 'অর্ডার হচ্ছে…',
    confirmTitle: 'দেখে নিন, তারপর নিশ্চিত করুন', confirmLead: 'অনলাইনে কোনো টাকা কাটা হবে না। অর্ডার হাতে পেয়ে নগদে দেবেন।', placedTitle: 'অর্ডার পেয়েছি', placedBody: 'অর্ডার নিশ্চিত করতে আমরা {phone} নম্বরে ফোন করব।',
    placeFailed: 'অর্ডার করা যায়নি। আবার চেষ্টা করুন।', fixFields: 'চিহ্নিত ঘরগুলো ঠিক করুন।', payOnDelivery: 'ডেলিভারির সময় পেমেন্ট', deliverTo: 'ঠিকানা', contactSection: 'যোগাযোগ',
    hours: '{n} ঘণ্টা', days: '{n} দিন',
  },
};

/** Replace `{name}` placeholders. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k) => (k in values ? String(values[k]) : m));
}

/** `{ min: 1, max: 2, unit: 'day' }` → "1–2 days" / "১–২ দিন". */
export function formatEta(eta: { min: number; max?: number; unit?: 'hour' | 'day' }, locale: BDLocale, digits: DigitSet): string {
  const s = BD_STRINGS[locale];
  const unit = eta.unit ?? 'day';
  const range = eta.max !== undefined && eta.max !== eta.min ? `${eta.min}–${eta.max}` : String(eta.min);
  const word = unit === 'hour' ? s.hours : s.days;
  return localizeDigits(fill(word, { n: range }), digits);
}
