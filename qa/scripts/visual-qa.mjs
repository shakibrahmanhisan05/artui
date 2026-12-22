// design-reference §9 Chrome visual QA, measured: 18 URLs × 390/1440 × light/dark (+ reduced motion at 390).
// Usage (after `pnpm build`, with the Worker running): node qa/scripts/visual-qa.mjs <phase> [baseURL]
//   PW_CHANNEL=chrome uses the installed Chrome. Writes qa/out/<YYYY-MM-DD Asia/Dhaka>/<phase>/qa/*.png and report.md.
// What a script can decide is decided here (scroll width, H1 in view, LCP element, tap targets, focus rings, running
// animations under reduced motion, Bangla fonts, support tabs, shuffle contrast); the screenshots are for the eye
// (clipping, dark-mode leftovers, Bangla conjuncts) and the report says which checks were looked at by hand.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const [phase = 'adhoc', base = 'http://127.0.0.1:8787'] = process.argv.slice(2);
const day = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
const dir = path.join('qa/out', day, phase);
const shots = path.join(dir, 'qa');
mkdirSync(shots, { recursive: true });

const URLS = ['/', '/icons', '/icons/bell', '/icons/category/bangladesh', '/draw', '/components', '/components/button', '/palettes',
  '/palettes/dhaka-rickshaw-art', '/templates', '/templates/bd-cod-storefront', '/theme-lab', '/agents', '/support', '/bn',
  '/bn/support', '/hire', '/404'];
const VIEWPORTS = { 390: { width: 390, height: 844 }, 1440: { width: 1440, height: 900 } };
const VARIANTS = [
  { tag: 'light', colorScheme: 'light', reducedMotion: 'no-preference' },
  { tag: 'dark', colorScheme: 'dark', reducedMotion: 'no-preference' },
  { tag: 'reduced', colorScheme: 'light', reducedMotion: 'reduce', only: 390 },
];
const slug = (u) => (u === '/' ? 'home' : u.slice(1).replace(/\//g, '_'));

// ---- in-page measurements (run in the browser)
function measure() {
  const vw = innerWidth, vh = innerHeight;
  const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
  const label = (el) => (el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.classList[0] ? '.' + el.classList[0] : '') + ' "' + (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 24) + '"');
  const h1 = document.querySelector('h1');
  const r1 = h1?.getBoundingClientRect();
  // Tap targets: controls a finger aims at, measured by what a tap actually reaches. Each small control is scrolled
  // to the middle of the screen and probed 20.5 px above, below, left and right of its centre (a 41 px cross: the
  // inner size of a 44 px field with its two 1 px borders), so invisible ::after hit areas count and covered or
  // clipped ones don't. Inline links inside running text are exempt (WCAG 2.5.8 inline exception); so is the skip
  // link, which only appears on keyboard focus. An input wrapped in its label (a chip) is measured by the label: that
  // is the control a finger sees.
  const small = [];
  const reach = (el, t) => !!t && (t === el || el.contains(t) || [...(el.labels ?? [])].some((l) => l === t || l.contains(t)));
  const touch = matchMedia('(pointer: coarse)').matches; // the 390 contexts are touch screens (hasTouch)
  for (const el of touch ? document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, [role=button], [role=tab], [role=switch], summary') : []) {
    if (!vis(el) || el.closest('[inert], [aria-hidden=true]') || el.classList.contains('aui-skip')) continue;
    const inline = el.tagName === 'A' && getComputedStyle(el).display === 'inline' && el.parentElement && /^(P|LI|SPAN|DD|TD|SMALL|EM|STRONG|FIGCAPTION|LABEL)$/.test(el.parentElement.tagName)
      && el.parentElement.textContent.trim().length > el.textContent.trim().length; // running text, not a link on its own line
    if (inline) continue;
    const box = (el.tagName === 'INPUT' && el.closest('label')) || el;
    const r0 = box.getBoundingClientRect();
    if (Math.round(r0.height) >= 44 && Math.round(r0.width) >= 44) continue;
    box.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
    const r = box.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2, d = 20.5;
    if (!reach(el, document.elementFromPoint(cx, cy))) { small.push(`${label(el)} covered`); continue; }
    const miss = [[0, -d, 'top'], [0, d, 'bottom'], [-d, 0, 'left'], [d, 0, 'right']].filter(([dx, dy]) => !reach(el, document.elementFromPoint(cx + dx, cy + dy))).map((m) => m[2]);
    if (miss.length) small.push(`${label(el)} ${Math.round(r.width)}×${Math.round(r.height)} misses ${miss.join('/')}`);
  }
  scrollTo({ top: 0, left: 0, behavior: 'instant' });
  return {
    hscroll: document.documentElement.scrollWidth - vw,
    h1: h1 ? { text: h1.textContent.trim().slice(0, 50), inView: r1.top < vh && r1.bottom > 0 && r1.top >= 0 } : null,
    small,
    touch,
  };
}
function lcp() {
  return new Promise((res) => {
    new PerformanceObserver((l) => {
      const e = l.getEntries().at(-1);
      const el = e?.element;
      res(el ? { tag: el.tagName, sized: el.tagName !== 'IMG' || (el.hasAttribute('width') && el.hasAttribute('height')), t: Math.round(e.startTime) } : null);
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    setTimeout(() => res(null), 500);
  });
}
function focusStyle() {
  // Follows focus into same-origin frames (component demos); a field's ring is drawn on its .aui-input box.
  let el = document.activeElement;
  while (el && el.tagName === 'IFRAME') { try { const inner = el.contentDocument?.activeElement; if (!inner || inner === el.contentDocument.body) break; el = inner; } catch { break; } }
  if (!el || el === document.body) return null;
  const has = (e) => { const cs = e.ownerDocument.defaultView.getComputedStyle(e); return (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || (cs.boxShadow && cs.boxShadow !== 'none'); };
  const box = el.closest('.aui-input');
  return { el: el.tagName.toLowerCase() + (el.classList[0] ? '.' + el.classList[0] : '') + (el.ownerDocument !== document ? ' (in frame)' : ''), ring: has(el) || (!!box && has(box)) };
}
function motion() {
  // Running animations that move something or last longer than 150 ms (design-reference §9 check 5).
  const bad = [];
  for (const a of document.getAnimations()) {
    if (a.playState !== 'running') continue;
    const t = a.effect?.getTiming?.() ?? {};
    const kf = a.effect?.getKeyframes?.() ?? [];
    const props = new Set(kf.flatMap((k) => Object.keys(k).filter((p) => !['offset', 'easing', 'composite', 'computedOffset'].includes(p))));
    const onlyFade = [...props].every((p) => p === 'opacity');
    const dur = typeof t.duration === 'number' ? t.duration : 0;
    if (!onlyFade || dur > 150 || t.iterations === Infinity) bad.push(`${a.animationName ?? a.constructor.name}(${[...props].join(',')}, ${dur} ms${t.iterations === Infinity ? ', ∞' : ''}) on ${a.effect?.target?.tagName?.toLowerCase()}.${a.effect?.target?.classList?.[0] ?? ''}`);
  }
  return bad;
}
function darkLeftovers() {
  // Large boxes that stay light in dark mode (luminance of their own background > 0.75).
  const lum = (c) => { const m = c.match(/[\d.]+/g); if (!m || (m[3] !== undefined && +m[3] === 0)) return null; const [r, g, b] = m.slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const out = [];
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('picture, img, svg, iframe, video, canvas, .pal-swatch, [data-palette-preview], [data-swatch], .swatch, .tpl-stage, .comp-card__shot')) continue;
    const r = el.getBoundingClientRect();
    if (r.width * r.height < 20000 || r.top > innerHeight * 2) continue;
    const L = lum(getComputedStyle(el).backgroundColor);
    if (L !== null && L > 0.75) out.push(`${el.tagName.toLowerCase()}.${el.classList[0] ?? ''} ${Math.round(r.width)}×${Math.round(r.height)}`);
  }
  return out.slice(0, 6);
}
function contrast(a, b) {
  const lum = (c) => { const [r, g, bb] = c.match(/[\d.]+/g).slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * bb; };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined });
const rows = [];
const notes = [];
for (const [vpName, vp] of Object.entries(VIEWPORTS)) {
  for (const v of VARIANTS) {
    if (v.only && v.only !== Number(vpName)) continue;
    const ctx = await browser.newContext({ viewport: vp, colorScheme: v.colorScheme, reducedMotion: v.reducedMotion, hasTouch: vpName === '390' });
    for (const url of URLS) {
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(String(e)));
      page.on('console', (m) => { if (m.type() === 'error' && !/convex|ERR_|net::|Failed to fetch|404 \(Not Found\)/i.test(m.text())) errors.push(m.text()); });
      await page.goto(base + url, { waitUntil: 'networkidle' }).catch((e) => errors.push(String(e)));
      if (v.reducedMotion === 'reduce') await page.evaluate(() => { localStorage.setItem('artui:prefs', JSON.stringify({ ...JSON.parse(localStorage.getItem('artui:prefs') ?? '{}'), motion: 'reduce' })); });
      await page.waitForTimeout(v.reducedMotion === 'reduce' ? 1200 : 500);
      const m = await page.evaluate(measure);
      const l = await page.evaluate(lcp);
      const row = { url, vp: vpName, variant: v.tag, hscroll: m.hscroll, h1: m.h1, small: m.small, touch: m.touch, lcp: l, errors };
      if (v.tag === 'reduced') row.motion = await page.evaluate(motion);
      if (v.tag === 'dark') row.dark = await page.evaluate(darkLeftovers);
      if (v.tag === 'light') {
        // Focus: Tab through the first 15 stops.
        const rings = [];
        for (let i = 0; i < 15; i++) { await page.keyboard.press('Tab'); const f = await page.evaluate(focusStyle); if (f) rings.push(f); }
        row.focus = { stops: rings.length, missing: rings.filter((f) => !f.ring).map((f) => f.el) };
        await page.keyboard.press('Escape');
        await page.evaluate(() => { document.activeElement?.blur?.(); scrollTo(0, 0); });
      }
      if (url.startsWith('/bn')) {
        row.bangla = await page.evaluate(async () => {
          await document.fonts.ready;
          const h1 = document.querySelector('h1'); const p = document.querySelector('main p');
          const cs = (el) => el && getComputedStyle(el);
          return {
            h1Font: cs(h1)?.fontFamily.split(',')[0], pFont: cs(p)?.fontFamily.split(',')[0],
            lineHeight: p ? +(parseFloat(cs(p).lineHeight) / parseFloat(cs(p).fontSize)).toFixed(2) : null,
            letterSpacing: cs(h1)?.letterSpacing,
            loaded: [...document.fonts].filter((f) => /Hind Siliguri|Noto Serif Bengali/.test(f.family) && f.status === 'loaded').map((f) => f.family.replace(/"/g, '') + ' ' + f.weight),
          };
        });
      }
      if (url.endsWith('/support')) {
        row.tabs = await page.evaluate(() => [...document.querySelectorAll('[role=tab]')].map((t) => Math.round(t.getBoundingClientRect().width)));
      }
      await page.screenshot({ path: path.join(shots, `${slug(url)}-${vpName}-${v.tag}.png`) });
      rows.push(row);
      await page.close();
    }
    await ctx.close();
  }
}

// Check 7: shuffle 6 palettes on Home (390 light): text and the primary button stay readable.
const shuffle = [];
{
  const ctx = await browser.newContext({ viewport: VIEWPORTS[390] });
  const page = await ctx.newPage();
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  for (let i = 1; i <= 6; i++) {
    await page.locator('[data-shuffle]').first().click();
    await page.waitForTimeout(450);
    const c = await page.evaluate(() => {
      const root = getComputedStyle(document.documentElement);
      const bodyBg = getComputedStyle(document.body).backgroundColor;
      const h1 = getComputedStyle(document.querySelector('h1')).color;
      const sub = getComputedStyle(document.querySelector('.home-hero__sub') ?? document.querySelector('main p')).color;
      const btn = document.querySelector('main .aui-btn[data-variant="solid"], main .aui-btn:not([data-variant])');
      const b = btn && getComputedStyle(btn);
      return { palette: document.documentElement.dataset.palette ?? root.getPropertyValue('--aui-palette'), mode: document.documentElement.dataset.auiMode ?? document.documentElement.dataset.mode, bodyBg, h1, sub, btnFg: b?.color, btnBg: b?.backgroundColor };
    });
    const r = { i, palette: c.palette, mode: c.mode, h1: contrast(c.h1, c.bodyBg), sub: contrast(c.sub, c.bodyBg), btn: c.btnFg && c.btnBg && !/rgba\(0, 0, 0, 0\)/.test(c.btnBg) ? contrast(c.btnFg, c.btnBg) : null };
    await page.screenshot({ path: path.join(shots, `shuffle-${i}-${(c.palette || 'x').trim()}.png`) });
    shuffle.push(r);
  }
  await ctx.close();
}
await browser.close();

// ---- report
const pass = (b) => (b ? 'pass' : '**fail**');
const lines = [];
lines.push(`# Chrome visual QA — ${phase} — ${day}`, '', `Base: ${base}. Script: \`qa/scripts/visual-qa.mjs\` (design-reference §9). Screenshots: \`${shots.replace(/\\/g, '/')}/<page>-<viewport>-<variant>.png\`.`, '');
lines.push('## Per URL × viewport × variant', '', '| URL | vp | variant | 1 h-scroll | 1 tap area <44 | 2 H1 in view | 2 LCP | 3 focus (15 Tab) | 4 dark | 5 motion | errors |', '|---|---|---|---|---|---|---|---|---|---|---|');
for (const r of rows) {
  lines.push(`| ${r.url} | ${r.vp} | ${r.variant} | ${pass(r.hscroll <= 0)}${r.hscroll > 0 ? ` (+${r.hscroll}px)` : ''} | ${r.vp === '390' ? (r.touch ? (r.small.length ? `**${r.small.length}**` : 'pass') : 'no touch!') : '—'} | ${r.h1 ? pass(r.h1.inView) : 'no H1'} | ${r.lcp ? `${r.lcp.tag}${r.lcp.sized ? '' : ' (unsized!)'}` : '—'} | ${r.focus ? (r.focus.missing.length ? `**${r.focus.missing.length} without ring**` : `pass (${r.focus.stops})`) : '—'} | ${r.dark ? (r.dark.length ? `look: ${r.dark.length}` : 'pass') : '—'} | ${r.motion ? (r.motion.length ? `**${r.motion.length}**` : 'pass') : '—'} | ${r.errors.length ? `**${r.errors.length}**` : '0'} |`);
}
lines.push('', '## Details', '');
for (const r of rows) {
  const d = [];
  if (r.vp === '390' && r.variant === 'light' && r.small.length) d.push(`tap areas under 44 px: ${r.small.slice(0, 10).join('; ')}${r.small.length > 10 ? ` … +${r.small.length - 10}` : ''}`);
  if (r.focus?.missing.length) d.push(`no focus ring: ${r.focus.missing.join(', ')}`);
  if (r.dark?.length) d.push(`light boxes in dark mode: ${r.dark.join('; ')}`);
  if (r.motion?.length) d.push(`running under reduced motion: ${r.motion.slice(0, 5).join('; ')}`);
  if (r.bangla) d.push(`Bangla: H1 ${r.bangla.h1Font}, body ${r.bangla.pFont}, line-height ${r.bangla.lineHeight}, letter-spacing ${r.bangla.letterSpacing}, loaded: ${r.bangla.loaded.join(', ')}`);
  if (r.tabs) d.push(`support tab widths: ${r.tabs.join(' / ')} px`);
  if (r.errors.length) d.push(`errors: ${r.errors.slice(0, 3).join(' | ')}`);
  if (d.length) lines.push(`- **${r.url} ${r.vp} ${r.variant}** — ${d.join(' · ')}`);
}
lines.push('', '## 7. Shuffle 6 palettes on Home (390)', '', '| # | palette | mode | H1 contrast | sub contrast | button contrast |', '|---|---|---|---|---|---|');
for (const s of shuffle) lines.push(`| ${s.i} | ${s.palette} | ${s.mode ?? ''} | ${s.h1.toFixed(2)} ${pass(s.h1 >= 3)} | ${s.sub.toFixed(2)} ${pass(s.sub >= 4.5)} | ${s.btn ? `${s.btn.toFixed(2)} ${pass(s.btn >= 4.5)}` : '—'} |`);
writeFileSync(path.join(dir, 'report.md'), lines.join('\n') + '\n');
writeFileSync(path.join(dir, 'qa-data.json'), JSON.stringify({ rows, shuffle }, null, 1));
console.log(`visual-qa: ${rows.length} captures + ${shuffle.length} shuffles → ${path.join(dir, 'report.md')}`);
if (!existsSync(path.join(dir, 'report.md'))) process.exit(1);
