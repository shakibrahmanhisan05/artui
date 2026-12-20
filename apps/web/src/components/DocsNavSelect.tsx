// S-18 @390: the docs nav as a Select at the top of the page (client:visible); choosing a page navigates to it.
import { Select } from '@tarunno/artui';

export default function DocsNavSelect({ label, current, pages }: { label: string; current: string; pages: { href: string; title: string }[] }) {
  return (
    <Select
      label={label}
      value={current}
      onValueChange={(href) => { if (href !== current) window.location.assign(href); }}
      options={pages.map((p) => ({ value: p.href, label: p.title }))}
    />
  );
}
