// UI text named in specs.md S-01 prose that has no copy-table key yet ⟦ASK: copy_keys_missing⟧.
// English verbatim from S-01; moves into specs.md tables (and en.ts/bn.ts via gen-copy) when Hisan adds keys.
export const pending = {
  'shell.brand.by': 'by Tarunno', // S-01 Header @1440
  // Title templates (S-05 SEO line; S-36 table uses "·" instead of "|" ⟦ASK: seo_title_separator⟧, interim S-05).
  'seo.title.icon': '{displayName} animated icon — free SVG & React | ArtUI',
  'seo.title.page': '{title} | ArtUI',
  'shell.breadcrumb': 'Breadcrumb', // a11y label for breadcrumbs (S-05 layout names breadcrumbs; no key)
  'shell.lang.bn': 'বাংলা', // S-01 Header: the `বাংলা` link (same text in both languages)
  'shell.footer.library': 'Library', // S-01 Footer @1440 column titles
  'shell.footer.build': 'Build',
  'shell.footer.tarunno': 'Tarunno',
  'shell.footer.legal': 'Legal',
  'shell.footer.docs': 'Docs', // S-01 Footer link labels
  'shell.footer.cli': 'CLI',
  'shell.footer.changelog': 'Changelog',
  'shell.footer.github': 'GitHub repo',
  'shell.footer.hire': 'Hire the team',
  'shell.footer.about': 'About',
  'shell.footer.support': 'Support',
  'shell.footer.supporters': 'Supporters',
  'shell.footer.requests': 'Requests',
  'shell.footer.privacy': 'Privacy',
  'shell.footer.licence': 'Licence',
} as const;
