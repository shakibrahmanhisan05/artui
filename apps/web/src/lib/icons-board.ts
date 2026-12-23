// /icons and its category pages (PRESS-IT.md §6.6): the behaviour of the static key board in IconsBoard.astro.
// A plain press plays the icon and opens the small sheet; hover (and keyboard focus) plays it. The animations come in
// lazy packs, one per index section; the Articon runtime loads on the first hover or press. The Style box sets variant,
// size, stroke and colour for every key (kept in this tab, shared with the icon pages); search uses Articon's own
// scorer (ADR-05), loaded on first use, and mirrors ?q= and ?variant= in the address.
import { copyText } from './clipboard.ts';
import { track } from './counter.ts';
import { followDisplay, unlockSound } from './display.ts';
import { reactImport, VARIANTS, type IconVariant } from './icon-code.ts';
import { calm, defOf, hoverPlay, keyPlayer, live, optical, soundOn, sprite, STROKE_VARIANTS } from './icons-keys.ts';

interface Controls { variant: IconVariant; size: number; stroke: number; colour: 'theme' | 'custom'; hex: string }
const DEFAULTS: Controls = { variant: 'outline', size: 32, stroke: 2, colour: 'theme', hex: '' };
const SESSION = 'artui:icons';
const SIZE = { min: 16, max: 40 };

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel)!;
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)];

export function iconsBoard(): void {
  const root = $('[data-ix]');
  if (!root) return;
  followDisplay();
  const s = JSON.parse(root.dataset.s ?? '{}') as { results: string; empty: string; copied: string; copyFail: string };
  const scope = root.dataset.scope;
  const browse = $('[data-browse]', root);
  const results = $('[data-results]', root);
  const resultsList = $('[data-results-list]', root);
  const status = $('[data-status]', root);
  const empty = $('[data-empty]', root);
  const field = $<HTMLInputElement>('.ix-search__field', root);
  const form = field.form!;
  const styleKey = $('[data-style-key]', root);
  const styleBox = $('#ix-style', root);
  const sheet = $<HTMLDialogElement>('[data-sheet]', root);
  const byName = new Map($$('.ik', browse).map((k) => [k.dataset.n!, k] as const));

  // ---- controls: URL (?variant=) wins over this tab's saved controls ----
  let c: Controls = { ...DEFAULTS };
  try { c = { ...c, ...(JSON.parse(sessionStorage.getItem(SESSION) ?? '{}') as Partial<Controls>) }; } catch { /* storage blocked */ }
  const params = new URLSearchParams(location.search);
  const v0 = params.get('variant') as IconVariant | null;
  if (v0 && VARIANTS.includes(v0)) c.variant = v0;
  if (!VARIANTS.includes(c.variant)) c.variant = 'outline';
  c.size = Math.min(SIZE.max, Math.max(SIZE.min, Math.round((c.size || DEFAULTS.size) / 4) * 4));
  const sw = () => (STROKE_VARIANTS.includes(c.variant) ? c.stroke : optical(c.size));

  const player = keyPlayer(() => ({ variant: c.variant, size: c.size, strokeWidth: sw() }));
  function paint(): void {
    root.style.setProperty('--ik-g', `${c.size}px`);
    root.style.setProperty('--ac-sw', String(sw()));
    if (c.colour === 'custom' && c.hex) root.style.setProperty('--ik-custom', c.hex); else root.style.removeProperty('--ik-custom');
    root.toggleAttribute('data-custom', c.colour === 'custom' && !!c.hex);
    for (const k of $$('.ik', root)) {
      const host = $('.ik__g', k);
      const use = host.querySelector('use');
      if (use) use.setAttribute('href', `/sprites/${c.variant}.svg#${k.dataset.n}`);
      else { host.innerHTML = sprite(c.variant, k.dataset.n!); player.forget(host); }
    }
    for (const r of $$<HTMLInputElement>('input[name="ix-variant"], input[name="ix-sheet-variant"]', root)) r.checked = r.value === c.variant;
    for (const r of $$<HTMLInputElement>('input[name="ix-colour"]', root)) r.checked = r.value === c.colour;
    const size = $<HTMLInputElement>('input[name="size"]', root);
    const stroke = $<HTMLInputElement>('input[name="stroke"]', root);
    size.value = String(c.size);
    stroke.value = String(c.stroke);
    stroke.disabled = !STROKE_VARIANTS.includes(c.variant);
    $('#ix-stroke-na', root).hidden = !stroke.disabled;
    $('[data-out="size"]', root).textContent = `${c.size}px`;
    $('[data-out="stroke"]', root).textContent = String(c.stroke);
    const colourBox = $<HTMLLabelElement>('.ix-colour', root);
    colourBox.hidden = c.colour !== 'custom';
    if (c.hex) $<HTMLInputElement>('input[name="hex"]', colourBox).value = c.hex;
    if (sheet.open && current) fillSheet(current, false);
  }
  function save(): void {
    try { sessionStorage.setItem(SESSION, JSON.stringify({ ...JSON.parse(sessionStorage.getItem(SESSION) ?? '{}'), ...c })); } catch { /* storage blocked */ }
    const u = new URL(location.href);
    if (c.variant === 'outline') u.searchParams.delete('variant'); else u.searchParams.set('variant', c.variant);
    if (u.href !== location.href) history.replaceState(history.state, '', u);
  }
  const set = (patch: Partial<Controls>) => { c = { ...c, ...patch }; paint(); save(); };

  hoverPlay(root, player);

  // ---- the sheet: name, variants, Copy, Open page ----
  let current: HTMLElement | null = null;
  const svgs = new Map<string, Promise<string>>();
  const svgOf = (name: string, v: IconVariant) => {
    const k = `${name}-${v}`;
    if (!svgs.has(k)) svgs.set(k, fetch(`/data/registry/svg/${k}.svg`).then((r) => (r.ok ? r.text() : '')).catch(() => ''));
    return svgs.get(k)!;
  };
  const glyph = $('[data-sheet-glyph]', sheet);
  const note = $('[data-sheet-note]', sheet);
  let sheetIcon: { play: () => void } | null = null;
  function fillSheet(key: HTMLElement, animate: boolean): void {
    const name = key.dataset.n!;
    $('[data-sheet-name]', sheet).textContent = name;
    $('[data-sheet-comp]', sheet).textContent = `<${key.dataset.c} />`;
    $<HTMLAnchorElement>('[data-sheet-open]', sheet).href = `/icons/${name}${c.variant === 'outline' ? '' : `?variant=${c.variant}`}`;
    glyph.innerHTML = sprite(c.variant, name);
    sheetIcon = null;
    for (const v of VARIANTS) {
      const host = $(`[data-vglyph="${v}"]`, sheet);
      host.innerHTML = sprite(v, name).replace('<svg ', '<svg class="ix-vkey__sprite" ');
      // The other four variants come as their own small files, not four more sprite sheets.
      if (v !== c.variant) void svgOf(name, v).then((svg) => { if (current === key && svg) host.innerHTML = svg.replace('<svg ', '<svg aria-hidden="true" focusable="false" '); });
    }
    void Promise.all([live(), defOf(key)]).then(([m, def]) => {
      if (!m || !def || current !== key) return;
      sheetIcon = m.mount(glyph, def, { variant: c.variant, size: 64, strokeWidth: sw(), animate: 'none', sound: false });
      if (animate && !calm()) sheetIcon.play();
    });
  }
  function openSheet(key: HTMLElement, byKeyboard: boolean): void {
    current = key;
    note.textContent = '';
    fillSheet(key, true);
    if (!sheet.open) sheet.show();
    if (byKeyboard) $<HTMLElement>('[data-sheet-copy]', sheet).focus();
  }
  function closeSheet(focusKey: boolean): void {
    if (!sheet.open) return;
    sheet.close();
    if (focusKey && current?.isConnected) current.focus();
  }
  glyph.addEventListener('click', () => { if (sheetIcon && !calm()) sheetIcon.play(); if (current) void player.play(current, true); });
  $('[data-sheet-close]', sheet).addEventListener('click', () => closeSheet(true));
  $('[data-sheet-copy]', sheet).addEventListener('click', async () => {
    if (!current) return;
    const ok = await copyText(reactImport(current.dataset.c!));
    note.textContent = ok ? s.copied : s.copyFail;
    if (ok) track(`icon:${current.dataset.n}:copy`);
  });

  root.addEventListener('click', (e) => {
    const key = (e.target as Element).closest<HTMLElement>('.ik');
    if (!key || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (soundOn()) unlockSound();
    void player.play(key, true);
    openSheet(key, e.detail === 0);
  });

  // ---- the Style box ----
  const toggleStyle = (open: boolean, focusKey = false) => {
    styleBox.hidden = !open;
    styleKey.setAttribute('aria-expanded', String(open));
    if (open) $<HTMLInputElement>('input[name="ix-variant"]:checked', styleBox).focus();
    else if (focusKey) styleKey.focus();
  };
  styleKey.addEventListener('click', () => toggleStyle(styleBox.hasAttribute('hidden')));
  $('[data-style-done]', root).addEventListener('click', () => toggleStyle(false, true));
  document.addEventListener('click', (e) => {
    if (!styleBox.hasAttribute('hidden') && !(e.target as Element).closest('#ix-style, [data-style-key]')) toggleStyle(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!styleBox.hasAttribute('hidden')) { toggleStyle(false, true); return; }
    if (sheet.open) closeSheet(true);
  });
  root.addEventListener('change', (e) => {
    const el = e.target as HTMLInputElement;
    if (el.name === 'ix-variant' || el.name === 'ix-sheet-variant') set({ variant: el.value as IconVariant });
    else if (el.name === 'ix-colour') {
      const hex = c.hex || (() => { const m = getComputedStyle(browse).color.match(/\d+/g); return m ? '#' + m.slice(0, 3).map((x) => Number(x).toString(16).padStart(2, '0')).join('') : ''; })();
      set({ colour: el.value as Controls['colour'], hex });
    }
  });
  root.addEventListener('input', (e) => {
    const el = e.target as HTMLInputElement;
    if (el.name === 'size') set({ size: Number(el.value) });
    else if (el.name === 'stroke') set({ stroke: Number(el.value) });
    else if (el.name === 'hex') set({ hex: el.value });
  });

  // ---- search ----
  type Search = (q: string, o: { limit: number; category?: string }) => { name: string }[];
  let searchP: Promise<Search> | undefined;
  const loadSearch = () => (searchP ??= import('@tarunno/articon/search').then((m) => m.searchIcons as Search).catch((err) => { searchP = undefined; throw err; }));
  let seq = 0;
  async function run(): Promise<void> {
    const q = field.value.trim();
    const mine = ++seq;
    const u = new URL(location.href);
    if (q) u.searchParams.set('q', q); else u.searchParams.delete('q');
    if (u.href !== location.href) history.replaceState(history.state, '', u);
    if (!q) { results.hidden = true; browse.hidden = false; status.textContent = ''; return; }
    let fn: Search;
    try { fn = await loadSearch(); } catch { return; }
    if (mine !== seq) return;
    const hits = fn(q, { limit: 5000, category: scope }).map((h) => byName.get(h.name)).filter((k): k is HTMLElement => !!k);
    resultsList.replaceChildren(...hits.map((k) => {
      const li = k.closest('li')!.cloneNode(true) as HTMLLIElement;
      const a = $('.ik', li);
      a.dataset.tone = 'surface';
      delete a.dataset.tp;
      delete a.dataset.down;
      $('.ik__g', li).innerHTML = sprite(c.variant, a.dataset.n!);
      return li;
    }));
    const text = hits.length ? s.results.replace('{n}', String(hits.length)).replace('{q}', q) : s.empty.replace('{q}', q);
    status.textContent = text;
    const resultsH = $('[data-results-h]', results);
    resultsH.textContent = text;
    resultsH.hidden = hits.length === 0; // the empty block's own heading says it
    empty.hidden = hits.length > 0;
    $('[data-empty-h]', empty).textContent = text;
    $<HTMLAnchorElement>('[data-request]', empty).href = `/requests?type=icon&q=${encodeURIComponent(q)}`;
    results.hidden = false;
    browse.hidden = true;
  }
  let timer = 0;
  field.addEventListener('input', () => { clearTimeout(timer); timer = window.setTimeout(() => void run(), 120); });
  field.addEventListener('focus', () => void loadSearch().catch(() => {}), { once: true });
  form.addEventListener('submit', (e) => { e.preventDefault(); clearTimeout(timer); void run(); });

  paint();
  const q0 = params.get('q');
  if (q0) { field.value = q0; void run(); }
  // Old links (?category=) land on that section of the index.
  const cat = params.get('category');
  if (!scope && cat) document.getElementById(`s-${cat}`)?.scrollIntoView();
  root.dataset.ready = '';
}
