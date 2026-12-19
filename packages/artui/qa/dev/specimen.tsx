// One compact composition rendered under any theme: ?style=&mode=&palette=<slug> (or &brand=&accent= for a custom brand)
// Used for the style-pack × mode × palette contact sheets.
import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import * as A from '../../src';

const q = new URLSearchParams(location.search);
const base: A.ThemeConfig = { style: (q.get('style') ?? 'clean-minimal') as A.StylePack };
const theme: A.ThemeConfig = q.get('brand')
  ? { ...base, mode: (q.get('mode') ?? 'light') as A.Mode, palette: { brand: q.get('brand')!, ...(q.get('accent') ? { accent: q.get('accent')! } : {}) } }
  : A.withPalette(base, q.get('palette') ?? A.STYLE_PACKS[base.style!].palette, { mode: (q.get('mode') as A.Mode) ?? undefined });

function Specimen() {
  const [tab, setTab] = useState('overview');
  return (
    <div style={{ display: 'grid', gap: 14, padding: 16, alignContent: 'start', background: 'var(--aui-c-canvas)', minHeight: '100vh', boxSizing: 'border-box' }}>
      <A.SiteHeader position="static" brand={<b>Harbourline</b>} items={[{ label: 'Routes', href: '#', current: true }, { label: 'Fares', href: '#' }, { label: 'Help', href: '#' }]} actions={<A.Button size="sm">Book</A.Button>} />
      <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: 14 }}>
        <A.Card.Root>
          <A.Card.Header title="Morning crossing" subtitle="Departs 07:40 from Pier 3" />
          <A.Card.Body>
            <div style={{ display: 'grid', gap: 10 }}>
              <A.TextField label="Passenger name" defaultValue="Ines Duarte" />
              <A.Select label="Cabin" options={[{ value: 'deck', label: 'Open deck' }, { value: 'lounge', label: 'Lounge' }]} defaultValue="lounge" />
              <A.Switch label="Bring a bicycle" defaultChecked />
            </div>
          </A.Card.Body>
          <A.Card.Footer><A.Inline gap={2}><A.Button>Reserve seat</A.Button><A.Button variant="outline" tone="neutral">Details</A.Button></A.Inline></A.Card.Footer>
        </A.Card.Root>
        <div style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
          <A.Tabs value={tab} onValueChange={setTab}><A.Tabs.List label="Trip"><A.Tabs.Trigger value="overview">Overview</A.Tabs.Trigger><A.Tabs.Trigger value="stops">Stops</A.Tabs.Trigger><A.Tabs.Trigger value="fares">Fares</A.Tabs.Trigger></A.Tabs.List></A.Tabs>
          <A.Alert tone="warning" title="Swell expected after 16:00">Later crossings may run 10 minutes late.</A.Alert>
          <A.Inline gap={2}><A.Badge tone="success">On time</A.Badge><A.Badge tone="info">Wi-Fi</A.Badge><A.Badge tone="danger">2 seats left</A.Badge><A.Tag>Pets allowed</A.Tag></A.Inline>
          <A.ProgressBar label="Boarding" value={64} showValue />
          <A.SegmentedControl label="Direction" options={[{ value: 'out', label: 'Outbound' }, { value: 'ret', label: 'Return' }]} defaultValue="out" />
          <A.Sparkline values={[12, 18, 15, 22, 28, 26, 31, 35]} label="Weekly riders" />
        </div>
      </div>
    </div>
  );
}
createRoot(document.getElementById('root')!).render(<A.ThemeRoot theme={theme}><Specimen /></A.ThemeRoot>);
