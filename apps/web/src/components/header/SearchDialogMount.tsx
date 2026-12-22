// Site search (S-01) for the static header: loaded on the first open (click, ⌘K / Ctrl K, `/`, or the 404 page), then
// kept mounted for the closing motion and focus return. lib/header.ts calls `openSearch` and `closeSearch`.
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import SearchDialog, { type SearchStrings } from '../SearchDialog.tsx';

interface Api { open: (q: string) => void; close: () => void }
let api: Api | undefined;

function Host({ s, first, bind }: { s: SearchStrings; first: string; bind: (a: Api) => void }) {
  const [open, setOpen] = useState(true);
  const [query, setQuery] = useState(first);
  useEffect(() => bind({ open: (q) => { setQuery(q); setOpen(true); }, close: () => setOpen(false) }), [bind]);
  return <SearchDialog open={open} onOpenChange={setOpen} query={query} onQueryChange={setQuery} s={s} />;
}

export function openSearch(host: HTMLElement, s: SearchStrings, q = ''): void {
  if (api) return api.open(q);
  createRoot(host).render(<Host s={s} first={q} bind={(a) => { api = a; }} />);
}
export const closeSearch = (): void => api?.close();
