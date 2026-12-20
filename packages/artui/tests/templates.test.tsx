import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import * as A from '../src';
import { DEMO_LABEL, TEMPLATE_LOADERS, TEMPLATE_SLUGS, loadTemplate, sectionId, type TemplateModule } from '../src/templates';
import { usageModule, starterSource, exportTemplate, readSource } from '../scripts/templates';
import { TARGETS } from '../scripts/lib/starters';

const root = path.resolve(import.meta.dirname, '..');
const TAGS = ['business', 'commerce', 'bangladesh', 'education', 'health', 'personal'];
const mods = {} as Record<string, TemplateModule>;
const themeFor = (m: TemplateModule['meta'], mode?: 'light' | 'dark') => A.withPalette({ style: m.stylePack, ...m.theme }, m.recommendedPalettes[0]!, mode ? { mode } : undefined);

beforeAll(async () => { for (const s of TEMPLATE_SLUGS) mods[s] = await loadTemplate(s); }, 120_000); // first import transforms all 14 pages

describe('template modules', () => {
  it('has the 14 fixed slugs (PX-052), each with a loader', () => {
    expect([...TEMPLATE_SLUGS].sort()).toEqual(['agency', 'ai-workspace', 'bd-cod-storefront', 'coaching-centre', 'editorial', 'healthcare', 'mobile-app', 'ngo-donation', 'portfolio', 'restaurant', 'saas-dashboard', 'saas-landing', 'storefront', 'university']);
    expect(Object.keys(TEMPLATE_LOADERS).sort()).toEqual([...TEMPLATE_SLUGS].sort());
  });

  it.each([...TEMPLATE_SLUGS])('%s exports a page and complete metadata', (slug) => {
    const { meta, default: Page } = mods[slug]!;
    expect(typeof Page).toBe('function');
    expect(meta.slug).toBe(slug);
    expect(meta.name.length).toBeGreaterThan(3);
    expect(meta.description.length).toBeGreaterThan(40);
    expect(meta.tags.length).toBeGreaterThan(0);
    for (const t of meta.tags) expect(TAGS).toContain(t);
    expect(meta.recommendedPalettes.length).toBeGreaterThanOrEqual(2);
    for (const p of meta.recommendedPalettes) expect(A.getPalette(p), p).toBeTruthy();
    expect(A.STYLE_PACK_NAMES).toContain(meta.stylePack);
    expect(meta.sections.length).toBeGreaterThanOrEqual(4);
    expect(meta.componentsUsed.length).toBeGreaterThan(5);
    expect(Array.isArray(meta.iconsUsed)).toBe(true);
  });

  it('keeps BD templates in Bangla with Bangladesh palettes first', () => {
    for (const slug of ['bd-cod-storefront', 'coaching-centre'] as const) {
      const m = mods[slug]!.meta;
      expect(m.lang).toBe('bn');
      expect(m.tags).toContain('bangladesh');
      expect(m.theme?.typography?.script).toBe('auto');
      expect(A.getPalette(m.recommendedPalettes[0]!)!.category).toMatch(/bangladesh/i);
    }
  });

  it('records componentsUsed / iconsUsed that match the sources (run `pnpm templates:sync` when this fails)', () => {
    const { text, problems } = usageModule();
    expect(problems).toEqual([]);
    expect(fs.readFileSync(path.join(root, 'src/templates/usage.generated.ts'), 'utf8')).toBe(text);
  });
});

describe('template content rules', () => {
  const sources = Object.fromEntries(TEMPLATE_SLUGS.map((s) => [s, readSource(s)]));

  it.each([...TEMPLATE_SLUGS])('%s has no hard-coded colours outside marked product colours', (slug) => {
    const bad = sources[slug]!.split('\n').filter((l) => /#[0-9a-fA-F]{3,8}\b(?![\w-])|\brgba?\(|\bhsla?\(|\boklch\(/.test(l) && !l.includes('/* product colour */'));
    expect(bad).toEqual([]);
  });

  it.each([...TEMPLATE_SLUGS])('%s claims no ratings, reviews, testimonials or invented stats', (slug) => {
    const src = sources[slug]!;
    for (const c of ['TestimonialCard', 'ReviewSummary', 'ProductRating', 'StatsStrip', 'NumberTicker', 'LogoCloud', 'TrustBadges']) expect(src, c).not.toContain(`A.${c}`);
    expect(src).not.toMatch(/\brating=\{|\breviews=\{/);
  });

  it.each([...TEMPLATE_SLUGS])('%s uses only placeholder contact details', (slug) => {
    const src = sources[slug]!;
    // Real-looking Bangladeshi mobile numbers (01[3-9] + 8 digits, Latin or Bangla digits) and real-world email domains.
    expect(src).not.toMatch(/\b01[3-9]\d{8}\b/);
    expect(src).not.toMatch(/০১[৩-৯][০-৯]{8}/);
    for (const m of src.matchAll(/[\w.+-]+@([\w-]+\.)+[a-z]{2,}/g)) expect(m[0]).toMatch(/\.example$/);
  });
});

describe('server render', () => {
  it.each([...TEMPLATE_SLUGS])('%s renders the demo label and every section in its recommended theme', (slug) => {
    const { meta, default: Page } = mods[slug]!;
    const html = renderToString(<A.ThemeRoot theme={themeFor(meta)} lang={meta.lang}><Page /></A.ThemeRoot>);
    expect(html).toContain('data-demo-label');
    expect(html).toContain(DEMO_LABEL[meta.lang]);
    for (const s of meta.sections) expect(html, `section "${s}"`).toContain(`data-section="${sectionId(s)}"`);
    if (meta.lang === 'bn') expect(html).toMatch(/lang="bn"/);
  });
});

describe('client render', () => {
  let errors: unknown[][] = [];
  beforeEach(() => { errors = []; vi.spyOn(console, 'error').mockImplementation((...a) => { errors.push(a); }); });
  afterEach(() => vi.restoreAllMocks());

  it.each([...TEMPLATE_SLUGS])('%s mounts in light and dark without React warnings', (slug) => {
    const { meta, default: Page } = mods[slug]!;
    for (const mode of ['light', 'dark'] as const) {
      const r = render(<A.ThemeRoot theme={themeFor(meta, mode)}><Page /></A.ThemeRoot>);
      expect(r.container.querySelector('[data-demo-label]')).toBeTruthy();
      r.unmount();
    }
    expect(errors.map((e) => e.map(String).join(" ").slice(0, 3000))).toEqual([]);
  });
});

describe('template behaviour', () => {
  const mount = (slug: (typeof TEMPLATE_SLUGS)[number]) => { const { meta, default: Page } = mods[slug]!; return render(<A.ThemeRoot theme={themeFor(meta)}><Page /></A.ThemeRoot>); };

  it('bd-cod-storefront: prices in taka with Bangla digits; adding to the bag updates the count and the checkout', () => {
    mount('bd-cod-storefront');
    expect(screen.getAllByText('৳৪৫০').length).toBeGreaterThan(0);
    const bag = screen.getByRole('link', { name: 'ব্যাগ, ১টি পণ্য' });
    expect(bag).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'হাতে বোনা গামছা (২টি) ব্যাগে যোগ করুন' }));
    expect(screen.getByRole('link', { name: 'ব্যাগ, ২টি পণ্য' })).toBeTruthy();
    expect(screen.getByText('ব্যাগে ২টি পণ্য। চার ধাপে অর্ডার শেষ।')).toBeTruthy();
    // Wallets are unnamed demo entries with placeholder numbers.
    for (const w of ['ওয়ালেট ক', 'ওয়ালেট খ', 'ওয়ালেট গ']) expect(screen.getAllByText(w).length).toBeGreaterThan(0);
  });

  it('coaching-centre: education components speak Bangla through labels', () => {
    mount('coaching-centre');
    expect(screen.getByText('এখান থেকে শুরু করুন')).toBeTruthy();
    expect(screen.getByText('প্রশ্ন ১ / ৩')).toBeTruthy();
    expect(screen.getByText('কোর্স সমাপনী সনদ')).toBeTruthy();
    fireEvent.click(screen.getByRole('radio', { name: /−১/ }));
    fireEvent.click(screen.getByRole('button', { name: 'উত্তর মিলিয়ে দেখুন' }));
    expect(screen.getByText('ঠিক উত্তর!')).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/Continue here|Check answer|Certificate of completion|\bPrint\b/);
  });

  it('restaurant: a dish goes through the modifier dialog into the order with its price', () => {
    mount('restaurant');
    fireEvent.click(screen.getByRole('button', { name: 'Add Lamb kofta' }));
    const dialog = screen.getByRole('dialog', { name: 'Lamb kofta' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Add · $19.00' }));
    expect(screen.getByText('1 × Lamb kofta')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Order (2)' })).toBeTruthy();
  });

  it('healthcare: booking will not continue past date and time without a slot', () => {
    mount('healthcare');
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByText('Choose a time to continue')).toBeTruthy();
  });

  it('ngo-donation: the submit button names the amount and frequency, and the thank-you says nothing was charged', () => {
    mount('ngo-donation');
    const give = screen.getByRole('button', { name: 'Give $40 a month' });
    fireEvent.change(screen.getByLabelText(/Email for your receipt/), { target: { value: 'a@b.example' } });
    fireEvent.submit(give.closest('form')!);
    expect(screen.getByText(/nothing was charged/)).toBeTruthy();
  });

  it('mobile-app: an empty filter shows the empty state with a way back', () => {
    mount('mobile-app');
    fireEvent.click(screen.getByRole('radio', { name: 'Later' }));
    expect(screen.getByText('Nothing listed yet')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'See this week' }));
    expect(screen.getByText('Low Light Festival', { selector: 'h2' })).toBeTruthy();
  });
});

describe('starter export', () => {
  it('turns a template into package code without registry metadata', () => {
    const out = starterSource(readSource('saas-landing'));
    expect(out).toContain("from '@tarunno/artui';");
    expect(out).toContain("from './kit';");
    expect(out).not.toMatch(/\.\.\/index|TemplateMeta|usage\(|export const meta/);
  });

  it.each(TARGETS.map((t) => [t]))('%s starters have the files a project needs', async (target) => {
    for (const slug of ['saas-landing', 'bd-cod-storefront'] as const) {
      const files = await exportTemplate(slug, target);
      const by = Object.fromEntries(files.map((f) => [f.path, f.content]));
      for (const p of ['package.json', 'artui.theme.json', 'src/App.tsx', 'src/Page.tsx', 'src/kit.tsx', 'src/styles/artui-theme.css', 'README.md', 'tsconfig.json']) expect(by[p], `${slug}/${target}: ${p}`).toBeTruthy();
      const pkg = JSON.parse(by['package.json']!);
      expect(pkg.dependencies['@tarunno/artui']).toMatch(/^\^\d/);
      expect(pkg.dependencies['@tarunno/articon']).toMatch(/^\^\d/);
      expect(pkg.scripts.build).toBeTruthy();
      const theme = JSON.parse(by['artui.theme.json']!);
      expect(theme.paletteId).toBe(mods[slug]!.meta.recommendedPalettes[0]);
      expect(theme.style).toBe(mods[slug]!.meta.stylePack);
      const entry = target === 'vite' ? by['src/main.tsx'] : target === 'next' ? by['app/layout.tsx'] : by['src/pages/index.astro'];
      expect(entry).toContain('@tarunno/artui/styles.css');
      if (slug === 'bd-cod-storefront') {
        expect(pkg.dependencies['@fontsource/hind-siliguri']).toBeTruthy();
        expect(by['src/App.tsx']).toContain('"script":"auto"');
        expect(by['src/App.tsx']).toContain('lang="bn"');
      }
      if (target === 'next') expect(by['src/App.tsx']!.startsWith("'use client';")).toBe(true);
      if (target === 'astro') expect(by['src/pages/index.astro']).toContain('<App client:load />');
    }
  });
});

describe('education component labels', () => {
  it('LearningPath, LessonList, QuizQuestion and CertificatePreview keep English defaults and accept replacements', () => {
    const { container, rerender } = render(<>
      <A.LearningPath modules={[{ id: 'a', title: 'One', lessons: 2, completed: 1 }, { id: 'b', title: 'Two', lessons: 2, completed: 0, locked: true }]} />
      <A.LessonList lessons={[{ id: 'l', title: 'L', duration: '1m', status: 'done' }]} />
    </>);
    expect(container.textContent).toContain('Continue here');
    expect(container.textContent).toContain('Unlocks when you finish the module before.');
    expect(container.textContent).toContain('(completed)');
    rerender(<>
      <A.LearningPath modules={[{ id: 'a', title: 'One', lessons: 2, completed: 1 }, { id: 'b', title: 'Two', lessons: 2, completed: 0, locked: true }]} labels={{ continueHere: 'এখান থেকে', locked: 'বন্ধ আছে', progress: (c, n) => `${n}-এর ${c}` }} />
      <A.LessonList lessons={[{ id: 'l', title: 'L', duration: '1m', status: 'done' }]} labels={{ done: 'শেষ' }} />
    </>);
    expect(container.textContent).toContain('এখান থেকে');
    expect(container.textContent).toContain('বন্ধ আছে');
    expect(container.textContent).toContain('(শেষ)');
    expect(screen.getByRole('progressbar').getAttribute('aria-valuetext')).toBe('2-এর 1');
  });

  it('QuizQuestion and CertificatePreview use the replacement text', () => {
    render(<>
      <A.QuizQuestion n={1} total={2} question="Q?" correct="a" options={[{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }]} labels={{ counter: (n, t) => `${n}/${t}`, check: 'মিলিয়ে দেখুন', correct: 'ঠিক' }} />
      <A.CertificatePreview recipient="R" title="T" issuer="I" date={new Date(2026, 0, 2)} credentialId="X1" labels={{ kind: 'সনদ', certifies: 'প্রত্যয়ন', completed: 'শেষ করেছেন', id: 'আইডি' }} />
    </>);
    expect(screen.getByText('1/2')).toBeTruthy();
    fireEvent.click(screen.getByRole('radio', { name: 'A' }));
    fireEvent.click(screen.getByRole('button', { name: 'মিলিয়ে দেখুন' }));
    expect(screen.getByText('ঠিক')).toBeTruthy();
    for (const t of ['সনদ', 'প্রত্যয়ন', 'শেষ করেছেন']) expect(screen.getByText(t)).toBeTruthy();
    expect(screen.getByText('আইডি X1')).toBeTruthy();
  });
});

// Keep act() imported for React 19 testing-library interop in this file.
void act;
