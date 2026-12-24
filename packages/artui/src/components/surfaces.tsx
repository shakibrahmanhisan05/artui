'use client';
import { createContext, forwardRef, useContext, useId, useState, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import { cx, useControllable } from '../react/hooks';
import { LeadIcon, renderIcon, useCue, type IconSource } from '../react/theme';
import * as G from '../react/glyphs';
import { Badge } from './feedback';
import { TrendLine } from '../react/trend';
import type { Tone } from './buttons';

// ── Card (compound) ────────────────────────────────────────────────────────
export type CardVariant = 'recipe' | 'outlined' | 'elevated' | 'glass' | 'flat' | 'inset' | 'paper';
export interface CardProps extends HTMLAttributes<HTMLElement> { as?: ElementType; variant?: CardVariant; orientation?: 'vertical' | 'horizontal'; pad?: 'none' | 'sm' | 'md' | 'lg'; tone?: Tone; motif?: boolean; interactive?: boolean }
const CardCtx = createContext<{ titleId?: string }>({});
/** Card root. `interactive` styles hover/press; make the whole card clickable with Card.Link (stretched link). */
const CardRoot = forwardRef<HTMLElement, CardProps>(function Card({ as: C = 'div', variant = 'recipe', orientation = 'vertical', pad = 'md', tone, motif, interactive, className, children, ...r }, ref) {
  return <CardCtx.Provider value={{}}><C ref={ref} className={cx('aui-card', motif && 'aui-motif', className)} data-variant={variant} data-orientation={orientation} data-pad={pad} data-tone={tone} data-interactive={interactive || undefined} {...r}>{children}</C></CardCtx.Provider>;
});
const CardMedia = ({ children, ratio = '16 / 9', className }: { children: ReactNode; ratio?: string; className?: string }) => <div className={cx('aui-card__media', className)} style={{ aspectRatio: ratio }}>{children}</div>;
const CardHeader = ({ title, subtitle, eyebrow, action, icon, as: H = 'h3', children }: { title?: ReactNode; subtitle?: ReactNode; eyebrow?: ReactNode; action?: ReactNode; icon?: IconSource; as?: 'h2' | 'h3' | 'h4'; children?: ReactNode }) => (
  <div className="aui-card__header">
    {icon && <span className="aui-card__icon" aria-hidden="true"><LeadIcon icon={icon} size={22} /></span>}
    <div className="aui-card__titles">{eyebrow && <p className="aui-card__eyebrow">{eyebrow}</p>}{title && <H className="aui-card__title">{title}</H>}{subtitle && <p className="aui-card__subtitle">{subtitle}</p>}{children}</div>
    {action && <div className="aui-card__action">{action}</div>}
  </div>
);
const CardBody = ({ children, className }: { children: ReactNode; className?: string }) => <div className={cx('aui-card__body', className)}>{children}</div>;
const CardFooter = ({ children, className, align = 'between' }: { children: ReactNode; className?: string; align?: 'start' | 'end' | 'between' }) => <div className={cx('aui-card__footer', className)} data-align={align}>{children}</div>;
const CardActions = CardFooter;
/** Stretched link: makes the whole card one target while inner buttons stay separately operable (they sit above). */
const CardLink = ({ href, children, onClick }: { href: string; children: ReactNode; onClick?: React.MouseEventHandler }) => <a href={href} className="aui-card__link" onClick={onClick}>{children}</a>;
export const Card = Object.assign(CardRoot, { Root: CardRoot, Media: CardMedia, Header: CardHeader, Body: CardBody, Content: CardBody, Footer: CardFooter, Actions: CardActions, Link: CardLink });
export const CardHeaderSlot = CardHeader; export const CardBodySlot = CardBody; export const CardFooterSlot = CardFooter; export const CardMediaSlot = CardMedia; export const CardActionsSlot = CardActions;
export const OutlinedCard = forwardRef<HTMLElement, CardProps>(function OutlinedCard(p, ref) { return <Card ref={ref} variant="outlined" {...p} />; });
export const ElevatedCard = forwardRef<HTMLElement, CardProps>(function ElevatedCard(p, ref) { return <Card ref={ref} variant="elevated" {...p} />; });
export const GlassCard = forwardRef<HTMLElement, CardProps>(function GlassCard(p, ref) { return <Card ref={ref} variant="glass" {...p} />; });
export const InsetCard = forwardRef<HTMLElement, CardProps>(function InsetCard(p, ref) { return <Card ref={ref} variant="inset" {...p} />; });
export const HorizontalCard = forwardRef<HTMLElement, CardProps>(function HorizontalCard(p, ref) { return <Card ref={ref} orientation="horizontal" {...p} />; });
export const InteractiveCard = forwardRef<HTMLElement, CardProps>(function InteractiveCard(p, ref) { return <Card ref={ref} interactive {...p} />; });

/** Panel: titled region for app layouts (header with actions, scrolling body, optional footer). */
export function Panel({ title, actions, children, footer, className, headingLevel = 2 }: { title: ReactNode; actions?: ReactNode; children: ReactNode; footer?: ReactNode; className?: string; headingLevel?: 2 | 3 }) {
  const id = useId(); const H = `h${headingLevel}` as 'h2';
  return <section className={cx('aui-panel', className)} aria-labelledby={id}><header className="aui-panel__header"><H id={id} className="aui-panel__title">{title}</H>{actions && <div className="aui-panel__actions">{actions}</div>}</header><div className="aui-panel__body">{children}</div>{footer && <footer className="aui-panel__footer">{footer}</footer>}</section>;
}
export const PanelHeader = ({ children }: { children: ReactNode }) => <header className="aui-panel__header">{children}</header>;
export const PanelBody = ({ children }: { children: ReactNode }) => <div className="aui-panel__body">{children}</div>;
export const PanelFooter = ({ children }: { children: ReactNode }) => <footer className="aui-panel__footer">{children}</footer>;

/** Disclosure card: header button toggles the body; expanded state is in aria-expanded and the chevron. */
export function ExpandableCard({ title, summary, children, open, defaultOpen = false, onOpenChange, icon }: { title: ReactNode; summary?: ReactNode; children: ReactNode; open?: boolean; defaultOpen?: boolean; onOpenChange?: (o: boolean) => void; icon?: IconSource }) {
  const [o, setO] = useControllable(open, defaultOpen, onOpenChange);
  const id = useId();
  const cue = useCue();
  return (
    <div className="aui-card aui-expcard" data-variant="recipe" data-pad="none" data-open={o || undefined}>
      <h3 className="aui-expcard__h"><button type="button" className="aui-expcard__btn" aria-expanded={o} aria-controls={id} onClick={(e) => { setO(!o); cue(o ? 'close' : 'open', e); }}>
        {icon && <span className="aui-card__icon" aria-hidden="true"><LeadIcon icon={icon} size={20} /></span>}
        <span className="aui-expcard__titles"><span className="aui-card__title">{title}</span>{summary && <span className="aui-card__subtitle">{summary}</span>}</span>
        <G.ChevronDown size={18} className="aui-expcard__chev" />
      </button></h3>
      <div id={id} role="region" aria-label={typeof title === 'string' ? title : undefined} className="aui-collapse" data-open={o || undefined}><div><div className="aui-expcard__body">{children}</div></div></div>
    </div>
  );
}
/** Secondary actions appear on hover/focus-within on pointer devices; always visible on touch and keyboard. */
export function HoverRevealCard({ children, actions, ...p }: CardProps & { actions: ReactNode }) {
  return <Card className="aui-revealcard" {...p}>{children}<div className="aui-revealcard__actions">{actions}</div></Card>;
}

// ── Purpose-built cards ────────────────────────────────────────────────────
export function FeatureCard({ icon, title, children, href, linkLabel = 'Learn more', variant }: { icon?: IconSource; title: ReactNode; children: ReactNode; href?: string; linkLabel?: string; variant?: CardVariant }) {
  return (
    <Card variant={variant} interactive={!!href} className="aui-featurecard">
      <Card.Header icon={icon} title={title} />
      <Card.Body><p className="aui-muted">{children}</p></Card.Body>
      {href && <Card.Footer align="start"><Card.Link href={href}>{linkLabel}<span className="aui-vh"> about {title}</span></Card.Link></Card.Footer>}
    </Card>
  );
}
export const BenefitCard = FeatureCard; export const ServiceCard = FeatureCard; export const SolutionCard = FeatureCard;
export function TestimonialCard({ quote, name, role, avatar, rating, logo }: { quote: ReactNode; name: string; role?: string; avatar?: ReactNode; rating?: number; logo?: ReactNode }) {
  return (
    <Card as="figure" className="aui-testimonial">
      {rating !== undefined && <p className="aui-testimonial__rating" role="img" aria-label={`Rated ${rating} out of 5`}>{Array.from({ length: 5 }, (_, i) => <G.Star key={i} size={16} filled={i < rating} />)}</p>}
      <blockquote className="aui-testimonial__quote">{quote}</blockquote>
      <figcaption className="aui-testimonial__by">{avatar}<span><strong>{name}</strong>{role && <span className="aui-muted">{role}</span>}</span>{logo && <span className="aui-testimonial__logo">{logo}</span>}</figcaption>
    </Card>
  );
}
export const ReviewCard = TestimonialCard; export const QuoteCard = TestimonialCard;
export interface PricingPlan { name: string; price: ReactNode; period?: string; description?: ReactNode; features: (string | { label: string; included: boolean })[]; cta: ReactNode; highlighted?: boolean; badge?: string; note?: ReactNode }
/** Plan card: price, inclusion list with explicit included/not-included text, CTA; highlighted plan is labelled. */
export function PricingCard({ plan }: { plan: PricingPlan }) {
  const id = useId();
  return (
    <Card className="aui-pricing" data-highlight={plan.highlighted || undefined} aria-labelledby={id} as="section">
      <div className="aui-pricing__head">
        <h3 id={id} className="aui-pricing__name">{plan.name}</h3>
        {plan.badge && <p className="aui-pricing__flag">{plan.badge}</p>}
      </div>
      {plan.description && <p className="aui-muted aui-pricing__desc">{plan.description}</p>}
      <p className="aui-pricing__price"><span className="aui-num">{plan.price}</span>{plan.period && <span className="aui-pricing__period"> {plan.period}</span>}</p>
      <div className="aui-pricing__cta">{plan.cta}</div>
      <ul className="aui-pricing__features">
        {plan.features.map((f, i) => { const o = typeof f === 'string' ? { label: f, included: true } : f; return <li key={i} data-included={o.included || undefined}>{o.included ? <G.Check size={16} /> : <G.Dash size={16} />}<span>{o.label}</span>{!o.included && <span className="aui-vh"> (not included)</span>}</li>; })}
      </ul>
      {plan.note && <p className="aui-pricing__note">{plan.note}</p>}
    </Card>
  );
}
export const PlanCard = PricingCard; export const SubscriptionCard = PricingCard;
export interface Delta { value: number; label?: string; /** true when an increase is good (revenue), false when bad (churn). */ goodWhenUp?: boolean; format?: (v: number) => string }
/** Delta with direction in text and glyph, tone by meaning (not just sign). */
export function DeltaText({ value, label = 'vs previous period', goodWhenUp = true, format = (v) => `${Math.abs(v).toFixed(1)}%` }: Delta) {
  const dir = value > 0 ? 'up' : value < 0 ? 'down' : 'flat';
  const good = dir === 'flat' ? null : (dir === 'up') === goodWhenUp;
  return <span className="aui-delta" data-good={good === null ? undefined : String(good)}>{dir === 'up' ? <G.ArrowUp size={14} /> : dir === 'down' ? <G.ArrowDown size={14} /> : <G.Dash size={14} />}<span className="aui-num">{dir === 'flat' ? 'No change' : `${dir === 'up' ? 'Up' : 'Down'} ${format(value)}`}</span><span className="aui-delta__label">{label}</span></span>;
}
/**
 * Metric card: label, value, real delta, optional sparkline/visual slot and footnote. Give `trend` (and `previous`,
 * the period before) to draw an edge-to-edge line under the number; the change then sits beside the value as a pill.
 */
export function StatCard({ label, value, delta, icon, chart, footnote, href, trend, previous }: { label: ReactNode; value: ReactNode; delta?: Delta; icon?: IconSource; chart?: ReactNode; footnote?: ReactNode; href?: string; /** Values for the edge-to-edge line, oldest first. */ trend?: number[]; /** The period before, drawn as a thinner line. */ previous?: number[] }) {
  const line = trend && trend.length > 1;
  return (
    <Card className="aui-stat" interactive={!!href} data-trend={line || undefined}>
      <div className="aui-stat__top"><p className="aui-stat__label">{label}</p>{icon && <span className="aui-stat__icon" aria-hidden="true">{renderIcon(icon, { size: 18 })}</span>}</div>
      {line ? <div className="aui-stat__row"><p className="aui-stat__value aui-num">{value}</p>{delta && <span className="aui-stat__pill"><DeltaText {...delta} /></span>}</div>
        : <><p className="aui-stat__value aui-num">{value}</p>{delta && <DeltaText {...delta} />}</>}
      {chart && <div className="aui-stat__chart">{chart}</div>}
      {footnote && <p className="aui-stat__foot">{footnote}</p>}
      {line && <TrendLine values={trend} previous={previous} className="aui-stat__trend" />}
      {href && <Card.Link href={href}><span className="aui-vh">View {typeof label === 'string' ? label : 'details'}</span></Card.Link>}
    </Card>
  );
}
export const MetricCard = StatCard; export const KpiCard = StatCard; export const ScoreCard = StatCard;
export function ProfileCard({ name, role, avatar, meta, actions, children }: { name: string; role?: ReactNode; avatar?: ReactNode; meta?: ReactNode; actions?: ReactNode; children?: ReactNode }) {
  return <Card className="aui-profilecard"><div className="aui-profilecard__top">{avatar}<div><h3 className="aui-card__title">{name}</h3>{role && <p className="aui-card__subtitle">{role}</p>}</div></div>{children}{meta && <div className="aui-profilecard__meta">{meta}</div>}{actions && <Card.Footer>{actions}</Card.Footer>}</Card>;
}
export const AuthorCard = ProfileCard; export const TeamMemberCard = ProfileCard; export const ContactCard = ProfileCard; export const MemberCard = ProfileCard; export const InstructorCard = ProfileCard; export const SpeakerCard = ProfileCard; export const HostCard = ProfileCard;
/** Content card with media, category, title link (stretched), excerpt and meta. */
export function ArticleCard({ title, href, excerpt, media, category, meta, orientation = 'vertical', headingLevel = 3 }: { title: ReactNode; href: string; excerpt?: ReactNode; media?: ReactNode; category?: ReactNode; meta?: ReactNode; orientation?: 'vertical' | 'horizontal'; headingLevel?: 2 | 3 | 4 }) {
  const H = `h${headingLevel}` as 'h3';
  return (
    <Card as="article" interactive orientation={orientation} className="aui-articlecard" pad="none">
      {media && <Card.Media ratio={orientation === 'horizontal' ? '4 / 3' : '16 / 10'}>{media}</Card.Media>}
      <div className="aui-articlecard__body">
        {category && <p className="aui-card__eyebrow">{category}</p>}
        <H className="aui-articlecard__title"><Card.Link href={href}>{title}</Card.Link></H>
        {excerpt && <p className="aui-muted aui-articlecard__excerpt">{excerpt}</p>}
        {meta && <p className="aui-articlecard__meta">{meta}</p>}
      </div>
    </Card>
  );
}
export const NewsCard = ArticleCard; export const BlogCard = ArticleCard; export const ResourceCard = ArticleCard; export const DocumentationCard = ArticleCard; export const CaseStudyCard = ArticleCard; export const MediaCard = ArticleCard; export const PostCard = ArticleCard;
/** Event card with a calendar date block (machine-readable <time>), title, place and action. */
export function EventCard({ title, href, start, place, tag, action }: { title: ReactNode; href: string; start: Date; place?: ReactNode; tag?: ReactNode; action?: ReactNode }) {
  return (
    <Card as="article" interactive orientation="horizontal" className="aui-eventcard">
      <time className="aui-eventcard__date" dateTime={start.toISOString()}><span className="aui-eventcard__mon">{start.toLocaleString([], { month: 'short' })}</span><span className="aui-eventcard__day aui-num">{start.getDate()}</span></time>
      <div className="aui-eventcard__body">{tag && <p className="aui-card__eyebrow">{tag}</p>}<h3 className="aui-card__title"><Card.Link href={href}>{title}</Card.Link></h3><p className="aui-muted">{start.toLocaleString([], { weekday: 'long', hour: 'numeric', minute: '2-digit' })}{place && <> · {place}</>}</p></div>
      {action && <div className="aui-eventcard__action">{action}</div>}
    </Card>
  );
}
export const AppointmentCard = EventCard;
/** Summary card for an entity with key/value rows (address, payment method, order, invoice). */
export function SummaryCard({ title, rows, action, icon, tone }: { title: ReactNode; rows: { label: ReactNode; value: ReactNode }[]; action?: ReactNode; icon?: IconSource; tone?: Tone }) {
  return <Card className="aui-summarycard" tone={tone}><Card.Header icon={icon} title={title} action={action} /><dl className="aui-kv">{rows.map((r, i) => <div key={i}><dt>{r.label}</dt><dd>{r.value}</dd></div>)}</dl></Card>;
}
export const PaymentMethodCard = SummaryCard; export const AddressCard = SummaryCard; export const OrderCard = SummaryCard; export const InvoiceCard = SummaryCard; export const ReservationSummary = SummaryCard; export const AccountBalanceCard = StatCard;
export const HighlightCard = ({ children, tone = 'brand', ...p }: CardProps) => <Card variant="flat" tone={tone} className="aui-highlightcard" {...p}>{children}</Card>;
