// S-11 palette preview composition (rendered at build time only, no client directive): SiteHeader, Hero, PricingCard,
// TextField, Alert set, DataTable (5 rows), Toast — all from ArtUI, themed by one palette. Sample UI text only.
import { Alert, Button, DataTable, Hero, PricingCard, SiteHeader, StatusBadge, TextField, ThemeRoot, Toast, type StatusKind, type ThemeConfig } from '@tarunno/artui';

interface Row { id: string; customer: string; status: StatusKind }
const ROWS: Row[] = [
  { id: '1041', customer: 'Nadia R.', status: 'success' },
  { id: '1042', customer: 'Arif H.', status: 'pending' },
  { id: '1043', customer: 'Mina S.', status: 'success' },
  { id: '1044', customer: 'Tanvir K.', status: 'error' },
  { id: '1045', customer: 'Ruma D.', status: 'info' },
];
type S = Record<'brand' | 'nav1' | 'nav2' | 'nav3' | 'cta' | 'hero' | 'lead' | 'plan' | 'price' | 'f1' | 'f2' | 'f3' | 'field' | 'hint' | 'success' | 'warning' | 'danger' | 'info' | 'table' | 'order' | 'customer' | 'status' | 'toast' | 'toastBody', string>;

export default function PalettePreview({ theme, mode, s }: { theme: ThemeConfig; mode: 'light' | 'dark'; s: S }) {
  return (
    <ThemeRoot theme={theme} mode={mode} className="pv">
      <SiteHeader brand={s.brand} position="static" items={[{ label: s.nav1, href: '#', current: true }, { label: s.nav2, href: '#' }, { label: s.nav3, href: '#' }]}
        actions={<Button size="sm">{s.cta}</Button>} />
      <Hero title={s.hero} lead={s.lead} headingLevel={1} actions={<Button>{s.cta}</Button>} />
      <div className="pv__body">
        <PricingCard plan={{ name: s.plan, price: s.price, features: [s.f1, s.f2, s.f3], cta: s.cta }} />
        <div className="pv__stack">
          <TextField label={s.field} hint={s.hint} type="email" />
          <Alert tone="success" title={s.success} live="off" />
          <Alert tone="warning" title={s.warning} live="off" />
          <Alert tone="danger" title={s.danger} live="off" />
          <Alert tone="info" title={s.info} live="off" />
          <Toast title={s.toast} description={s.toastBody} tone="success" />
        </div>
        <div className="pv__wide">
          <DataTable caption={s.table} rows={ROWS} getRowId={(r) => r.id} columnMenu={false}
            columns={[
              { id: 'id', header: s.order, cell: (r) => `#${r.id}`, isRowHeader: true },
              { id: 'customer', header: s.customer, cell: (r) => r.customer },
              { id: 'status', header: s.status, cell: (r) => <StatusBadge size="sm" status={r.status}>{r.status}</StatusBadge> },
            ]} />
        </div>
      </div>
    </ThemeRoot>
  );
}
