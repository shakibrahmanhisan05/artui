// Phase 6: Bangla and Bangladesh readiness — script-aware typography, number/money helpers, and the six Bangladesh components.
import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import fs from 'node:fs';
import path from 'node:path';
import * as A from '../src';
import { BD_STRINGS, formatEta } from '../src/core/bd';
import { formatBDT, formatDate, formatNumber, groupDigits, localizeDigits, parseBanglaDigits, toBanglaDigits } from '../src/core/format';
import { BD_DISTRICTS, BD_DIVISIONS, BD_UPAZILAS, districtsOf, upazilasOf } from '../src/components/bd-geo';
import { contrast } from '../src/core/theme/color';

const wrap = (ui: React.ReactNode, theme: A.ThemeConfig = { paletteId: 'dhaka-rickshaw-art' }) => render(<A.ThemeRoot theme={theme} lang="bn">{ui}</A.ThemeRoot>);
const u = () => userEvent.setup({ pointerEventsCheck: 0 });
const root = path.resolve(__dirname, '..');

/** axe-core in jsdom: structure, names and ARIA. Colour contrast needs a real renderer and is checked by `contrastReport` below and by Chrome QA. */
async function axeViolations(el: HTMLElement) {
  const r = await axe.run(el, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'], rules: { 'color-contrast': { enabled: false } } });
  return r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 80)).join(' | ')}`);
}

describe('number and money helpers (core/format)', () => {
  it('converts digits both ways and leaves other characters alone', () => {
    expect(toBanglaDigits('০১৭১ 2026 abc')).toBe('০১৭১ ২০২৬ abc');
    expect(toBanglaDigits(1500)).toBe('১৫০০');
    expect(parseBanglaDigits('০১৭০০-০০০০০০')).toBe('01700-000000');
    expect(parseBanglaDigits('abc ১২৩')).toBe('abc 123');
    expect(localizeDigits('12', 'bn')).toBe('১২'); expect(localizeDigits('১২', 'latin')).toBe('12');
  });
  it('groups western and south-asian', () => {
    expect(groupDigits('1500000', 'western')).toBe('1,500,000');
    expect(groupDigits('1500000', 'south-asian')).toBe('15,00,000');
    expect(groupDigits('150000', 'south-asian')).toBe('1,50,000');
    expect(groupDigits('123', 'south-asian')).toBe('123');
    expect(groupDigits('1234', 'south-asian')).toBe('1,234');
    expect(groupDigits('123456789', 'south-asian')).toBe('12,34,56,789');
    expect(groupDigits('1234567', 'none')).toBe('1234567');
  });
  it('formatNumber: digit set, grouping, fractions, sign, invalid input', () => {
    expect(formatNumber(1234567)).toBe('1,234,567');
    expect(formatNumber(1234567, { digits: 'bn' })).toBe('১,২৩৪,৫৬৭');
    expect(formatNumber(1234567, { digits: 'bn', grouping: 'south-asian' })).toBe('১২,৩৪,৫৬৭');
    expect(formatNumber(1.5)).toBe('1.5'); expect(formatNumber(1.5, { minimumFractionDigits: 2 })).toBe('1.50');
    expect(formatNumber(0.1 + 0.2)).toBe('0.3');
    expect(formatNumber(-1234.5, { digits: 'bn' })).toBe('-১,২৩৪.৫');
    expect(formatNumber(-0.0001, { maximumFractionDigits: 2 })).toBe('0');
    expect(formatNumber(Number.NaN)).toBe('—'); expect(formatNumber(Infinity)).toBe('—');
    expect(formatNumber(1e21)).not.toMatch(/e/i);
  });
  it('formatBDT: ৳1,50,000 with south-asian grouping, Bangla digits on request', () => {
    expect(formatBDT(150000)).toBe('৳1,50,000');
    expect(formatBDT(150000, { grouping: 'south-asian', digits: 'latin' })).toBe('৳1,50,000');
    expect(formatBDT(150000, { digits: 'bn' })).toBe('৳১,৫০,০০০');
    expect(formatBDT(150000, { grouping: 'western' })).toBe('৳150,000');
    expect(formatBDT(1500.5)).toBe('৳1,500.5'); expect(formatBDT(1500.5, { minimumFractionDigits: 2 })).toBe('৳1,500.50');
    expect(formatBDT(1500.456)).toBe('৳1,500.46');
    expect(formatBDT(-1200, { digits: 'bn' })).toBe('-৳১,২০০');
    expect(formatBDT(0)).toBe('৳0'); expect(formatBDT(250, { symbol: false })).toBe('250'); expect(formatBDT(250, { symbol: 'BDT ' })).toBe('BDT 250');
    expect(formatBDT(Number.NaN)).toBe('—');
  });
  it('formatDate prints the chosen digit set in Asia/Dhaka', () => {
    const d = new Date('2026-12-22T10:00:00Z');
    expect(formatDate(d, { digits: 'latin' })).toBe('December 22, 2026');
    expect(formatDate(d, { digits: 'bn', locale: 'en' })).toMatch(/২২/); expect(formatDate(d, { digits: 'bn', locale: 'en' })).toMatch(/২০২৬/);
    expect(formatDate(d, { digits: 'bn', locale: 'en' })).not.toMatch(/[0-9]/);
    expect(formatDate('nonsense')).toBe('—');
  });
  it('is importable from the package root and from core/format', async () => {
    expect(A.formatBDT).toBe(formatBDT); expect(A.parseBanglaDigits).toBe(parseBanglaDigits);
    const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
    expect(pkg.exports['./core/*']).toBeTruthy(); // → dist/esm/core/format.js
  });
});

describe('BD phone helpers', () => {
  const ok = ['01700000000', '+8801700000000', '8801700000000', '+880 1700-000000', '+88 01700 000000', '০১৭০০০০০০০০', '+৮৮০ ১৭০০ ০০০০০০', '(01700) 000 000', '008801700000000', '1700000000', '01312345678', '01912345678'];
  const bad = ['', '0170000000', '017000000009', '02712345678', '01112345678', '01212345678', '+8801112345678', '12345', 'abc', '+880170000000'];
  it('normalises every common way of writing a mobile number', () => { for (const n of ok) expect([n, A.normalizeBDPhone(n)], n).toEqual([n, expect.stringMatching(/^01[3-9]\d{8}$/)]); expect(A.normalizeBDPhone('+880 1700-000000')).toBe('01700000000'); expect(A.normalizeBDPhone('০১৭০০০০০০০০')).toBe('01700000000'); });
  it('validates ^01[3-9]\\d{8}$ and rejects the rest', () => { for (const n of ok) expect(A.isValidBDPhone(n), n).toBe(true); for (const n of bad) expect(A.isValidBDPhone(n), JSON.stringify(n)).toBe(false); });
  it('formats national and international, in either digit set', () => {
    expect(A.formatBDPhone('01700000000')).toBe('01700 000000'); expect(A.formatBDPhone('+8801700000000', { international: true })).toBe('+880 1700 000000');
    expect(A.formatBDPhone('01700000000', { digits: 'bn' })).toBe('০১৭০০ ০০০০০০'); expect(A.formatBDPhone('hello')).toBe('hello');
  });
  it('the S-37 messages are exact', () => {
    expect(BD_STRINGS.en.phoneError).toBe('Enter an 11-digit mobile number starting with 01.');
    expect(BD_STRINGS.bn.phoneError).toBe('০১ দিয়ে শুরু ১১ অঙ্কের মোবাইল নম্বর দিন।');
    expect(BD_STRINGS.en.required).toBe('This field is required.'); expect(BD_STRINGS.bn.required).toBe('এই ঘরটি পূরণ করতে হবে।');
  });
  it('formatEta writes ranges in the chosen digits', () => {
    expect(formatEta({ min: 1, max: 2 }, 'en', 'latin')).toBe('1–2 days'); expect(formatEta({ min: 1, max: 2 }, 'bn', 'bn')).toBe('১–২ দিন');
    expect(formatEta({ min: 3, unit: 'hour' }, 'bn', 'bn')).toBe('৩ ঘণ্টা');
  });
});

describe('script-aware typography (typography.script)', () => {
  const base = { paletteId: 'dhaka-rickshaw-art' } as const;
  it("'latin' is the default and changes nothing", () => {
    const r = A.resolveTheme({ ...base }); const same = A.resolveTheme({ ...base, typography: { script: 'latin' } });
    expect(r.shared['--aui-font-body']).toBe(same.shared['--aui-font-body']); expect(r.shared['--aui-font-body']).not.toMatch(/Hind Siliguri/);
    expect(r.attrs['data-aui-script']).toBe('latin'); expect(r.bengali).toEqual({});
  });
  it("'bengali' puts Hind Siliguri first, Noto Serif Bengali on headings, adds +0.12 to the body line height and zeroes letter-spacing", () => {
    const lat = A.resolveTheme({ ...base }); const bn = A.resolveTheme({ ...base, typography: { script: 'bengali' } });
    expect(bn.shared['--aui-font-body']).toMatch(/^"Hind Siliguri", "Noto Sans Bengali", "Anek Bangla"/);
    expect(bn.shared['--aui-font-ui']).toMatch(/^"Hind Siliguri"/); expect(bn.shared['--aui-font-display']).toMatch(/^"Noto Serif Bengali"/);
    expect(bn.shared['--aui-font-body']).toContain(lat.shared['--aui-font-body']); // the Latin stack stays as the fallback
    expect(+bn.shared['--aui-lh-body'] - +lat.shared['--aui-lh-body']).toBeCloseTo(0.12, 5);
    expect(+bn.shared['--aui-lh-display'] - +lat.shared['--aui-lh-display']).toBeGreaterThanOrEqual(0.1); expect(+bn.shared['--aui-lh-display'] - +lat.shared['--aui-lh-display']).toBeLessThanOrEqual(0.15);
    expect(bn.shared['--aui-tracking-display']).toBe('0em'); expect(bn.shared['--aui-tracking-ui']).toBe('0em');
    expect(bn.attrs['data-aui-script']).toBe('bengali');
  });
  it("'auto' keeps Latin first, inserts Bengali fonts before the generic family, and scopes the Bengali metrics to :lang(bn)", () => {
    const lat = A.resolveTheme({ ...base, style: 'editorial' }); const au = A.resolveTheme({ ...base, style: 'editorial', typography: { script: 'auto' } });
    const body = au.shared['--aui-font-body'];
    expect(body.startsWith(lat.shared['--aui-font-body'].split(',')[0])).toBe(true);
    expect(body.indexOf('Hind Siliguri')).toBeGreaterThan(0); expect(body.indexOf('Hind Siliguri')).toBeLessThan(body.indexOf('serif'));
    expect(au.shared['--aui-lh-body']).toBe(lat.shared['--aui-lh-body']); expect(au.shared['--aui-tracking-ui']).toBe(lat.shared['--aui-tracking-ui']);
    expect(+au.bengali['--aui-lh-body'] - +lat.shared['--aui-lh-body']).toBeCloseTo(0.12, 5); expect(au.bengali['--aui-tracking-display']).toBe('0em');
    expect(A.themeToCSS(au)).toMatch(/:lang\(bn\)[^{]*\{[^}]*--aui-tracking-ui: 0em/);
    expect(A.themeToCSS(lat)).not.toMatch(/:lang\(bn\)/);
  });
  it('ThemeRoot emits the :lang(bn) rule for auto only, and the validator knows the field', () => {
    const { container, unmount } = render(<A.ThemeRoot theme={{ ...base, typography: { script: 'auto' } }}><p>x</p></A.ThemeRoot>);
    expect(container.querySelector('style')!.textContent).toMatch(/:lang\(bn\)/); unmount();
    const plain = render(<A.ThemeRoot theme={{ ...base }}><p>x</p></A.ThemeRoot>);
    expect(plain.container.querySelector('style')!.textContent).not.toMatch(/:lang\(bn\)/);
    expect(A.validateTheme({ ...base, typography: { script: 'bengali' } }).ok).toBe(true);
    expect(A.validateTheme({ ...base, typography: { script: 'devanagari' } }).errors.join()).toMatch(/typography\.script/);
  });
  it('the shipped stylesheet forces letter-spacing off and faux italic off inside lang="bn"', () => {
    const css = fs.readFileSync(path.join(root, 'src/styles/base.css'), 'utf8');
    expect(css).toMatch(/:lang\(bn\)[^{]*\{[^}]*letter-spacing: normal !important/); expect(css).toMatch(/font-synthesis: weight/);
  });
});

describe('Bangladesh palettes stay readable (contrast on the surfaces the new components use)', () => {
  const slugs = A.PALETTES.filter((p) => /bangladesh/i.test(p.category) || /dhaka|monsoon|jamdani|rickshaw|padma|shapla|sundarban|nakshi|bengal/i.test(p.slug)).map((p) => p.slug);
  it('finds the Bangladesh group', () => expect(slugs.length).toBeGreaterThanOrEqual(8));
  for (const mode of ['light', 'dark'] as const) {
    it(`${mode}: text, muted text, error text and the brand ink reach 4.5:1 on canvas and surface`, () => {
      const bad: string[] = [];
      for (const slug of [...slugs, 'dhaka-rickshaw-art', 'monsoon-teal-marigold']) {
        const r = A.resolveTheme({ paletteId: slug, mode }).roles[mode];
        const pairs: [string, string, string][] = [['text', r.text, r.canvas], ['text/surface', r.text, r.surface], ['muted/surface', r.textMuted, r.surface], ['muted/sunken', r.textMuted, r.surfaceSunken], ['danger text', r.dangerText, r.surface], ['success text', r.successText, r.successSubtle], ['brand ink on subtle', r.brandSubtleFg, r.brandSubtle], ['button', r.brandFg, r.brand]];
        for (const [n, fg, bg] of pairs) if (contrast(fg, bg) < 4.5) bad.push(`${slug} ${mode} ${n}: ${contrast(fg, bg).toFixed(2)}`);
      }
      expect(bad).toEqual([]);
    });
  }
});

describe('bundled geography (BDAddressFields data)', () => {
  it('has 8 divisions, 64 districts, 495 upazilas with a consistent code tree and Bangla names', () => {
    expect(BD_DIVISIONS).toHaveLength(8); expect(BD_DISTRICTS).toHaveLength(64); expect(BD_UPAZILAS).toHaveLength(495);
    const div = new Set(BD_DIVISIONS.map((d) => d[0])), dis = new Set(BD_DISTRICTS.map((d) => d[0]));
    for (const d of BD_DISTRICTS) expect(div.has(d[0].slice(0, 2))).toBe(true);
    for (const x of BD_UPAZILAS) expect(dis.has(x[0].slice(0, 4))).toBe(true);
    for (const r of [...BD_DIVISIONS, ...BD_DISTRICTS, ...BD_UPAZILAS]) { expect(r[1].length).toBeGreaterThan(1); expect(r[2]).toMatch(/^[\u0980-\u09FF .()\u200c\u200d-]+$/); }
    expect(districtsOf('30').map((d) => d[1])).toContain('Dhaka'); expect(upazilasOf('3026').length).toBeGreaterThan(3);
    expect(BD_DIVISIONS.map((d) => d[1])).toEqual([...BD_DIVISIONS.map((d) => d[1])].sort());
  });
});

describe('BDPhoneField', () => {
  it('shows a Bangla label, an operator-neutral hint and a Bangla-digit placeholder, and is a labelled tel input', () => {
    wrap(<A.BDPhoneField locale="bn" />);
    const input = screen.getByLabelText('মোবাইল নম্বর') as HTMLInputElement;
    expect(input).toHaveAttribute('type', 'tel'); expect(input).toHaveAttribute('inputmode', 'tel'); expect(input.placeholder).toBe('০১XXXXXXXXX');
    expect(document.body.textContent).toMatch(/যেমন: ০১XXXXXXXXX/); expect(document.body.textContent).not.toMatch(/Grameenphone|Robi|Banglalink|Teletalk|Airtel/i);
    expect(input.closest('[lang]')).toHaveAttribute('lang', 'bn');
  });
  it('reports the normalised number while typing Bangla digits and +880, and rewrites a valid number on blur', async () => {
    const onValueChange = vi.fn();
    wrap(<A.BDPhoneField locale="bn" onValueChange={onValueChange} name="phone" />);
    const input = screen.getByLabelText('মোবাইল নম্বর') as HTMLInputElement;
    await u().type(input, '+৮৮০ ১৭০০-০০০০০০');
    expect(onValueChange).toHaveBeenLastCalledWith('+৮৮০ ১৭০০-০০০০০০', { normalized: '01700000000', valid: true });
    expect(document.querySelector('input[type=hidden][name=phone]')).toHaveValue('01700000000');
    await act(async () => { input.blur(); });
    expect(input.value).toBe('০১৭০০ ০০০০০০'); expect(input).not.toHaveAttribute('aria-invalid', 'true');
  });
  it('shows the S-37 message after blur, in English and Bangla, linked with aria-describedby', async () => {
    const { unmount } = wrap(<A.BDPhoneField />);
    const en = screen.getByLabelText('Mobile number') as HTMLInputElement;
    await u().type(en, '0170000'); expect(screen.queryByText(BD_STRINGS.en.phoneError)).toBeNull(); // not before leaving the field
    await act(async () => { en.blur(); });
    const msg = screen.getByText('Enter an 11-digit mobile number starting with 01.');
    expect(en).toHaveAttribute('aria-invalid', 'true'); expect(en.getAttribute('aria-describedby')).toContain(msg.closest('p')!.id); unmount();
    wrap(<A.BDPhoneField locale="bn" defaultValue="০১১১" validateOn="change" />);
    expect(screen.getByText('০১ দিয়ে শুরু ১১ অঙ্কের মোবাইল নম্বর দিন।')).toBeInTheDocument();
  });
  it('required: an empty field is an error once left; optional: empty is fine', async () => {
    const { unmount } = wrap(<A.BDPhoneField required />);
    const input = screen.getByLabelText(/Mobile number/) as HTMLInputElement; expect(input).toHaveAttribute('aria-required', 'true');
    await act(async () => { input.focus(); input.blur(); }); expect(screen.getByText('This field is required.')).toBeInTheDocument(); unmount();
    wrap(<A.BDPhoneField />); const o = screen.getByLabelText('Mobile number') as HTMLInputElement;
    await act(async () => { o.focus(); o.blur(); }); expect(o).not.toHaveAttribute('aria-invalid', 'true');
  });
  it('an outside error wins and the control is controllable', async () => {
    const C = () => { const [v, setV] = useStateShim(''); return <A.BDPhoneField value={v} onValueChange={setV} error="Taken" />; };
    wrap(<C />); expect(screen.getByText('Taken')).toBeInTheDocument();
    await u().type(screen.getByLabelText('Mobile number'), '017'); expect((screen.getByLabelText('Mobile number') as HTMLInputElement).value).toBe('017');
  });
  it('has no axe violations', async () => { const { container } = wrap(<A.BDPhoneField locale="bn" required defaultValue="12" validateOn="change" />); expect(await axeViolations(container)).toEqual([]); });
});
import { useState as useStateShim } from 'react';

describe('BDAddressFields', () => {
  const dhakaDiv = '30', dhakaDistrict = '3026';
  it('cascades division → district → upazila with native selects and clears children on change', async () => {
    const onValueChange = vi.fn();
    wrap(<A.BDAddressFields locale="bn" onValueChange={onValueChange} />);
    const div = screen.getByLabelText(/^বিভাগ/) as HTMLSelectElement, dis = screen.getByLabelText(/^জেলা/) as HTMLSelectElement, upa = screen.getByLabelText(/^উপজেলা/) as HTMLSelectElement;
    expect(dis).toBeDisabled(); expect(upa).toBeDisabled(); expect(within(div).getAllByRole('option')).toHaveLength(9); // placeholder + 8 divisions
    await u().selectOptions(div, dhakaDiv);
    expect(dis).not.toBeDisabled(); expect(within(dis).getAllByRole('option').length).toBe(1 + districtsOf(dhakaDiv).length);
    expect(within(dis).getByRole('option', { name: 'ঢাকা' })).toBeInTheDocument();
    await u().selectOptions(dis, dhakaDistrict); expect(upa).not.toBeDisabled(); expect(within(upa).getAllByRole('option').length).toBe(1 + upazilasOf(dhakaDistrict).length);
    const firstUpa = upazilasOf(dhakaDistrict)[0]; await u().selectOptions(upa, firstUpa[0]); await u().type(screen.getByLabelText(/^ঠিকানা/), 'বাসা ১২, রোড ৫');
    expect(onValueChange).toHaveBeenLastCalledWith(expect.objectContaining({ division: dhakaDiv, district: dhakaDistrict, upazila: firstUpa[0] }));
    await u().selectOptions(div, '10'); // another division clears district and upazila
    expect(dis.value).toBe(''); expect(upa.value).toBe(''); expect(upa).toBeDisabled();
  });
  it('prints names in the chosen language, supports a free-text upazila and form names', async () => {
    const { unmount } = wrap(<A.BDAddressFields name="ship" defaultValue={{ division: '30', district: '3026', upazila: '', line: '' }} />);
    expect(screen.getByLabelText(/Division/)).toHaveAttribute('name', 'ship.division'); expect(within(screen.getByLabelText(/District/)).getByRole('option', { name: 'Dhaka' })).toBeInTheDocument(); unmount();
    wrap(<A.BDAddressFields upazila="text" defaultValue={{ division: '30', district: '3026', upazila: '', line: '' }} />);
    expect(screen.getByLabelText(/Upazila/).tagName).toBe('INPUT');
  });
  it('shows field errors, marks required fields, and validateBDAddress / formatBDAddress agree with the data', () => {
    const errs = A.validateBDAddress({ division: '', district: '', upazila: '', line: ' ' }, { locale: 'bn' });
    expect(errs).toEqual({ division: 'এই ঘরটি পূরণ করতে হবে।', district: 'এই ঘরটি পূরণ করতে হবে।', line: 'এই ঘরটি পূরণ করতে হবে।' });
    expect(A.validateBDAddress({ division: '30', district: '3026', upazila: '', line: 'House 1' }, { requireUpazila: true }).upazila).toBe('This field is required.');
    expect(A.formatBDAddress({ division: '30', district: '3026', upazila: '', line: 'House 12, Road 5' })).toBe('House 12, Road 5, Dhaka, Dhaka');
    expect(A.formatBDAddress({ division: '30', district: '3026', upazila: '', line: 'বাসা ১২' }, 'bn')).toBe('বাসা ১২, ঢাকা, ঢাকা');
    wrap(<A.BDAddressFields errors={errs} locale="en" />);
    expect(screen.getAllByRole('alert').length).toBe(3); expect(screen.getByLabelText(/Division/)).toHaveAttribute('aria-required', 'true');
  });
  it('has no axe violations (empty and filled)', async () => {
    const { container } = wrap(<A.BDAddressFields locale="bn" defaultValue={{ division: '30', district: '3026', upazila: upazilasOf('3026')[0][0], line: 'x' }} />);
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe('DeliveryZonePicker', () => {
  const zones: A.DeliveryZone[] = [
    { id: 'in', label: 'Inside Dhaka', fee: 60, eta: { min: 1, max: 2 } },
    { id: 'out', label: 'Outside Dhaka', fee: 120, eta: { min: 3, max: 5 }, description: 'Courier' },
    { id: 'pick', label: 'Pick up', fee: 0, eta: 'Same day' },
  ];
  it('radio cards: fee and arrival time come from the data, Bangla digits through the helper', async () => {
    const onValueChange = vi.fn();
    wrap(<A.DeliveryZonePicker locale="bn" zones={zones.map((z) => ({ ...z, label: z.id === 'in' ? 'ঢাকার ভেতরে' : z.label }))} onValueChange={onValueChange} />);
    const group = screen.getByRole('group', { name: 'ডেলিভারি এলাকা' }); expect(within(group).getAllByRole('radio')).toHaveLength(3);
    expect(group.textContent).toMatch(/৳৬০/); expect(group.textContent).toMatch(/১–২ দিন লাগবে/); expect(group.textContent).toMatch(/ফ্রি/); expect(group.textContent).toMatch(/Same day/);
    expect(group.textContent).not.toMatch(/[0-9]/);
    await u().click(screen.getByRole('radio', { name: /ঢাকার ভেতরে/ })); expect(onValueChange).toHaveBeenCalledWith('in', expect.objectContaining({ fee: 60 }));
  });
  it('is keyboard operable and shows an error', async () => {
    wrap(<A.DeliveryZonePicker zones={zones} defaultValue="in" error="Choose a delivery area." />);
    const first = screen.getByRole('radio', { name: /Inside Dhaka/ }); first.focus(); await u().keyboard('{ArrowDown}');
    expect(screen.getByRole('radio', { name: /Outside Dhaka/ })).toBeChecked(); expect(screen.getByRole('alert')).toHaveTextContent('Choose a delivery area.');
    expect(screen.getByRole('radio', { name: /Inside Dhaka/ }).closest('label')!.textContent).toMatch(/Delivery fee: ৳60/); // the fee is announced as a fee
  });
  it('empty zones render a calm message, and axe is clean', async () => {
    const { container, unmount } = wrap(<A.DeliveryZonePicker zones={zones} locale="bn" defaultValue="out" />); expect(await axeViolations(container)).toEqual([]); unmount();
    wrap(<A.DeliveryZonePicker zones={[]} />); expect(screen.getByText('No delivery areas are available.')).toBeInTheDocument();
  });
});

describe('MobileWalletPicker', () => {
  const wallets: A.MobileWallet[] = [{ id: 'a', name: 'Wallet A', number: '01XXXXXXXXX', note: 'Personal' }, { id: 'b', name: 'Wallet B' }, { id: 'c', name: 'Wallet C', number: '01YYYYYYYYY', disabled: true }];
  it('lists the wallets the app passes, with no brand names, logos or marks of its own', () => {
    wrap(<A.MobileWalletPicker wallets={wallets} />);
    expect(screen.getAllByRole('radio')).toHaveLength(3); expect(document.querySelector('img')).toBeNull(); expect(document.querySelector('svg image')).toBeNull();
    expect(screen.queryByText(/steps|how to pay/i)).toBeNull(); // nothing to follow until a wallet is chosen
  });
  it('choosing a wallet reveals the steps, the number in Bangla digits, the amount and a TrxID field; copy uses Latin digits', async () => {
    const user = u(); // user-event installs a clipboard stub on navigator
    const onValueChange = vi.fn(), onTrxIdChange = vi.fn();
    wrap(<A.MobileWalletPicker locale="bn" wallets={wallets} amount={1250} onValueChange={onValueChange} onTrxIdChange={onTrxIdChange} />);
    await user.click(screen.getByRole('radio', { name: /Wallet A/ })); expect(onValueChange).toHaveBeenCalledWith('a', expect.objectContaining({ name: 'Wallet A' }));
    expect(screen.getByRole('heading', { name: 'কীভাবে পেমেন্ট করবেন' })).toBeInTheDocument(); expect(screen.getAllByRole('listitem').length).toBe(3);
    expect(screen.getByText('০১XXXXXXXXX')).toBeInTheDocument(); expect(screen.getByText('৳১,২৫০')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /নম্বর কপি করুন: Wallet A/ })); expect(await navigator.clipboard.readText()).toBe('01XXXXXXXXX'); // Latin digits on the clipboard
    expect(screen.getByRole('button', { name: /নম্বর কপি করুন/ })).toHaveTextContent('নম্বর কপি হয়েছে');
    await user.type(screen.getByLabelText(/ট্রানজ্যাকশন আইডি/), 'AB১২ cd34'); expect(onTrxIdChange).toHaveBeenLastCalledWith('AB12cd34'); // Bangla digits become Latin, spaces go
  });
  it('validates the transaction ID on blur and keeps the wallet choice controllable', async () => {
    wrap(<A.MobileWalletPicker wallets={wallets} defaultValue="b" required />);
    const trx = screen.getByLabelText(/Transaction ID/); await u().type(trx, 'ab'); await act(async () => { (trx as HTMLInputElement).blur(); });
    expect(screen.getByText('Enter the transaction ID from your confirmation message.')).toBeInTheDocument(); expect(trx).toHaveAttribute('aria-invalid', 'true');
    await u().type(trx, 'cdef12'); expect(screen.queryByText('Enter the transaction ID from your confirmation message.')).toBeNull();
    expect(screen.getByRole('radio', { name: /Wallet C/ })).toBeDisabled();
  });
  it('has no axe violations with a wallet chosen', async () => { const { container } = wrap(<A.MobileWalletPicker locale="bn" wallets={wallets} defaultValue="a" amount={500} />); expect(await axeViolations(container)).toEqual([]); });
});

describe('CODNotice', () => {
  it('is a static note with the amount in Bangla digits and the "we will call" line', () => {
    wrap(<A.CODNotice locale="bn" amount={1250} />);
    const note = screen.getByRole('note'); expect(note).toHaveAccessibleName('ক্যাশ অন ডেলিভারি');
    expect(note.textContent).toMatch(/৳১,২৫০ হাতে রাখুন/); expect(note.textContent).toMatch(/ফোন করে আপনার অর্ডার নিশ্চিত করব/); expect(note.textContent).not.toMatch(/[0-9]/);
    expect(note).not.toHaveAttribute('aria-live'); expect(note.querySelector('[role=alert],[role=status]')).toBeNull();
  });
  it('can drop the call line and take its own text; axe is clean', async () => {
    const { container } = wrap(<A.CODNotice showCall={false} title="Pay at the door">Cash only.</A.CODNotice>);
    expect(screen.getByText('Cash only.')).toBeInTheDocument(); expect(screen.queryByText(/call to confirm/)).toBeNull(); expect(await axeViolations(container)).toEqual([]);
  });
});

describe('CashOnDeliveryCheckout', () => {
  const items: A.CODItem[] = [{ id: 'p1', name: 'Cotton panjabi', qty: 2, price: 850, variant: 'M' }, { id: 'p2', name: 'Gamchha', qty: 1, price: 300 }];
  const zones: A.DeliveryZone[] = [{ id: 'in', label: 'Inside Dhaka', fee: 60, eta: { min: 1, max: 2 } }, { id: 'out', label: 'Outside Dhaka', fee: 120, eta: { min: 3, max: 5 } }];
  const fill = async (user: ReturnType<typeof u>) => {
    await user.type(screen.getByLabelText(/Full name/), 'Rahim Uddin'); await user.type(screen.getByLabelText(/Mobile number/), '01700000000');
    await user.selectOptions(screen.getByLabelText(/Division/), '30'); await user.selectOptions(screen.getByLabelText(/District/), '3026'); await user.type(screen.getByLabelText(/^Address/), 'House 12, Road 5');
  };
  it('walks summary → delivery area → contact → confirm, sums with the zone fee, and places the order once', async () => {
    const onPlaceOrder = vi.fn().mockResolvedValue(undefined); const user = u();
    wrap(<A.CashOnDeliveryCheckout items={items} zones={zones} onPlaceOrder={onPlaceOrder} />);
    expect(screen.getByRole('heading', { name: 'Your order' })).toBeInTheDocument(); expect(screen.getAllByText('৳2,000').length).toBe(2); // 2 × 850 + 300: subtotal and total (no delivery area yet)
    expect(screen.getByRole('listitem', { current: 'step' } as never)).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByRole('heading', { name: 'Delivery area' })).toHaveFocus(); // focus moves to the new step
    await user.click(screen.getByRole('button', { name: 'Continue' })); expect(screen.getByText('Choose a delivery area.')).toBeInTheDocument(); // cannot skip the zone
    await user.click(screen.getByRole('radio', { name: /Outside Dhaka/ })); expect(screen.getByText('৳2,120')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.click(screen.getByRole('button', { name: 'Continue' })); // all contact fields empty
    expect(screen.getByLabelText(/Full name/)).toHaveAttribute('aria-invalid', 'true'); expect(screen.getByLabelText(/Mobile number/)).toHaveAttribute('aria-invalid', 'true'); expect(screen.getByLabelText(/Division/)).toHaveAttribute('aria-invalid', 'true');
    await fill(user); await user.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByRole('heading', { name: 'Check and confirm' })).toBeInTheDocument(); expect(screen.getByText(/House 12, Road 5, Dhaka, Dhaka/)).toBeInTheDocument(); expect(screen.getByRole('note')).toBeInTheDocument();
    expect(screen.getByText(/We will call to confirm your order before we ship it/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Place order' }));
    await waitFor(() => expect(onPlaceOrder).toHaveBeenCalledTimes(1));
    expect(onPlaceOrder).toHaveBeenCalledWith(expect.objectContaining({ zoneId: 'out', subtotal: 2000, deliveryFee: 120, total: 2120, name: 'Rahim Uddin', phone: '01700000000', address: expect.objectContaining({ division: '30', district: '3026', line: 'House 12, Road 5' }) }));
    expect(await screen.findByRole('heading', { name: 'Order received' })).toBeInTheDocument(); expect(screen.getByRole('status')).toHaveTextContent('We will call 01700 000000 to confirm your order.');
  });
  it('Back keeps what was typed; a failed placement keeps the form open with an alert', async () => {
    const onPlaceOrder = vi.fn().mockRejectedValue(new Error('offline')); const user = u();
    wrap(<A.CashOnDeliveryCheckout items={items} zones={zones} onPlaceOrder={onPlaceOrder} defaultStep={2} defaultValue={{ zoneId: 'in' }} />);
    await fill(user); await user.click(screen.getByRole('button', { name: 'Back' })); await user.click(screen.getByRole('button', { name: 'Continue' }));
    expect((screen.getByLabelText(/Full name/) as HTMLInputElement).value).toBe('Rahim Uddin');
    await user.click(screen.getByRole('button', { name: 'Continue' })); await user.click(screen.getByRole('button', { name: 'Place order' }));
    expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't place your order. Please try again."); expect(screen.getByRole('button', { name: 'Place order' })).not.toHaveAttribute('aria-busy', 'true');
  });
  it('Bangla: every number is written in Bangla digits, the heading says ধাপ, and axe is clean at each step', async () => {
    const { container } = wrap(<A.CashOnDeliveryCheckout locale="bn" items={items} zones={zones} onPlaceOrder={() => {}} />);
    const user = u(); expect(container.textContent).toMatch(/ধাপ ১ \/ ৪/); expect(container.textContent).toMatch(/৳২,০০০/);
    for (let step = 0; step < 4; step++) {
      expect(container.querySelector('section')!.textContent).not.toMatch(/[0-9]/); // no Latin digit in the visible text
      expect(await axeViolations(container)).toEqual([]);
      if (step === 1) await user.click(screen.getByRole('radio', { name: /Inside Dhaka/ }));
      if (step === 2) { await user.type(screen.getByLabelText(/পুরো নাম/), 'রহিম'); await user.type(screen.getByLabelText(/মোবাইল নম্বর/), '০১৭০০০০০০০০'); await user.selectOptions(screen.getByLabelText(/^বিভাগ/), '30'); await user.selectOptions(screen.getByLabelText(/^জেলা/), '3026'); await user.type(screen.getByLabelText(/^ঠিকানা/), 'বাসা ১২'); }
      if (step < 3) await user.click(screen.getByRole('button', { name: 'এগিয়ে যান' }));
    }
    expect(container.textContent).toMatch(/মোট দিতে হবে/);
  });
  it('the step panel animates with the theme tokens and has a reduced-motion path', () => {
    const css = fs.readFileSync(path.join(root, 'src/styles/domain.css'), 'utf8');
    expect(css).toMatch(/\.aui-codcheckout__panel \{[^}]*animation: aui-bd-in var\(--aui-d-spatial\)/);
    expect(css).toMatch(/prefers-reduced-motion: reduce\) \{ \.aui-codcheckout__panel[^}]*animation: none/); expect(css).toMatch(/data-aui-motion='reduced'\]\) :is\(\.aui-codcheckout__panel/);
  });
});

describe('no third-party marks, no fixed-height Bangla boxes', () => {
  it('names no wallet or mobile operator anywhere in the new source or its gallery demos', () => {
    const files = ['src/components/bd.tsx', 'src/components/bd-geo.ts', 'src/core/bd.ts', 'src/core/format.ts', 'gallery/demos-bd.tsx'].map((f) => path.join(root, f)).filter((f) => fs.existsSync(f));
    expect(files.length).toBeGreaterThanOrEqual(4);
    for (const f of files) expect(fs.readFileSync(f, 'utf8'), path.basename(f)).not.toMatch(/bkash|nagad|rocket|upay|grameenphone|robi\b|banglalink|teletalk|binance/i);
  });
  it('the Bangladesh CSS never fixes the height of a text box (conjuncts must not clip)', () => {
    const css = fs.readFileSync(path.join(root, 'src/styles/domain.css'), 'utf8');
    const block = css.slice(css.indexOf('/* ── Bangladesh components'));
    const fixed = [...block.matchAll(/([^{}]+)\{([^{}]*[\s;]height:\s*(?!1px)\d[^{}]*)\}/g)].map((m) => m[1].trim()).filter((sel) => !/__img|__tick/.test(sel)); // only the decorative 48px and 40px tiles
    expect(fixed).toEqual([]);
  });
});
