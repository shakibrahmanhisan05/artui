// /icons/[name] (PRESS-IT.md §6.6): the behaviour of the huge key page. Pressing the key plays the icon (sound only when
// Sound is on); the five variant keys, the format keys and size/stroke/colour change the key, the code box and what
// Copy and Download give. The controls are the same ones /icons keeps for this tab (sessionStorage `artui:icons`);
// ?variant= wins. The icon's definition and its five SVGs are inline in #ip-data, so nothing else is fetched except the
// Articon runtime (on the first press or hover) and the live copy count.
import { copyText } from './clipboard.ts';
import { getCount, MIN_SHOWN_COUNT, onFlushed, track } from './counter.ts';
import { followDisplay, reducedMotion, unlockSound } from './display.ts';
import { agentPrompt, htmlCode, jsxCode, reactCode, VARIANTS, vueCode, type AgentFacts, type IconVariant } from './icon-code.ts';
import { lowDataOn, readPrefs } from './prefs.ts';
import type { IconDef } from './icons-live.ts';
import { hoverPlay, keyPlayer, optical, STROKE_VARIANTS } from './icons-keys.ts';

type Format = 'react' | 'jsx' | 'svg' | 'html' | 'vue' | 'agent';
interface Data {
  name: string; component: string; version: string; def: IconDef; svgs: Record<IconVariant, string>; facts: AgentFacts;
  s: { copy: string; copied: string; copyFail: string; downloadFail: string; copies: string; unavailable: string; formats: Record<Format, string> };
}
const SESSION = 'artui:icons';
const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel)!;
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)];

export function iconPage(): void {
  const root = $('[data-ip]');
  const el = document.getElementById('ip-data');
  if (!root || !el) return;
  followDisplay();
  const d = JSON.parse(el.textContent ?? '{}') as Data;
  const keyEl = $<HTMLButtonElement>('[data-play]', root);
  const glyph = $('[data-glyph]', keyEl);
  const code = $('[data-code]', root);
  const codeBox = $('[data-testid="icon-code"]', root);
  const note = $('[data-note]', root);
  const fallback = $<HTMLTextAreaElement>('[data-fallback]', root);
  const countEl = $('[data-count]', root);
  const copyKey = `icon:${d.name}:copy`;

  let variant: IconVariant = 'outline';
  let size = 32;
  let stroke = 2;
  let colour: 'theme' | 'custom' = 'theme';
  let hex = '';
  let format: Format = 'react';
  try {
    const saved = JSON.parse(sessionStorage.getItem(SESSION) ?? '{}') as { variant?: IconVariant; size?: number; stroke?: number; colour?: 'theme' | 'custom'; hex?: string };
    if (saved.size) size = Math.min(64, Math.max(16, saved.size));
    if (saved.stroke) stroke = saved.stroke;
    if (saved.colour) colour = saved.colour;
    if (saved.hex) hex = saved.hex;
    if (saved.variant && VARIANTS.includes(saved.variant)) variant = saved.variant;
  } catch { /* storage blocked */ }
  const v0 = new URLSearchParams(location.search).get('variant') as IconVariant | null;
  if (v0 && VARIANTS.includes(v0)) variant = v0;
  const sw = () => (STROKE_VARIANTS.includes(variant) ? stroke : optical(size));

  const codeFor = (f: Format) => ({
    react: () => reactCode(d.component, variant, size),
    jsx: () => jsxCode(d.svgs[variant]),
    svg: () => d.svgs[variant],
    html: () => htmlCode(d.name, variant, d.version),
    vue: () => vueCode(d.name, variant),
    agent: () => agentPrompt(d.facts, variant),
  })[f]();

  // The key shows the chosen variant as a still SVG until the runtime arrives; then the live icon replaces it.
  let live: { play: () => void } | null = null;
  let liveSig = '';
  function still(): void {
    glyph.innerHTML = d.svgs[variant].replace(/stroke-width="[\d.]+"/, `stroke-width="${sw()}"`);
    live = null;
    liveSig = '';
  }
  type Live = typeof import('./icons-live.ts');
  let liveP: Promise<Live | null> | undefined;
  const runtime = () => (liveP ??= import('./icons-live.ts').catch(() => { liveP = undefined; return null; }));
  async function mountLive(): Promise<{ play: () => void } | null> {
    const sig = `${variant}|${sw()}`;
    if (live && liveSig === sig) return live;
    const m = await runtime();
    if (!m) return null;
    live = m.mount(glyph, d.def, { variant, size: 96, strokeWidth: sw(), label: d.facts.suggestedLabel, animate: 'none', sound: false });
    liveSig = sig;
    return live;
  }

  function paint(): void {
    still();
    root.style.setProperty('--ip-colour', colour === 'custom' && hex ? hex : 'currentColor');
    root.toggleAttribute('data-custom', colour === 'custom' && !!hex);
    for (const r of $$<HTMLInputElement>('input[name="ip-variant"]', root)) r.checked = r.value === variant;
    for (const r of $$<HTMLInputElement>('input[name="ip-format"]', root)) r.checked = r.value === format;
    for (const r of $$<HTMLInputElement>('input[name="ip-colour"]', root)) r.checked = r.value === colour;
    const sizeIn = $<HTMLInputElement>('input[name="size"]', root);
    const strokeIn = $<HTMLInputElement>('input[name="stroke"]', root);
    sizeIn.value = String(size);
    strokeIn.value = String(stroke);
    strokeIn.disabled = !STROKE_VARIANTS.includes(variant);
    $('#ip-stroke-na').hidden = !strokeIn.disabled;
    $('[data-out="size"]', root).textContent = `${size}px`;
    $('[data-out="stroke"]', root).textContent = String(stroke);
    const box = $<HTMLLabelElement>('.ix-colour', root);
    box.hidden = colour !== 'custom';
    if (hex) $<HTMLInputElement>('input[name="hex"]', box).value = hex;
    code.textContent = codeFor(format);
    codeBox.setAttribute('aria-label', d.s.formats[format]);
    $('[data-vue-note]', root).hidden = format !== 'vue';
    $('[data-copy-label]', root).textContent = `${d.s.copy} ${d.s.formats[format]}`;
  }
  function save(): void {
    try {
      const saved = JSON.parse(sessionStorage.getItem(SESSION) ?? '{}') as Record<string, unknown>;
      sessionStorage.setItem(SESSION, JSON.stringify({ ...saved, variant, size, stroke, colour, hex }));
    } catch { /* storage blocked */ }
    const u = new URL(location.href);
    if (variant === 'outline') u.searchParams.delete('variant'); else u.searchParams.set('variant', variant);
    if (u.href !== location.href) history.replaceState(history.state, '', u);
  }

  // Press: play, with the icon's own sound if Sound is on. Reduced motion or low data: the end pose, a 150 ms fade.
  keyEl.addEventListener('click', async () => {
    const soundOn = readPrefs().sound === true;
    if (soundOn) unlockSound();
    const m = await runtime();
    if (soundOn && m) m.playSound(d.def.sound, keyEl);
    if (reducedMotion() || lowDataOn()) {
      glyph.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 150 });
      return;
    }
    (await mountLive())?.play();
  });
  keyEl.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') void runtime(); }, { once: true });

  root.addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.name === 'ip-variant') variant = t.value as IconVariant;
    else if (t.name === 'ip-format') format = t.value as Format;
    else if (t.name === 'ip-colour') {
      colour = t.value as 'theme' | 'custom';
      if (colour === 'custom' && !hex) {
        const m = getComputedStyle(keyEl).color.match(/\d+/g);
        hex = m ? '#' + m.slice(0, 3).map((x) => Number(x).toString(16).padStart(2, '0')).join('') : '';
      }
    } else return;
    paint();
    save();
  });
  root.addEventListener('input', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.name === 'size') size = Number(t.value);
    else if (t.name === 'stroke') stroke = Number(t.value);
    else if (t.name === 'hex') hex = t.value;
    else return;
    paint();
    save();
  });

  let count: number | null = null;
  let countState: 'wait' | 'ok' | 'down' = 'wait';
  const showCount = () => {
    countEl.textContent = countState === 'ok' && count !== null && count >= MIN_SHOWN_COUNT
      ? d.s.copies.replace('{n}', count.toLocaleString('en')) : countState === 'down' ? d.s.unavailable : '';
  };
  const refresh = () => getCount(copyKey).then((n) => { count = n; countState = 'ok'; showCount(); }).catch(() => { countState = 'down'; showCount(); });

  $('[data-copy]', root).addEventListener('click', async () => {
    const text = codeFor(format);
    if (!(await copyText(text))) {
      note.textContent = d.s.copyFail;
      fallback.value = text;
      fallback.hidden = false;
      fallback.select();
      return;
    }
    fallback.hidden = true;
    note.textContent = d.s.copied;
    track(copyKey);
    if (count !== null) { count++; showCount(); }
  });
  $('[data-download]', root).addEventListener('click', () => {
    try {
      const url = URL.createObjectURL(new Blob([d.svgs[variant]], { type: 'image/svg+xml' }));
      const a = Object.assign(document.createElement('a'), { href: url, download: `${d.name}-${variant}.svg` });
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      track(`icon:${d.name}:download`);
    } catch {
      note.textContent = d.s.downloadFail;
    }
  });

  paint();
  void refresh();
  onFlushed(() => void refresh());
  // The related keys below play on hover and keyboard focus, like the ones on /icons; a press opens their page.
  const related = document.querySelector<HTMLElement>('.ip-related .ik-wrap');
  if (related) hoverPlay(related, keyPlayer(() => ({ variant, size: 32, strokeWidth: sw() })));
  root.dataset.ready = '';
}
