// Editorial magazine: centred masthead, lead story, article page with TOC, pull quote, footnotes, newsletter.
import * as A from '../src';

const stories = [
  { title: 'The rivers that remember', dek: 'Restoring wetlands one beaver dam at a time.', cat: 'Climate', min: 11, seed: 'river' },
  { title: 'A night shift at the seed vault', dek: 'Who keeps 1.2 million samples cold?', cat: 'Science', min: 8, seed: 'vault' },
  { title: 'Why every city needs a tool library', dek: 'Borrowing drills, building trust.', cat: 'Cities', min: 6, seed: 'tools' },
  { title: 'Learning to read the tide tables', dek: 'An old skill for a new coast.', cat: 'Field notes', min: 5, seed: 'tide' },
];
export function Editorial() {
  return (
    <div>
      <A.CenteredNavbar position="sticky" brand={<a href="#" style={{ fontStyle: 'italic' }}>The Long Field</a>} items={[{ label: 'Climate', href: '#', current: true }, { label: 'Science', href: '#' }, { label: 'Cities', href: '#' }, { label: 'Culture', href: '#' }, { label: 'Archive', href: '#' }, { label: 'About', href: '#' }]} actions={<A.Button size="sm" variant="outline" tone="neutral">Subscribe</A.Button>} />
      <main className="aui-container" style={{ paddingBlock: 'var(--aui-s-8)' }}>
        <section className="aui-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: 'var(--aui-s-8)', alignItems: 'start' }}>
          <div style={{ gridColumn: 'span 2' }} className="ed-lead"><A.ArticleCard href="#story" title={<span style={{ fontSize: 'var(--aui-fs-3xl)' }}>{stories[0].title}</span>} excerpt={stories[0].dek} category={stories[0].cat} meta={`${stories[0].min} min read · Sofia Reyes`} media={<A.ImagePlaceholder seed={stories[0].seed} ratio="16 / 9" motif="waves" />} /></div>
          <A.Stack gap={5}>{stories.slice(1).map((s) => <A.ArticleCard key={s.title} href="#" title={s.title} excerpt={s.dek} category={s.cat} meta={`${s.min} min read`} />)}</A.Stack>
        </section>
        <A.Rule variant="double" />
        <article id="story" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 220px', gap: 'var(--aui-s-9)', alignItems: 'start' }} className="ed-article">
          <div>
            <A.ArticleHeader category="Climate" title="The rivers that remember" dek="Across three valleys, volunteers are letting water slow down again — and the land is answering." byline={<A.AuthorByline name="Sofia Reyes" href="#" avatar={<A.Avatar name="Sofia Reyes" size="sm" />} />} date={new Date('2026-11-30')} readingTime={11} media={<A.Image alt="Generated river illustration" placeholderSeed="river" ratio="16 / 9" caption="Illustration generated from the theme palette." />} />
            <A.RichText style={{ marginTop: 'var(--aui-s-8)' }}>
              <h2 id="s-slow">Slowing the water</h2>
              <p>When the first dam appeared on the upper creek, nobody planned it. A family of beavers moved in during a dry spring, and by autumn the meadow below had turned from straw to green.<A.FootnoteRef n={1} /></p>
              <p>Hydrologists call this <em>attenuation</em>: water that once raced to the sea now lingers, sinks into the soil, and returns weeks later as a steady flow.</p>
              <A.PullQuote cite="— Ana Duarte, hydrologist">We spent a century making rivers fast. Now we are learning how to let them be slow.</A.PullQuote>
              <h2 id="s-people">The people downstream</h2>
              <p>Farmers were sceptical. Flooded fields are not a selling point. But the numbers from three seasons are hard to argue with.</p>
              <ul><li>Summer base flow up 40% below restored reaches</li><li>Wildfire burn severity lower in wet meadows</li><li>Sediment held back from the estuary</li></ul>
              <h2 id="s-next">What comes next</h2>
              <p>The next valley over has asked for help. The volunteers have one rule: start small, measure everything, and let the river lead.</p>
            </A.RichText>
            <A.Footnotes notes={['Survey data from the Upper Creek Restoration Group, 2023–2026.']} />
            <A.AuthorProfile name="Sofia Reyes" avatar={<A.Avatar name="Sofia Reyes" size="lg" />} bio="Sofia writes about water, land and the people who look after both." />
          </div>
          <aside style={{ position: 'sticky', top: 90 }} className="ed-aside"><A.TableOfContents items={[{ id: 's-slow', label: 'Slowing the water' }, { id: 's-people', label: 'The people downstream' }, { id: 's-next', label: 'What comes next' }]} /><A.Divider style={{ marginBlock: 24 }} /><A.ShareButton url="https://example.com/rivers" size="sm" /></aside>
        </article>
        <section style={{ marginBlock: 'var(--aui-s-11)' }} className="aui-motif"><A.Surface pad={8}><A.NewsletterBlock title="The Sunday field letter" description="One long read and three short links, every week. No tracking pixels." onSubscribe={() => new Promise((r) => setTimeout(r, 600))} /></A.Surface></section>
      </main>
      <A.SiteFooter brand={<span style={{ fontStyle: 'italic', fontFamily: 'var(--aui-font-display)', fontSize: 'var(--aui-fs-xl)' }}>The Long Field</span>} tagline="Independent, reader-funded journalism about land and water." groups={[{ title: 'Sections', links: [{ label: 'Climate', href: '#' }, { label: 'Science', href: '#' }, { label: 'Cities', href: '#' }] }, { title: 'Support', links: [{ label: 'Become a member', href: '#' }, { label: 'Gift a subscription', href: '#' }] }]} legal={<A.LegalBar owner="The Long Field Cooperative" links={[{ label: 'Corrections', href: '#' }, { label: 'Privacy', href: '#' }]} />} />
      <style>{`@container aui-root (max-width: 860px){.ed-article{grid-template-columns:minmax(0,1fr)!important}.ed-aside{position:static!important}.ed-lead{grid-column:auto!important}}`}</style>
    </div>
  );
}
