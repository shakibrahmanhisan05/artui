// Home page samples, rendered at build time (no client directive): ArtUI's own components as static HTML.
import { Alert, Button, Card, PricingCard, StatusBadge, TextField, ThemeRoot, type ThemeConfig } from '@tarunno/artui';

/** The card the "Prompting vs. copying" story ends on. Its facts are ArtUI's own. */
export function StoryCard({ name, price, period, features, cta, href }: { name: string; price: string; period: string; features: string[]; cta: string; href: string }) {
  return <PricingCard plan={{ name, price, period, features, cta: <Button href={href} tone="neutral" variant="outline">{cta}</Button> }} />;
}

export interface StackStrings { title: string; status: string; lines: [string, string][]; button: string; second: string; field: string; value: string; note: string }
/** The Theme Lab teaser's components. lib/home-theme.ts re-themes the root in place. Sample UI, so it is inert. */
export function ThemeStack({ theme, s }: { theme: ThemeConfig; s: StackStrings }) {
  return (
    <ThemeRoot theme={theme} mode="light" className="home-stack" inert>
      <Card className="home-stack__card">
        <div className="home-stack__head"><strong>{s.title}</strong><StatusBadge status="success" size="sm">{s.status}</StatusBadge></div>
        <dl>{s.lines.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <div className="home-stack__actions"><Button>{s.button}</Button><Button variant="outline" tone="neutral">{s.second}</Button></div>
      </Card>
      <div className="home-stack__side">
        <TextField label={s.field} defaultValue={s.value} />
        <Alert tone="success" title={s.note} live="off" />
      </div>
    </ThemeRoot>
  );
}
