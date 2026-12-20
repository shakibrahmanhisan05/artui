/** Demos: v1.1 illustration (ScenePlaceholder) and marketing motion (ScrollReveal, NumberTicker, TextReveal, Marquee,
 *  SpotlightCard, StickyStorySection). Every number shown is counted from the library itself, never made up. */
import * as A from '../src';
import { LayoutGrid, Palette, Sparkles, Code, Download } from '@tarunno/articon/react';
import { type Demo, S } from './demo-kit';

const sceneGrid = (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 12 }}>
    {A.SCENES.map((s) => <figure key={s} style={{ margin: 0 }}><A.ScenePlaceholder scene={s} /><figcaption className="aui-muted" style={{ fontSize: 12, marginTop: 4 }}>{s}</figcaption></figure>)}
  </div>
);
const tall = (n: number) => Array.from({ length: n }, (_, i) => <p key={i} className="aui-muted">Scroll inside this box to see the entrance (paragraph {i + 1}).</p>);
const Box = ({ children, h = 260 }: { children: React.ReactNode; h?: number }) => (
  <div tabIndex={0} role="region" aria-label="Scroll demo" style={{ height: h, overflow: 'auto', border: '1px solid var(--aui-c-border)', borderRadius: 8, padding: 16 }}>{children}</div>
);
const chips = A.SCENES.map((s) => <A.Badge key={s} variant="outline" tone="neutral">{s}</A.Badge>);

export const DEMOS_MOTION: Record<string, Demo> = {
  ScenePlaceholder: {
    wide: true,
    code: `<ScenePlaceholder scene="bd-river" />\n<ScenePlaceholder scene="clinic" ratio="4 / 3" label="A clinic building" />`,
    render: () => <S>{sceneGrid}<p className="aui-muted">Every shape is filled with a theme token: shuffle the palette or switch to dark mode and the scenes follow.</p></S>,
  },
  ScrollReveal: {
    code: `<ScrollReveal>\n  <FeatureGrid … />\n</ScrollReveal>`,
    render: () => <Box>{tall(6)}<A.ScrollReveal><A.Card><A.Card.Header title="Revealed once" subtitle="Rises in on first view; static under reduced motion" /></A.Card></A.ScrollReveal>{tall(2)}<A.ScrollReveal variant="fade" delay={80}><A.Card><A.Card.Header title="Fade only" subtitle="variant=&quot;fade&quot; with an 80 ms delay" /></A.Card></A.ScrollReveal></Box>,
  },
  NumberTicker: {
    code: `<NumberTicker value={palettes.length} />  {/* a real value, or nothing */}\n<NumberTicker value={150000} digits="bn" grouping="south-asian" lang="bn" />`,
    render: () => (
      <A.Inline gap={8} wrap>
        <div><div style={{ fontSize: 'var(--aui-fs-3xl)', fontFamily: 'var(--aui-font-display)' }}><A.NumberTicker value={A.PALETTES.length} animateOnMount /></div><p className="aui-muted">palettes in this build</p></div>
        <div><div style={{ fontSize: 'var(--aui-fs-3xl)', fontFamily: 'var(--aui-font-display)' }}><A.NumberTicker value={A.SCENES.length} animateOnMount /></div><p className="aui-muted">scene illustrations</p></div>
        <div lang="bn"><div style={{ fontSize: 'var(--aui-fs-3xl)', fontFamily: 'var(--aui-font-display)' }}><A.NumberTicker value={A.SCENES.length} digits="bn" animateOnMount lang="bn" /></div><p className="aui-muted">একই সংখ্যা, বাংলা অঙ্কে</p></div>
      </A.Inline>
    ),
  },
  TextReveal: {
    code: `<TextReveal as="h2">Pick a palette, add components, ship</TextReveal>\n<TextReveal as="p" lang="bn">রং বাছুন, কম্পোনেন্ট বসান, প্রকাশ করুন</TextReveal>`,
    render: () => <S><A.TextReveal as="h2" animateOnMount>Pick a palette, add components, ship</A.TextReveal><A.TextReveal as="p" lang="bn" animateOnMount>রং বাছুন, কম্পোনেন্ট বসান, প্রকাশ করুন</A.TextReveal></S>,
  },
  Marquee: {
    wide: true,
    code: `<Marquee label="Scenes" items={scenes.map((s) => <Badge>{s}</Badge>)} />`,
    render: () => <A.Marquee label="Scene names" items={chips} />,
  },
  SpotlightCard: {
    code: `<SpotlightCard as="article">…</SpotlightCard>`,
    render: () => (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
        {[{ t: 'Palettes', d: 'Every token recolours the card.', i: Palette }, { t: 'Components', d: 'The tint follows a mouse or pen.', i: LayoutGrid }, { t: 'Motion', d: 'No tint on touch screens.', i: Sparkles }].map((c) => (
          <A.SpotlightCard key={c.t} as="article"><A.Inline gap={3}><c.i size={20} aria-hidden="true" /><strong>{c.t}</strong></A.Inline><p className="aui-muted" style={{ marginBottom: 0 }}>{c.d}</p></A.SpotlightCard>
        ))}
      </div>
    ),
  },
  StickyStorySection: {
    wide: true,
    code: `<StickyStorySection title="How it works" steps={[{ id: 'pick', title: 'Pick a palette', body: '…', media: <ScenePlaceholder scene="abstract" /> }, …]} />`,
    render: () => (
      <Box h={420}>
        <A.StickyStorySection title="How it works" id="story-demo" steps={[
          { id: 'pick', title: 'Pick a palette', body: <p>Start from one of the curated palettes, light or dark.</p>, media: <A.ScenePlaceholder scene="abstract" /> },
          { id: 'build', title: 'Compose the page', body: <p>Use ArtUI components and Articon icons; every colour comes from tokens.</p>, media: <A.ScenePlaceholder scene="devices" /> },
          { id: 'ship', title: 'Export a starter', body: <p>Take a template as a Vite, Next or Astro project.</p>, media: <A.ScenePlaceholder scene="workspace" /> },
        ]} />
        <p className="aui-muted"><Code size={16} aria-hidden="true" /> In this box the steps stay a list; on a full page at 900 px and wider with motion on, a sticky stage follows the step in view. <Download size={16} aria-hidden="true" /></p>
      </Box>
    ),
  },
};
