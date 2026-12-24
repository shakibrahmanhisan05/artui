// The site changes its brand by itself (BRAND.md). This is the small part that every page loads: which brand is on, the
// clock, and when a change is allowed. The show, the live logos and the sounds are in brand-show.ts, loaded when needed.
//
//   A tried palette wins over a kept brand, a kept brand over the clock, the clock over the default.
//   The clock counts only while the page is visible. When it is due, the change waits for a break:
//     on the home page, while the board or the last section is in view and nobody has touched anything for 3 s;
//     everywhere else, the next page that opens (the head script in Shell.astro puts it on before the first paint).
//   Reduced motion: only with the next page. Low data: never by itself. /bn: never.
import { BRAND_DEFAULT, BRAND_EVERY_SECONDS, brandAfter, isBrand, type BrandId } from '../config/brand.ts';
import { reducedMotion } from './display.ts';
import { PREFS_EVENT, lowDataOn, readPrefs } from './prefs.ts';

const STATE = 'artui:brand', CSS = 'artui:brand-css', NEXT = 'artui:brand-next', STYLE_ID = 'aui-site-brand';
/** Fired on `window` after the brand changes, or is kept or let go. */
export const BRAND_EVENT = 'artui:brand';
interface State { id: BrandId; keep?: boolean; used?: number }

const root = document.documentElement;
const get = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k: string, v: string | null) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* storage blocked: this page only */ } };
const read = (): State => { try { const s = JSON.parse(get(STATE) ?? '{}') as Partial<State>; return { ...s, id: isBrand(s.id) ? s.id : BRAND_DEFAULT }; } catch { return { id: BRAND_DEFAULT }; } };
let state: State = read();
/** Another tab may have moved on: only a change writes a new brand, the clock's own saves never do. */
const save = (changed = false) => { if (changed || read().id === state.id) set(STATE, JSON.stringify(state)); };

const palette = () => !!readPrefs().theme?.palette;
export const brandNow = (): BrandId => state.id;
export const brandKept = (): boolean => state.keep === true;
export const brandsOn = (): boolean => root.lang !== 'bn';

/** A brand's CSS. The default brand is the page itself, so it has none. null = it didn't arrive. */
const cache = new Map<BrandId, string>();
async function cssOf(id: BrandId): Promise<string | null> {
  if (id === BRAND_DEFAULT) return '';
  if (cache.has(id)) return cache.get(id)!;
  try {
    const res = await fetch(`/theme/brand/${id}.css`);
    if (!res.ok) return null;
    const css = await res.text();
    cache.set(id, css);
    return css;
  } catch { return null; }
}

/** Puts the page in one brand: its style, <html data-brand>, the tab icon and the browser's own bar. */
function dress(id: BrandId, css: string) {
  let el = document.getElementById(STYLE_ID);
  if (!css) el?.remove();
  else {
    if (!el) { el = Object.assign(document.createElement('style'), { id: STYLE_ID }); document.head.append(el); }
    if (el.textContent !== css) el.textContent = css;
  }
  if (css) root.dataset.brand = id; else delete root.dataset.brand;
  const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"][type="image/svg+xml"]');
  if (icon) icon.href = css ? `/brand/${id}/favicon.svg` : '/favicon.svg';
  const bar = /--brand-bar:(#\w+) (#\w+)/.exec(css);
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m, i) => { m.dataset.own ??= m.content; m.content = bar?.[i + 1] ?? m.dataset.own; });
}

type Show = typeof import('./brand-show.ts');
let show: Promise<Show | null> | undefined;
const loadShow = () => (show ??= import('./brand-show.ts').catch(() => { show = undefined; return null; }));
/** Fetch what a change needs before it is asked for (a pointer over a brand key, the last seconds of the clock). */
export function warmBrand(id: BrandId): void { void cssOf(id); void loadShow(); }

let turn = 0, changing = false;
let stored = false; // the next brand's CSS is in storage, ready for the head script of the next page
/** Change the brand. `visitor`: someone chose it, so it stays. `clock`: its turn came. */
export async function wear(id: BrandId, by: 'visitor' | 'clock', from?: Element | null): Promise<boolean> {
  const mine = ++turn;
  const [css, m] = await Promise.all([cssOf(id), loadShow()]);
  if (css === null || mine !== turn) return css !== null;
  if (by === 'visitor' && palette()) { const { resetSitePalette } = await import('./site-palette.ts'); resetSitePalette(); }
  const apply = () => {
    state = by === 'visitor' ? { id, keep: true } : { id, used: 0 };
    stored = false;
    save(true); set(CSS, css || null); set(NEXT, null);
    dress(id, css);
    window.dispatchEvent(new CustomEvent(BRAND_EVENT, { detail: { id, by } }));
  };
  changing = true;
  try { if (!m || reducedMotion() || lowDataOn()) apply(); else await m.change(id, css, from ?? null, apply); } finally { changing = false; }
  if (m && mine === turn) { m.playLogo(id); m.say(id, by); }
  return true;
}
/** Keep the brand that is on, or let the clock go on from now. */
export function keepBrand(on: boolean): void {
  state = { id: state.id, ...(on ? { keep: true } : { used: 0 }) };
  save();
  window.dispatchEvent(new CustomEvent(BRAND_EVENT, { detail: { id: state.id, by: 'visitor' } }));
}

/** Is this a moment nobody would mind? */
let touched = 0;
function quiet(): boolean {
  if (reducedMotion() || performance.now() - touched < 3000) return false;
  const live = [...document.querySelectorAll('[data-brand-live]')].some((el) => { const r = el.getBoundingClientRect(); return Math.min(r.bottom, innerHeight) - Math.max(r.top, 0) > innerHeight / 2; });
  if (!live || document.querySelector('dialog[open], :popover-open')) return false;
  const a = document.activeElement;
  if (a instanceof HTMLElement && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT|IFRAME)$/.test(a.tagName))) return false;
  return getSelection()?.isCollapsed !== false;
}

async function tick() {
  if (document.visibilityState !== 'visible' || state.keep || palette() || lowDataOn() || changing) return;
  const used = (state.used = (state.used ?? 0) + 1), next = brandAfter(state.id);
  if (!stored && used >= BRAND_EVERY_SECONDS - 15) {
    stored = true;
    const css = await cssOf(next);
    if (css === null) { stored = false; return; }
    set(NEXT, JSON.stringify({ id: next, css }));
  }
  if (used >= BRAND_EVERY_SECONDS && stored && quiet()) void wear(next, 'clock');
}

/** A palette was tried or put back: the palette is the visitor's own choice, so the brand steps aside until it is reset. */
function follow() {
  const css = get(CSS) ?? cache.get(state.id) ?? '';
  if (palette()) { if (root.dataset.brand) dress(BRAND_DEFAULT, ''); }
  else if (state.id !== BRAND_DEFAULT && !root.dataset.brand && css) dress(state.id, css);
}

export function startBrand(): void {
  if (!brandsOn()) return;
  window.addEventListener(PREFS_EVENT, follow);
  follow();
  if (root.hasAttribute('data-brand-new')) { // it changed with this page: the logo makes its entrance, and the visitor hears why
    delete root.dataset.brandNew;
    void loadShow().then((m) => { m?.playLogo(state.id); m?.say(state.id, 'clock'); });
  }
  if (state.id !== BRAND_DEFAULT) void cssOf(state.id).then((css) => { // a deploy may have changed its colours since it was stored
    if (css && css !== get(CSS) && !palette()) { set(CSS, css); dress(state.id, css); }
  });

  // Anything with data-brand-pick="folded" puts that brand on; data-brand-next puts on the one after this one.
  const sync = () => { for (const b of document.querySelectorAll<HTMLElement>('[data-brand-pick]')) b.setAttribute('aria-pressed', String(b.dataset.brandPick === state.id && !palette())); };
  const pick = (t: EventTarget | null) => (t instanceof Element ? t.closest<HTMLElement>('[data-brand-pick], [data-brand-next]') : null);
  const idOf = (el: HTMLElement) => (isBrand(el.dataset.brandPick) ? el.dataset.brandPick : brandAfter(state.id));
  document.addEventListener('click', (e) => {
    const el = pick(e.target);
    if (!el || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    e.preventDefault();
    void wear(idOf(el), 'visitor', el);
  });
  document.addEventListener('pointerover', (e) => { const el = pick(e.target); if (el) warmBrand(idOf(el)); }, { passive: true });
  document.addEventListener('focusin', (e) => { const el = pick(e.target); if (el) warmBrand(idOf(el)); });
  window.addEventListener(BRAND_EVENT, sync);
  window.addEventListener(PREFS_EVENT, sync);
  sync();
  root.dataset.brandReady = ''; // the keys work from here on (qa/e2e/brands.spec.ts waits for it)
  // On the home page a link to the home page does nothing, so there the logo is the next-brand key.
  if (location.pathname === '/') for (const a of document.querySelectorAll<HTMLElement>('[data-brand-logo]')) {
    a.dataset.brandNext = ''; a.setAttribute('role', 'button'); if (a.dataset.press) a.setAttribute('aria-label', a.dataset.press);
    a.addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); a.click(); } });
  }

  if (!BRAND_EVERY_SECONDS) return;
  const touch = () => { touched = performance.now(); };
  touch();
  for (const type of ['pointerdown', 'keydown', 'wheel', 'touchmove', 'scroll', 'input', 'copy'] as const) window.addEventListener(type, touch, { capture: true, passive: true });
  window.setInterval(() => void tick(), 1000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') save(); else touch(); });
  window.addEventListener('pagehide', () => save());
}
// Back and Forward can bring a page back as it was left, in an older brand: it takes the current one.
window.addEventListener('pageshow', (e) => {
  if (!e.persisted || !brandsOn()) return;
  state = read();
  if (!palette()) dress(state.id, state.id === BRAND_DEFAULT ? '' : get(CSS) ?? '');
  window.dispatchEvent(new CustomEvent(BRAND_EVENT, { detail: { id: state.id, by: 'clock' } }));
});
