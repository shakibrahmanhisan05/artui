// S-01 footer: ArtUI SiteFooter. Hydrated client:visible because the link groups become disclosures on phones.
import { SiteFooter, type FooterGroup } from '@tarunno/artui';
import { BRAND_NAME } from '../config/site.ts';

export default function SiteFooterIsland({ groups, lines }: { groups: FooterGroup[]; lines: string[] }) {
  return (
    <SiteFooter
      groups={groups}
      brand={<a className="site-brand" href="/"><span className="site-brand__word">{BRAND_NAME}</span></a>}
      legal={<div className="site-footer-lines">{lines.map((l) => <p key={l}>{l}</p>)}</div>}
    />
  );
}
