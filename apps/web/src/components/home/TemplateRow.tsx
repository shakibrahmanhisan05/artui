// S-02 §5 templates row: ArtUI's Marquee of the listed templates' desktop shots (WebP 480×300), each linking to its
// template. It pauses on hover and focus and has its own Pause button; under reduced motion or low-data it holds still
// (data-aui-motion on <html>, set by Shell.astro and lib/display.ts). The server HTML is that still row, laid out on one
// line like the moving one with the button's line kept (landing.css), so nothing on the page moves when it starts.
import { Marquee } from '@tarunno/artui';

export interface TemplateItem { slug: string; name: string; src: string; srcSet: string }
interface Props { items: TemplateItem[]; label: string; pause: string; play: string }

export default function TemplateRow({ items, label, pause, play }: Props) {
  return (
    <Marquee className="home-tpl-row" label={label} pauseLabel={pause} playLabel={play} speed={Math.max(40, items.length * 7)}
      items={items.map((t) => (
        <a className="home-tpl" href={`/templates/${t.slug}`}>
          <img src={t.src} srcSet={t.srcSet} alt="" width={480} height={300} loading="lazy" decoding="async" />
          <span className="home-tpl__name">{t.name}</span>
        </a>
      ))} />
  );
}
