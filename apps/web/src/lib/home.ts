// The home page's behaviour (S-02) without a framework: the header island already uses most of the page's script
// allowance (S-38), so each heavy part here is an import that waits until it is needed.
import { trackEvent } from './counter.ts';
import { copyText } from './clipboard.ts';
import { followDisplay, reducedMotion } from './display.ts';
import { PREFS_EVENT, lowDataOn, readPrefs, shownMode } from './prefs.ts';
import { applySitePalette, resetSitePalette, sitePalette } from './site-palette.ts';

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel)!;
const all = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)];
/** Runs `fn` once, when the element is about to scroll into view. */
function whenNear(el: Element, fn: () => void) {
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn(); } }, { rootMargin: '200px' });
  io.observe(el);
}

// ---- hero: icon field ----
function iconField(field: HTMLElement) {
  const links = all<HTMLAnchorElement>('a', field);
  const shown = () => links.filter((a) => a.offsetParent !== null); // phones show fewer
  const go = (a: HTMLAnchorElement) => { for (const l of links) l.tabIndex = l === a ? 0 : -1; };
  field.addEventListener('focusin', (e) => go(e.target as HTMLAnchorElement));
  field.addEventListener('keydown', (e) => {
    const list = shown();
    const at = list.indexOf(document.activeElement as HTMLAnchorElement);
    const cols = getComputedStyle(field).gridTemplateColumns.split(' ').length;
    const step: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols, Home: -at, End: list.length - 1 - at };
    if (at < 0 || !(e.key in step)) return;
    e.preventDefault();
    list[at + step[e.key]!]?.focus();
  });

  let live: Promise<typeof import('./home-icons.ts')> | undefined;
  let soundTimer = 0;
  const on = (a: HTMLAnchorElement) => a.matches(':hover') || a.matches(':focus-visible');
  const wake = async (a: HTMLAnchorElement) => {
    if (reducedMotion() || lowDataOn()) return;
    const m = await (live ??= import('./home-icons.ts')).catch(() => { live = undefined; return null; });
    const def = m && await m.loadIcon(a.dataset.icon as Parameters<typeof m.loadIcon>[0]);
    if (!m || !def) return;
    if (!a.dataset.live) {
      a.dataset.live = '';
      const icon = m.mount(a, def, { size: 32, sound: false });
      if (on(a)) icon.play(); // the pointer was here before the icon was
    }
    // Sound is off unless the visitor turned it on. One icon at a time, and none for a pointer that only passes over.
    clearTimeout(soundTimer);
    if (readPrefs().sound === true) soundTimer = window.setTimeout(() => { if (on(a)) m.playSound(def.sound, a.firstElementChild!); }, 120);
  };
  for (const type of ['pointerover', 'focusin'] as const) field.addEventListener(type, (e) => {
    const a = (e.target as Element).closest('a');
    if (a && !a.contains((e as PointerEvent).relatedTarget as Node | null)) void wake(a);
  });
}

// ---- hero: shuffle ----
function shuffle(box: HTMLElement) {
  const palettes = JSON.parse(box.dataset.palettes!) as Record<string, string>;
  const dark = new Set(JSON.parse(box.dataset.dark ?? '[]') as string[]);
  const live = $('[role="status"]', box);
  const reset = $<HTMLButtonElement>('[data-reset]', box);
  let queue: string[] = [];
  let queueMode = shownMode();
  // PRESS-IT.md §4.1: Shuffle walks light palettes in light mode and dark ones in dark mode.
  const refill = () => {
    queueMode = shownMode();
    queue = Object.keys(palettes).filter((s) => s !== sitePalette() && dark.has(s) === (queueMode === 'dark'));
    for (let i = queue.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [queue[i], queue[j]] = [queue[j]!, queue[i]!]; }
  };
  const show = () => {
    const slug = sitePalette();
    box.toggleAttribute('data-tried', !!slug);
    const chip = $<HTMLAnchorElement>('.home-chip--tried', box);
    if (slug && palettes[slug]) { chip.href = `/palettes/${slug}`; chip.textContent = palettes[slug]!; }
    reset.hidden = !slug;
  };
  const fade = async (change: () => Promise<unknown> | void) => {
    const d = document as Document & { startViewTransition?: (f: () => unknown) => { finished: Promise<void> } };
    if (!d.startViewTransition || reducedMotion()) return void await change();
    const el = document.documentElement;
    el.dataset.shuffling = ''; // landing.css: a 200 ms cross-fade
    await d.startViewTransition(change).finished.catch(() => undefined);
    delete el.dataset.shuffling;
  };
  $('[data-shuffle]', box).addEventListener('click', () => void fade(async () => {
    // Offline, a palette that was never fetched can't load: move on to one that was.
    for (let tries = 0; tries < Object.keys(palettes).length; tries++) {
      if (!queue.length || queueMode !== shownMode()) refill();
      const slug = queue.pop()!;
      if (!(await applySitePalette(slug))) continue;
      live.classList.add('aui-vh');
      live.textContent = live.dataset.text!.replace('{paletteName}', palettes[slug]!);
      show();
      // The next ones, so Shuffle answers at once and keeps working offline (the service worker keeps them).
      if (!lowDataOn()) for (const next of queue.slice(-4)) void fetch(`/theme/palette/${next}.css`).catch(() => undefined);
      return;
    }
    live.textContent = box.dataset.offline!;
    live.classList.remove('aui-vh');
  }));
  reset.addEventListener('click', () => { void fade(() => { resetSitePalette(); show(); }); live.textContent = reset.textContent; $('[data-shuffle]', box).focus(); });
  window.addEventListener(PREFS_EVENT, show); // the Display menu has the same reset
  show();
}

// ---- draw teaser ----
function drawTeaser(box: HTMLElement) {
  const list = $('ul', box);
  const slots = [...list.children]; // empty places until there are matches
  const note = $('[data-note]', box);
  const live = $('[aria-live]', box);
  const clear = $<HTMLButtonElement>('button', box);
  const text = box.dataset as Record<string, string>;
  let status = 'loading';
  /** The line above the canvas always says something: if it came and went, the canvas would move under the pen. */
  const say = (s: string) => { note.textContent = s; };
  // Strokes drawn while the pad's code is on its way are kept and played back to it.
  const canvas = $<HTMLCanvasElement>('canvas', box);
  const early: PointerEvent[] = [];
  const keep = (e: PointerEvent) => { early.push(e); };
  const types = ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'] as const;
  for (const t of types) canvas.addEventListener(t, keep);
  void import('./draw-pad.ts').then(({ createDrawPad }) => {
    for (const t of types) canvas.removeEventListener(t, keep);
    const pad = createDrawPad(canvas, {
      onStart: () => { if (status === 'loading') say(text.loading!); },
      onStatus: (s) => { status = s; say(s === 'ready' ? text.hint! : s === 'worker' ? text.errWorker! : text.errFeatures!); },
      onCount: (n) => {
        clear.disabled = !n;
        if (!n) { list.replaceChildren(...slots); live.textContent = ''; }
      },
      onResults: (found, final) => {
        const six = found.slice(0, 6);
        list.replaceChildren(...six.map(({ name }) => {
          const li = document.createElement('li');
          const a = Object.assign(document.createElement('a'), { href: `/icons/${name}`, className: 'home-draw__tile' });
          a.innerHTML = `<svg width="40" height="40" aria-hidden="true" focusable="false"><use href="/sprites/outline.svg#${name}"/></svg>`;
          a.append(Object.assign(document.createElement('span'), { textContent: name }));
          li.append(a);
          return li;
        }));
        if (final && six[0]) live.textContent = text.live!.replace('{n}', String(six.length)).replace('{name}', six[0].name);
      },
    });
    clear.addEventListener('click', () => pad.clear());
    for (const e of early) canvas.dispatchEvent(new PointerEvent(e.type, e));
    if (!lowDataOn()) pad.load(); // in low-data mode the shapes (245 KB) wait for the first stroke
  });
}

// ---- agent cards ----
function agentCards(box: HTMLElement) {
  const live = $('[role="status"]', box);
  box.addEventListener('click', async (e) => {
    const btn = (e.target as Element).closest<HTMLButtonElement>('button[data-client]');
    if (!btn) return;
    const code = $('code', btn.closest('li')!);
    const ok = await copyText(code.textContent!);
    if (ok) void trackEvent(`install:${btn.dataset.client}:install_copy`);
    else getSelection()?.selectAllChildren(code);
    live.textContent = ok ? box.dataset.copied! : box.dataset.failed!;
    const label = $('.aui-btn__content', btn);
    const before = label.textContent;
    if (!ok || before === box.dataset.copied) return;
    label.textContent = box.dataset.copied!;
    setTimeout(() => { label.textContent = before; }, 1600);
  });
}

// ---- Theme Lab teaser ----
function themeTeaser(box: HTMLElement) {
  const root = $('.home-stack', box);
  box.addEventListener('change', () => {
    const picked = $<HTMLInputElement>('input:checked', box);
    void import('./home-theme.ts').then((m) => {
      $<HTMLAnchorElement>('[data-lab]', box).href = m.applyStack(root, picked.value, picked.dataset.mode as 'light' | 'dark', $<HTMLSelectElement>('select', box).value);
    });
  });
}

// ---- live numbers ----
async function liveNumbers(box: HTMLElement) {
  const cells = all('[data-count]', box);
  try {
    const { callConvex } = await import('./convex.ts');
    const totals = await callConvex<Record<string, number>>('query', 'counters:totals', { keys: cells.map((c) => c.dataset.count!) });
    const texts = cells.map((c) => totals[c.dataset.count!]!.toLocaleString('en')); // all or nothing: a missing number throws here
    cells.forEach((c, i) => { c.textContent = texts[i]!; c.removeAttribute('aria-busy'); });
  } catch {
    $('dl', box).hidden = true;
    $('[data-down]', box).hidden = false;
  }
}

followDisplay();
iconField($('.home-field'));
shuffle($('.home-palette'));
agentCards($('.home-agents'));
themeTeaser($('.home-lab'));
whenNear($('.home-draw'), () => drawTeaser($('.home-draw')));
whenNear($('.home-live'), () => void liveNumbers($('.home-live')));
