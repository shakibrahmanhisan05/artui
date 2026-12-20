/* Articon gallery — plain JS on top of the shipped browser runtime (window.Articon). */
(() => {
  const A = window.Articon;
  const D = window.ARTICON_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const byName = new Map(D.icons.map((i) => [i.def.name, i]));
  const catTitle = Object.fromEntries(D.categories.map((c) => [c.n, c.title]));
  let uidN = 0;
  const svg = (name, o = {}) => A.renderSVG(byName.get(name).def, { uid: 'g' + uidN++, ...o });
  const def = (name) => byName.get(name).def;

  const state = { variant: 'outline', size: 24, trigger: 'hover', cat: 0, q: '', open: null };
  const CELL = { 16: [96, 92], 20: [100, 100], 24: [112, 112], 32: [124, 128], 48: [148, 152] };

  // ── search index ────────────────────────────────────────────────────────
  const hay = new Map(D.icons.map(({ def: d, meta: m }) => [d.name, [d.name, m.displayName, ...(m.aliases || []), m.family || '', ...(m.tags || [])].join(' ').toLowerCase()]));
  const filtered = () => {
    const q = state.q.trim().toLowerCase();
    const words = q.split(/\s+/).filter(Boolean);
    return D.icons.filter(({ def: d, meta: m }) => (!state.cat || m.categories.includes(state.cat)) && words.every((w) => hay.get(d.name).includes(w)));
  };

  // ── grid ───────────────────────────────────────────────────────────────
  const grid = $('#grid');
  function renderGrid() {
    const list = filtered();
    const [cw, ch] = CELL[state.size];
    grid.style.setProperty('--cell', cw + 'px');
    grid.style.setProperty('--cellh', ch + 'px');
    grid.innerHTML = list
      .map(({ def: d, meta: m }) => `<button class="cell" data-n="${d.name}" aria-label="${esc(m.displayName)}${m.aliases.length ? ' (also ' + esc(m.aliases.join(', ')) + ')' : ''} — open details">${A.renderSVG(d, { variant: state.variant, size: state.size, uid: 'c' + uidN++ })}<span class="nm" aria-hidden="true">${d.name}</span>${m.source === 'extension' ? '<span class="ext" title="Original extension (not in Lucide)"></span>' : ''}</button>`)
      .join('');
    $('#count').textContent = `${list.length} ${list.length === 1 ? 'icon' : 'icons'}`;
    $('#heading').textContent = state.cat ? catTitle[state.cat] : state.q ? 'Search results' : 'All icons';
    $('#empty').hidden = list.length > 0;
    if (!list.length) $('#empty').innerHTML = `No icon matches “${esc(state.q)}”. Try a shorter word or a legacy name such as <button class="lnk" type="button" data-q="alert-triangle">alert-triangle</button>.`;
  }
  const cellPlay = (cell, reason) => {
    const s = cell && $('svg', cell);
    if (s) A.play(s, def(cell.dataset.n), { reason, sound: true });
  };
  grid.addEventListener('pointerover', (e) => {
    const c = e.target.closest('.cell');
    if (!c || (e.relatedTarget && c.contains(e.relatedTarget)) || e.pointerType === 'touch') return;
    if (state.trigger === 'hover') cellPlay(c, 'hover');
  });
  grid.addEventListener('focusin', (e) => {
    const c = e.target.closest('.cell');
    if (c && state.trigger === 'hover' && c.matches(':focus-visible')) cellPlay(c, 'focus');
  });
  grid.addEventListener('click', (e) => {
    const c = e.target.closest('.cell');
    if (!c) return;
    if (state.trigger !== 'none') cellPlay(c, 'click');
    openInspector(c.dataset.n, c);
  });

  // ── categories ─────────────────────────────────────────────────────────
  const cats = $('#cats');
  const counts = Object.fromEntries(D.categories.map((c) => [c.n, D.icons.filter((i) => i.meta.categories.includes(c.n)).length]));
  cats.innerHTML = `<h2>Categories</h2><button data-c="0" aria-current="true"><span>All icons</span><span>${D.icons.length}</span></button>` + D.categories.map((c) => `<button data-c="${c.n}"><span>${esc(c.title.replace(/ —.*$/, ''))}</span><span>${counts[c.n]}</span></button>`).join('');
  cats.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-c]');
    if (!b) return;
    state.cat = +b.dataset.c;
    $$('button[data-c]', cats).forEach((x) => x.setAttribute('aria-current', String(x === b)));
    renderGrid();
  });

  // ── toolbar ────────────────────────────────────────────────────────────
  const seg = (id, key, parse = (v) => v, after) => {
    $(id).addEventListener('click', (e) => {
      const b = e.target.closest('button[data-v]');
      if (!b) return;
      state[key] = parse(b.dataset.v);
      $$('button', $(id)).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      after ? after() : renderGrid();
    });
  };
  seg('#variant', 'variant', String, () => { renderGrid(); if (state.open) openInspector(state.open); });
  seg('#size', 'size', Number);
  seg('#trigger', 'trigger', String, () => {});
  let qT;
  $('#q').addEventListener('input', (e) => { clearTimeout(qT); qT = setTimeout(() => { state.q = e.target.value; renderGrid(); }, 90); });
  $('#empty').addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); if (b) { $('#q').value = b.dataset.q; state.q = b.dataset.q; renderGrid(); } });
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') { e.preventDefault(); $('#q').focus(); }
    if (e.key === 'Escape' && state.open) closeInspector();
  });

  // Sound: explicit opt-in (this click is the user gesture that unlocks audio)
  const soundBtn = $('#sound');
  const setSoundUI = (on) => {
    soundBtn.setAttribute('aria-pressed', String(on));
    soundBtn.innerHTML = svg(on ? 'volume-2' : 'volume-x', { size: 18 }) + `<span>${on ? 'Sound on' : 'Sound off'}</span>`;
    document.body.classList.toggle('sound-on', on);
  };
  soundBtn.addEventListener('click', () => {
    const on = soundBtn.getAttribute('aria-pressed') !== 'true';
    A.setSoundEnabled(on);
    if (on) A.unlockAudio();
    setSoundUI(on);
  });
  $('#vol').addEventListener('input', (e) => A.setVolume(+e.target.value));
  $('#hoverSound').addEventListener('change', (e) => A.configure({ sound: { onHover: e.target.checked } }));
  setSoundUI(false);

  const rmBtn = $('#rm');
  const sysReduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  rmBtn.addEventListener('click', () => {
    const on = rmBtn.getAttribute('aria-pressed') !== 'true';
    rmBtn.setAttribute('aria-pressed', String(on));
    A.setMotionPreference(on ? 'reduce' : sysReduce ? 'full' : 'system');
    $('#rmNote').textContent = on ? 'Previewing reduced motion: icons render static and never animate.' : '';
  });
  if (sysReduce) $('#rmNote').textContent = 'Your system asks for reduced motion, so icons stay still. Turn off “Reduced motion” to preview animation.';
  if (sysReduce) rmBtn.setAttribute('aria-pressed', 'true');

  const accBtn = $('#accent');
  accBtn.addEventListener('click', () => {
    const on = accBtn.getAttribute('aria-pressed') !== 'true';
    accBtn.setAttribute('aria-pressed', String(on));
    document.body.classList.toggle('duo-accent', on);
  });

  const root = document.documentElement;
  const themeBtn = $('#theme');
  const setTheme = (t) => {
    root.dataset.theme = t;
    themeBtn.innerHTML = svg(t === 'dark' ? 'sun' : 'moon', { size: 18 });
    themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  };
  themeBtn.addEventListener('click', () => {
    setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    A.play($('svg', themeBtn), def(root.dataset.theme === 'dark' ? 'sun' : 'moon'), { reason: 'click' });
  });
  setTheme(root.dataset.theme === 'dark' || root.dataset.theme === 'light' ? root.dataset.theme : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

  // ── drafting stage (signature element) ─────────────────────────────────
  const findPart = (parts, id) => { for (const p of parts) { if (p.id === id) return p; const k = p.kids && findPart(p.kids, id); if (k) return k; } };
  const gridSvg = () => {
    let l = '';
    for (let i = 0; i <= 24; i++) {
      const k = i === 12 ? ' class="key"' : '';
      l += `<line x1="${i}" y1="0" x2="${i}" y2="24"${k}/><line x1="0" y1="${i}" x2="24" y2="${i}"${k}/>`;
    }
    return `<svg class="grid-svg" viewBox="0 0 24 24" aria-hidden="true">${l}<rect class="live" x="2" y="2" width="20" height="20"/></svg>`;
  };
  function stage(name, variant, px) {
    const d = def(name);
    const seen = new Set();
    const piv = d.motion.tracks.filter((t) => !seen.has(t.p) && seen.add(t.p)).map((t) => {
      const p = findPart(d.parts, t.p);
      if (!p) return '';
      const [x, y] = p.o;
      return `<g><circle cx="${x}" cy="${y}" r="0.42"/><line x1="${x - 0.75}" y1="${y}" x2="${x + 0.75}" y2="${y}"/><line x1="${x}" y1="${y - 0.75}" x2="${x}" y2="${y + 0.75}"/><text x="${Math.min(x + 1.05, 20.6)}" y="${y > 21 ? y - 0.7 : y + 1.25}">${esc(t.p)}</text></g>`;
    });
    return `<div class="stage">${gridSvg()}<div class="art">${A.renderSVG(d, { variant, size: px, strokeWidth: 1.75, uid: 's' + uidN++ })}</div><svg class="piv" viewBox="0 0 24 24" aria-hidden="true">${piv.join('')}</svg></div>`;
  }

  // ── hero ───────────────────────────────────────────────────────────────
  const heroName = 'bell';
  $('#heroStage').innerHTML = stage(heroName, 'outline', 400);
  const heroPlay = () => A.play($('#heroStage .art svg'), def(heroName), { reason: 'api' });
  $('#heroRing').addEventListener('click', heroPlay);
  $('#heroPivots').addEventListener('click', (e) => {
    const off = $('#heroStage').classList.toggle('hide-piv');
    e.currentTarget.textContent = off ? 'Show pivots' : 'Hide pivots';
  });
  if (A.motionAllowed()) setTimeout(heroPlay, 650);
  $('#copyInstall').addEventListener('click', (e) => copy('npm i articon', e.currentTarget));

  // ── inspector ──────────────────────────────────────────────────────────
  const insp = $('#inspector');
  let returnFocus = null, scrubAnims = null;
  const fmtProps = (to) => (!to || !Object.keys(to).length ? 'rest' : Object.entries(to).map(([k, v]) => ({ x: `x ${v}`, y: `y ${v}`, r: `rotate ${v}°`, s: `scale ${v}`, sx: `scale-x ${v}`, sy: `scale-y ${v}`, draw: `draw ${v}`, o: `opacity ${v}` })[k]).join(', '));
  const segTxt = (s) => (s.k != null ? `spring (stiffness ${s.k}, damping ${s.c}) to ${fmtProps(s.to)}` : `${s.ms} ms ${s.e || 'out'} to ${fmtProps(s.to)}`);
  function copy(text, btn) {
    const done = () => { const t = btn.textContent; btn.textContent = 'Copied'; setTimeout(() => (btn.textContent = t), 1400); };
    try { navigator.clipboard.writeText(text).then(done, () => { btn.textContent = 'Select and copy'; }); } catch { btn.textContent = 'Select and copy'; }
  }
  function openInspector(name, from) {
    state.open = name;
    if (from) returnFocus = from;
    const { def: d, meta: m } = byName.get(name);
    const comp = m.component;
    const parts = [...new Set(d.motion.tracks.map((t) => t.p))];
    insp.innerHTML = `
      <div class="insp-head"><div><h2 id="inspTitle">${esc(m.displayName)}</h2><p class="sub"><code>${esc(d.name)}</code>, in React <code>&lt;${comp} /&gt;</code>${m.source === 'extension' ? '. An original extension: Lucide has no equivalent.' : ''}</p></div>
      <button class="close" id="close" aria-label="Close details">${svg('x', { size: 18 })}</button></div>
      <div class="insp">
        ${stage(name, state.variant, 360)}
        <div class="scrub"><button class="btn" id="playOne" type="button">Play</button><input id="scrub" type="range" min="0" max="${d.motion.dur}" step="1" value="0" aria-label="Scrub motion timeline"><output id="scrubOut">0 / ${d.motion.dur} ms</output></div>
        <p class="note">Cobalt marks are the pivots of the moving parts: ${parts.map(esc).join(', ')}. Drag the timeline to step through the motion.</p>
        <h3>Motion</h3>
        <p class="concept">${esc(d.motion.concept)}</p>
        <table class="spec"><thead><tr><th>Part</th><th>Delay</th><th>Sequence</th></tr></thead><tbody>
        ${d.motion.tracks.map((t) => `<tr><td>${esc(t.p)}</td><td>${t.at || 0} ms</td><td>${t.seq.map(segTxt).map(esc).join('<br>')}${t.sym ? `<br>ends on ${t.sym === -1 ? 'mirror' : t.sym + '°'} symmetry` : ''}</td></tr>`).join('')}
        </tbody></table>
        <p class="note">Plays once per trigger, ${d.motion.dur} ms. With reduced motion the icon stays exactly as drawn.</p>
        <h3>Sound</h3>
        <table class="spec"><thead><tr><th>At</th><th>Voice</th><th>Pitch</th><th>Length</th><th>Pan</th></tr></thead><tbody>
        ${d.sound.map((s) => `<tr><td>${s.at} ms</td><td>${s.v}</td><td>${s.f ? s.f + (s.f2 ? ' to ' + s.f2 : '') + ' Hz' : 'default'}${s.n ? ', notes ' + s.n.join(' ') : ''}</td><td>${s.d || 'default'}${s.d ? ' ms' : ''}</td><td>${Array.isArray(s.pan) ? s.pan.join(' to ') : s.pan || 0}</td></tr>`).join('')}
        </tbody></table>
        <p class="note" id="soundNote">${A.getConfig().sound.enabled ? 'Press Play to hear it with the motion.' : 'Sound is off. Turn it on in the toolbar to hear this icon’s synthesized sound.'}</p>
        <h3>Variants</h3>
        <div class="row">${['outline', 'solid', 'duotone', 'tonal', 'glass'].map((v) => `<button class="swatch" data-play="${v}" aria-label="Play ${v} variant">${svg(name, { variant: v, size: 40 })}<span>${v}</span></button>`).join('')}<button class="swatch dark" data-play="outline-dark" aria-label="Play on dark background">${svg(name, { size: 40 })}<span>on dark</span></button></div>
        <h3>Sizes</h3>
        <div class="row">${[16, 20, 24, 32, 48].map((s) => `<button class="swatch" data-play="s${s}" aria-label="Play at ${s} pixels">${svg(name, { variant: state.variant, size: s })}<span>${s}px</span></button>`).join('')}</div>
        <h3>Names</h3>
        <div class="chips">${m.categories.map((c) => `<span class="chip">${esc(catTitle[c].replace(/ —.*$/, ''))}</span>`).join('')}</div>
        ${m.aliases.length ? `<p class="note">Also available as: ${m.aliases.map((a) => `<code>${esc(a)}</code>`).join(', ')}</p>` : ''}
        <h3>Use it</h3>
        ${snippet(`import { ${comp} } from '@tarunno/articon/react';\n\n<button aria-label="${esc(m.displayName)}">\n  <${comp} animate="hover" />\n</button>`)}
        ${snippet(`<articon-icon name="${d.name}" variant="${state.variant}"></articon-icon>`)}
        ${snippet(`import ${d.name.replace(/-./g, (x) => x[1].toUpperCase())} from '@tarunno/articon/svg/${state.variant}/${d.name}.svg';`)}
      </div>`;
    insp.hidden = false;
    insp.setAttribute('aria-labelledby', 'inspTitle');
    $('#close').focus();
    $('#close').addEventListener('click', closeInspector);
    const st = $('.stage .art svg', insp);
    scrubAnims = null;
    $('#playOne').addEventListener('click', () => {
      scrubAnims?.forEach((a) => a.cancel());
      scrubAnims = null;
      A.play(st, d, { reason: 'api' });
      $('#scrub').value = 0;
      $('#scrubOut').textContent = `0 / ${d.motion.dur} ms`;
    });
    $('#scrub').addEventListener('input', (e) => {
      const ms = +e.target.value;
      if (!scrubAnims) scrubAnims = A.playMotion(st, d);
      scrubAnims.forEach((a) => { a.pause(); a.currentTime = ms; });
      $('#scrubOut').textContent = `${ms} / ${d.motion.dur} ms`;
    });
    $$('.swatch', insp).forEach((b) => b.addEventListener('click', () => A.play($('svg', b), d, { reason: 'click' })));
    $$('.snip .copy', insp).forEach((b) => b.addEventListener('click', () => copy($('pre', b.parentElement).textContent, b)));
  }
  function snippet(code) {
    return `<div class="snip"><pre><code>${esc(code)}</code></pre><button class="copy" type="button">Copy</button></div>`;
  }
  function closeInspector() {
    scrubAnims?.forEach((a) => a.cancel());
    insp.hidden = true;
    insp.innerHTML = '';
    state.open = null;
    returnFocus?.focus();
  }

  // ── integration examples ───────────────────────────────────────────────
  const wire = (container) =>
    $$('[data-icon]', container).forEach((el) => {
      const name = el.dataset.icon;
      el.innerHTML = svg(name, { size: +(el.dataset.size || 20), variant: el.dataset.variant || 'outline' }) + el.innerHTML;
      const s = $('svg', el);
      s.style.pointerEvents = 'none';
      A.attach(s, def(name), { animate: el.dataset.animate || 'hover', host: el.closest('button,a') || el });
    });
  wire($('#examples'));
  const status = $('#dashStatus');
  $('#exportBtn').addEventListener('click', (e) => {
    const b = e.currentTarget;
    b.disabled = true;
    status.textContent = 'Exporting report…';
    setTimeout(() => {
      A.play($('svg', b), def('download'), { reason: 'api' });
      status.textContent = 'Report exported.';
      b.disabled = false;
    }, 700);
  });
  $('#sendBtn').addEventListener('click', () => (status.textContent = 'Invoice sent.'));
  $('#refreshBtn').addEventListener('click', () => (status.textContent = 'Data refreshed just now.'));
  const screens = { Home: ['Good morning', 'Three orders are on their way.'], Search: ['Search', 'Find products, orders and people.'], New: ['New listing', 'Add photos, a price and a description.'], Saved: ['Saved', 'You have 12 saved items.'], Profile: ['Your profile', 'Manage account, payments and privacy.'] };
  $('#tabbar').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    $$('#tabbar button').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    const [h, p] = screens[b.dataset.tab];
    $('#screenTitle').textContent = h;
    $('#screenText').textContent = p;
  });

  // ── boot ───────────────────────────────────────────────────────────────
  $$('[data-svg]').forEach((el) => (el.innerHTML = svg(el.dataset.svg, { size: +(el.dataset.size || 18) })));
  renderGrid();
})();
