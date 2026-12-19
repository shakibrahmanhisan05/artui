// S-01 header (Phase 1 minimum): ArtUI SiteHeader + theme toggle. Hydrated client:idle because the
// mobile drawer and the theme switch need JS; all strings arrive as props (no copy tables in the bundle).
import { useEffect, useState } from 'react';
import { Button, SegmentedControl, SiteHeader, type NavItem } from '@tarunno/artui';
import { readPrefs, writePrefs, applyMode, type Mode } from '../lib/prefs.ts';
import { BRAND_NAME } from '../config/site.ts';

export interface HeaderStrings {
  brandBy: string;
  cta: string;
  bangla: string;
  theme: string;
  light: string;
  dark: string;
  system: string;
}

export default function Header({ items, s }: { items: NavItem[]; s: HeaderStrings }) {
  const [mode, setMode] = useState<Mode>('system');
  useEffect(() => setMode(readPrefs().theme?.mode ?? 'system'), []);
  const onMode = (v: string) => {
    const m = v as Mode;
    setMode(m);
    applyMode(m);
    writePrefs({ theme: { ...(readPrefs().theme ?? {}), mode: m } });
  };
  const toggle = (
    <SegmentedControl
      label={s.theme}
      size="sm"
      value={mode}
      onValueChange={onMode}
      options={[
        { value: 'light', label: s.light },
        { value: 'dark', label: s.dark },
        { value: 'system', label: s.system },
      ]}
    />
  );
  const lang = <a className="site-lang aui-link" href="/bn" lang="bn">{s.bangla}</a>;
  return (
    <SiteHeader
      brand={
        <a className="site-brand" href="/">
          <span className="site-brand__word">{BRAND_NAME}</span>
          <span className="site-brand__by">{s.brandBy}</span>
        </a>
      }
      items={items}
      actions={<>{toggle}{lang}<Button href="/agents" size="sm">{s.cta}</Button></>}
      menuFooter={<div style={{ display: 'grid', gap: 'var(--aui-s-3)' }}>{toggle}{lang}<Button href="/agents" fullWidth>{s.cta}</Button></div>}
      maxWidth="1200px"
    />
  );
}
