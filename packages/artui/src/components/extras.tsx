'use client';
import { useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { useControllable } from '../react/hooks';
import { renderIcon, type IconSource } from '../react/theme';
import * as G from '../react/glyphs';
import { Button, FloatingActionButton, type ButtonProps } from './buttons';
import { RadioCardGroup, RatingInput, Textarea, TextField, NativeSelect, FormRow, Fieldset, PostalCodeField, PhoneField } from './forms';
import { Combobox, TimeSlotPicker, DateRangePicker } from './pickers';
import { Dialog, DropdownMenu, FloatingPanel, Popover, type MenuItem } from './overlays';
import { ArticleCard, PricingCard, ProfileCard, TestimonialCard, type PricingPlan } from './surfaces';
import { PALETTES, PALETTE_CATEGORIES, getPalette, type CuratedPalette, type PaletteCategory } from '../core/theme/palettes';
import { Accordion, SectionHeading } from './content';
import { ActivityFeed, DataTable, List, Timeline, type ListItemData, type TimelineEvent } from './data';
import { FooterNewsletter } from './navbars';
import { Tabs } from './navparts';
import { Alert, Badge } from './feedback';
import { ProgressScrubber, PlayButton, PlaybackRateMenu, VolumeControl, useMediaState, Carousel } from './media';
import { ChatWindow, type ChatMessage, ReplyComposer, EnvironmentBadge } from './apps';
import { STYLE_PACKS, STYLE_PACK_NAMES } from '../core/theme/packs';
import type { StylePack } from '../core/theme/types';

// ── Buttons with menus ─────────────────────────────────────────────────────
/** Split button: a primary action plus a separate menu button for related actions (two tab stops). */
export function SplitButton({ children, onClick, items, menuLabel = 'More options', variant = 'solid', tone = 'brand', size = 'md', ...r }: ButtonProps & { items: MenuItem[]; menuLabel?: string }) {
  return (
    <div role="group" className="aui-btngroup aui-splitbtn" data-attached="">
      <Button variant={variant} tone={tone} size={size} onClick={onClick} {...r}>{children}</Button>
      <DropdownMenu label={menuLabel} placement="bottom-end" items={items} trigger={<Button variant={variant} tone={tone} size={size} aria-label={menuLabel} icon={<G.ChevronDown />} className="aui-splitbtn__menu" sound="off" />} />
    </div>
  );
}
/** Button that opens a menu (menu-button pattern); the chevron rotates while open. */
export const DropdownButton = ({ children, items, label, ...r }: ButtonProps & { items: MenuItem[]; label?: string }) => <DropdownMenu label={label ?? (typeof children === 'string' ? children : 'Menu')} items={items} trigger={<Button iconEnd={<G.ChevronDown />} className="aui-dropbtn" sound="off" {...r}>{children}</Button>} />;

// ── Card slot names as standalone exports ───────────────────────────────────
export { CardHeaderSlot as CardHeader, CardBodySlot as CardBody, CardFooterSlot as CardFooter, CardMediaSlot as CardMedia, CardActionsSlot as CardActions } from './surfaces';
export const CourseCard = ArticleCard; export const PropertyCard = ArticleCard; export const HotelCard = ArticleCard; export const RestaurantCard = ArticleCard; export const VideoCard = ArticleCard; export const GalleryCard = ArticleCard; export const PlaylistCard = ArticleCard; export const CampaignCard = ArticleCard; export const AssignmentCard = ArticleCard; export const PromptTemplateCard = ArticleCard;
export const ProviderCard = ProfileCard; export const CandidateCard = ProfileCard; export const PlayerCard = ProfileCard; export const EmployeeProfile = ProfileCard; export const MarketplaceSellerCard = ProfileCard;
export const AttendeeList = List;
export const InterviewScheduler = TimeSlotPicker; export const TableAvailability = TimeSlotPicker; export const BookingCalendar = DateRangePicker;
export const RoomPicker = RadioCardGroup;

// ── Marketing sections ─────────────────────────────────────────────────────
export const TestimonialSection = ({ title, items, columns = 3 }: { title: ReactNode; items: React.ComponentProps<typeof TestimonialCard>[]; columns?: number }) => <section className="aui-section"><SectionHeading title={title} /><div className="aui-quotes" data-cols={columns}>{items.map((t, i) => <TestimonialCard key={i} {...t} />)}</div></section>;
export const FAQSection = ({ title = 'Questions, answered', items }: { title?: ReactNode; items: { q: string; a: ReactNode }[] }) => <section className="aui-section aui-faq"><SectionHeading title={title} /><Accordion type="multiple" items={items.map((x, i) => ({ id: String(i), title: x.q, content: x.a }))} /></section>;
/** Pricing section with a billing-period switch; plans recompute from the chosen period. */
export function PricingSection({ title, plans, periods }: { title: ReactNode; plans: (period: string) => PricingPlan[]; periods?: { value: string; label: string }[] }) {
  const [p, setP] = useState(periods?.[0]?.value ?? 'month');
  return <section className="aui-section"><SectionHeading title={title} action={periods && <Tabs value={p} onValueChange={setP} variant="pill"><Tabs.List label="Billing period">{periods.map((x) => <Tabs.Trigger key={x.value} value={x.value}>{x.label}</Tabs.Trigger>)}</Tabs.List></Tabs>} /><div className="aui-pricegrid">{plans(p).map((pl) => <PricingCard key={pl.name} plan={pl} />)}</div></section>;
}
export const LeadCaptureBlock = (p: React.ComponentProps<typeof FooterNewsletter>) => <div className="aui-card aui-leadcapture" data-variant="recipe" data-pad="lg"><FooterNewsletter {...p} /></div>;
export const SubscribePanel = LeadCaptureBlock;

// ── Pickers ────────────────────────────────────────────────────────────────
/** Month or year grid (radio semantics); used standalone or inside a popover. */
export function MonthYearPicker({ mode = 'month', value, onValueChange, year: y0, locale, label }: { mode?: 'month' | 'year'; value?: { year: number; month?: number }; onValueChange?: (v: { year: number; month?: number }) => void; year?: number; locale?: string; label?: string }) {
  const [v, setV] = useControllable(value, { year: y0 ?? new Date().getFullYear(), month: new Date().getMonth() }, onValueChange);
  const [page, setPage] = useState(v.year);
  const items = mode === 'month' ? Array.from({ length: 12 }, (_, m) => ({ k: m, t: new Intl.DateTimeFormat(locale, { month: 'short' }).format(new Date(2024, m, 1)), on: v.month === m && v.year === page })) : Array.from({ length: 12 }, (_, i) => { const yy = Math.floor(page / 12) * 12 + i; return { k: yy, t: String(yy), on: v.year === yy }; });
  const name = useId();
  return (
    <fieldset className="aui-monthyear"><legend className="aui-monthyear__head"><button type="button" className="aui-cal__navbtn" aria-label={mode === 'month' ? 'Previous year' : 'Previous years'} onClick={() => setPage(page - (mode === 'month' ? 1 : 12))}><G.ChevronLeft size={16} /></button><span className="aui-num">{label ? `${label}: ` : ''}{mode === 'month' ? page : `${Math.floor(page / 12) * 12}–${Math.floor(page / 12) * 12 + 11}`}</span><button type="button" className="aui-cal__navbtn" aria-label={mode === 'month' ? 'Next year' : 'Next years'} onClick={() => setPage(page + (mode === 'month' ? 1 : 12))}><G.ChevronRight size={16} /></button></legend>
      <div className="aui-monthyear__grid">{items.map((it) => <label key={it.k} className="aui-slot" data-checked={it.on || undefined}><input type="radio" className="aui-vh" name={name} checked={it.on} onChange={() => setV(mode === 'month' ? { year: page, month: it.k } : { year: it.k })} /><span>{it.t}</span></label>)}</div>
    </fieldset>
  );
}
export const MonthPicker = (p: React.ComponentProps<typeof MonthYearPicker>) => <MonthYearPicker mode="month" {...p} />;
export const YearPicker = (p: React.ComponentProps<typeof MonthYearPicker>) => <MonthYearPicker mode="year" {...p} />;
/** Time zone combobox from the platform's IANA list, labelled with the current UTC offset. */
export function TimezonePicker({ label = 'Time zone', value, onValueChange }: { label?: string; value?: string | null; onValueChange?: (v: string | null) => void }) {
  const opts = useMemo(() => {
    const zones: string[] = (Intl as any).supportedValuesOf?.('timeZone') ?? ['UTC', 'Europe/London', 'America/New_York', 'Asia/Tokyo'];
    return zones.map((z) => { let off = ''; try { off = new Intl.DateTimeFormat('en-US', { timeZone: z, timeZoneName: 'shortOffset' }).formatToParts(new Date()).find((p) => p.type === 'timeZoneName')?.value ?? ''; } catch { /* */ } return { value: z, label: z.replaceAll('_', ' '), meta: off, textValue: `${z.replaceAll('_', ' ')} ${off}` }; });
  }, []);
  return <Combobox label={label} options={opts} value={value ?? Intl.DateTimeFormat().resolvedOptions().timeZone} onValueChange={onValueChange} placeholder="Search time zones" />;
}
/** Style-pack picker: radio cards with a live mini preview of each pack's shape, type and colour. */
export function ThemePicker({ value, onValueChange, packs = STYLE_PACK_NAMES }: { value?: StylePack; onValueChange?: (v: StylePack) => void; packs?: readonly StylePack[] }) {
  return <RadioCardGroup legend="Style" value={value} onValueChange={(v) => onValueChange?.(v as StylePack)} options={packs.map((p) => { const s = STYLE_PACKS[p]; return { value: p, label: s.label, description: s.description, icon: <span className="aui-themeswatch" aria-hidden="true" style={{ ['--a' as any]: s.samplePalette.brand, ['--b' as any]: s.samplePalette.accent ?? s.samplePalette.brand, ['--c' as any]: s.samplePalette.canvas ?? 'transparent', ['--t' as any]: s.samplePalette.text ?? 'currentColor', fontFamily: s.typography.display }}>Aa</span> }; })} />;
}
/** A palette's key colours as a decorative strip: background, surface, text, primary, accent, second accent. */
export function PaletteSwatches({ palette, size = 'md' }: { palette: CuratedPalette | string; size?: 'sm' | 'md' | 'lg' }) {
  const p = typeof palette === 'string' ? getPalette(palette) : palette;
  if (!p) return null;
  const c = p.colors;
  return <span className="aui-palswatch" data-size={size} aria-hidden="true">{[c.bg, c.surface, c.text, c.primary, c.accent, c.accent2].map((x, i) => <span key={i} style={{ background: x }} />)}</span>;
}
/**
 * Choose one of the 68 curated palettes. Native radio buttons grouped by category, so arrow keys move
 * within a group and Tab moves between groups; each option shows the palette's colours and native mode.
 */
export function PalettePicker({ value, defaultValue, onValueChange, label = 'Palette', mode = 'all', categories = PALETTE_CATEGORIES, maxHeight = '420px' }: { value?: string; defaultValue?: string; onValueChange?: (slug: string) => void; label?: ReactNode; mode?: 'all' | 'light' | 'dark'; categories?: PaletteCategory[]; maxHeight?: string }) {
  const [v, setV] = useControllable(value, defaultValue ?? '', onValueChange);
  const name = useId();
  const groups = categories.map((cat) => [cat, PALETTES.filter((p) => p.category === cat && (mode === 'all' || p.mode === mode))] as const).filter(([, l]) => l.length);
  return (
    <div className="aui-palpick" role="group" aria-label={typeof label === 'string' ? label : 'Palette'} style={{ maxHeight }} tabIndex={-1}>
      {groups.map(([cat, list]) => (
        <fieldset key={cat} className="aui-palpick__group">
          <legend className="aui-palpick__legend">{cat}</legend>
          {list.map((p) => (
            <label key={p.slug} className="aui-palpick__opt" data-checked={v === p.slug || undefined}>
              <input type="radio" name={name} value={p.slug} checked={v === p.slug} onChange={() => setV(p.slug)} />
              <PaletteSwatches palette={p} size="sm" />
              <span className="aui-palpick__name"><span className="aui-num aui-palpick__rank">{String(p.rank).padStart(2, '0')}</span>{p.name}</span>
              <span className="aui-palpick__mode">{p.mode === 'dark' ? 'Dark' : 'Light'}</span>
            </label>
          ))}
        </fieldset>
      ))}
    </div>
  );
}
/** Postal address fields with correct autocomplete tokens; country drives the postal label. */
export function AddressForm({ legend = 'Address', countries, value, onValueChange, errors = {}, prefix = '' }: { legend?: ReactNode; countries: { value: string; label: string }[]; value: Record<string, string>; onValueChange: (v: Record<string, string>) => void; errors?: Record<string, string>; prefix?: 'shipping ' | 'billing ' | '' }) {
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => onValueChange({ ...value, [k]: e.target.value });
  const us = value.country === 'US';
  return (
    <Fieldset legend={legend}>
      <NativeSelect label="Country or region" autoComplete={`${prefix}country`} options={countries} value={value.country ?? ''} onChange={set('country')} />
      <TextField label="Full name" autoComplete={`${prefix}name`} value={value.name ?? ''} onChange={set('name')} error={errors.name} />
      <TextField label="Address" autoComplete={`${prefix}address-line1`} value={value.line1 ?? ''} onChange={set('line1')} error={errors.line1} />
      <TextField label="Apartment, suite, etc." optional autoComplete={`${prefix}address-line2`} value={value.line2 ?? ''} onChange={set('line2')} />
      <FormRow>
        <TextField label="City" autoComplete={`${prefix}address-level2`} value={value.city ?? ''} onChange={set('city')} error={errors.city} />
        <TextField label={us ? 'State' : 'Region'} optional={!us} autoComplete={`${prefix}address-level1`} value={value.region ?? ''} onChange={set('region')} />
        <PostalCodeField label={us ? 'ZIP code' : 'Postal code'} autoComplete={`${prefix}postal-code`} value={value.postal ?? ''} onChange={set('postal')} error={errors.postal} />
      </FormRow>
      <PhoneField label="Phone" optional hint="For delivery questions only" autoComplete={`${prefix}tel`} value={value.phone ?? ''} onChange={set('phone')} />
    </Fieldset>
  );
}
export const AddressField = AddressForm; export const ShippingAddressForm = (p: React.ComponentProps<typeof AddressForm>) => <AddressForm legend="Shipping address" prefix="shipping " {...p} />; export const BillingAddressForm = (p: React.ComponentProps<typeof AddressForm>) => <AddressForm legend="Billing address" prefix="billing " {...p} />; export const DeliveryAddressForm = ShippingAddressForm;

// ── Overlays & panels ──────────────────────────────────────────────────────
/** Notifications popover: unread count on the trigger, All/Unread tabs, mark all read. */
export function NotificationCenter({ items, onMarkAllRead, icon, label = 'Notifications' }: { items: (ListItemData & { date: Date })[]; onMarkAllRead?: () => void; icon?: IconSource; label?: string }) {
  const unread = items.filter((i) => i.unread).length;
  const [tab, setTab] = useState('all');
  return (
    <Popover label={label} placement="bottom-end" width={380} trigger={<button type="button" className="aui-btn aui-notifbtn" data-variant="ghost" data-tone="neutral" data-size="md" data-icon-only="" aria-label={`${label}${unread ? `, ${unread} unread` : ''}`}><span className="aui-btn__content">{renderIcon(icon ?? <G.Info />, { size: 18 })}</span>{unread > 0 && <span className="aui-badge aui-countbadge aui-notifbtn__count" data-tone="danger" data-variant="solid" data-size="sm" aria-hidden="true">{unread > 9 ? '9+' : unread}</span>}</button>}>
      <div className="aui-notifcenter">
        <Tabs value={tab} onValueChange={setTab} variant="underline"><Tabs.List label="Filter notifications" fill><Tabs.Trigger value="all">All</Tabs.Trigger><Tabs.Trigger value="unread" badge={unread || undefined}>Unread</Tabs.Trigger></Tabs.List>
          <Tabs.Panel value={tab}><ActivityFeed items={tab === 'unread' ? items.filter((i) => i.unread) : items} onMarkAllRead={onMarkAllRead} label={label} /></Tabs.Panel></Tabs>
      </div>
    </Popover>
  );
}
export const WelcomeDialog = ({ title = 'Welcome', children, open, onOpenChange, action = 'Get started' }: { title?: ReactNode; children: ReactNode; open: boolean; onOpenChange: (o: boolean) => void; action?: ReactNode }) => <Dialog open={open} onOpenChange={onOpenChange} title={title} size="sm" footer={<Button onClick={() => onOpenChange(false)}>{action}</Button>}>{children}</Dialog>;
export const OnboardingDialog = WelcomeDialog;
/** Feedback dialog: rating + optional comment; confirmation replaces the form. */
export function FeedbackDialog({ open, onOpenChange, onSubmit, title = 'Send feedback' }: { open: boolean; onOpenChange: (o: boolean) => void; onSubmit: (v: { rating: number; comment: string }) => Promise<void> | void; title?: ReactNode }) {
  const [rating, setRating] = useState(0); const [comment, setComment] = useState(''); const [sent, setSent] = useState(false); const [err, setErr] = useState<string>();
  return (
    <Dialog open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) { setSent(false); setRating(0); setComment(''); } }} title={title} size="sm"
      footer={sent ? <Button onClick={() => onOpenChange(false)}>Close</Button> : <><Button variant="ghost" tone="neutral" onClick={() => onOpenChange(false)}>Cancel</Button><Button onClick={async () => { if (!rating) { setErr('Choose a rating'); return; } await onSubmit({ rating, comment }); setSent(true); }}>Send</Button></>}>
      {sent ? <Alert tone="success" title="Thanks — feedback sent" live="polite">We read every message.</Alert> : <div className="aui-stack"><RatingInput label="How was your experience?" value={rating} onValueChange={(v) => { setRating(v); setErr(undefined); }} labels={['Poor', 'Fair', 'Good', 'Great', 'Excellent']} />{err && <p className="aui-field__error" role="alert">{err}</p>}<Textarea label="Anything else?" optional value={comment} onChange={(e) => setComment(e.target.value)} rows={3} /></div>}
    </Dialog>
  );
}
/** Chat launcher: a labelled floating button that opens a non-modal chat panel. */
export function ChatLauncher({ label = 'Chat with us', title = 'Support', messages, onSend, position = 'bottom-end' }: { label?: string; title?: ReactNode; messages: ChatMessage[]; onSend: (t: string) => void; position?: 'bottom-end' | 'static' }) {
  const [open, setOpen] = useState(false);
  return <><FloatingActionButton label={label} extended position={position === 'static' ? 'static' : 'bottom-end'} aria-expanded={open} icon={<G.Plus />} onClick={() => setOpen(!open)} /><FloatingPanel open={open} onOpenChange={setOpen} title={title} width={380}><div style={{ height: 420 }}><ChatWindow title={title} status="Typically replies in a few minutes" messages={messages} onSend={onSend} /></div></FloatingPanel></>;
}
export const SupportLauncher = ChatLauncher;

// ── Media ──────────────────────────────────────────────────────────────────
/**
 * Video player on a real <video>: play/pause, scrubber, captions toggle (uses the element's text tracks),
 * rate, volume, picture-in-picture and fullscreen when the platform supports them. No autoplay.
 */
export function VideoPlayer({ src, poster, captions, title, ratio = '16 / 9' }: { src: string; poster?: string; captions?: { src: string; srclang: string; label: string }[]; title: string; ratio?: string }) {
  const v = useRef<HTMLVideoElement>(null); const box = useRef<HTMLDivElement>(null);
  const s = useMediaState(v);
  const [cc, setCc] = useState(false);
  const toggleCc = () => { const t = v.current?.textTracks[0]; if (t) { t.mode = cc ? 'hidden' : 'showing'; setCc(!cc); } };
  const fs = () => { if (document.fullscreenElement) void document.exitFullscreen(); else void box.current?.requestFullscreen?.(); };
  const pip = () => { const d = document as any; if (d.pictureInPictureElement) void d.exitPictureInPicture(); else void (v.current as any)?.requestPictureInPicture?.(); };
  return (
    <figure ref={box} className="aui-video" aria-label={title}>
      <video ref={v} src={src} poster={poster} preload="metadata" playsInline style={{ aspectRatio: ratio }} onClick={() => (s.playing ? v.current!.pause() : void v.current!.play())}>{captions?.map((c) => <track key={c.srclang} kind="captions" src={c.src} srcLang={c.srclang} label={c.label} />)}</video>
      <div className="aui-video__bar">
        <PlayButton playing={s.playing} onToggle={() => (s.playing ? v.current!.pause() : void v.current!.play())} size={36} />
        <ProgressScrubber time={s.time} duration={s.duration} buffered={s.buffered} onSeek={(t) => { v.current!.currentTime = t; }} label={`Seek ${title}`} />
        {captions?.length ? <button type="button" className="aui-carousel__btn" aria-pressed={cc} onClick={toggleCc}><span aria-hidden="true">CC</span><span className="aui-vh">Captions</span></button> : null}
        <PlaybackRateMenu rate={s.rate} onRate={(r) => { v.current!.playbackRate = r; }} />
        <VolumeControl volume={s.volume} muted={s.muted} onVolume={(x) => { v.current!.volume = x; }} onMute={(m) => { v.current!.muted = m; }} />
        {typeof document !== 'undefined' && (document as any).pictureInPictureEnabled && <button type="button" className="aui-carousel__btn" aria-label="Picture in picture" onClick={pip}><G.External size={16} /></button>}
        <button type="button" className="aui-carousel__btn" aria-label="Full screen" onClick={fs}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg></button>
      </div>
    </figure>
  );
}
export const RecentlyViewed = ({ items, title = 'Recently viewed' }: { items: { id: string; content: ReactNode }[]; title?: string }) => <section aria-label={title}><SectionHeading title={title} as="h3" /><Carousel label={title} slides={items} perView={4} /></section>;

// ── Commerce, social, dev, community ──────────────────────────────────────
export const ReviewList = ({ reviews }: { reviews: (React.ComponentProps<typeof TestimonialCard> & { id: string })[] }) => <ul className="aui-reviewlist">{reviews.map(({ id, ...r }) => <li key={id}><TestimonialCard {...r} /></li>)}</ul>;
/** Review composer: rating (required), title, body with count; submits only when complete. */
export function ReviewComposer({ onSubmit }: { onSubmit: (v: { rating: number; title: string; body: string }) => Promise<void> | void }) {
  const [v, setV] = useState({ rating: 0, title: '', body: '' }); const [touched, setTouched] = useState(false); const [done, setDone] = useState(false);
  if (done) return <Alert tone="success" title="Review submitted" live="polite">It will appear after a quick check.</Alert>;
  return <form className="aui-stack" noValidate onSubmit={async (e) => { e.preventDefault(); setTouched(true); if (v.rating && v.body.trim().length >= 20) { await onSubmit(v); setDone(true); } }}><RatingInput label="Overall rating" value={v.rating} onValueChange={(r) => setV({ ...v, rating: r })} labels={['Poor', 'Fair', 'Good', 'Great', 'Excellent']} />{touched && !v.rating && <p className="aui-field__error" role="alert">Choose a rating</p>}<TextField label="Title" optional value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} /><Textarea label="Your review" showCount maxLength={1500} value={v.body} onChange={(e) => setV({ ...v, body: e.target.value })} error={touched && v.body.trim().length < 20 ? 'Write at least 20 characters' : undefined} /><Button type="submit">Submit review</Button></form>;
}
export const PostComposer = ({ onPost, placeholder = 'Share an update' }: { onPost: (t: string) => void; placeholder?: string }) => <div className="aui-card" data-variant="recipe" data-pad="sm"><ReplyComposer onSubmit={onPost} placeholder={placeholder} submitLabel="Post" /></div>;
export const CommunityFeed = ({ posts }: { posts: React.ComponentProps<typeof ArticleCard>[] }) => <ul className="aui-stack" style={{ listStyle: 'none', padding: 0, margin: 0 }}>{posts.map((p, i) => <li key={i}><ArticleCard orientation="horizontal" {...p} /></li>)}</ul>;
/** Member directory: name/role filter over profile cards; result count announced. */
export function MemberDirectory({ members }: { members: { name: string; role: string; avatar?: ReactNode }[] }) {
  const [q, setQ] = useState('');
  const res = members.filter((m) => (m.name + m.role).toLowerCase().includes(q.toLowerCase()));
  return <div className="aui-stack"><TextField label="Search members" hideLabel placeholder="Search by name or role" leadingIcon={<G.Search />} value={q} onChange={(e) => setQ(e.target.value)} clearable /><p className="aui-muted aui-num" role="status">{res.length} member{res.length === 1 ? '' : 's'}</p><div className="aui-grid" style={{ ['--min' as any]: '220px' }}>{res.map((m) => <ProfileCard key={m.name} name={m.name} role={m.role} avatar={m.avatar} />)}</div></div>;
}
export const ApiKeyList = ({ keys, onRevoke }: { keys: { id: string; name: string; prefix: string; created: string; lastUsed?: string; env: string }[]; onRevoke: (id: string) => void }) => <DataTable caption="API keys" hideCaption rows={keys} getRowId={(k) => k.id} columnMenu={false} columns={[{ id: 'name', header: 'Name', cell: (k) => k.name, isRowHeader: true, sortValue: (k) => k.name }, { id: 'key', header: 'Key', cell: (k) => <code>{k.prefix}••••</code> }, { id: 'env', header: 'Environment', cell: (k) => <EnvironmentBadge env={k.env} /> }, { id: 'created', header: 'Created', cell: (k) => k.created }, { id: 'used', header: 'Last used', cell: (k) => k.lastUsed ?? 'Never' }, { id: 'x', header: <span className="aui-vh">Actions</span>, cell: (k) => <Button size="xs" variant="ghost" tone="danger" onClick={() => onRevoke(k.id)}>Revoke<span className="aui-vh"> {k.name}</span></Button>, align: 'end' }]} />;
export function IncidentCard({ title, severity, status, updates }: { title: string; severity: 'minor' | 'major' | 'critical'; status: 'investigating' | 'identified' | 'monitoring' | 'resolved'; updates: TimelineEvent[] }) {
  return <div className="aui-card aui-incident" data-variant="recipe"><div className="aui-incident__head"><Badge tone={severity === 'critical' ? 'danger' : severity === 'major' ? 'warning' : 'info'} variant="solid">{severity}</Badge><Badge tone={status === 'resolved' ? 'success' : 'neutral'} dot>{status}</Badge></div><h3 className="aui-card__title">{title}</h3><Timeline events={updates} label={`${title} updates`} /></div>;
}
