// v2 header behaviour (PRESS-IT.md §4.5, §6.1) for the static markup in components/site/SiteHeader.astro.
// Small on purpose: search and the display settings bring React with them only when first opened.
import { cue } from '@tarunno/artui';
import { followDisplay, loadSound, reducedMotion, unlockSound } from './display.ts';
import { followSound } from './sound-cues.ts';
import { pressKeys } from './keys.ts';
import { PREFS_EVENT, lowDataOn, readPrefs, writePrefs } from './prefs.ts';
import { SEARCH_EVENT } from './search-event.ts';
import type { SearchStrings } from '../components/SearchDialog.tsx';
import type { DisplayStrings } from '../components/header/display-mount.tsx';

const header = document.querySelector<HTMLElement>('[data-header]');
if (header) {
  followDisplay(); // Articon sound and motion follow the Display settings on every page
  followSound(); // and so do ArtUI's cues
  pressKeys();
  // The site's look changes by itself (BRAND.md §4). The head script has already put the right one on, so nothing waits for this.
  void import('./brand.ts').then((m) => m.startBrand(), () => undefined);
  soundKeys();
  search(header);
  display(header);
  menu(header);
}

/** Every [data-sound-key] on the page (header, home hero): one tap, remembered, with a clear on state. */
function soundKeys() {
  const sync = () => {
    const on = readPrefs().sound === true;
    for (const b of document.querySelectorAll<HTMLButtonElement>('[data-sound-key]')) {
      b.setAttribute('aria-pressed', String(on));
      b.hidden = false;
      const label = b.querySelector('[data-sound-label]');
      if (label) label.textContent = on ? b.dataset.labelOff! : b.dataset.labelOn!;
    }
  };
  document.addEventListener('click', (e) => {
    const b = e.target instanceof Element ? e.target.closest('[data-sound-key]') : null;
    if (!b) return;
    const on = readPrefs().sound !== true;
    writePrefs({ sound: on }); // followSound turns ArtUI's cues on at once (same event loop turn)
    if (on) { unlockSound(); cue('toggle-on', { event: e }); }
  });
  sync();
  window.addEventListener(PREFS_EVENT, sync);
  window.addEventListener('storage', (e) => { if (e.key === 'artui:prefs') sync(); });
  // Fetch the engine before the click that needs it: browsers let audio start only inside that click.
  for (const b of document.querySelectorAll('[data-sound-key]')) b.addEventListener('pointerenter', () => void loadSound(), { once: true });
}

/** Search (S-01): the key, ⌘K / Ctrl K or `/` anywhere outside a field; the 404 page opens it with words filled in. */
function search(header: HTMLElement) {
  const s = JSON.parse(header.dataset.search!) as SearchStrings;
  const button = header.querySelector<HTMLButtonElement>('[data-search-open]')!;
  const host = header.querySelector<HTMLElement>('[data-search-host]')!;
  const fail = header.querySelector<HTMLElement>('[data-search-fail]')!;
  type Mod = typeof import('../components/header/SearchDialogMount.tsx');
  let mod: Promise<Mod> | undefined;
  const show = (q = '', again = false) => {
    (mod ??= import('../components/header/SearchDialogMount.tsx')).then((m) => { fail.hidden = true; m.openSearch(host, s, q); }, () => {
      mod = undefined;
      if (again && navigator.onLine) location.reload(); // the file is gone: this page is older than the site
      else fail.hidden = false;
    });
  };
  const typing = (el: EventTarget | null) => el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
  window.addEventListener('keydown', (e) => {
    const combo = (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k';
    if (combo) {
      e.preventDefault();
      if (document.querySelector('dialog.aui-cmdk[open]')) void mod?.then((m) => m.closeSearch());
      else if (!document.querySelector('dialog[open]')) show();
    } else if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !e.defaultPrevented && !typing(e.target) && !document.querySelector('dialog[open]')) {
      e.preventDefault();
      show();
    }
  });
  window.addEventListener(SEARCH_EVENT, (e) => { e.preventDefault(); show((e as CustomEvent<string>).detail); }); // preventDefault = "answered"
  button.addEventListener('click', () => show());
  button.addEventListener('pointerenter', () => { import('../components/header/SearchDialogMount.tsx').catch(() => undefined); }, { once: true }); // warm the cache only
  fail.querySelector('[data-search-retry]')!.addEventListener('click', () => show('', true));
  fail.querySelector('[data-search-close]')!.addEventListener('click', () => { fail.hidden = true; });
  const keys = header.querySelector<HTMLElement>('.site-search__keys')!;
  keys.textContent = /Mac|iP(hone|ad|od)/.test(navigator.platform) ? '⌘K' : 'Ctrl K';
  keys.hidden = false;
  button.hidden = false;
}

/** Display settings: the desktop panel and the phone menu's folded row, each mounted when first opened. */
function display(header: HTMLElement) {
  const s = JSON.parse(header.dataset.display!) as DisplayStrings;
  const mount = (root: HTMLElement | null) => {
    void loadSound();
    if (root) import('../components/header/display-mount.tsx').then((m) => m.mountDisplay(root, s), () => undefined); // offline: the panel stays empty; a later open tries again
  };
  const pop = header.querySelector<HTMLElement>('#sh-display')!;
  pop.addEventListener('beforetoggle', (e) => { if ((e as ToggleEvent).newState === 'open') mount(pop.querySelector('[data-display-root]')); });
  const more = header.querySelector<HTMLDetailsElement>('[data-display-more]')!;
  more.addEventListener('toggle', () => { if (more.open) mount(more.querySelector('[data-display-root]')); });
  const open = header.querySelector<HTMLButtonElement>('.sh-display')!;
  open.addEventListener('pointerenter', () => { import('../components/header/display-mount.tsx').catch(() => undefined); }, { once: true });
  open.hidden = false;
  more.hidden = false;
}

/** Phone menu: the page behind is inert while it is open; its icons play once as it opens. */
function menu(header: HTMLElement) {
  const sheet = header.querySelector<HTMLElement>('#sh-menu')!;
  const behind = () => [document.querySelector('main'), document.querySelector('footer'), header.querySelector('.sh__bar')];
  type Icons = typeof import('./home-icons.ts');
  let icons: Promise<Icons | null> | undefined;
  const live = new WeakMap<Element, { play(): void }>();
  sheet.addEventListener('toggle', (e) => {
    const open = (e as ToggleEvent).newState === 'open';
    for (const el of behind()) if (el) (el as HTMLElement).inert = open;
    document.documentElement.toggleAttribute('data-menu-open', open);
    if (!open || reducedMotion() || lowDataOn()) return;
    void (icons ??= import('./home-icons.ts').catch(() => null)).then(async (m) => {
      if (!m) { icons = undefined; return; }
      for (const a of sheet.querySelectorAll<HTMLElement>('[data-icon]')) {
        const top = a.querySelector('.key__top');
        if (!top) continue;
        if (!live.has(top)) {
          const def = await m.loadIcon(a.dataset.icon as Parameters<Icons['loadIcon']>[0]);
          if (!def) continue;
          live.set(top, m.mount(top, def, { size: 28, sound: false })); // the icon's own authored motion (§4.4 rule 4)
        }
        live.get(top)!.play();
      }
    });
  });
  // Following a link in the menu closes it, so a same-page link (or Back) never leaves it open.
  sheet.addEventListener('click', (e) => { if (e.target instanceof Element && e.target.closest('a')) sheet.hidePopover(); });
}
