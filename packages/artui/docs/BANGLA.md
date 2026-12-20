# Bangla and Bangladesh

ArtUI renders Bengali script correctly, formats numbers and taka the Bangladeshi way, and ships six components for Bangladeshi forms and checkout. Nothing here is bundled by default: the fonts are yours to install and the Bangladesh components cost nothing in an app that does not import them.

Status: the Bangla strings inside the components are **drafts** and need a native-speaker proofread before production (`bangla_proofread` in the project's open questions).

## 1. Bengali typography: `typography.script`

```ts
import { ThemeRoot } from '@tarunno/artui';

<ThemeRoot theme={{ palette: 'dhaka-rickshaw-art', typography: { script: 'auto' } }}>…</ThemeRoot>
```

| `script` | What it does |
| --- | --- |
| `'latin'` (default) | Nothing changes. Right for English-only apps. |
| `'auto'` | Keeps your Latin fonts and adds the Bengali stack as a fallback. Inside `lang="bn"` (or any `:lang(bn)` element) the Bengali line heights and fonts apply. Use this for bilingual sites. |
| `'bengali'` | Bengali stack first, Bengali line heights everywhere. Use this for a Bangla-only app. |

What the Bengali mode does:

- Body and UI font stack: `"Hind Siliguri", "Noto Sans Bengali", "Anek Bangla"`, then the system Bengali faces (Nirmala UI, Bangla Sangam MN, Kohinoor Bangla). Headings: `"Noto Serif Bengali"` first.
- Line height: body +0.12, display and UI +0.15 over the pack's value. A floor of 1.5 (1.4 for headings) is applied inside `lang="bn"` to the text parts of common components (button labels, badges, field labels and hints, option cards, tabs, menu items, alerts, toasts, list rows, table cells), because Latin-tuned line heights such as 1.1 cut the stacked conjuncts of `ক্ষ্ম`, `স্ত্র` and `ড়ি` in boxes that hide overflow.
- Letter-spacing is forced to `normal` inside `lang="bn"`: tracking breaks joined conjuncts. Faux italic and faux bold are off (`font-synthesis: weight`).
- Set `lang="bn"` on Bangla content (the Bangladesh components do it themselves). Without it the browser picks glyph shapes and line breaking by guess.

Limits: components in the charts, scheduling, ticket, invoice and similar families keep their own metrics. They have not been audited with Bengali text. A few older components contain fixed English words in hidden text (the "(required)" mark in `FormField`, tone words in `Alert`, step words in `Stepper`); the Bangladesh components do not use them for that reason.

### Install the fonts

ArtUI does not bundle fonts. With [Fontsource](https://fontsource.org) (all SIL OFL 1.1; keep their licence files):

```sh
npm install @fontsource/hind-siliguri @fontsource/noto-serif-bengali
# optional fallbacks
npm install @fontsource/noto-sans-bengali @fontsource/anek-bangla
```

```ts
import '@fontsource/hind-siliguri/bengali-400.css';
import '@fontsource/hind-siliguri/bengali-600.css';
import '@fontsource/noto-serif-bengali/bengali-600.css';
```

The Bengali-subset files carry a `unicode-range`, so a page without Bengali text downloads none of them. The `latin-*` files of Hind Siliguri exist too if you want its Latin letters. Check each package's file list for the other families (the same `bengali-<weight>.css` pattern).

## 2. Numbers and money: `@tarunno/artui/core/format`

All helpers are hand-written (no `Intl`), so server and browser output are identical.

```ts
import { formatNumber, formatBDT, parseBanglaDigits, toBanglaDigits } from '@tarunno/artui';

formatBDT(150000);                           // "৳1,50,000"   (lakh grouping is the default)
formatBDT(150000, { digits: 'bn' });         // "৳১,৫০,০০০"
formatBDT(150000, { grouping: 'western' });  // "৳150,000"
formatBDT(-2500.5, { digits: 'bn' });        // "-৳২,৫০০.৫"
formatNumber(1234567);                       // "1,234,567"    (western grouping is the default)
formatNumber(1234567, { digits: 'bn', grouping: 'south-asian' }); // "১২,৩৪,৫৬৭"
parseBanglaDigits('০১৭০০-০০০০০০');           // "01700-000000"
```

`formatNumber` defaults to western grouping; `formatBDT` defaults to south-asian grouping. `NaN` and infinities render as `—`. `formatDate` formats in `Asia/Dhaka` by default and can use Bangla digits.

## 3. Components

| Component | What it is |
| --- | --- |
| `BDPhoneField` | Mobile number field. Accepts `+880`, `880`, `00880`, spaces, hyphens and Bangla digits; normalises to `^01[3-9]\d{8}$`; shows the project's exact message ("Enter an 11-digit mobile number starting with 01." / "০১ দিয়ে শুরু ১১ অঙ্কের মোবাইল নম্বর দিন।") after the field is left. The hint never names an operator. |
| `BDAddressFields` | Division → district → upazila selects (Bangla or English names) plus a free-text address line. Data below. `upazila="text"` makes the upazila a text field. |
| `DeliveryZonePicker` | Radio cards for delivery areas. Fee and arrival time come from your data; fees go through `formatBDT`. |
| `MobileWalletPicker` | Wallet choice, then the steps, the number to pay to (with a Copy button) and the amount, then a transaction-ID field. **Brand-neutral**: names, numbers, logos and steps come from your app. ArtUI ships no wallet name, logo or brand colour. |
| `CODNotice` | A static "pay in cash when it arrives, we will call to confirm" note. |
| `CashOnDeliveryCheckout` | Four steps: order summary → delivery area → contact and address → confirm. Validates each step, moves focus to the step heading, shows "we will call to confirm". Nothing is charged online. You pass `onPlaceOrder(order)`. |

```tsx
import { CashOnDeliveryCheckout } from '@tarunno/artui';

<CashOnDeliveryCheckout
  locale="bn"
  items={[{ id: 'p1', name: 'সুতির পাঞ্জাবি', variant: 'M', qty: 2, price: 850 }]}
  zones={[{ id: 'in', label: 'ঢাকার ভেতরে', fee: 60, eta: { min: 1, max: 2 } }]}
  onPlaceOrder={async (order) => { await fetch('/api/orders', { method: 'POST', body: JSON.stringify(order) }); }}
/>
```

Rules the components follow: `lang` is set on each root; digits default to Bangla when `locale="bn"` (`digits="en"` to override) and always go through `core/format`; values leave the component in Latin digits (the normalised phone number, the copied wallet number, the transaction ID); every animation has a reduced-motion path; sound is the theme's opt-in policy. Third-party product names (wallets, couriers, operators) are never written in the package: the demos use "Wallet A", "Wallet B" and a placeholder number.

Docs JSON: `dist/docs/<Name>.json`. Copy-paste: `npx shadcn@latest add https://artui.tarunno.tech/r/<slug>.json` with the slugs `bd-phone-field`, `bd-address-fields`, `delivery-zone-picker`, `mobile-wallet-picker`, `cod-notice`, `cash-on-delivery-checkout`.

## 4. Address data and licence

`BDAddressFields` carries the names and administrative codes of 8 divisions, 64 districts and 495 upazilas, generated by `scripts/gen-bd-geo.mjs` into `src/components/bd-geo.ts` (about 9.7 KB gzip; not hand-edited).

- Source: [nuhil/bangladesh-geocode](https://github.com/nuhil/bangladesh-geocode), MIT licence, Copyright (c) 2014 Nuhil Mehdy.
- Pinned commit `c4b950b5cd2a65d42d75b12f7fad459e12777df6` (12 Nov 2026), read on 20 Dec 2026.
- Only names (English and Bangla) and the BBS geocodes are used. Administrative boundaries change; recheck against the source before a release.

To refresh: download `divisions/divisions.json`, `districts/districts.json` and `upazilas/upazilas.json` from the repository, then run `node scripts/gen-bd-geo.mjs <folder> <commit sha>`. The script checks the counts, the code prefix rule and that every name is Bengali.

## 5. Not built

`BanglaDateDisplay` (Bangla calendar, Bangla months) is a later item, not part of this release.
