// Build time only. The home page shows one dashboard built from ArtUI's chart, table and tile pieces; their stylesheets
// hold every component of those families (about 23 KB gzip), which would break the page's 40 KB CSS limit (S-38). So
// the page keeps only the rules whose selectors can match the dashboard's own markup: judged by class names, which is
// how ArtUI's CSS addresses everything. Rules for states the static picture never reaches may stay; none it needs goes.

/** Every class name used in a piece of HTML. */
export function classesIn(html: string): Set<string> {
  const set = new Set<string>();
  for (const m of html.matchAll(/class="([^"]*)"/g)) for (const c of m[1]!.split(/\s+/)) if (c) set.add(c);
  return set;
}

/** Splits at commas that are not inside brackets. */
function splitTop(s: string): string[] {
  const out: string[] = [];
  let depth = 0, from = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '(' || c === '[') depth++;
    else if (c === ')' || c === ']') depth--;
    else if (c === ',' && depth === 0) { out.push(s.slice(from, i)); from = i + 1; }
  }
  out.push(s.slice(from));
  return out.map((x) => x.trim()).filter(Boolean);
}

/** Could this selector match something in markup that uses only `classes`? */
export function canMatch(selector: string, classes: Set<string>): boolean {
  let sel = selector;
  // Functional pseudo-classes, innermost first: :is()/:where() need one possible alternative; :not()/:has() are ignored.
  for (let guard = 0; guard < 50; guard++) {
    const m = /:(is|where|not|has)\(([^()]*)\)/.exec(sel);
    if (!m) break;
    const keep = m[1] === 'not' || m[1] === 'has' || splitTop(m[2]!).some((alt) => canMatch(alt, classes));
    if (!keep) return false;
    sel = sel.slice(0, m.index) + sel.slice(m.index + m[0].length);
  }
  sel = sel.replace(/\[[^\]]*\]/g, ''); // attribute values may contain dots
  for (const m of sel.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)) if (!classes.has(m[1]!)) return false;
  return true;
}

interface Block { prelude: string; body?: string }

/** Top-level statements and blocks of a stylesheet (comments dropped). */
function blocks(css: string): Block[] {
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const out: Block[] = [];
  let i = 0;
  while (i < css.length) {
    let j = i;
    let quote = '';
    while (j < css.length) {
      const c = css[j]!;
      if (quote) { if (c === quote && css[j - 1] !== '\\') quote = ''; }
      else if (c === '"' || c === "'") quote = c;
      else if (c === '{' || c === ';') break;
      j++;
    }
    const prelude = css.slice(i, j).trim();
    if (j >= css.length) break;
    if (css[j] === ';') { if (prelude) out.push({ prelude }); i = j + 1; continue; }
    let depth = 1, k = j + 1;
    quote = '';
    for (; k < css.length && depth; k++) {
      const c = css[k]!;
      if (quote) { if (c === quote && css[k - 1] !== '\\') quote = ''; }
      else if (c === '"' || c === "'") quote = c;
      else if (c === '{') depth++;
      else if (c === '}') depth--;
    }
    out.push({ prelude, body: css.slice(j + 1, k - 1) });
    i = k;
  }
  return out;
}

function keep(css: string, classes: Set<string>, frames: Map<string, string>): string {
  let out = '';
  for (const b of blocks(css)) {
    if (b.body === undefined) { if (/^@layer\b/.test(b.prelude)) out += `${b.prelude};`; continue; }
    const at = /^@([\w-]+)/.exec(b.prelude)?.[1];
    if (at === 'keyframes' || at === '-webkit-keyframes') { frames.set(b.prelude.split(/\s+/)[1]!, `${b.prelude}{${b.body}}`); continue; }
    if (at === 'media' || at === 'container' || at === 'supports' || at === 'layer') {
      const inner = keep(b.body, classes, frames);
      if (inner) out += `${b.prelude}{${inner}}`;
      continue;
    }
    if (at) continue; // @font-face, @property: not used by these sheets
    const sels = splitTop(b.prelude).filter((s) => canMatch(s, classes));
    if (sels.length) out += `${sels.join(',')}{${b.body.trim()}}`;
  }
  return out;
}

/** The rules of `css` that `classes` can reach, plus the keyframes those rules name. */
export function subsetCss(css: string, classes: Set<string>): string {
  const frames = new Map<string, string>();
  const kept = keep(css, classes, frames);
  const used = [...frames].filter(([name]) => new RegExp(`(^|[\\s,:])${name}([\\s,;}]|$)`).test(kept)).map(([, f]) => f);
  return kept + used.join('');
}
