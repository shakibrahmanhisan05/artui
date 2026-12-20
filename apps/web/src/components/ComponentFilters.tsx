// S-07/S-09 filters island (client:idle). Progressive enhancement: the full static list is in the HTML and stays
// navigable if this island fails; the island only hides cards. Search = every typed word appears in the card's
// name/category/description words; kind = All / Components / Presets; "Only behaviour-tested" (AC-S07-2).
import { useEffect, useMemo, useRef, useState } from 'react';
import { BottomSheet, Button, Checkbox, SearchField, SegmentedControl } from '@tarunno/artui';

export interface FilterStrings {
  search: string; kindLabel: string; all: string; components: string; presets: string; tested: string;
  filters: string; results: string; empty: string; request: string;
}
type Kind = 'all' | 'component' | 'preset';

export default function ComponentFilters({ s }: { s: FilterStrings }) {
  const [q, setQ] = useState('');
  const [kind, setKind] = useState<Kind>('all');
  const [tested, setTested] = useState(false);
  const [sheet, setSheet] = useState(false);
  const ready = useRef(false);

  useEffect(() => {
    const u = new URL(location.href);
    setQ(u.searchParams.get('q') ?? '');
    const k = u.searchParams.get('kind');
    if (k === 'component' || k === 'preset') setKind(k);
    setTested(u.searchParams.get('tested') === '1');
    ready.current = true;
  }, []);

  const shown = useMemo(() => {
    if (typeof document === 'undefined') return 0;
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let n = 0;
    for (const li of document.querySelectorAll<HTMLElement>('[data-comp]')) {
      const hit = words.every((w) => li.dataset.k!.includes(w)) && (kind === 'all' || li.dataset.kind === kind) && (!tested || li.dataset.tested === '1');
      li.hidden = !hit;
      if (hit) n++;
    }
    for (const sec of document.querySelectorAll<HTMLElement>('[data-comp-section]')) sec.hidden = !sec.querySelector('[data-comp]:not([hidden])');
    const empty = document.getElementById('comps-empty');
    if (empty) {
      empty.hidden = n > 0;
      const text = empty.querySelector('[data-empty-text]');
      const link = empty.querySelector<HTMLAnchorElement>('[data-empty-request]');
      if (text) text.textContent = s.empty.replace('{q}', q.trim());
      if (link) link.href = `/requests?type=component&q=${encodeURIComponent(q.trim())}`;
    }
    if (ready.current) {
      const u = new URL(location.href);
      const set = (k: string, v: string | null) => (v ? u.searchParams.set(k, v) : u.searchParams.delete(k));
      set('q', q.trim() || null); set('kind', kind === 'all' ? null : kind); set('tested', tested ? '1' : null);
      history.replaceState(null, '', u);
    }
    return n;
  }, [q, kind, tested, s.empty]);

  const kindControl = (
    <SegmentedControl label={s.kindLabel} value={kind} onValueChange={(v) => setKind(v as Kind)}
      options={[{ value: 'all', label: s.all }, { value: 'component', label: s.components }, { value: 'preset', label: s.presets }]} />
  );
  const testedControl = <Checkbox label={s.tested} checked={tested} onCheckedChange={setTested} />;
  return (
    <div className="comp-filters">
      <form role="search" onSubmit={(e) => e.preventDefault()} className="comp-filters__search">
        <SearchField label={s.search} hideLabel placeholder={s.search} value={q} onChange={(e) => setQ(e.currentTarget.value)} clearable onClear={() => setQ('')} />
      </form>
      <div className="comp-filters__inline">{kindControl}{testedControl}</div>
      <div className="comp-filters__sheet-trigger">
        <Button variant="outline" tone="neutral" onClick={() => setSheet(true)}>{s.filters}</Button>
        <BottomSheet open={sheet} onOpenChange={setSheet} title={s.filters}>
          <div className="comp-filters__sheet">{kindControl}{testedControl}</div>
        </BottomSheet>
      </div>
      <p className="comp-filters__status" aria-live="polite">{q.trim() || kind !== 'all' || tested ? s.results.replace('{n}', String(shown)) : ''}</p>
    </div>
  );
}
