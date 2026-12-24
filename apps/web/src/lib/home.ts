// The home page's behaviour (S-02 v2, PRESS-IT.md §6.2) without a framework. The page works without it: the board
// stays a picture, the dashboard and the sketch show their end states. Heavy parts (animated icons, the draw pad, the
// counters) are imports that wait until they are needed.
import { trackEvent } from './counter.ts';
import { copyText } from './clipboard.ts';
import { followDisplay, loadSound, reducedMotion, unlockSound } from './display.ts';
import { PREFS_EVENT, lowDataOn, readPrefs, writePrefs } from './prefs.ts';
import { applySitePalette, resetSitePalette, sitePalette } from './site-palette.ts';

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const all = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)];
const calm = () => reducedMotion() || lowDataOn();
/** Bangla digits on /bn (S-00), as the build writes them. */
// Built from code points (U+09E6 is Bangla zero) so English pages' scripts carry no Bangla characters (PRESS-IT §7).
const digits = (n: number) => (document.documentElement.lang === 'bn' ? String(n).replace(/\d/g, (d) => String.fromCharCode(0x09e6 + Number(d))) : String(n));
const soundOn = () => readPrefs().sound === true;
/** Runs `fn` once, when the element is about to scroll into view. */
function whenNear(el: Element, fn: () => void, margin = '200px') {
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn(); } }, { rootMargin: margin });
  io.observe(el);
}
function whenSeen(el: Element, fn: () => void, threshold = 0.3) {
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn(); } }, { threshold });
  io.observe(el);
}

// ---- animated icons (Articon), shared by the board and the sound keys ----
type Icons = typeof import('./home-icons.ts');
type Def = NonNullable<Awaited<ReturnType<Icons['loadIcon']>>>;
let iconsMod: Promise<Icons | null> | undefined;
const iconsLib = () => (iconsMod ??= import('./home-icons.ts').catch(() => { iconsMod = undefined; return null; }));
const defs = new Map<string, Promise<Def | null>>();
const defOf = (name: string) => {
  if (!defs.has(name)) defs.set(name, iconsLib().then((m) => (m ? m.loadIcon(name as Parameters<Icons['loadIcon']>[0]) : null)).then((d) => d ?? null).catch(() => null));
  return defs.get(name)!;
};
/** At most 12 icons move at once (design-reference §4). */
let moving = 0;
const MAX_MOVING = 12;
const live = new WeakMap<Element, { play: () => void }>();
/** Plays the icon inside `host` (the key's `.hm-ico`, which Articon re-renders whole): the animation unless motion is
 *  reduced, the sound if it is on. */
async function playIcon(host: HTMLElement, name: string, size: number, sound: boolean) {
  const [m, def] = await Promise.all([iconsLib(), defOf(name)]);
  if (!m || !def) return;
  if (sound && soundOn()) m.playSound(def.sound, host);
  if (calm() || moving >= MAX_MOVING) return;
  let icon = live.get(host);
  if (!icon) { icon = m.mount(host, def, { size, sound: false, animate: 'none' }); live.set(host, icon); }
  moving++;
  icon.play();
  window.setTimeout(() => { moving--; }, 900);
}
// Starting the browser's audio costs a long main-thread task (about 80 ms on a phone): only when sound is on. Turning it on
// later is itself a press, and display.ts and Articon warm the audio there.
function wake(): void { if (soundOn()) unlockSound(); }

async function playSoundOf(name: string, el: Element) {
  if (!soundOn()) return;
  const [m, def] = await Promise.all([iconsLib(), defOf(name)]);
  if (m && def) m.playSound(def.sound, el);
}

// ---- 1. the board ----
function hero(section: HTMLElement) {
  const root = document.documentElement;
  const board = $('[data-board]', section)!;
  const press = $<HTMLButtonElement>('[data-press-me]', board)!;
  const keys = all<HTMLButtonElement>('.hm-k', board);
  const sheet = $('.hm-sheet', section)!;
  const chip = $('[data-name]', section)!;
  const chipLink = $<HTMLAnchorElement>('a', chip)!;
  board.removeAttribute('inert');

  const wide = matchMedia('(min-width: 960px)');
  let waved = false; // the wave has run this visit: keys out of sight then are lit when they come into view
  /** On wide screens the keys under the sheet or below the fold are hidden and skipped by the arrow keys. */
  const cover = () => {
    if (!wide.matches) for (const k of keys) k.removeAttribute('data-under');
    else {
      const s = sheet.getBoundingClientRect(), h = section.getBoundingClientRect();
      const rects = keys.map((k) => k.getBoundingClientRect());
      keys.forEach((k, i) => {
        const r = rects[i]!;
        const ox = Math.max(0, Math.min(r.right, s.right + 8) - Math.max(r.left, s.left - 8));
        const oy = Math.max(0, Math.min(r.bottom, s.bottom + 8) - Math.max(r.top, s.top - 8));
        const under = ox * oy > 0.15 * r.width * r.height || r.top + r.height / 2 > h.bottom;
        k.toggleAttribute('data-under', under);
      });
    }
    // Keys a resize brought into view (either way across 960 px) come lit; hidden ones stay as they are (a restyle each).
    if (waved) for (const k of keys) if (!k.hasAttribute('data-on') && !k.hasAttribute('data-under') && k.offsetParent !== null) { k.dataset.on = ''; k.dataset.settled = ''; }
  };
  new ResizeObserver(() => requestAnimationFrame(cover)).observe(section);

  // One tab stop; the arrow keys move to the nearest key in that direction (the grid is not regular round "Press me").
  const usable = () => [press, ...keys].filter((k) => k.offsetParent !== null && !k.hasAttribute('data-under'));
  const centre = (r: DOMRect) => [r.left + r.width / 2, r.top + r.height / 2] as const;
  const DIRS: Record<string, [number, number]> = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };
  board.addEventListener('focusin', (e) => { for (const k of [press, ...keys]) k.tabIndex = k === e.target ? 0 : -1; });
  board.addEventListener('keydown', (e) => {
    const list = usable();
    const at = document.activeElement as HTMLElement;
    if (!list.includes(at as HTMLButtonElement)) return;
    let next: HTMLElement | undefined;
    if (e.key === 'Home') next = list[0];
    else if (e.key === 'End') next = list[list.length - 1];
    else if (DIRS[e.key]) {
      const [dx, dy] = DIRS[e.key]!;
      const [ax, ay] = centre(at.getBoundingClientRect());
      let best = Infinity;
      for (const k of list) {
        if (k === at) continue;
        const [bx, by] = centre(k.getBoundingClientRect());
        const main = (bx - ax) * dx + (by - ay) * dy;
        const cross = Math.abs((bx - ax) * dy + (by - ay) * dx);
        if (main <= 4) continue;
        const score = main + cross * 2.5;
        if (score < best) { best = score; next = k; }
      }
    } else return;
    e.preventDefault();
    next?.focus();
  });

  // The press: colour spreads from the pressed key at about 14 keys a second; about 12 icons play as it passes.
  const lit = () => board.hasAttribute('data-lit');
  if (root.hasAttribute('data-pressed')) { board.dataset.lit = ''; board.dataset.live = ''; }
  /** The keys in sight, each with its moment (seconds after a press on `from`), nearest first. */
  const waveFrom = (from: HTMLElement, quiet: boolean) => {
    const shown = keys.filter((k) => k.offsetParent !== null && !k.hasAttribute('data-under'));
    const rects = shown.map((k) => k.getBoundingClientRect());
    const [fx, fy] = centre(from.getBoundingClientRect());
    const pitch = (rects[0]?.width ?? 80) * 1.1;
    return shown.map((k, i) => {
      const [x, y] = centre(rects[i]!);
      return { k, d: quiet ? 0 : Math.hypot(x - fx, y - fy) / pitch / 14 };
    }).sort((a, b) => a.d - b.d);
  };
  /** Eleven keys spread across the wave, each played as the colour reaches it; the twelfth slot is kept for a tap. */
  const players = (order: { k: HTMLElement; d: number }[]) => {
    const WAVE = MAX_MOVING - 1, step = Math.max(1, Math.floor(order.length / WAVE));
    return order.filter((_, i) => i % step === 0 && i / step < WAVE);
  };
  const spread = (from: HTMLElement) => {
    const quiet = calm();
    const order = waveFrom(from, quiet);
    const shown = order.map((o) => o.k);
    // Each key keeps its moment (ms after the press) and is lit then, a few at a time: lighting all of them at once,
    // each on a CSS delay, restyled the whole board in one long task and kept every frame of the wave busy.
    for (const { k, d } of order) k.dataset.at = String(Math.round(d * 1000));
    board.dataset.lit = '';
    board.dataset.live = '';
    try { localStorage.setItem('artui:pressed', '1'); } catch { /* storage blocked: the board is lit for this visit only */ }
    let next = 0;
    const start = performance.now();
    // After the last fade, the covers give their layers back a few keys a frame (all at once is one long restyle).
    const done = () => {
      waved = true;
      const held = [...shown]; // only keys in sight were painted, so only they hold layers
      const free = () => { for (const k of held.splice(0, 6)) k.dataset.settled = ''; if (held.length) requestAnimationFrame(free); };
      window.setTimeout(() => requestAnimationFrame(free), 600);
    };
    // About 22 small batches a second, each in a task of its own that also works out the new styles, so the frame
    // that draws them stays short.
    const light = () => {
      const t = (performance.now() - start) / 1000;
      while (next < order.length && order[next]!.d <= t) order[next++]!.k.dataset.on = '';
      if (next) void getComputedStyle(order[next - 1]!.k).color;
      if (next < order.length) window.setTimeout(light, 45);
      else done();
    };
    // Only the keys in sight are lit now; the rest when a resize shows them. (Not :root[data-pressed] either: that
    // restyles the whole board in one go. The head script sets it on the next visit, from artui:pressed.)
    if (quiet) { for (const k of shown) k.dataset.on = ''; done(); return; }
    light(); // the pressed key and its neighbours answer in this frame
    for (const { k, d } of players(order)) {
      void defOf(k.dataset.n!);
      window.setTimeout(() => void playIcon($('.hm-ico', k)!, k.dataset.n!, 40, false), d * 1000 + 120);
    }
  };
  // Articon re-renders an icon whole the first time it plays. A mouse reaches the board before the press, so the icons
  // a press on "Press me" will play are made ready then, one per idle moment, and the press only starts them.
  const idle = (fn: () => void) => { if ('requestIdleCallback' in window) requestIdleCallback(() => fn(), { timeout: 1000 }); else setTimeout(fn, 50); };
  const ready = async (k: HTMLElement) => {
    const host = $('.hm-ico', k)!;
    const [m, def] = await Promise.all([iconsLib(), defOf(k.dataset.n!)]);
    if (m && def && !lit() && !live.has(host)) live.set(host, m.mount(host, def, { size: 40, sound: false, animate: 'none' }));
  };
  const readyWave = () => {
    if (lit() || calm()) return;
    const queue = players(waveFrom(press, false)).map((o) => o.k);
    const one = () => { const k = queue.shift(); if (k && !lit()) void ready(k).then(() => idle(one)); };
    idle(one);
  };
  const showName = (k: HTMLElement) => {
    const r = k.getBoundingClientRect(), h = section.getBoundingClientRect();
    chipLink.href = `/icons/${k.dataset.n}`;
    chipLink.textContent = chip.dataset.open!.replace('{name}', k.getAttribute('aria-label')!);
    chip.hidden = false;
    const w = chip.offsetWidth / 2 + 8;
    chip.style.left = `${Math.min(h.width - w, Math.max(w, r.left - h.left + r.width / 2))}px`;
    chip.style.top = `${Math.max(chip.offsetHeight + 8, r.top - h.top)}px`;
  };
  board.addEventListener('click', (e) => {
    const k = (e.target as Element).closest<HTMLElement>('.hm-k, [data-press-me]');
    if (!k) return;
    wake();
    if (!lit()) { spread(k); void playSoundOf(k === press ? 'rocket' : k.dataset.n!, k); if (k !== press) showName(k); return; }
    if (k === press) { spread(press); void playSoundOf('rocket', press); return; }
    void playIcon($('.hm-ico', k)!, k.dataset.n!, 40, true);
    showName(k);
  });
  board.addEventListener('pointerover', (e) => { void iconsLib(); if (soundOn()) void loadSound(); if (e.pointerType === 'mouse') readyWave(); }, { once: true });
  // Before the first press, give each cover its layer while the page is idle (see home.css), so the wave doesn't wait.
  if (!lit() && !calm()) {
    const prime = () => { if (!lit()) board.dataset.prime = ''; };
    if ('requestIdleCallback' in window) requestIdleCallback(prime, { timeout: 2000 }); else setTimeout(prime, 1200);
    board.addEventListener('pointerover', prime, { once: true });
    board.addEventListener('focusin', prime, { once: true });
  }

  // Nobody has pressed after 1.5 s: "Press me" dips once by itself.
  if (!lit() && !calm()) window.setTimeout(() => { if (!lit()) press.dataset.dip = ''; }, 1500);
  press.addEventListener('animationend', () => { delete press.dataset.dip; });
}

// ---- "Send this to my computer" and the Copy keys ----
function sendAndCopy(section: HTMLElement) {
  const text = section.dataset;
  for (const b of all<HTMLButtonElement>('[data-send]')) b.hidden = false;
  document.addEventListener('click', async (e) => {
    const t = e.target as Element;
    const send = t.closest<HTMLElement>('[data-send]');
    const copy = t.closest<HTMLElement>('[data-copy]');
    if (!send && !copy) return;
    const key = (send ?? copy)!;
    const note = $('[role="status"].hm-note', key.closest('[data-agent], .hm-hero')!)!;
    /** In the hero the note is a chip just above the key (home.css); a done message goes after a while, a failure
     *  (which may hold the link to copy by hand) stays. */
    const say = (msg: string, done: boolean) => {
      note.textContent = msg;
      note.toggleAttribute('data-done', done);
      window.clearTimeout(Number(note.dataset.timer));
      if (!note.matches('.hm-hero > .hm-note')) return;
      const box = note.parentElement!.getBoundingClientRect(), r = key.getBoundingClientRect();
      note.style.left = `${Math.max(16, Math.min(r.left - box.left, box.width - note.offsetWidth - 16))}px`;
      note.style.top = `${r.top - box.top}px`;
      if (done) note.dataset.timer = String(window.setTimeout(() => { note.textContent = ''; }, 4000));
    };
    if (send) {
      const url = location.origin + (send.dataset.sendPath ?? '/');
      if (navigator.share) {
        try { await navigator.share({ title: text.sendTitle, url }); return; } catch (err) { if ((err as Error).name === 'AbortError') return; }
      }
      const sent = await copyText(url);
      say(sent ? text.sent! : text.sendFail!.replace('{url}', url), sent);
      return;
    }
    const ok = await copyText(copy!.dataset.copy!);
    if (ok) void trackEvent(`install:${copy!.dataset.client}:install_copy`);
    say(ok ? text.copyDone! : text.copyFail!, ok);
    if (!ok) { const code = $('code', copy!.parentElement!.closest('.hm-panel, .hm-cmd')!); if (code) getSelection()?.selectAllChildren(code); }
  });
}

// ---- 2. palettes ----
function palettes(box: HTMLElement) {
  const keys = all<HTMLButtonElement>('[data-pal]', box);
  const names = JSON.parse(box.dataset.names!) as Record<string, string>;
  const note = $('[data-pal-live]', box)!;
  const sync = () => { const now = sitePalette() ?? ''; for (const k of keys) k.setAttribute('aria-pressed', String(k.dataset.pal === now)); };
  for (const k of keys) k.hidden = false;
  sync();
  window.addEventListener(PREFS_EVENT, sync);
  box.addEventListener('click', async (e) => {
    const k = (e.target as Element).closest<HTMLButtonElement>('[data-pal]');
    if (!k) return;
    const slug = k.dataset.pal!;
    if (!slug) resetSitePalette();
    else if (!(await applySitePalette(slug))) { note.textContent = box.dataset.offline!; return; }
    note.textContent = box.dataset.live!.replace('{paletteName}', slug ? names[slug]! : box.dataset.site!);
    sync();
  });
}

// ---- 2. the dashboard draws itself once, when it is first seen ----
/** 12345.6 → "12,345.6" with `dp` decimals (en-US grouping), for the count-up: toLocaleString built an ICU formatter
 *  on every frame, about 40 ms of the first one on a slow phone. */
const grouped = (v: number, dp: number) => {
  const [int, frac] = v.toFixed(dp).split('.');
  return int!.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (frac ? `.${frac}` : '');
};
function dashboard(fig: HTMLElement) {
  whenSeen(fig, () => {
    fig.dataset.seen = ''; // the tiles rise (home.css)
    // Start every part of the drawing: they wait paused (home.css). Working out the styles here, in this task, keeps
    // the first frame of the drawing short.
    const runs = fig.getAnimations({ subtree: true });
    for (const a of runs) a.play();
    // Draw once: a tile that a narrow layout hides and shows again (a phone turned, a window resized) would rise and
    // wipe in a second time. So once the drawing has ended, the next resize drops every animation (home.css) just
    // before it lays the page out again; dropping them as soon as they end restyled the whole picture for nothing.
    const finite = runs.filter((a) => a.effect?.getComputedTiming().endTime !== Infinity);
    void Promise.all(finite.map((a) => a.finished.catch(() => undefined))).then(() => {
      addEventListener('resize', () => { fig.dataset.drawn = ''; }, { once: true });
    });
    if (calm()) return;
    for (const el of all('.aui-stat__value', fig)) {
      const final = el.textContent ?? '';
      const m = /^(\D*)([\d,]+(?:\.\d+)?)(.*)$/.exec(final);
      if (!m) continue;
      const [, pre, num, post] = m;
      const target = Number(num!.replace(/,/g, ''));
      const dp = num!.includes('.') ? num!.split('.')[1]!.length : 0;
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / 1100);
        const v = target * (1 - (1 - p) ** 3);
        el.textContent = p < 1 ? `${pre}${grouped(v, dp)}${post}` : final;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }, 0.25);
}

// ---- 3. the sketch snaps into its icon (phones) / a live pad (wide screens) ----
function snap(box: HTMLElement) {
  if (calm()) return; // the end state is already drawn
  const again = $<HTMLButtonElement>('[data-again]', box)!;
  box.dataset.armed = '';
  const play = () => { delete box.dataset.play; void box.offsetWidth; box.dataset.play = ''; };
  whenSeen(box, play, 0.4);
  again.hidden = false;
  again.addEventListener('click', play);
  $('svg', box)!.addEventListener('click', play);
}

function livePad(section: HTMLElement, wrap: HTMLElement) {
  const canvas = $<HTMLCanvasElement>('canvas', wrap)!;
  const sample = $<SVGElement>('.hm-pad__sample', wrap)!;
  const clear = $<HTMLButtonElement>('[data-clear]', wrap)!;
  const head = $('[data-matches-head]', wrap)!;
  const list = $('[data-matches]', wrap)!;
  const say = $('[data-pad-live]', wrap)!;
  const first = { head: head.textContent!, list: [...list.children] };
  const text = section.dataset;
  const early: PointerEvent[] = [];
  const keep = (e: PointerEvent) => { early.push(e); };
  const types = ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'] as const;
  for (const t of types) canvas.addEventListener(t, keep);
  const nice = (n: string) => n.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  void import('./draw-pad.ts').then(({ createDrawPad }) => {
    for (const t of types) canvas.removeEventListener(t, keep);
    let status = 'loading';
    const pad = createDrawPad(canvas, {
      onStart: () => { sample.setAttribute('hidden', ''); head.textContent = status === 'loading' ? text.loading! : text.yours!; },
      onStatus: (s) => { status = s; if (s === 'features') head.textContent = text.errFeatures!; else if (s === 'worker') head.textContent = text.errWorker!; },
      onCount: (n) => {
        clear.hidden = !n;
        if (!n) { sample.removeAttribute('hidden'); head.textContent = first.head; list.replaceChildren(...first.list); say.textContent = ''; }
      },
      onResults: (found, final) => {
        head.textContent = text.yours!;
        list.replaceChildren(...found.slice(0, 12).map(({ name, pct }) => {
          const li = document.createElement('li');
          li.innerHTML = `<a class="key hm-match" data-tone="surface" href="/icons/${name}"><span class="key__top"><svg width="28" height="28" aria-hidden="true" focusable="false"><use href="/sprites/outline.svg#${name}"/></svg><span class="key__label"></span><span class="hm-pct">${pct}%</span></span></a>`;
          li.querySelector('.key__label')!.textContent = nice(name);
          return li;
        }));
        if (final && found[0]) say.textContent = text.live!.replace('{n}', digits(Math.min(12, found.length))).replace('{name}', nice(found[0].name));
      },
    });
    clear.addEventListener('click', () => pad.clear());
    for (const e of early) canvas.dispatchEvent(new PointerEvent(e.type, e));
    if (!lowDataOn()) pad.load();
  });
}

// ---- 4. sound keys: with sound off, the first tap asks once, in place ----
function drums(box: HTMLElement) {
  const ask = $('[data-ask]', box.parentElement!)!;
  let asked = false;
  let last: HTMLElement | null = null;
  box.addEventListener('click', (e) => {
    const k = (e.target as Element).closest<HTMLElement>('.hm-drum');
    if (!k) return;
    last = k;
    wake();
    void playIcon($('.hm-ico', k)!, k.dataset.n!, 48, true);
    if (!soundOn() && !asked) { asked = true; ask.hidden = false; void loadSound(); }
  });
  box.addEventListener('pointerover', () => { void iconsLib(); }, { once: true });
  $('[data-ask-yes]', ask)!.addEventListener('click', () => {
    writePrefs({ sound: true });
    unlockSound();
    ask.hidden = true;
    if (last) { void playSoundOf(last.dataset.n!, last); last.focus(); }
  });
  $('[data-ask-no]', ask)!.addEventListener('click', () => { ask.hidden = true; last?.focus(); });
}

// ---- 6. the client row (tabs) ----
function tabs(block: HTMLElement) {
  const list = $('[data-tabs]', block)!;
  const tabsIn = all<HTMLButtonElement>('[role="tab"]', list);
  const pick = (tab: HTMLButtonElement, focus: boolean) => {
    for (const t of tabsIn) { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; }
    for (const p of all('[data-panel]', block)) p.hidden = p.dataset.panel !== tab.dataset.tab;
    if (focus) tab.focus();
  };
  list.hidden = false;
  list.addEventListener('click', (e) => { const t = (e.target as Element).closest<HTMLButtonElement>('[role="tab"]'); if (t) pick(t, false); });
  list.addEventListener('keydown', (e) => {
    const i = tabsIn.indexOf(document.activeElement as HTMLButtonElement);
    const n = tabsIn.length;
    const to = e.key === 'ArrowRight' ? (i + 1) % n : e.key === 'ArrowLeft' ? (i - 1 + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
    if (i < 0 || to < 0) return;
    e.preventDefault();
    pick(tabsIn[to]!, true);
  });
}

// ---- 6. the big logo is a toy; it is always the brand that is on (BRAND.md §6) ----
function toy(stage: HTMLElement) {
  const hints = JSON.parse(stage.dataset.hints!) as Record<string, string>;
  const hint = $('[data-toy-hint]')!;
  let shown = '', off: (() => void) | undefined, last = Promise.resolve();
  whenNear(stage, () => {
    void Promise.all([import('./brand.ts'), import('./brand-toy.ts')]).then(([brand, { mountToy }]) => {
      const put = () => {
        last = last.then(async () => {
          const id = brand.brandNow();
          if (id === shown) return;
          const next = await mountToy(stage, id);
          off?.(); off = next; shown = id;
          stage.setAttribute('aria-label', hints[id]!); hint.textContent = hints[id]!;
        }).catch(() => undefined);
      };
      put();
      window.addEventListener(brand.BRAND_EVENT, put);
    }, () => undefined); // offline: the still logo stays
  }, '400px');
}

// ---- live numbers: shown only once copies and MCP calls have each passed the limit (config/site.ts) ----
async function liveNumbers(box: HTMLElement) {
  const from = Number(box.dataset.from);
  const cells = all('[data-count]', box);
  try {
    const { callConvex } = await import('./convex.ts');
    const totals = await callConvex<Record<string, number>>('query', 'counters:totals', { keys: cells.map((c) => c.dataset.count!) });
    const n = (k: string) => totals[k];
    if (!(Number(n('all:copy')) >= from && Number(n('all:mcp_call')) >= from)) return;
    const texts = cells.map((c) => n(c.dataset.count!)!.toLocaleString('en')); // all or nothing: a missing number throws here
    cells.forEach((c, i) => { c.textContent = texts[i]!; });
    box.hidden = false;
  } catch { /* the section stays out */ }
}

followDisplay();
const heroEl = $('[data-hero]')!;
hero(heroEl);
sendAndCopy(heroEl);
palettes($('[data-pals]')!);
dashboard($('[data-dash]')!);
const drawEl = $('[data-draw]')!;
const snapEl = $('[data-snap]', drawEl)!;
const padEl = $('[data-live-pad]', drawEl)!;
whenNear(drawEl, () => { if (padEl.offsetParent !== null) livePad(drawEl, padEl); });
if (snapEl.offsetParent !== null) snap(snapEl);
drums($('[data-drums]')!);
for (const block of all('[data-agent]')) tabs(block);
toy($('[data-toy]')!);
const numbers = $('[data-live-numbers]')!;
whenNear(numbers.parentElement!, () => void liveNumbers(numbers));
