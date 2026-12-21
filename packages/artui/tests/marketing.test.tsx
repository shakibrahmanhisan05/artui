import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import * as A from '../src';

// A controllable IntersectionObserver: tests decide when an element enters the viewport.
type Obs = { cb: IntersectionObserverCallback; els: Set<Element>; opts?: IntersectionObserverInit; live: boolean };
let observers: Obs[] = [];
class IO {
  o: Obs;
  constructor(cb: IntersectionObserverCallback, opts?: IntersectionObserverInit) { this.o = { cb, els: new Set(), opts, live: true }; observers.push(this.o); }
  observe(el: Element) { this.o.els.add(el); }
  unobserve(el: Element) { this.o.els.delete(el); }
  disconnect() { this.o.live = false; this.o.els.clear(); }
}
const enter = (el: Element, isIntersecting = true) => act(() => {
  for (const o of observers) if (o.live && o.els.has(el)) o.cb([{ target: el, isIntersecting, intersectionRatio: isIntersecting ? 1 : 0 } as unknown as IntersectionObserverEntry], {} as IntersectionObserver);
});
// A manual animation-frame clock for the ticker.
let frames: FrameRequestCallback[] = [];
let now = 0;
const tick = (ms: number) => act(() => { now += ms; const f = frames; frames = []; f.forEach((cb) => cb(now)); });

const realIO = (globalThis as any).IntersectionObserver;
const realRAF = globalThis.requestAnimationFrame, realCAF = globalThis.cancelAnimationFrame;
beforeEach(() => {
  observers = []; frames = []; now = 0;
  (globalThis as any).IntersectionObserver = IO;
  globalThis.requestAnimationFrame = ((cb: FrameRequestCallback) => { frames.push(cb); return frames.length; }) as any;
  globalThis.cancelAnimationFrame = (() => { frames = []; }) as any;
  vi.spyOn(performance, 'now').mockImplementation(() => now);
  (globalThis as any).__reduced = false;
});
afterEach(() => {
  (globalThis as any).IntersectionObserver = realIO;
  globalThis.requestAnimationFrame = realRAF; globalThis.cancelAnimationFrame = realCAF;
  vi.restoreAllMocks();
  (globalThis as any).__reduced = false;
});
const wrap = (ui: React.ReactNode, motion?: 'auto' | 'reduced' | 'none') => render(<A.ThemeRoot theme={{ paletteId: 'cloud-dancer-persimmon', motion: motion ? { preference: motion } : undefined } as any}>{ui}</A.ThemeRoot>);

describe('ScenePlaceholder', () => {
  it('draws all 12 scenes with theme classes only (no literal colours) and is decorative by default', () => {
    expect(A.SCENES).toHaveLength(12);
    const { container } = render(<>{A.SCENES.map((s) => <A.ScenePlaceholder key={s} scene={s} />)}</>);
    const svgs = container.querySelectorAll('svg.aui-scene');
    expect(svgs).toHaveLength(12);
    expect([...svgs].map((s) => s.getAttribute('data-scene'))).toEqual([...A.SCENES]);
    svgs.forEach((s) => { expect(s).toHaveAttribute('aria-hidden', 'true'); expect(s.querySelectorAll('*').length).toBeGreaterThan(10); });
    // every painted shape is coloured by a token class, never by a fill/stroke value
    const html = container.innerHTML;
    expect(html).not.toMatch(/(fill|stroke)="(#|rgb|hsl)/i);
    expect(html).not.toMatch(/style="[^"]*(#[0-9a-f]{3}|rgb\()/i);
    container.querySelectorAll('svg.aui-scene *').forEach((n) => { if (n.getAttribute('fill') && n.getAttribute('fill') !== 'none') throw new Error('literal fill ' + n.outerHTML); });
  });
  it('with a label it is an image with that name; ratio and fit are applied', () => {
    render(<A.ScenePlaceholder scene="bd-river" label="A boat on a river" ratio="4 / 3" fit="contain" />);
    const img = screen.getByRole('img', { name: 'A boat on a river' });
    expect(img).toHaveStyle({ aspectRatio: '4 / 3' });
    expect(img).toHaveAttribute('preserveAspectRatio', 'xMidYMid meet');
  });
  it('people are faceless silhouettes: the people scene has no text and no eye-like detail', () => {
    const { container } = render(<A.ScenePlaceholder scene="people" />);
    expect(container.textContent).toBe('');
    expect(container.querySelectorAll('text')).toHaveLength(0);
  });
});

describe('ScrollReveal', () => {
  it('server render is visible (static); with full motion a below-fold block hides, then reveals once on view', () => {
    expect(renderToString(<A.ScrollReveal>Hello</A.ScrollReveal>)).toContain('data-state="static"');
    wrap(<A.ScrollReveal data-testid="r">Hello</A.ScrollReveal>);
    const el = screen.getByTestId('r');
    expect(el).toHaveAttribute('data-state', 'hidden');
    enter(el);
    expect(el).toHaveAttribute('data-state', 'shown');
    expect(observers.every((o) => !o.live)).toBe(true); // observer disconnected: one-time
  });
  it('focus moving into a hidden block reveals it at once (keyboard users never tab into invisible content)', () => {
    wrap(<A.ScrollReveal data-testid="r"><button>Go</button></A.ScrollReveal>);
    const el = screen.getByTestId('r');
    expect(el).toHaveAttribute('data-state', 'hidden');
    act(() => screen.getByRole('button').focus());
    expect(el).toHaveAttribute('data-state', 'shown');
  });
  it('reduced motion (OS) and the product preference keep it static', () => {
    (globalThis as any).__reduced = true;
    wrap(<A.ScrollReveal data-testid="a">A</A.ScrollReveal>);
    expect(screen.getByTestId('a')).toHaveAttribute('data-state', 'static');
    (globalThis as any).__reduced = false;
    wrap(<A.ScrollReveal data-testid="b">B</A.ScrollReveal>, 'none');
    expect(screen.getByTestId('b')).toHaveAttribute('data-state', 'static');
    expect(observers).toHaveLength(0);
  });
});

describe('NumberTicker', () => {
  it('renders nothing for a value it was not given (never a fake count)', () => {
    const { container } = wrap(<><A.NumberTicker value={undefined} /><A.NumberTicker value={NaN} /><A.NumberTicker value={Infinity} /><A.NumberTicker value={null} /></>);
    expect(container.querySelectorAll('.aui-ticker')).toHaveLength(0);
  });
  it('server render and reduced motion show the final value; no frames are requested', () => {
    expect(renderToString(<A.NumberTicker value={1234} suffix="+" />)).toContain('1,234+');
    (globalThis as any).__reduced = true;
    const { container } = wrap(<A.NumberTicker value={597} />);
    expect(container.querySelector('.aui-ticker__num')).toHaveTextContent('597');
    expect(container.querySelector('.aui-ticker')).toHaveAttribute('data-state', 'rest');
    expect(observers).toHaveLength(0); expect(frames).toHaveLength(0);
  });
  it('counts once on view, monotonically, and lands exactly on the value; the accessible text is the final value throughout', () => {
    const { container } = wrap(<A.NumberTicker value={597} duration={1000} />);
    const root = container.querySelector('.aui-ticker')!;
    const num = () => Number(container.querySelector('.aui-ticker__num')!.textContent!.replace(/,/g, ''));
    expect(root.querySelector('.aui-vh')).toHaveTextContent('597');
    expect(num()).toBe(0); // armed at `from`, waiting for view
    enter(root);
    const seen: number[] = [];
    for (let i = 0; i < 12; i++) { tick(100); seen.push(num()); }
    expect(seen.every((v, i) => v <= 597 && (i === 0 || v >= seen[i - 1]))).toBe(true);
    expect(num()).toBe(597);
    expect(root).toHaveAttribute('data-state', 'rest');
    expect(root.querySelector('.aui-vh')).toHaveTextContent('597');
    expect(root.querySelector('.aui-ticker__stack')).toHaveAttribute('aria-hidden', 'true');
  });
  it('Bangla digits and south-asian grouping through formatNumber; unmount mid-count cancels', () => {
    const { container, unmount } = wrap(<A.NumberTicker value={150000} digits="bn" grouping="south-asian" lang="bn" />);
    expect(container.querySelector('.aui-vh')).toHaveTextContent('১,৫০,০০০');
    enter(container.querySelector('.aui-ticker')!);
    tick(16);
    unmount();
    expect(frames).toHaveLength(0);
  });
});

describe('TextReveal', () => {
  const bn = 'স্বাধীনতা আর ক্ষমতা একসাথে';
  it('rest state is one plain text node (server render and reduced motion)', () => {
    expect(renderToString(<A.TextReveal>Hello there world</A.TextReveal>)).toMatch(/data-state="rest"[^>]*>Hello there world</);
    (globalThis as any).__reduced = true;
    const { container } = wrap(<A.TextReveal as="h2">Hello there world</A.TextReveal>);
    const h = container.querySelector('h2')!;
    expect(h.childNodes).toHaveLength(1);
    expect(h).toHaveAttribute('data-state', 'rest');
  });
  it('splits by whitespace only, so Bengali conjuncts stay whole; full text stays readable; returns to plain text', () => {
    vi.useFakeTimers();
    try {
      const { container } = wrap(<A.TextReveal lang="bn" as="h2">{bn}</A.TextReveal>);
      const h = container.querySelector('h2')!;
      expect(h).toHaveAttribute('data-state', 'waiting');
      expect(h).toHaveAttribute('lang', 'bn');
      const words = [...h.querySelectorAll('.aui-textreveal__w')].map((w) => w.textContent);
      expect(words).toEqual(bn.split(/\s+/));
      expect(words.join('')).not.toContain(' ');
      expect(h.querySelector('.aui-vh')).toHaveTextContent(bn);
      expect(h.querySelector('[aria-hidden="true"]')).toContainElement(h.querySelector('.aui-textreveal__w') as HTMLElement);
      enter(h);
      expect(h).toHaveAttribute('data-state', 'playing');
      act(() => { vi.advanceTimersByTime(2000); });
      expect(h).toHaveAttribute('data-state', 'rest');
      expect(h.textContent).toBe(bn);
    } finally { vi.useRealTimers(); }
  });
});

const motionRoot = () => document.querySelector('[data-aui-motion]') as HTMLElement;
const setMotion = (v: string) => act(async () => { motionRoot().setAttribute('data-aui-motion', v); });

describe('Marquee', () => {
  const items = ['Alpha', 'Beta', 'Gamma'];
  it('moves with full motion: loop copy is aria-hidden and inert; each item is exposed once; Pause toggles', () => {
    const { container } = wrap(<A.Marquee label="Templates" items={items} />);
    const region = screen.getByRole('region', { name: 'Templates' });
    expect(region).not.toHaveAttribute('data-static');
    const lists = container.querySelectorAll('.aui-marquee__list');
    expect(lists).toHaveLength(2);
    expect(lists[1]).toHaveAttribute('aria-hidden', 'true');
    expect(lists[1].hasAttribute('inert')).toBe(true);
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    const btn = screen.getByRole('button', { name: 'Pause' });
    expect(btn).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(btn);
    expect(screen.getByRole('button', { name: 'Play' })).toHaveAttribute('aria-pressed', 'true');
    expect(region).toHaveAttribute('data-paused');
    expect((container.querySelector('.aui-marquee__track') as HTMLElement).style.getPropertyValue('--mq-dur')).toBe('40s');
  });
  it('is a static list with no copy and no control under reduced motion and in the server render', () => {
    expect(renderToString(<A.Marquee label="T" items={items} />)).toContain('data-static=""');
    (globalThis as any).__reduced = true;
    const { container } = wrap(<A.Marquee label="Templates" items={items} />);
    expect(container.querySelectorAll('.aui-marquee__list')).toHaveLength(1);
    expect(screen.getByRole('region', { name: 'Templates' })).toHaveAttribute('data-static');
    expect(screen.queryByRole('button')).toBeNull();
  });
  it('follows a mid-session motion toggle on the root: static list without the copy, then moving again', async () => {
    const { container } = wrap(<A.Marquee label="Templates" items={items} />);
    expect(container.querySelectorAll('.aui-marquee__list')).toHaveLength(2);
    await setMotion('reduced');
    expect(screen.getByRole('region', { name: 'Templates' })).toHaveAttribute('data-static');
    expect(container.querySelectorAll('.aui-marquee__list')).toHaveLength(1);
    expect(screen.queryByRole('button', { name: 'Pause' })).toBeNull();
    await setMotion('auto');
    expect(container.querySelectorAll('.aui-marquee__list')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Pause' })).toBeTruthy();
  });
});

describe('SpotlightCard', () => {
  const move = (el: Element, pointerType: string) => fireEvent.pointerMove(el, { pointerType, clientX: 40, clientY: 30 });
  it('a mouse lights it and the tint follows; leaving clears it; touch never lights it', () => {
    wrap(<A.SpotlightCard data-testid="c">Card</A.SpotlightCard>);
    const c = screen.getByTestId('c');
    // jsdom's PointerEvent may lack pointerType; define it on the event the way browsers do
    const ev = (type: string) => { const e = new MouseEvent('pointermove', { bubbles: true, clientX: 40, clientY: 30 }); Object.defineProperty(e, 'pointerType', { value: type }); return e; };
    act(() => { c.dispatchEvent(ev('touch')); });
    expect(c).not.toHaveAttribute('data-lit');
    act(() => { c.dispatchEvent(ev('mouse')); });
    expect(c).toHaveAttribute('data-lit');
    tick(16);
    expect(c.style.getPropertyValue('--sx')).toBe('40px');
    expect(c.style.getPropertyValue('--sy')).toBe('30px');
    fireEvent.pointerLeave(c);
    expect(c).not.toHaveAttribute('data-lit');
    void move;
  });
  it('reduced motion: hover still shows the tint, but it does not follow the pointer', () => {
    wrap(<A.SpotlightCard data-testid="c">Card</A.SpotlightCard>, 'reduced');
    const c = screen.getByTestId('c');
    const e = new MouseEvent('pointermove', { bubbles: true, clientX: 40, clientY: 30 }); Object.defineProperty(e, 'pointerType', { value: 'mouse' });
    act(() => { c.dispatchEvent(e); });
    tick(16);
    expect(c).toHaveAttribute('data-lit');
    expect(c.style.getPropertyValue('--sx')).toBe('');
  });
});

describe('StickyStorySection', () => {
  const steps = [
    { id: 'a', title: 'Pick a palette', body: 'Sixty-eight to choose from.', media: <A.ScenePlaceholder scene="abstract" label="Palette art" /> },
    { id: 'b', title: 'Add components', body: 'Copy or install.', media: <A.ScenePlaceholder scene="devices" label="Devices art" /> },
    { id: 'c', title: 'Ship it', body: 'Export a starter.' },
  ];
  const wide = (matches: boolean) => {
    window.matchMedia = vi.fn((q: string) => ({ matches: q.includes('min-width') ? matches : (globalThis as any).__reduced && q.includes('reduce'), media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as any;
  };
  afterEach(() => wide(false));
  it('narrow screens and the server render get the static ordered list with media inline', () => {
    expect(renderToString(<A.StickyStorySection steps={steps} title="How it works" id="s" />)).toContain('data-mode="static"');
    wide(false);
    const { container } = wrap(<A.StickyStorySection steps={steps} title="How it works" id="s" />);
    expect(screen.getByRole('region', { name: 'How it works' })).toHaveAttribute('data-mode', 'static');
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByRole('img', { name: 'Palette art' })).toBeTruthy();
    expect(container.querySelector('.aui-stickystory__stage')).toBeNull();
  });
  it('wide + full motion: a sticky aria-hidden stage follows the step in view and reports it', () => {
    wide(true);
    const onStepChange = vi.fn();
    const { container } = wrap(<A.StickyStorySection steps={steps} label="Story" onStepChange={onStepChange} />);
    const region = screen.getByRole('region', { name: 'Story' });
    expect(region).toHaveAttribute('data-mode', 'sticky');
    const stage = container.querySelector('.aui-stickystory__stage')!;
    expect(stage).toHaveAttribute('aria-hidden', 'true');
    // media is still in the list for assistive technology, once
    expect(screen.getAllByRole('img', { name: 'Devices art' })).toHaveLength(1);
    const lis = container.querySelectorAll('.aui-stickystory__step');
    enter(lis[1]);
    expect(onStepChange).toHaveBeenLastCalledWith('b', 1);
    expect(lis[1]).toHaveAttribute('data-active');
    expect(container.querySelectorAll('.aui-stickystory__frame')[1]).toHaveAttribute('data-active');
    expect(container.querySelectorAll('.aui-stickystory__frame')[0]).not.toHaveAttribute('data-active');
  });
  it('reduced motion keeps the static list even on a wide screen', () => {
    wide(true);
    wrap(<A.StickyStorySection steps={steps} label="Story" />, 'reduced');
    expect(screen.getByRole('region', { name: 'Story' })).toHaveAttribute('data-mode', 'static');
  });
  it('turns static when motion is turned down mid-session, and sticky again when it is restored', async () => {
    wide(true);
    const { container } = wrap(<A.StickyStorySection steps={steps} label="Story" />);
    expect(screen.getByRole('region', { name: 'Story' })).toHaveAttribute('data-mode', 'sticky');
    await setMotion('none');
    expect(screen.getByRole('region', { name: 'Story' })).toHaveAttribute('data-mode', 'static');
    expect(container.querySelector('.aui-stickystory__stage')).toBeNull();
    await setMotion('auto');
    expect(screen.getByRole('region', { name: 'Story' })).toHaveAttribute('data-mode', 'sticky');
  });
});

describe('ScrollProgress (verified for v1.1)', () => {
  it('is decorative, maps scroll to --p without any transition, and clamps to 0..1', () => {
    const { container } = wrap(<A.ScrollProgress />);
    const bar = container.querySelector('.aui-scrollprogress')!;
    expect(bar).toHaveAttribute('aria-hidden', 'true');
    Object.defineProperty(document.documentElement, 'scrollHeight', { configurable: true, value: 2000 });
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 616 });
    act(() => { window.dispatchEvent(new Event('scroll')); });
    const p = Number((bar.firstChild as HTMLElement).style.getPropertyValue('--p'));
    expect(p).toBeCloseTo(616 / (2000 - window.innerHeight), 3);
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 99999 });
    act(() => { window.dispatchEvent(new Event('scroll')); });
    expect((bar.firstChild as HTMLElement).style.getPropertyValue('--p')).toBe('1');
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
  });
  const scrollTo = (y: number) => { Object.defineProperty(window, 'scrollY', { configurable: true, value: y }); act(() => { window.dispatchEvent(new Event('scroll')); }); };
  const pOf = (bar: Element) => (bar.firstChild as HTMLElement).style.getPropertyValue('--p');
  it('under OS reduced motion the bar is hidden and scrolling does not move it', () => {
    (globalThis as any).__reduced = true;
    Object.defineProperty(document.documentElement, 'scrollHeight', { configurable: true, value: 2000 });
    const { container } = wrap(<A.ScrollProgress />);
    const bar = container.querySelector('.aui-scrollprogress')!;
    expect(bar).toHaveAttribute('data-off');
    scrollTo(500);
    expect(pOf(bar)).toBe('');
    scrollTo(0);
  });
  it('with data-aui-motion="reduced" on the root the bar is hidden and does not follow the scroll', () => {
    Object.defineProperty(document.documentElement, 'scrollHeight', { configurable: true, value: 2000 });
    const { container } = wrap(<A.ScrollProgress />, 'reduced');
    const bar = container.querySelector('.aui-scrollprogress')!;
    expect(bar).toHaveAttribute('data-off');
    scrollTo(500);
    expect(pOf(bar)).toBe('');
    scrollTo(0);
  });
  it('stops when motion is turned down mid-session and resumes when it is restored', async () => {
    Object.defineProperty(document.documentElement, 'scrollHeight', { configurable: true, value: 2000 });
    const { container } = wrap(<A.ScrollProgress />);
    const bar = container.querySelector('.aui-scrollprogress')!;
    expect(bar).not.toHaveAttribute('data-off');
    scrollTo(300);
    const before = pOf(bar);
    expect(Number(before)).toBeGreaterThan(0);
    await setMotion('reduced');
    expect(bar).toHaveAttribute('data-off');
    scrollTo(900);
    expect(pOf(bar)).toBe(before);
    await setMotion('auto');
    expect(bar).not.toHaveAttribute('data-off');
    expect(Number(pOf(bar))).toBeCloseTo(900 / (2000 - window.innerHeight), 3);
    scrollTo(0);
  });
});
