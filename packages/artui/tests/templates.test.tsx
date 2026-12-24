import fs from 'node:fs';
import path from 'node:path';
import { StrictMode, type ComponentType } from 'react';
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

  it('keeps BD templates English by default, Bangla-ready, with Bangladesh palettes first', () => {
    for (const slug of ['bd-cod-storefront', 'coaching-centre'] as const) {
      const m = mods[slug]!.meta;
      expect(m.lang).toBe('en');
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
    const bad = sources[slug]!.split('\n').filter((l) => /#[0-9a-fA-F]{3,8}\b(?![\w-])|\brgba?\(|\bhsla?\(|\boklch\((?!from var\()/.test(l) && !l.includes('/* product colour */'));
    expect(bad).toEqual([]);
  });

  it.each([...TEMPLATE_SLUGS])('%s claims no ratings, reviews, testimonials or invented stats', (slug) => {
    const src = sources[slug]!;
    for (const c of ['TestimonialCard', 'ReviewSummary', 'ProductRating', 'StatsStrip', 'NumberTicker', 'LogoCloud', 'TrustBadges']) expect(src, c).not.toContain(`A.${c}`);
    expect(src).not.toMatch(/\brating=\{|\breviews=\{/);
  });

  it.each(['bd-cod-storefront', 'coaching-centre'] as const)('%s keeps numbers numeric: no hand-typed Bangla digits (they go through toBanglaDigits / formatBDT)', (slug) => {
    const lines = sources[slug]!.split('\n').filter((l) => /[০-৯]/.test(l));
    expect(lines).toEqual([]);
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
  const BANGLA = /[\u0980-\u09F2\u09F4-\u09FF]/;
  const bdPage = (slug: 'bd-cod-storefront' | 'coaching-centre', locale?: 'en' | 'bn') => {
    const { meta, default: Page } = mods[slug]! as unknown as { meta: TemplateModule['meta']; default: ComponentType<{ locale?: 'en' | 'bn' }> };
    return renderToString(<A.ThemeRoot theme={themeFor(meta)} lang={locale ?? meta.lang}><Page locale={locale} /></A.ThemeRoot>);
  };
  it.each(['bd-cod-storefront', 'coaching-centre'] as const)('%s renders Bangla with locale="bn": demo label, every section and lang', (slug) => {
    const html = bdPage(slug, 'bn');
    expect(html).toContain('data-demo-label');
    expect(html).toContain(DEMO_LABEL.bn);
    for (const s of mods[slug]!.meta.sections) expect(html, `section "${s}"`).toContain(`data-section="${sectionId(s)}"`);
    expect(html).toMatch(/lang="bn"/);
  });
  it.each(['bd-cod-storefront', 'coaching-centre'] as const)('%s renders no Bangla letter or digit by default', (slug) => {
    const html = bdPage(slug);
    expect(html).not.toMatch(BANGLA);
    expect(html).not.toMatch(/lang="bn"/);
  });
  // Truth rule: no invented social proof or usage figures in any template's rendered text (visible text and labels).
  const SOCIAL_PROOF = /\b(most|many|thousands of|millions of) (teams|people|customers|users|employers|companies|students|patients)\b|trusted by|loved by|\d[\d,.]*\s*(k|m)?\+?\s*(users|customers|teams|companies|downloads)\b|#1\b|award[- ]winning/i;
  it.each([...TEMPLATE_SLUGS])('%s makes no invented social-proof or usage claims', (slug) => {
    const { meta, default: Page } = mods[slug]!;
    const host = document.createElement('div');
    host.innerHTML = renderToString(<A.ThemeRoot theme={themeFor(meta)} lang={meta.lang}><Page /></A.ThemeRoot>);
    const labels = Array.from(host.querySelectorAll('[aria-label],[title],[alt],[placeholder]')).flatMap((el) => ['aria-label', 'title', 'alt', 'placeholder'].map((a) => el.getAttribute(a) ?? ''));
    const text = [host.textContent ?? '', ...labels].join('\n');
    expect(text.match(SOCIAL_PROOF)?.[0] ?? null).toBeNull();
  });
  it('the social-proof guard catches the phrases it is meant to', () => {
    for (const bad of ['Most teams pick this', 'Trusted by 2,000 teams', '10k+ users', 'Many employers do.', 'Loved by customers']) expect(bad, bad).toMatch(SOCIAL_PROOF);
    for (const ok of ['Recommended', 'Some employers do; ask yours.', 'Northfield added 40 seats', 'Team plan']) expect(ok, ok).not.toMatch(SOCIAL_PROOF);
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
  const mount = (slug: (typeof TEMPLATE_SLUGS)[number], locale?: 'en' | 'bn') => {
    const { meta, default: Page } = mods[slug]! as unknown as { meta: TemplateModule['meta']; default: ComponentType<{ locale?: 'en' | 'bn' }> };
    return render(<A.ThemeRoot theme={themeFor(meta)}><Page locale={locale} /></A.ThemeRoot>);
  };
  /** Visible text plus accessible names and placeholders, without the inline stylesheet. */
  const pageText = (selector: string) => {
    const page = document.querySelector(selector)!.cloneNode(true) as HTMLElement;
    page.querySelectorAll('style').forEach((n) => n.remove());
    const attrs = Array.from(page.querySelectorAll('[aria-label],[aria-valuetext],[title],[alt],[placeholder]')).flatMap((el) => ['aria-label', 'aria-valuetext', 'title', 'alt', 'placeholder'].map((a) => el.getAttribute(a) ?? ''));
    return [page.textContent ?? '', ...attrs].join('\n');
  };
  const BANGLA_TEXT = /[\u0980-\u09F2\u09F4-\u09FF]/;

  it('bd-cod-storefront: English by default with Latin digits; adding to the bag updates the count and the checkout', () => {
    mount('bd-cod-storefront');
    expect(screen.getAllByText('৳450').length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: 'Bag, 1 item' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Add to bag: Handwoven gamchha towels (2)' }));
    expect(screen.getByRole('link', { name: 'Bag, 2 items' })).toBeTruthy();
    expect(screen.getByText('2 items in your bag. Order in four steps.')).toBeTruthy();
    for (const w of ['Wallet A', 'Wallet B', 'Wallet C']) expect(screen.getAllByText(w).length).toBeGreaterThan(0);
    expect(pageText('.tpl-bd')).not.toMatch(BANGLA_TEXT);
  });

  it('coaching-centre: English by default, with no Bangla anywhere', () => {
    mount('coaching-centre');
    expect(screen.getByText('Continue here')).toBeTruthy();
    expect(screen.getByText('Question 1 / 3')).toBeTruthy();
    expect(screen.getByText('Certificate of completion')).toBeTruthy();
    fireEvent.click(screen.getByRole('radio', { name: /−1/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Check answer' }));
    expect(screen.getByText('Correct!')).toBeTruthy();
    const lessons = document.querySelector('.aui-lessons')!;
    expect(Array.from(lessons.querySelectorAll('.aui-lessons__n')).map((n) => n.textContent).filter(Boolean)).toEqual(['3', '4', '5']);
    expect(screen.getByText('If a = 2i + 3j and b = i − j, what is a · b?')).toBeTruthy();
    expect(screen.getByRole('list', { name: 'Legal' })).toBeTruthy();
    expect(pageText('.tpl-cc')).not.toMatch(BANGLA_TEXT);
  });

  it('bd-cod-storefront: prices in taka with Bangla digits; adding to the bag updates the count and the checkout', () => {
    mount('bd-cod-storefront', 'bn');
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
    mount('coaching-centre', 'bn');
    expect(screen.getByText('এখান থেকে শুরু করুন')).toBeTruthy();
    expect(screen.getByText('প্রশ্ন ১ / ৩')).toBeTruthy();
    expect(screen.getByText('কোর্স সমাপনী সনদ')).toBeTruthy();
    fireEvent.click(screen.getByRole('radio', { name: /−১/ }));
    fireEvent.click(screen.getByRole('button', { name: 'উত্তর মিলিয়ে দেখুন' }));
    expect(screen.getByText('ঠিক উত্তর!')).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/Continue here|Check answer|Certificate of completion|\bPrint\b/);
    // Lesson and module numbers, times and the quiz all print Bangla digits; no Latin digit in the page's visible text
    // except the demo phone mask and the vector letters.
    const lessons = document.querySelector('.aui-lessons')!;
    expect(Array.from(lessons.querySelectorAll('.aui-lessons__n')).map((n) => n.textContent).filter(Boolean)).toEqual(['৩', '৪', '৫']);
    expect(Array.from(document.querySelectorAll('.aui-lpath__dot')).map((n) => n.textContent).some((t) => /[০-৯]/.test(t ?? ''))).toBe(true);
    expect(screen.getByText('যদি a = ২i + ৩j এবং b = i − j হয়, তবে a · b কত?')).toBeTruthy();
    const page = document.querySelector('.tpl-cc')!.cloneNode(true) as HTMLElement;
    page.querySelectorAll('style').forEach((n) => n.remove());
    // The certificate's credential ID is a code and stays Latin, like the phone mask.
    expect(page.textContent!.replace('DEMO-2026-0042', '')).not.toMatch(/[0-9]/);
    expect(screen.getByText(/© ২০\d*|© [০-৯]{4}/)).toBeTruthy();
    expect(screen.getByRole('list', { name: 'আইনি তথ্য' })).toBeTruthy();
  });

  describe('ai-workspace stream', () => {
    beforeEach(() => { vi.useFakeTimers(); });
    afterEach(() => { vi.useRealTimers(); });
    const streams = (spy: { mock: { calls: unknown[][] } }) => spy.mock.calls.filter((c) => c[1] === 40).length;
    it('a second run during the 700 ms tool delay replaces the first: one stream, one reply (StrictMode mounts the effect twice)', () => {
      const si = vi.spyOn(globalThis, 'setInterval');
      const { meta, default: Page } = mods['ai-workspace']!;
      render(<StrictMode><A.ThemeRoot theme={themeFor(meta)}><Page /></A.ThemeRoot></StrictMode>);
      act(() => { vi.advanceTimersByTime(20_000); });
      expect(streams(si)).toBe(1);
      expect(screen.getAllByText(/Here is the overdue-invoice summary/)).toHaveLength(1);
      expect(screen.queryByRole('button', { name: /stop/i })).toBeNull();
    });
    it('unmounting during the tool delay clears it: the stream never starts afterwards', () => {
      const si = vi.spyOn(globalThis, 'setInterval');
      const r = mount('ai-workspace');
      act(() => { vi.advanceTimersByTime(300); });
      r.unmount();
      act(() => { vi.advanceTimersByTime(20_000); });
      expect(streams(si)).toBe(0);
    });
    it('Stop during the tool delay stops for good (the delayed stream never starts)', () => {
      const si = vi.spyOn(globalThis, 'setInterval');
      mount('ai-workspace');
      fireEvent.click(screen.getByRole('button', { name: /stop/i }));
      act(() => { vi.advanceTimersByTime(20_000); });
      expect(streams(si)).toBe(0);
      expect(screen.queryByText(/Here is the overdue-invoice summary/)).toBeNull();
    });
    it('under reduced motion the reply appears at once, with no typing timer', () => {
      (globalThis as any).__reduced = true;
      const si = vi.spyOn(globalThis, 'setInterval');
      try {
        mount('ai-workspace');
        expect(screen.getByText(/Here is the overdue-invoice summary/)).toBeTruthy();
        expect(streams(si)).toBe(0);
        expect(screen.queryByRole('button', { name: /stop/i })).toBeNull();
      } finally { (globalThis as any).__reduced = false; }
    });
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
        expect(by['src/App.tsx']).toContain('lang="en"');
        expect(by['src/Page.tsx']).toContain("locale = 'en'");
        expect(by['src/Page.tsx']).toContain('lang={locale}');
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

describe('LessonList and LearningPath behaviour', () => {
  const lessons = [
    { id: 'a', title: 'Intro', duration: '5m', status: 'done' as const, href: '#a' },
    { id: 'b', title: 'Vectors', duration: '9m', status: 'current' as const, href: '#b' },
    { id: 'c', title: 'Quiz', duration: '4m', status: 'locked' as const, href: '#c' },
    { id: 'd', title: 'Review', duration: '6m', status: 'todo' as const },
  ];
  it('LessonList: an ordered list; only the current lesson is aria-current="step"; locked lessons are not links; status is in text, numbers are decorative', () => {
    render(<A.LessonList lessons={lessons} />);
    const list = screen.getByRole('list');
    expect(list.tagName).toBe('OL');
    expect(within(list).getAllByRole('listitem')).toHaveLength(4);
    const links = within(list).getAllByRole('link');
    expect(links.map((a) => a.textContent)).toEqual(['Intro', 'Vectors']);
    expect(screen.getByRole('link', { name: 'Vectors' })).toHaveAttribute('aria-current', 'step');
    expect(screen.getByRole('link', { name: 'Intro' })).not.toHaveAttribute('aria-current');
    expect(screen.queryByRole('link', { name: 'Quiz' })).toBeNull();
    const items = within(list).getAllByRole('listitem');
    expect(items[2]!.textContent).toContain('(locked)');
    expect(items[1]!.querySelector('.aui-lessons__n')).toHaveAttribute('aria-hidden', 'true');
  });
  it('formatNumber prints lesson and module numbers in another digit set (Latin by default)', () => {
    const { container, rerender } = render(<><A.LessonList lessons={lessons} /><A.LearningPath modules={[{ id: 'x', title: 'X', lessons: 2, completed: 0 }, { id: 'y', title: 'Y', lessons: 2, completed: 0 }]} /></>);
    expect(Array.from(container.querySelectorAll('.aui-lessons__n')).map((n) => n.textContent)).toEqual(['', '2', '3', '4']);
    expect(Array.from(container.querySelectorAll('.aui-lpath__dot')).map((n) => n.textContent)).toEqual(['1', '2']);
    rerender(<><A.LessonList lessons={lessons} formatNumber={A.toBanglaDigits} /><A.LearningPath formatNumber={A.toBanglaDigits} modules={[{ id: 'x', title: 'X', lessons: 2, completed: 0 }, { id: 'y', title: 'Y', lessons: 2, completed: 0 }]} /></>);
    expect(Array.from(container.querySelectorAll('.aui-lessons__n')).map((n) => n.textContent)).toEqual(['', '২', '৩', '৪']);
    expect(Array.from(container.querySelectorAll('.aui-lpath__dot')).map((n) => n.textContent)).toEqual(['১', '২']);
  });
});

describe('CertificatePreview behaviour', () => {
  it('is a labelled landscape sheet; Print marks only this sheet for printing, calls print, and cleans up after printing', () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    render(<A.CertificatePreview recipient="Tasnim" title="Vectors" issuer="Demo school" date={new Date(2026, 0, 2)} credentialId="X1" verifyUrl="https://example.com/v/X1" />);
    const sheet = screen.getByRole('article', { name: 'Certificate: Vectors' });
    expect(sheet).toHaveAttribute('data-orientation', 'landscape');
    expect(screen.getByRole('img', { name: 'Verify at https://example.com/v/X1' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Print' }));
    expect(print).toHaveBeenCalledTimes(1);
    expect(sheet).toHaveAttribute('data-print-target');
    expect(document.documentElement).toHaveAttribute('data-aui-print');
    act(() => { window.dispatchEvent(new Event('afterprint')); });
    expect(sheet).not.toHaveAttribute('data-print-target');
    expect(document.documentElement).not.toHaveAttribute('data-aui-print');
  });
});

// Keep act() imported for React 19 testing-library interop in this file.
void act;
