// S-13 filter chips (client:idle). Cards stay in the static HTML; this only hides them and keeps ?tag= in the URL.
import { useEffect, useState } from 'react';
import { ChoiceChips } from '@tarunno/artui';

export default function TemplateFilter({ label, options }: { label: string; options: { value: string; label: string }[] }) {
  const [tag, setTag] = useState('all');
  useEffect(() => {
    const q = new URL(location.href).searchParams.get('tag');
    if (q && options.some((o) => o.value === q)) setTag(q);
  }, []);
  useEffect(() => {
    let shown = 0;
    for (const li of document.querySelectorAll<HTMLElement>('[data-tpl]')) {
      li.hidden = tag !== 'all' && !li.dataset.tags!.split(' ').includes(tag);
      if (!li.hidden) shown++;
    }
    const empty = document.getElementById('tpl-empty');
    if (empty) empty.hidden = shown > 0;
    const u = new URL(location.href);
    if (tag === 'all') u.searchParams.delete('tag'); else u.searchParams.set('tag', tag);
    history.replaceState(null, '', u);
  }, [tag]);
  return <ChoiceChips label={label} value={tag} onValueChange={(v) => setTag(v as string)} options={options} />;
}
