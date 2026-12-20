/**
 * Review sheet for the Bangladesh components (ENHANCE-ARTUI §3 "Review sheet", Phase 6 T5).
 * Writes a static page to qa/sheets/bd-components/ that shows every new component in Bangla, light and dark, at 390 and 1280 px.
 * Never deployed. Run after a build (it copies dist/artui.min.css and the gallery fonts):
 *
 *   pnpm --filter @tarunno/artui build && pnpm --filter @tarunno/artui exec tsx scripts/bd-sheet.tsx
 *
 * All values are sample data: wallets are "Wallet A/B/C", the wallet number is a placeholder, fees and prices are made up.
 */
import fs from 'node:fs';
import path from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import * as React from 'react'; // tsx compiles this file with the classic JSX runtime (scripts/tsconfig.json only includes .ts)
import type { ReactNode } from 'react';
void React;
import * as A from '../src';

const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'qa/sheets/bd-components');
fs.mkdirSync(path.join(out, 'fonts'), { recursive: true });

const THEMES: { id: string; label: string; theme: A.ThemeConfig }[] = [
  { id: 'light', label: 'Light · dhaka-rickshaw-art', theme: { paletteId: 'dhaka-rickshaw-art', mode: 'light', style: 'clean-minimal', typography: { script: 'auto' } } },
  { id: 'dark', label: 'Dark · monsoon-teal-marigold', theme: { paletteId: 'monsoon-teal-marigold', mode: 'dark', style: 'clean-minimal', typography: { script: 'auto' } } },
];
const WIDTHS = [390, 1280];

const zones: A.DeliveryZone[] = [
  { id: 'in', label: 'ঢাকার ভেতরে', description: 'ঢাকা মহানগর', fee: 60, eta: { min: 1, max: 2 } },
  { id: 'out', label: 'ঢাকার বাইরে', description: 'সারা দেশে কুরিয়ার', fee: 120, eta: { min: 3, max: 5 } },
  { id: 'pick', label: 'দোকান থেকে নেবেন', fee: 0, eta: 'আজই' },
];
const wallets: A.MobileWallet[] = [{ id: 'a', name: 'Wallet A', number: '01XXXXXXXXX', note: 'ব্যক্তিগত অ্যাকাউন্ট' }, { id: 'b', name: 'Wallet B', number: '01YYYYYYYYY' }, { id: 'c', name: 'Wallet C', disabled: true }];
const items: A.CODItem[] = [{ id: 'p1', name: 'সুতির পাঞ্জাবি', variant: 'M', qty: 2, price: 850 }, { id: 'p2', name: 'গামছা', qty: 1, price: 300 }];
const draft = { zoneId: 'out', name: 'রহিম উদ্দিন', phone: '01700000000', address: { division: '30', district: '3026', upazila: A.upazilasOf('3026')[0][0], line: 'বাসা ১২, রোড ৫, ধানমন্ডি' } };

/** Conjunct stress: strings with stacked and below-baseline conjuncts in every text role the components use. */
const STRESS = 'ক্ষ্ম স্ত্র ড়ি';
const LONG = 'শ্রদ্ধাঞ্জলি, উজ্জ্বল সন্ধ্যা, বিদ্যুৎ-চালিত যন্ত্রপাতি, দুঃখ, রাষ্ট্রীয় স্বাক্ষর';
const stress = (
  <div className="aui-stack" style={{ display: 'grid', gap: 12 }} data-stress>
    <h2 style={{ margin: 0 }}>{STRESS} · {LONG}</h2>
    <p style={{ margin: 0 }}>{LONG}। {STRESS}।</p>
    <A.Inline gap={3} wrap><A.Button>{STRESS}</A.Button><A.Button variant="outline" tone="neutral">দুঃখ, রাষ্ট্রীয় স্বাক্ষর</A.Button><A.Badge tone="success">{STRESS}</A.Badge></A.Inline>
    <A.TextField label={STRESS} hint={LONG} defaultValue={`${STRESS} ${LONG}`} />
    <A.NativeSelect label={LONG} options={[{ value: 'x', label: STRESS }, { value: 'y', label: LONG }]} defaultValue="x" />
    <A.RadioCardGroup legend={STRESS} defaultValue="x" options={[{ value: 'x', label: STRESS, description: LONG, meta: '৳১,৫০,০০০' }, { value: 'y', label: LONG, description: STRESS }]} />
  </div>
);

const specimens: { name: string; note: string; render: () => ReactNode }[] = [
  { name: 'BDPhoneField', note: 'Typed with +880 and Bangla digits; the second field shows the S-37 message.', render: () => <A.Stack gap={5}><A.BDPhoneField locale="bn" required defaultValue="+৮৮০ ১৭০০-০০০০০০" /><A.BDPhoneField locale="bn" required defaultValue="০১১১" validateOn="change" /></A.Stack> },
  { name: 'BDAddressFields', note: 'Division, district and upazila selects (Bangla names) plus the address line; second: empty with errors.', render: () => <A.Stack gap={6}><A.BDAddressFields locale="bn" defaultValue={draft.address} /><A.BDAddressFields locale="bn" errors={A.validateBDAddress(A.EMPTY_BD_ADDRESS, { locale: 'bn' })} /></A.Stack> },
  { name: 'DeliveryZonePicker', note: 'Fees and arrival times come from the data; digits through formatBDT.', render: () => <A.DeliveryZonePicker locale="bn" zones={zones} defaultValue="in" /> },
  { name: 'MobileWalletPicker', note: 'Brand-neutral wallets (names, number and logos are passed in by the app); steps, number, amount, TrxID field.', render: () => <A.MobileWalletPicker locale="bn" wallets={wallets} defaultValue="a" amount={2120} /> },
  { name: 'CODNotice', note: 'A static note, with and without the amount.', render: () => <A.Stack gap={4}><A.CODNotice locale="bn" amount={2120} /><A.CODNotice locale="bn" showCall={false} /></A.Stack> },
  { name: 'CashOnDeliveryCheckout · step 1 of 4', note: 'Summary.', render: () => <A.CashOnDeliveryCheckout locale="bn" items={items} zones={zones} onPlaceOrder={() => {}} /> },
  { name: 'CashOnDeliveryCheckout · step 3 of 4', note: 'Contact and address, pre-filled.', render: () => <A.CashOnDeliveryCheckout locale="bn" items={items} zones={zones} defaultStep={2} defaultValue={draft} onPlaceOrder={() => {}} /> },
  { name: 'CashOnDeliveryCheckout · step 4 of 4', note: 'Confirm: review, totals, the cash-on-delivery notice and "we will call to confirm".', render: () => <A.CashOnDeliveryCheckout locale="bn" items={items} zones={zones} defaultStep={3} defaultValue={draft} onPlaceOrder={() => {}} /> },
  { name: 'Conjunct stress (ক্ষ্ম স্ত্র ড়ি)', note: 'Heading, body, buttons, badge, field label, hint and value, select, radio cards. Nothing may be cut or touch the next line.', render: () => stress },
];

const frame = (theme: A.ThemeConfig, width: number, body: ReactNode) => (
  <div className="sheet-frame" style={{ width }} data-width={width}>
    <A.ThemeRoot theme={theme} lang="bn" className="sheet-root">{body}</A.ThemeRoot>
  </div>
);

const section = (s: (typeof specimens)[number], i: number) => (
  <section key={s.name} id={`s${i}`} className="sheet-section">
    <h2>{s.name}</h2>
    <p className="sheet-note">{s.note}</p>
    {WIDTHS.map((w) => (
      <div key={w} className="sheet-row" data-width={w}>
        {THEMES.map((t) => (
          <figure key={t.id} className="sheet-fig" data-theme-id={t.id}>
            <figcaption>{w} px · {t.label}</figcaption>
            {frame(t.theme, w, s.render())}
          </figure>
        ))}
      </div>
    ))}
  </section>
);

const body = renderToStaticMarkup(<>{specimens.map(section)}</>);
const toc = specimens.map((s, i) => `<li><a href="#s${i}">${s.name}</a></li>`).join('');
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ArtUI Bangladesh components — review sheet</title>
<meta name="robots" content="noindex"><link rel="stylesheet" href="fonts.css"><link rel="stylesheet" href="artui.css">
<style>
  body { margin: 0; font: 15px/1.5 system-ui, sans-serif; background: #f4f4f1; color: #1b1b1b; }
  header { padding: 24px 32px 8px; max-width: 1300px; }
  header h1 { margin: 0 0 4px; font-size: 22px; } header p { margin: 4px 0; max-width: 70ch; }
  nav ol { columns: 2; padding-left: 20px; margin: 8px 0 0; } nav a { color: inherit; }
  .sheet-section { padding: 24px 32px; border-top: 2px solid #1b1b1b22; }
  .sheet-section h2 { margin: 0 0 4px; font-size: 18px; } .sheet-note { margin: 0 0 12px; color: #444; max-width: 80ch; }
  .sheet-row { display: flex; gap: 24px; align-items: flex-start; margin: 0 0 24px; flex-wrap: nowrap; } .sheet-row[data-width='1280'] { flex-direction: column; }
  .sheet-fig { margin: 0; } .sheet-fig figcaption { font: 12px/1.4 ui-monospace, monospace; color: #555; margin-bottom: 6px; }
  .sheet-frame { border: 1px solid #00000033; flex: none; max-width: none; }
  .sheet-root { padding: 20px; }
</style></head><body>
<header><h1>ArtUI — Bangladesh components, review sheet</h1>
<p>Bangla text, light (<code>dhaka-rickshaw-art</code>) and dark (<code>monsoon-teal-marigold</code>), at 390 and 1280 px. Sample data only: wallets are “Wallet A/B/C”, the number is a placeholder (<code>01XXXXXXXXX</code>), fees and prices are made up. Bangla strings are drafts for proofreading.</p>
<p>Static page: states are fixed, not interactive. The live versions are in the gallery. Not deployed.</p>
<nav aria-label="Components"><ol>${toc}</ol></nav></header>
${body}
</body></html>
`;
fs.writeFileSync(path.join(out, 'index.html'), html);

// Assets: the stylesheet and the gallery fonts (copies for opening the page offline; the whole folder is git-ignored).
const dist = path.join(root, 'dist/artui.min.css');
if (!fs.existsSync(dist)) throw new Error('dist/artui.min.css is missing — run `pnpm --filter @tarunno/artui build` first');
fs.copyFileSync(dist, path.join(out, 'artui.css'));
const gal = path.join(root, 'gallery/dist');
if (!fs.existsSync(path.join(gal, 'fonts.css'))) throw new Error('gallery/dist/fonts.css is missing — run `pnpm --filter @tarunno/artui build` first');
fs.copyFileSync(path.join(gal, 'fonts.css'), path.join(out, 'fonts.css'));
for (const f of fs.readdirSync(path.join(gal, 'fonts'))) fs.copyFileSync(path.join(gal, 'fonts', f), path.join(out, 'fonts', f));
fs.writeFileSync(path.join(out, '.gitignore'), '# generated by scripts/bd-sheet.tsx and never committed or deployed\n*\n');
console.log(`bd-sheet: ${specimens.length} specimens × ${THEMES.length} themes × ${WIDTHS.length} widths → ${path.relative(process.cwd(), path.join(out, 'index.html'))}`);
