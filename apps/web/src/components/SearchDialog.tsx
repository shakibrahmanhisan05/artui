// S-01 search: ArtUI's CommandPalette over search/all.json, scored by the registry's shared scorer (ADR-05). Loaded by
// Header.tsx on first open, so neither the palette nor the index weighs on any page.
import { useEffect, useMemo, useState } from 'react';
import { Button, CommandPalette, Skeleton, type Command } from '@tarunno/artui';
import { createSearch, type SearchAll, type SearchDoc, type SearchFn, type SearchKind } from 'registry/search-all';

export interface SearchStrings {
  title: string; placeholder: string; empty: string; draw: string; error: string; retry: string; close: string; loading: string;
  results: string; allIcons: string; groups: Record<SearchKind, string>;
}
interface Loaded { search: SearchFn; pages: SearchDoc[] }

const URL_ALL = '/data/registry/search/all.json';
const HREF: Record<SearchKind, (id: string) => string> = {
  i: (id) => `/icons/${id}`, c: (id) => `/components/${id}`, p: (id) => `/palettes/${id}`, t: (id) => `/templates/${id}`, g: (id) => id,
};
const GLYPH: Record<Exclude<SearchKind, 'i' | 'p'>, string> = { c: 'layout-grid', t: 'layout-template', g: 'file-text' };
const Sprite = ({ name }: { name: string }) => <svg width="18" height="18" aria-hidden="true" focusable="false"><use href={`/sprites/outline.svg#${name}`} /></svg>;
const glyph = (d: SearchDoc) => d.t === 'i' ? <Sprite name={d.id} />
  : d.t === 'p' ? <span className="search-swatch">{d.c?.map((c) => <span key={c} style={{ background: c }} />)}</span>
  : <Sprite name={GLYPH[d.t]} />;

let loading: Promise<Loaded> | undefined;
const load = () => (loading ??= fetch(URL_ALL).then(async (r) => {
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const all = (await r.json()) as SearchAll;
  return { search: createSearch(all), pages: all.docs.filter((d) => d.t === 'g').slice(0, 8) };
}).catch((e) => { loading = undefined; throw e; }));

const go = (href: string) => { location.href = href; };

export default function SearchDialog({ open, onOpenChange, query, onQueryChange, s }: {
  open: boolean; onOpenChange: (o: boolean) => void; query: string; onQueryChange: (q: string) => void; s: SearchStrings;
}) {
  const [data, setData] = useState<Loaded | null>(null);
  const [failed, setFailed] = useState(false);
  const start = () => { setFailed(false); load().then(setData, () => setFailed(true)); };
  useEffect(start, []);

  const q = query.trim();
  const commands = useMemo<Command[]>(() => {
    if (!data) return [];
    const row = (d: SearchDoc, group: string): Command => ({ id: d.t + d.id, label: d.n ?? d.id, group, icon: glyph(d), onRun: () => go(HREF[d.t](d.id)) });
    // Before typing: the site's main pages.
    if (!q) return data.pages.map((d) => row(d, s.groups.g));
    return data.search(q).flatMap(({ kind, docs, total }) => {
      const rows = docs.map((d) => row(d, s.groups[kind]));
      if (kind === 'i' && total > docs.length) {
        rows.push({ id: 'all-icons', label: s.allIcons.replace('{n}', String(total)), group: s.groups.i, icon: <Sprite name="search" />, onRun: () => go(`/icons?q=${encodeURIComponent(q)}`) });
      }
      return rows;
    });
  }, [data, q, s]);

  const empty = failed ? <div className="search-note"><p>{s.error}</p><Button size="sm" variant="outline" onClick={start}>{s.retry}</Button></div>
    : !data ? <div className="search-loading" role="img" aria-label={s.loading}>{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} height="32px" />)}</div>
    : <div className="search-note"><p>{s.empty.replace('{q}', q)}</p><Button size="sm" variant="outline" href="/draw">{s.draw}</Button></div>;

  return (
    <CommandPalette open={open} onOpenChange={onOpenChange} hotkey={false} filter={false} query={query} onQueryChange={onQueryChange}
      commands={commands} title={s.title} placeholder={s.placeholder} empty={empty}
      labels={{ list: s.title, results: (n) => s.results.replace('{n}', String(n)) }} />
  );
}
