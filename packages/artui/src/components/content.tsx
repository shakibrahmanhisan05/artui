'use client';
import { useId, useMemo, type HTMLAttributes, type ReactNode } from 'react';
import { cx, useControllable } from '../react/hooks';
import { LeadIcon, renderIcon, useCue, type IconSource } from '../react/theme';
import * as G from '../react/glyphs';
import { CopyButton } from './buttons';
import { Tabs } from './navparts';

// ── Heroes ─────────────────────────────────────────────────────────────────
export interface HeroProps { title: ReactNode; lead?: ReactNode; actions?: ReactNode; media?: ReactNode; kicker?: ReactNode; layout?: 'split' | 'centered' | 'editorial' | 'media' | 'product'; aside?: ReactNode; motif?: boolean; className?: string; headingLevel?: 1 | 2; mediaOverlay?: 'dark' | 'light' }
/** Hero. Layouts are structural (split, centered, editorial, full-bleed media, product). Text over media sits on a scrim. */
export function Hero({ title, lead, actions, media, kicker, layout = 'split', aside, motif, className, headingLevel = 1, mediaOverlay = 'dark' }: HeroProps) {
  const H = `h${headingLevel}` as 'h1';
  return (
    <section className={cx('aui-hero', motif && 'aui-motif', className)} data-layout={layout} data-overlay={layout === 'media' ? mediaOverlay : undefined}>
      {layout === 'media' && media && <div className="aui-hero__bg">{media}</div>}
      <div className="aui-hero__inner">
        <div className="aui-hero__text">
          {kicker && <p className="aui-hero__kicker">{kicker}</p>}
          <H className="aui-hero__title">{title}</H>
          {lead && <p className="aui-hero__lead">{lead}</p>}
          {actions && <div className="aui-hero__actions">{actions}</div>}
          {aside && <div className="aui-hero__aside">{aside}</div>}
        </div>
        {layout !== 'media' && media && <div className="aui-hero__media">{media}</div>}
      </div>
    </section>
  );
}
export const SplitHero = (p: HeroProps) => <Hero layout="split" {...p} />;
export const CenteredHero = (p: HeroProps) => <Hero layout="centered" {...p} />;
export const EditorialHero = (p: HeroProps) => <Hero layout="editorial" {...p} />;
export const VideoHero = (p: HeroProps) => <Hero layout="media" {...p} />;
export const ProductHero = (p: HeroProps) => <Hero layout="product" {...p} />;

export function SectionHeading({ title, description, kicker, align = 'start', as: H = 'h2', action }: { title: ReactNode; description?: ReactNode; kicker?: ReactNode; align?: 'start' | 'center'; as?: 'h2' | 'h3'; action?: ReactNode }) {
  return <div className="aui-sechead" data-align={align}><div>{kicker && <p className="aui-sechead__kicker">{kicker}</p>}<H className="aui-sechead__title">{title}</H>{description && <p className="aui-lead">{description}</p>}</div>{action}</div>;
}
export const Eyebrow = ({ children }: { children: ReactNode }) => <p className="aui-sechead__kicker">{children}</p>;
export const LeadParagraph = ({ children }: { children: ReactNode }) => <p className="aui-lead">{children}</p>;
/** Long-form typography for arbitrary HTML/markdown output (headings, lists, tables, code, quotes, figures). */
export const RichText = ({ children, className, ...r }: HTMLAttributes<HTMLDivElement>) => <div className={cx('aui-prose', className)} {...r}>{children}</div>;
export const ArticleBody = RichText; export const ContentRenderer = RichText; export const RichTextRenderer = RichText;

/** Small, safe markdown subset → React (headings, paragraphs, lists, code, quotes, links, bold/italic/code spans). No raw HTML. */
export function MarkdownRenderer({ source, className }: { source: string; className?: string }) {
  const blocks = useMemo(() => parseMd(source), [source]);
  return <RichText className={className}>{blocks}</RichText>;
}
function inline(s: string, k = 0): ReactNode[] {
  const out: ReactNode[] = []; const re = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)\s]+\))/g; let last = 0, m: RegExpExecArray | null, i = 0;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    const t = m[0];
    if (t.startsWith('`')) out.push(<code key={`${k}-${i++}`}>{t.slice(1, -1)}</code>);
    else if (t.startsWith('**')) out.push(<strong key={`${k}-${i++}`}>{t.slice(2, -2)}</strong>);
    else if (t.startsWith('*')) out.push(<em key={`${k}-${i++}`}>{t.slice(1, -1)}</em>);
    else { const mm = t.match(/\[([^\]]+)\]\(([^)]+)\)/)!; const href = /^(https?:|\/|#|mailto:)/.test(mm[2]) ? mm[2] : '#'; out.push(<a key={`${k}-${i++}`} href={href}>{mm[1]}</a>); }
    last = m.index + t.length;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}
function parseMd(src: string): ReactNode[] {
  const lines = src.replace(/\r/g, '').split('\n'); const out: ReactNode[] = []; let i = 0, k = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    if (l.startsWith('```')) { const lang = l.slice(3).trim(); const code: string[] = []; i++; while (i < lines.length && !lines[i].startsWith('```')) code.push(lines[i++]); i++; out.push(<CodeBlock key={k++} code={code.join('\n')} language={lang || 'text'} />); continue; }
    const h = l.match(/^(#{1,4})\s+(.*)/); if (h) { const H = `h${Math.min(6, h[1].length + 1)}` as 'h2'; out.push(<H key={k++}>{inline(h[2], k)}</H>); i++; continue; }
    if (l.startsWith('> ')) { const q: string[] = []; while (i < lines.length && lines[i].startsWith('> ')) q.push(lines[i++].slice(2)); out.push(<blockquote key={k++}><p>{inline(q.join(' '), k)}</p></blockquote>); continue; }
    if (/^(\s*[-*]|\s*\d+\.)\s+/.test(l)) { const ordered = /^\s*\d+\./.test(l); const items: string[] = []; while (i < lines.length && /^(\s*[-*]|\s*\d+\.)\s+/.test(lines[i])) items.push(lines[i++].replace(/^(\s*[-*]|\s*\d+\.)\s+/, '')); const L = ordered ? 'ol' : 'ul'; out.push(<L key={k++}>{items.map((t, j) => <li key={j}>{inline(t, j)}</li>)}</L>); continue; }
    const p: string[] = []; while (i < lines.length && lines[i].trim() && !/^(#|>|```|\s*[-*]\s|\s*\d+\.\s)/.test(lines[i])) p.push(lines[i++]);
    out.push(<p key={k++}>{inline(p.join(' '), k)}</p>);
  }
  return out;
}

// ── Article parts ──────────────────────────────────────────────────────────
export function ArticleHeader({ title, dek, category, byline, date, readingTime, media }: { title: ReactNode; dek?: ReactNode; category?: ReactNode; byline?: ReactNode; date?: Date; readingTime?: number; media?: ReactNode }) {
  return (
    <header className="aui-articlehead">
      {category && <p className="aui-sechead__kicker">{category}</p>}
      <h1 className="aui-articlehead__title">{title}</h1>
      {dek && <p className="aui-articlehead__dek">{dek}</p>}
      <ArticleMeta byline={byline} date={date} readingTime={readingTime} />
      {media && <figure className="aui-articlehead__media">{media}</figure>}
    </header>
  );
}
export const ArticleMeta = ({ byline, date, readingTime }: { byline?: ReactNode; date?: Date; readingTime?: number }) => <p className="aui-articlemeta">{byline}{date && <PublishDate date={date} />}{readingTime && <ReadingTime minutes={readingTime} />}</p>;
export const AuthorByline = ({ name, href, avatar, role }: { name: string; href?: string; avatar?: ReactNode; role?: string }) => <span className="aui-byline">{avatar}<span>By {href ? <a href={href} rel="author">{name}</a> : name}{role && <span className="aui-muted">, {role}</span>}</span></span>;
export const PublishDate = ({ date, updated }: { date: Date; updated?: boolean }) => <span className="aui-pubdate">{updated && 'Updated '}<time dateTime={date.toISOString()}>{date.toLocaleDateString([], { dateStyle: 'long' })}</time></span>;
export const ReadingTime = ({ minutes }: { minutes: number }) => <span className="aui-readtime">{minutes} min read</span>;
export const ArticleFooter = ({ children }: { children: ReactNode }) => <footer className="aui-articlefoot">{children}</footer>;
export function AuthorProfile({ name, bio, avatar, links }: { name: string; bio: ReactNode; avatar?: ReactNode; links?: ReactNode }) {
  return <aside className="aui-authorprofile" aria-label={`About ${name}`}>{avatar}<div><p className="aui-authorprofile__name">{name}</p><p className="aui-muted">{bio}</p>{links}</div></aside>;
}
export const PullQuote = ({ children, cite }: { children: ReactNode; cite?: ReactNode }) => <figure className="aui-pullquote"><blockquote>{children}</blockquote>{cite && <figcaption>{cite}</figcaption>}</figure>;
export const Blockquote = ({ children, cite, source }: { children: ReactNode; cite?: string; source?: ReactNode }) => <figure className="aui-blockquote"><blockquote cite={cite}>{children}</blockquote>{source && <figcaption>— {source}</figcaption>}</figure>;
/** Footnote reference + note pair (links both ways). */
export const FootnoteRef = ({ n }: { n: number }) => <sup className="aui-fnref"><a href={`#fn-${n}`} id={`fnref-${n}`} aria-describedby="footnotes-label">{n}</a></sup>;
export function Footnotes({ notes }: { notes: ReactNode[] }) {
  return <section className="aui-footnotes" aria-labelledby="footnotes-label"><h2 id="footnotes-label" className="aui-vh">Footnotes</h2><ol>{notes.map((n, i) => <li key={i} id={`fn-${i + 1}`}>{n} <a href={`#fnref-${i + 1}`} aria-label={`Back to reference ${i + 1}`}>↩</a></li>)}</ol></section>;
}
export const Footnote = Footnotes;
export const Citation = ({ children, href }: { children: ReactNode; href?: string }) => <cite className="aui-citation">{href ? <a href={href}>{children}</a> : children}</cite>;

// ── Code ───────────────────────────────────────────────────────────────────
const KW = /\b(const|let|var|function|return|if|else|for|while|import|from|export|default|class|new|async|await|type|interface|extends|true|false|null|undefined|def|in|of|try|catch|throw)\b/g;
/** Languages whose line comments start with `#`; everywhere else they start with `//`. */
const HASH_COMMENTS = new Set(['bash', 'sh', 'shell', 'zsh', 'console', 'python', 'py', 'toml', 'yaml', 'yml', 'ruby', 'rb', 'dockerfile', 'ini']);
/**
 * Light, dependency-free highlighter (keywords, strings, comments, numbers) — token classes only, theme colours. A comment
 * must start a line or follow a space, so the `//` in `https://…` and the `#` in `page#part` are never comments; give the
 * language so a shell `#` and a script `//` are each read the right way (without it, both count).
 */
export function highlight(code: string, language?: string): ReactNode[] {
  const lang = language?.toLowerCase();
  const line = !lang ? String.raw`(?<!\S)(?:\/\/|#).*` : HASH_COMMENTS.has(lang) ? String.raw`(?<!\S)#.*` : String.raw`(?<!\S)\/\/.*`;
  const block = !lang || !HASH_COMMENTS.has(lang) ? String.raw`|\/\*[\s\S]*?\*\/` : '';
  const re = new RegExp(String.raw`(${line}${block})|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|` + '`(?:\\\\.|[^`\\\\])*`' + String.raw`)|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_$][\w$]*\b)`, 'gm');
  const out: ReactNode[] = [];
  let last = 0, m: RegExpExecArray | null, i = 0;
  while ((m = re.exec(code))) {
    if (m.index > last) out.push(code.slice(last, m.index));
    const cls = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'n' : (KW.lastIndex = 0, KW.test(m[4]!) ? 'k' : /^[A-Z]/.test(m[4]!) ? 't' : '');
    out.push(cls ? <span key={i++} className={`aui-tk-${cls}`}>{m[0]}</span> : m[0]);
    last = m.index + m[0].length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}
export interface CodeBlockProps { code: string; language?: string; title?: ReactNode; lineNumbers?: boolean; highlightLines?: number[]; wrap?: boolean; copy?: boolean; maxHeight?: string }
/** Code block: scrollable, keyboard-focusable region; optional line numbers/highlights; copy button with confirmation. */
export function CodeBlock({ code, language = 'text', title, lineNumbers, highlightLines = [], wrap, copy = true, maxHeight }: CodeBlockProps) {
  const lines = useMemo(() => code.replace(/\n$/, '').split('\n'), [code]);
  const hl = useMemo(() => (language === 'text' ? null : highlight(code.replace(/\n$/, ''), language)), [code, language]);
  return (
    <figure className="aui-code" data-wrap={wrap || undefined}>
      {(title || copy) && <figcaption className="aui-code__bar"><span className="aui-code__title">{title ?? language}</span>{copy && <CopyButton value={code} size="xs" iconOnly={false} label="Copy code" />}</figcaption>}
      <pre dir="ltr" tabIndex={0} role="region" aria-label={`${language} code`} className="aui-code__pre" style={{ maxHeight }} data-lines={lineNumbers || undefined}>
        {lineNumbers || highlightLines.length ? (
          <code>{lines.map((l, i) => <span key={i} className="aui-code__line" data-hl={highlightLines.includes(i + 1) || undefined}>{lineNumbers && <span className="aui-code__ln" aria-hidden="true">{i + 1}</span>}{language === 'text' ? l : highlight(l, language)}{'\n'}</span>)}</code>
        ) : <code>{hl ?? code}</code>}
      </pre>
    </figure>
  );
}
export const CodeSnippet = CodeBlock; export const CodeLineNumbers = CodeBlock; export const GeneratedCodeCard = CodeBlock;
export const CodeCopyButton = ({ code }: { code: string }) => <CopyButton value={code} label="Copy code" size="xs" />;
export const CopyCodeButton = CodeCopyButton;
/** Same snippet in several languages; selection can be shared via `value`. */
export function CodeTabs({ snippets, value, onValueChange, label = 'Code examples' }: { snippets: { language: string; label?: string; code: string }[]; value?: string; onValueChange?: (v: string) => void; label?: string }) {
  // Each tab is keyed by its label (or language), so several snippets in one language — npm, pnpm, yarn — stay distinct.
  const key = (s: { language: string; label?: string }) => s.label ?? s.language;
  return (
    <div className="aui-codetabs">
      <Tabs value={value} defaultValue={snippets[0] && key(snippets[0])} onValueChange={onValueChange} variant="underline">
        <Tabs.List label={label}>{snippets.map((s) => <Tabs.Trigger key={key(s)} value={key(s)}>{key(s)}</Tabs.Trigger>)}</Tabs.List>
        {snippets.map((s) => <Tabs.Panel key={key(s)} value={key(s)}><CodeBlock code={s.code} language={s.language} title={false as any} /></Tabs.Panel>)}
      </Tabs>
    </div>
  );
}
export const CodeLanguageTabs = CodeTabs;

// ── Disclosure / accordion ─────────────────────────────────────────────────
export function Disclosure({ summary, children, open, defaultOpen = false, onOpenChange, headingLevel }: { summary: ReactNode; children: ReactNode; open?: boolean; defaultOpen?: boolean; onOpenChange?: (o: boolean) => void; headingLevel?: 2 | 3 | 4 }) {
  const [o, setO] = useControllable(open, defaultOpen, onOpenChange);
  const id = useId();
  const cue = useCue();
  const btn = <button type="button" className="aui-disclosure__btn" aria-expanded={o} aria-controls={id} onClick={(e) => { setO(!o); cue(o ? 'close' : 'open', e); }}><span>{summary}</span><span className="aui-disclosure__icon" aria-hidden="true"><G.ChevronDown size={18} /></span></button>;
  const H = headingLevel ? (`h${headingLevel}` as 'h3') : null;
  return <div className="aui-disclosure" data-open={o || undefined}>{H ? <H className="aui-disclosure__h">{btn}</H> : btn}<div id={id} className="aui-collapse" data-open={o || undefined}><div><div className="aui-disclosure__body">{children}</div></div></div></div>;
}
export const CollapsibleSection = Disclosure;
/** Accordion (APG): header buttons in headings; ↑/↓/Home/End move between headers; single or multiple open. */
export function Accordion({ items, type = 'single', value, defaultValue = [], onValueChange, headingLevel = 3, variant = 'divided' }: { items: { id: string; title: ReactNode; content: ReactNode; disabled?: boolean }[]; type?: 'single' | 'multiple'; value?: string[]; defaultValue?: string[]; onValueChange?: (v: string[]) => void; headingLevel?: 2 | 3 | 4; variant?: 'divided' | 'cards' }) {
  const [v, setV] = useControllable(value, defaultValue, onValueChange);
  const base = useId();
  const cue = useCue();
  const H = `h${headingLevel}` as 'h3';
  return (
    <div className="aui-accordion" data-variant={variant}
      onKeyDown={(e) => { const btns = Array.from(e.currentTarget.querySelectorAll<HTMLElement>(':scope > div > .aui-disclosure__h > button:not(:disabled)')); const i = btns.indexOf(document.activeElement as HTMLElement); if (i < 0) return; const j = e.key === 'ArrowDown' ? (i + 1) % btns.length : e.key === 'ArrowUp' ? (i - 1 + btns.length) % btns.length : e.key === 'Home' ? 0 : e.key === 'End' ? btns.length - 1 : -1; if (j >= 0) { e.preventDefault(); btns[j].focus(); } }}>
      {items.map((it) => {
        const o = v.includes(it.id);
        return (
          <div key={it.id} className="aui-disclosure" data-open={o || undefined}>
            <H className="aui-disclosure__h"><button type="button" id={`${base}-${it.id}-h`} className="aui-disclosure__btn" aria-expanded={o} aria-controls={`${base}-${it.id}`} disabled={it.disabled}
              onClick={(e) => { setV(type === 'single' ? (o ? [] : [it.id]) : o ? v.filter((x) => x !== it.id) : [...v, it.id]); cue(o ? 'close' : 'open', e); }}>
              <span>{it.title}</span><span className="aui-disclosure__icon" aria-hidden="true">{o ? <G.Minus size={18} /> : <G.Plus size={18} />}</span></button></H>
            <div id={`${base}-${it.id}`} role="region" aria-labelledby={`${base}-${it.id}-h`} className="aui-collapse" data-open={o || undefined}><div><div className="aui-disclosure__body">{it.content}</div></div></div>
          </div>
        );
      })}
    </div>
  );
}
export const FAQAccordion = Accordion;

// ── Marketing sections ────────────────────────────────────────────────────
export const LogoCloud = ({ logos, label = 'Customers' }: { logos: { name: string; mark?: ReactNode }[]; label?: string }) => <ul className="aui-logocloud" aria-label={label}>{logos.map((l) => <li key={l.name}>{l.mark ?? <span className="aui-logocloud__word">{l.name}</span>}{l.mark && <span className="aui-vh">{l.name}</span>}</li>)}</ul>;
export const ClientLogoGrid = LogoCloud; export const PartnerStrip = LogoCloud; export const AwardStrip = LogoCloud; export const PressMentions = LogoCloud; export const TrustBar = LogoCloud;
export function FeatureGrid({ features, columns = 3 }: { features: { icon?: IconSource; title: ReactNode; description: ReactNode }[]; columns?: 2 | 3 | 4 }) {
  return <ul className="aui-featuregrid" style={{ ['--cols' as any]: columns }}>{features.map((f, i) => <li key={i}><h3>{f.icon && <span className="aui-featuregrid__icon" aria-hidden="true"><LeadIcon icon={f.icon} size={20} /></span>}{f.title}</h3><p className="aui-muted">{f.description}</p></li>)}</ul>;
}
export const BenefitList = ({ items }: { items: ReactNode[] }) => <ul className="aui-benefits">{items.map((x, i) => <li key={i}><G.Check size={18} />{x}</li>)}</ul>;
/** Sequential steps (ordered list — numbering reflects a real sequence). */
export function ProcessSteps({ steps }: { steps: { title: ReactNode; description: ReactNode }[] }) {
  return <ol className="aui-process">{steps.map((s, i) => <li key={i}><span className="aui-process__n aui-num" aria-hidden="true">{i + 1}</span><div><h3>{s.title}</h3><p className="aui-muted">{s.description}</p></div></li>)}</ol>;
}
export const HowItWorks = ProcessSteps;
export function StatsStrip({ stats }: { stats: { value: ReactNode; label: ReactNode; note?: ReactNode }[] }) {
  return <dl className="aui-statsstrip">{stats.map((s, i) => <div key={i}><dt>{s.label}</dt><dd className="aui-num">{s.value}</dd>{s.note && <dd className="aui-statsstrip__note">{s.note}</dd>}</div>)}</dl>;
}
export const ImpactMetric = StatsStrip;
export function KeyValueList({ items, layout = 'stacked' }: { items: { label: ReactNode; value: ReactNode }[]; layout?: 'stacked' | 'inline' | 'grid' }) {
  return <dl className="aui-kv" data-layout={layout}>{items.map((x, i) => <div key={i}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl>;
}
export const DescriptionList = KeyValueList; export const MetadataList = KeyValueList; export const SpecificationTable = KeyValueList; export const PropertyFacts = KeyValueList;
export function ContactDetails({ items }: { items: { icon?: IconSource; label: string; value: ReactNode; href?: string }[] }) {
  return <ul className="aui-contact">{items.map((x) => <li key={x.label}>{x.icon && <span aria-hidden="true">{renderIcon(x.icon, { size: 18 })}</span>}<span><span className="aui-contact__label">{x.label}</span>{x.href ? <a href={x.href}>{x.value}</a> : <span>{x.value}</span>}</span></li>)}</ul>;
}
export const OfficeLocations = ContactDetails;
/** Map placeholder with an address and a "Open in maps" link (no third-party embed is loaded without consent). */
export function MapEmbed({ address, href, label = 'Map' }: { address: string; href: string; label?: string }) {
  return <figure className="aui-mapembed" aria-label={label}><div className="aui-mapembed__art aui-motif" aria-hidden="true"><span className="aui-mapembed__pin" /></div><figcaption><span>{address}</span><a href={href} target="_blank" rel="noreferrer">Open in maps<span className="aui-vh"> (opens in a new tab)</span></a></figcaption></figure>;
}
export const PropertyMap = MapEmbed;
export function RelatedContent({ title = 'Related', children }: { title?: ReactNode; children: ReactNode }) {
  const id = useId();
  return <section aria-labelledby={id} className="aui-related"><h2 id={id} className="aui-related__title">{title}</h2>{children}</section>;
}
export const RelatedArticles = RelatedContent;
export function ComparisonTable({ columns, rows, caption, highlight }: { columns: string[]; rows: { label: ReactNode; values: (ReactNode | boolean)[] }[]; caption: ReactNode; highlight?: number }) {
  return (
    <div className="aui-tablewrap" tabIndex={0} role="region" aria-label={typeof caption === 'string' ? caption : 'Comparison'}>
      <table className="aui-table aui-comparetable"><caption>{caption}</caption>
        <thead><tr><td /> {columns.map((c, i) => <th key={c} scope="col" data-hl={i === highlight || undefined}>{c}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}><th scope="row">{r.label}</th>{r.values.map((v, j) => <td key={j} data-hl={j === highlight || undefined}>{v === true ? <><G.Check size={16} /><span className="aui-vh">Included</span></> : v === false ? <><G.Dash size={16} /><span className="aui-vh">Not included</span></> : v}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
export const FeatureMatrix = ComparisonTable; export const ComparisonSection = ComparisonTable; export const ProductCompare = ComparisonTable;
