/** Demos for presets: each renders the preset itself, so its fixed props are visible. */
import type { ReactNode } from 'react';
import * as A from '../src';
import { Bell, Home, Search, Settings, User, Heart, Inbox, Calendar, ChartBar, Folder, Sparkles, Download, Trash, Mail, Lock, Book, Code, Cloud, Camera, Music, CreditCard, Shield, Leaf, Truck, Zap as Bolt } from '@tarunno/articon/react';
import { type Demo, S, I, W, ph, navItems, people, Stateful, Opener, wait, photo, TONE_URL } from './demo-kit';

const header = { brand: <b>Northwind</b>, items: navItems.slice(2, 5), actions: <A.Button size="sm">Start free</A.Button> };
/** A small scrolling page so fixed, sticky and hide-on-scroll headers can be tried inside the frame. */
const ScrollPage = ({ children, note }: { children: ReactNode; note: string }) => <div tabIndex={0} role="region" aria-label="Scrollable page" style={{ position: 'relative', height: 260, overflow: 'auto', transform: 'translateZ(0)', borderRadius: 8, border: '1px solid var(--aui-c-border)' }}>{children}<div style={{ padding: '72px 16px 16px' }}><p className="aui-muted">{note}</p>{Array.from({ length: 16 }, (_, i) => <p key={i}>Paragraph {i + 1} of the page.</p>)}</div></div>;
const sections: A.SidebarProps['sections'] = [{ items: [{ label: 'Home', icon: Home, href: '#', current: true }, { label: 'Inbox', icon: Inbox, href: '#', badge: 4 }, { label: 'Calendar', icon: Calendar, href: '#' }] }, { label: 'Projects', items: [{ label: 'Reports', icon: ChartBar, href: '#' }, { label: 'Files', icon: Folder, href: '#' }] }];
const SideFrame = ({ children }: { children: ReactNode }) => <div style={{ height: 360, display: 'flex', background: 'var(--aui-c-surface-sunken)', padding: 8, borderRadius: 8 }}>{children}<div style={{ flex: 1, padding: 16 }} className="aui-muted">Page content</div></div>;
const footer = { brand: <b>Northwind</b>, tagline: 'Tools for teams who write things down.', groups: [{ title: 'Product', links: [{ label: 'Editor', href: '#' }, { label: 'Pricing', href: '#' }] }, { title: 'Company', links: [{ label: 'About', href: '#' }, { label: 'Careers', href: '#' }] }, { title: 'Help', links: [{ label: 'Docs', href: '#' }, { label: 'Contact', href: '#' }] }], legal: <A.LegalBar owner="Northwind Ltd" links={[{ label: 'Privacy', href: '#' }]} /> };
const locales = [{ value: 'en', label: 'English', short: 'EN', lang: 'en' }, { value: 'pt', label: 'Português', short: 'PT', lang: 'pt' }, { value: 'ja', label: '日本語', short: 'JA', lang: 'ja' }];
const tabsBody = (label: string) => <><A.Tabs.List label={label}><A.Tabs.Trigger value="a">Overview</A.Tabs.Trigger><A.Tabs.Trigger value="b">Activity</A.Tabs.Trigger><A.Tabs.Trigger value="c">Settings</A.Tabs.Trigger></A.Tabs.List><A.Tabs.Panel value="a"><p className="aui-muted">Overview panel.</p></A.Tabs.Panel><A.Tabs.Panel value="b"><p>Activity panel.</p></A.Tabs.Panel><A.Tabs.Panel value="c"><p>Settings panel.</p></A.Tabs.Panel></>;
const card = (title: string, sub = 'Edited 2 h ago') => <><A.Card.Header title={title} subtitle={sub} /><A.Card.Body><p className="aui-muted">Notes, files and comments for this project.</p></A.Card.Body></>;
const btn = (P: (p: A.ButtonProps) => ReactNode, label: string, icon?: A.IconSource) => <I><P icon={icon}>{label}</P><P size="sm">{label}</P><P disabled>{label}</P></I>;
const quarters = ['Q1', 'Q2', 'Q3', 'Q4'];

export const DEMOS_PRESETS: Record<string, Demo> = {
  // navigation
  PromoBar: { render: () => <A.PromoBar>Free shipping on orders over $80</A.PromoBar>, wide: true },
  DismissibleNoticeBar: { render: () => <A.DismissibleNoticeBar tone="info" action={<a href="#">See what’s new</a>}>We’ve moved Reports into the sidebar.</A.DismissibleNoticeBar>, wide: true },
  TopNavbar: { render: () => <A.TopNavbar position="static" {...header} />, wide: true },
  StickyNavbar: { render: () => <ScrollPage note="Scroll: the header sticks to the top."><A.StickyNavbar {...header} /></ScrollPage>, wide: true },
  FixedNavbar: { render: () => <ScrollPage note="The header is fixed; content scrolls under it."><A.FixedNavbar {...header} /></ScrollPage>, wide: true },
  HideOnScrollNavbar: { render: () => <ScrollPage note="Scroll down to hide the header, up to bring it back."><A.HideOnScrollNavbar {...header} /></ScrollPage>, wide: true },
  CollapsibleSidebar: { render: () => <SideFrame><A.CollapsibleSidebar header={<b>Ledger</b>} sections={sections} /></SideFrame> },
  MiniSidebar: { render: () => <SideFrame><A.MiniSidebar sections={sections} /></SideFrame> },
  FloatingSidebar: { render: () => <SideFrame><A.FloatingSidebar header={<b>Ledger</b>} sections={sections} /></SideFrame> },
  InsetSidebar: { render: () => <SideFrame><A.InsetSidebar header={<b>Ledger</b>} sections={sections} /></SideFrame> },
  TreeNavigation: { render: () => <W max={300}><A.TreeNavigation label="Docs" defaultExpanded={['guides']} nodes={[{ id: 'guides', label: 'Guides', icon: Book, children: [{ id: 'g1', label: 'Install', href: '#' }, { id: 'g2', label: 'Theming', href: '#' }] }, { id: 'api', label: 'API reference', icon: Code, children: [{ id: 'a1', label: 'Components', href: '#' }] }]} /></W> },
  FloatingBottomBar: { render: () => <W max={420}><A.FloatingBottomBar position="static" items={[{ label: 'Today', icon: Sparkles, href: '#' }, { label: 'Plan', icon: Calendar, href: '#', current: true }, { label: 'Me', icon: User, href: '#' }]} /></W> },
  MobileToolbar: { render: () => <W max={360}><A.MobileToolbar label="Formatting">{['Bold', 'Italic', 'Underline', 'Link', 'Quote', 'List', 'Code', 'Image'].map((t) => <A.Button key={t} size="sm" variant="ghost" tone="neutral">{t}</A.Button>)}</A.MobileToolbar><p className="aui-muted">Scrolls sideways instead of wrapping.</p></W> },
  MobileOverflowMenu: { render: () => <A.MobileOverflowMenu items={[{ label: 'Share' }, { label: 'Duplicate' }, { type: 'separator' }, { label: 'Delete', tone: 'danger' }]} /> },
  PillTabs: { render: () => <A.PillTabs defaultValue="a">{tabsBody('Pill tabs')}</A.PillTabs> },
  UnderlineTabs: { render: () => <A.UnderlineTabs defaultValue="a">{tabsBody('Underline tabs')}</A.UnderlineTabs> },
  FooterNavigation: { render: () => <A.FooterNavigation groups={footer.groups} />, wide: true },
  LanguageSwitcher: { render: () => <Stateful init="en">{(v, set) => <A.LanguageSwitcher value={v} onValueChange={set} options={locales} />}</Stateful> },
  CurrencySwitcher: { render: () => <Stateful init="EUR">{(v, set) => <A.CurrencySwitcher value={v} onValueChange={set} options={[{ value: 'EUR', label: 'Euro (€)', short: '€ EUR' }, { value: 'USD', label: 'US dollar ($)', short: '$ USD' }, { value: 'JPY', label: 'Yen (¥)', short: '¥ JPY' }]} />}</Stateful> },
  RegionSwitcher: { render: () => <Stateful init="pt">{(v, set) => <A.RegionSwitcher value={v} onValueChange={set} options={[{ value: 'pt', label: 'Portugal' }, { value: 'br', label: 'Brasil' }, { value: 'ao', label: 'Angola' }]} />}</Stateful> },
  MegaFooter: { render: () => <A.MegaFooter {...footer} newsletter={<A.FooterNewsletter onSubscribe={() => wait(500)} />} />, wide: true },
  CommerceFooter: { render: () => <A.CommerceFooter {...footer} />, wide: true },
  MobileNavigationDrawer: { render: () => <Opener label="Menu">{(o, set) => <A.MobileNavigationDrawer open={o} onOpenChange={set} brand={<b>Northwind</b>} items={navItems} />}</Opener> },
  // buttons
  PrimaryButton: { render: () => btn(A.PrimaryButton, 'Save changes'), code: `<PrimaryButton>Save changes</PrimaryButton>` },
  SecondaryButton: { render: () => btn(A.SecondaryButton, 'Preview') },
  TertiaryButton: { render: () => btn(A.TertiaryButton, 'Skip for now') },
  OutlineButton: { render: () => btn(A.OutlineButton, 'Export', Download) },
  GhostButton: { render: () => btn(A.GhostButton, 'Cancel') },
  TextButton: { render: () => btn(A.TextButton, 'Show more') },
  LinkButton: { render: () => <p>Need help? <A.LinkButton>Contact support</A.LinkButton></p> },
  DestructiveButton: { render: () => btn(A.DestructiveButton, 'Delete', Trash) },
  SuccessButton: { render: () => btn(A.SuccessButton, 'Approve') },
  WarningButton: { render: () => btn(A.WarningButton, 'Review') },
  ExtendedFab: { render: () => <A.ExtendedFab position="static" label="Compose" icon={Mail} /> },
  PrintButton: { render: () => <A.PrintButton /> },
  RetryButton: { render: () => <S gap={2}><A.InlineError>Couldn’t load invoices.</A.InlineError><div><A.RetryButton /></div></S> },
  RefreshButton: { render: () => <A.RefreshButton icon={<A.glyphs.Refresh />} /> },
  CancelButton: { render: () => <I><A.CancelButton /><A.Button>Save</A.Button></I> },
  BuyNowButton: { render: () => <W max={320}><S gap={2}><A.Button size="lg" fullWidth icon={Heart}>Add to cart</A.Button><A.BuyNowButton /></S></W> },
  NewConversationButton: { render: () => <W max={240}><A.NewConversationButton /></W> },
  RegenerateButton: { render: () => <A.RegenerateButton icon={<A.glyphs.Refresh />} /> },
  StopGenerationButton: { render: () => <A.StopGenerationButton /> },
  CodeCopyButton: { render: () => <I><code className="aui-num">npm install @tarunno/artui</code><A.CodeCopyButton code="npm install @tarunno/artui" /></I> },
  SocialLoginButtons: { render: () => <W max={360}><A.SocialLoginButtons providers={[{ id: 'mail', name: 'an email link', icon: Mail }, { id: 'passkey', name: 'a passkey', icon: Lock }, { id: 'sso', name: 'company SSO', icon: Shield }]} onSelect={() => {}} /></W> },
  // form fields
  AutoGrowingTextarea: { render: () => <W max={420}><A.AutoGrowingTextarea label="Message" placeholder="Grows as you type" defaultValue={'First line\nSecond line'} /></W> },
  InlineSearch: { render: () => <W max={300}><A.InlineSearch label="Filter files" placeholder="Filter files" /></W> },
  EmailField: { render: () => <W max={360}><A.EmailField label="Email" hint="We’ll send a confirmation link." /></W> },
  UsernameField: { render: () => <W max={360}><A.UsernameField label="Username" prefix="@" defaultValue="mara" /></W> },
  PhoneField: { render: () => <W max={360}><A.PhoneField label="Phone" placeholder="+351 912 345 678" /></W> },
  UrlField: { render: () => <W max={360}><A.UrlField label="Website" /></W> },
  CurrencyField: { render: () => <W max={300}><A.CurrencyField label="Budget" defaultValue={1250} currency="EUR" /></W> },
  PercentageField: { render: () => <W max={300}><A.PercentageField label="Discount" defaultValue={0.15} /></W> },
  CodeInput: { render: () => <A.CodeInput length={6} /> },
  PinInput: { render: () => <A.PinInput /> },
  PostalCodeField: { render: () => <W max={240}><A.PostalCodeField label="Postcode" defaultValue="1200-195" /></W> },
  CharacterCountField: { render: () => <W max={420}><A.CharacterCountField label="Headline" maxLength={60} defaultValue="Field notes, made searchable" /></W> },
  WordCountField: { render: () => <W max={420}><A.WordCountField label="Summary" maxLength={25} defaultValue="Three habits that made our survey data easier to trust" /></W> },
  ClearableField: { render: () => <W max={360}><A.ClearableField label="Search term" defaultValue="retention" /></W> },
  SettingsSwitch: { render: () => <W max={460}><S gap={0}><A.SettingsSwitch label="Email digests" description="A summary of activity every Monday." defaultChecked /><A.SettingsSwitch label="Desktop notifications" description="Only for mentions and replies." /></S></W> },
  TagInput: { render: () => <W max={420}><A.TagInput label="Tags" options={[{ value: 'research', label: 'research' }, { value: 'fieldwork', label: 'fieldwork' }]} defaultValue={['research']} placeholder="Type and press Enter" /></W> },
  FilterChips: { render: () => <A.FilterChips label="Filters" defaultValue={['open']} options={[{ value: 'open', label: 'Open', meta: 12 }, { value: 'mine', label: 'Assigned to me', meta: 4 }, { value: 'overdue', label: 'Overdue', meta: 2 }]} /> },
  MonthPicker: { render: () => <A.MonthPicker label="Billing month" /> },
  YearPicker: { render: () => <A.YearPicker label="Tax year" /> },
  FileInput: { render: () => <W max={420}><A.FileInput label="Attach a receipt" accept="image/*,.pdf" onFiles={() => {}} /></W> },
  AudioRecorder: { render: () => <Stateful init={null as string | null}>{(url, set) => <S><A.AudioRecorder onRecorded={(_, u) => set(u)} maxSeconds={60} />{url && <audio controls src={url} aria-label="Your recording" />}</S>}</Stateful>, code: `<AudioRecorder onRecorded={(blob, url) => …} maxSeconds={60} />` },
  VideoRecorder: { render: () => <Stateful init={null as string | null}>{(url, set) => <S><A.VideoRecorder onRecorded={(_, u) => set(u)} maxSeconds={30} />{url && <video controls src={url} aria-label="Your recording" style={{ maxWidth: 320 }} />}</S>}</Stateful> },
  InputPrefix: { render: () => <W max={320}><A.TextField label="Price" prefix="€" defaultValue="24.00" /><p className="aui-muted">TextField’s prefix renders an InputPrefix.</p></W>, code: `<TextField label="Price" prefix="€" />` },
  InputSuffix: { render: () => <W max={320}><A.TextField label="Weight" suffix="kg" defaultValue="12.5" /></W>, code: `<TextField label="Weight" suffix="kg" />` },
  GiftCardField: { render: () => <W max={420}><A.GiftCardField onApply={async (c) => { await wait(300); return c.length === 16 ? { ok: true } : { ok: false, message: 'Gift card numbers have 16 characters.' }; }} /></W> },
  ShippingAddressForm: { render: () => <Stateful init={{ country: 'PT' } as Record<string, string>}>{(v, set) => <W max={560}><A.ShippingAddressForm countries={[{ value: 'PT', label: 'Portugal' }, { value: 'US', label: 'United States' }]} value={v} onValueChange={set} /></W>}</Stateful> },
  BillingAddressForm: { render: () => <Stateful init={{ country: 'US' } as Record<string, string>}>{(v, set) => <W max={560}><A.BillingAddressForm countries={[{ value: 'US', label: 'United States' }, { value: 'PT', label: 'Portugal' }]} value={v} onValueChange={set} /></W>}</Stateful> },
  PaymentMethodPicker: { render: () => <W max={460}><A.PaymentMethodPicker defaultValue="card" options={[{ value: 'card', label: 'Card', description: 'Visa ending 4242', icon: CreditCard }, { value: 'bank', label: 'Bank transfer', description: '2–3 business days', icon: Book }, { value: 'wallet', label: 'Mobile wallet', icon: Sparkles }]} /></W> },
  RoleSelector: { render: () => <W max={460}><A.RoleSelector defaultValue="member" roles={[{ value: 'admin', label: 'Admin', description: 'Manage members, billing and settings' }, { value: 'member', label: 'Member', description: 'Create and edit projects' }, { value: 'guest', label: 'Guest', description: 'View and comment only' }]} /></W> },
  MagicLinkForm: { render: () => <W max={400}><A.MagicLinkForm onSubmit={() => wait(500)} /></W> },
  TwoFactorForm: { render: () => <W max={400}><A.TwoFactorForm destination="your authenticator app" onVerify={async (c) => c === '123456' || 'That code didn’t work. Try 123456.'} onResend={() => {}} /></W> },
  // surfaces
  InteractiveCard: { render: () => <W max={340}><A.InteractiveCard><A.Card.Header title={<A.Card.Link href="#">Spring survey</A.Card.Link>} subtitle="42 notes · 6 reports" /><A.Card.Body><p className="aui-muted">The whole card is one link.</p></A.Card.Body></A.InteractiveCard></W> },
  GlassCard: { render: () => <div style={{ position: 'relative', padding: 24, borderRadius: 12, overflow: 'hidden' }}><div style={{ position: 'absolute', inset: 0 }}>{ph('glass-card', '3 / 1', 'waves')}</div><div style={{ position: 'relative', maxWidth: 320 }}><A.GlassCard>{card('Over an image')}</A.GlassCard></div></div> },
  OutlinedCard: { render: () => <W max={320}><A.OutlinedCard>{card('Outlined')}</A.OutlinedCard></W> },
  ElevatedCard: { render: () => <W max={320}><A.ElevatedCard>{card('Elevated')}</A.ElevatedCard></W> },
  InsetCard: { render: () => <W max={320}><A.InsetCard>{card('Inset')}</A.InsetCard></W> },
  HorizontalCard: { render: () => <W max={560}><A.HorizontalCard><A.Card.Media>{ph('hcard', '4 / 3', 'sun')}</A.Card.Media><div>{card('Horizontal', 'Media beside the text')}</div></A.HorizontalCard></W> },
  HighlightCard: { render: () => <A.Grid min="220px" gap={4}><A.HighlightCard>{card('Brand highlight', 'Draws the eye')}</A.HighlightCard><A.HighlightCard tone="success">{card('Success highlight', 'All checks passed')}</A.HighlightCard></A.Grid> },
  TestimonialSection: { render: () => <A.TestimonialSection title="What teams say" columns={2} items={[{ quote: 'We moved course planning out of six spreadsheets in a week.', name: 'Priya Nair', role: 'Registrar', avatar: <A.Avatar name="Priya Nair" /> }, { quote: 'The intake form finally works on patients’ phones.', name: 'Tomas Novak', role: 'Practice manager', avatar: <A.Avatar name="Tomas Novak" /> }]} />, wide: true },
  ArtifactPreview: { render: () => <W max={360}><A.ArtifactPreview title="Retention summary" kind="Document" preview={ph('artifact', '16 / 10', 'grid')} onOpen={() => {}} /></W> },
  // feedback
  CalloutCard: { render: () => <A.CalloutCard tone="info" title="Tip">Press / anywhere to search.</A.CalloutCard> },
  AlertBanner: { render: () => <A.AlertBanner tone="warning" title="Your trial ends in 3 days">Add a payment method to keep your projects.</A.AlertBanner>, wide: true },
  InlineAlert: { render: () => <A.InlineAlert tone="danger" title="Couldn’t save">Check your connection and try again.</A.InlineAlert> },
  PageAlert: { render: () => <A.PageAlert tone="success" title="Import complete">1,204 contacts were added.</A.PageAlert>, wide: true },
  RateLimitNotice: { render: () => <A.RateLimitNotice resetAt={new Date(Date.now() + 42 * 6e4)} /> },
  UndoSnackbar: { render: () => <Stateful init={false}>{(o, set) => <><A.Button variant="outline" tone="neutral" onClick={() => set(true)}>Archive message</A.Button><A.UndoSnackbar open={o} message="Message archived" onUndo={() => set(false)} onClose={() => set(false)} /></>}</Stateful> },
  StatusBadge: { render: () => <I>{(['active', 'inactive', 'pending', 'success', 'error', 'draft', 'info'] as const).map((s) => <A.StatusBadge key={s} status={s} />)}</I> },
  StatusPill: { render: () => <I>{(['active', 'pending', 'error'] as const).map((s) => <A.StatusPill key={s} status={s} />)}</I> },
  ErrorState: { render: () => <A.Card><A.ErrorState size="sm" title="Couldn’t load invoices" description="Check your connection and try again." actions={<A.RetryButton size="sm" />} /></A.Card> },
  SuccessState: { render: () => <A.Card><A.SuccessState size="sm" title="Payment sent" description="Harbor Clinic will receive it within 2 business days." /></A.Card> },
  OfflineState: { render: () => <A.Card><A.OfflineState size="sm" /></A.Card> },
  MaintenanceState: { render: () => <A.Card><A.MaintenanceState size="sm" /></A.Card> },
  ButtonSpinner: { render: () => <I><A.Button disabled><A.ButtonSpinner /> Saving</A.Button><span className="aui-muted">Decorative: the button text says what’s happening.</span></I> },
  TokenUsage: { render: () => <W max={420}><S><A.TokenUsage used={612000} limit={1000000} /><A.TokenUsage used={948000} limit={1000000} label="Team tokens this month" /></S></W> },
  DiscountLabel: { render: () => <I><A.DiscountLabel percent={20} /><A.DiscountLabel>Bundle deal</A.DiscountLabel></I> },
  ActiveSessionBadge: { render: () => <I><span>MacBook Pro · Safari</span><A.ActiveSessionBadge /></I> },
  ReputationBadge: { render: () => <A.ReputationBadge level="Trusted contributor" points={4820} /> },
  EnvironmentBadge: { render: () => <I>{['production', 'staging', 'preview', 'development'].map((e) => <A.EnvironmentBadge key={e} env={e} />)}</I> },
  GradeBadge: { render: () => <I><A.GradeBadge grade="A−" /><A.GradeBadge grade="C" /><A.GradeBadge grade="F" pass={false} /></I> },
  RankBadge: { render: () => <I><A.RankBadge rank={1} tier="Gold" /><A.RankBadge rank={3} /><A.RankBadge rank={14} /></I> },
  // overlays
  AlertDialog: { render: () => <Opener label="Leave without saving" icon={undefined}>{(o, set) => <A.AlertDialog open={o} onOpenChange={set} title="Discard your changes?" confirmLabel="Discard" cancelLabel="Keep editing" onConfirm={() => {}}>You’ll lose the edits made since 10:42.</A.AlertDialog>}</Opener> },
  RightDrawer: { render: () => <Opener label="Open details">{(o, set) => <A.RightDrawer open={o} onOpenChange={set} title="Invoice INV-2041"><A.KeyValueList items={[{ label: 'Client', value: 'Harbor Clinic' }, { label: 'Amount', value: '$1,840.00' }, { label: 'Due', value: 'Dec 20' }]} /></A.RightDrawer>}</Opener> },
  LeftDrawer: { render: () => <Opener label="Open filters">{(o, set) => <A.LeftDrawer open={o} onOpenChange={set} title="Filters"><A.CheckboxGroup legend="Status" options={[{ value: 'open', label: 'Open' }, { value: 'paid', label: 'Paid' }]} /></A.LeftDrawer>}</Opener> },
  FullScreenDrawer: { render: () => <Opener label="Open editor">{(o, set) => <A.FullScreenDrawer open={o} onOpenChange={set} title="Edit report" footer={<A.Button onClick={() => set(false)}>Done</A.Button>}><A.Textarea label="Summary" rows={8} defaultValue="Retention improved to 91%." /></A.FullScreenDrawer>}</Opener> },
  PeekSheet: { render: () => <Opener label="Show route">{(o, set) => <A.PeekSheet open={o} onOpenChange={set} title="Route to Harbor Clinic"><p>12 min by bus · 1.2 km</p><p className="aui-muted">Drag the handle up for step-by-step directions.</p></A.PeekSheet>}</Opener> },
  WelcomeDialog: { render: () => <Opener label="Show welcome">{(o, set) => <A.WelcomeDialog open={o} onOpenChange={set} title="Welcome to Northwind"><p>Start by creating a project. You can invite your team at any time.</p></A.WelcomeDialog>}</Opener> },
  // charts
  StackedBarChart: { render: () => <A.StackedBarChart title="Signups by plan" labels={quarters} series={[{ id: 'f', label: 'Free', values: [320, 360, 410, 470] }, { id: 'p', label: 'Pro', values: [120, 140, 170, 190] }, { id: 't', label: 'Team', values: [30, 42, 55, 61] }]} />, wide: true },
  HorizontalBarChart: { render: () => <A.HorizontalBarChart title="Time to first report" labels={['Clinics', 'Universities', 'Retail', 'Nonprofits']} series={[{ id: 'd', label: 'Days', values: [3.2, 5.1, 2.4, 4.0] }]} format={(v) => `${v} d`} />, wide: true },
  AreaChart: { render: () => <A.AreaChart title="Storage used" labels={['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']} series={[{ id: 's', label: 'GB', values: [12, 18, 23, 31, 36, 42] }]} format={(v) => v + ' GB'} />, wide: true },
  PieChart: { render: () => <A.PieChart title="Traffic sources" data={[{ label: 'Search', value: 48 }, { label: 'Referral', value: 27 }, { label: 'Social', value: 15 }, { label: 'Direct', value: 10 }]} format={(v) => v + '%'} /> },
  BubbleChart: { render: () => <A.BubbleChart title="Projects by effort and impact" xLabel="Effort (weeks)" yLabel="Impact score" points={[{ x: 2, y: 7, r: 12, label: 'Offline drafts' }, { x: 6, y: 9, r: 20, label: 'SSO', group: 1 }, { x: 4, y: 4, r: 8, label: 'Themes', group: 2 }, { x: 8, y: 6, r: 16, label: 'Mobile app', group: 1 }]} />, wide: true },
  // content
  SplitHero: { render: () => <A.SplitHero kicker="Field research, shared" title="Turn field notes into findings." lead="Collect, tag and share in one place." actions={<><A.Button size="lg">Start a project</A.Button><a href="#" className="aui-hero__link">See how it works</a></>} media={<A.ImagePlaceholder seed="split-hero" ratio="4 / 3" motif="landscape" />} />, wide: true },
  CenteredHero: { render: () => <A.CenteredHero title="Notes your whole team can trust." lead="Search everything you’ve collected, in seconds." actions={<><A.Button size="lg">Start a project</A.Button><a href="#" className="aui-hero__link">Book a walkthrough</a></>} />, wide: true },
  VideoHero: { render: () => <A.VideoHero title="See a survey come together" lead="From first transect to shared report." actions={<A.Button size="lg">Watch the tour</A.Button>} media={<img src={photo('video-hero')} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />} />, wide: true },
  ProductHero: { render: () => <A.ProductHero kicker="New" title="Trail shell jacket" lead="Waterproof, breathable, and light enough to forget it’s there." actions={<A.Button size="lg">Add to cart — $149</A.Button>} media={<img src={photo('jacket', 'product')} alt="Moss trail shell jacket" style={{ width: '100%', borderRadius: 12 }} />} />, wide: true },
  CardCarousel: { render: () => <A.CardCarousel label="Featured courses" slides={['Field methods', 'Data cleaning', 'Writing up', 'Interviews', 'Mapping'].map((t, i) => ({ id: t, content: <A.Card pad="sm"><A.ImagePlaceholder seed={t} ratio="16 / 10" motif={(['sun', 'grid', 'waves', 'shapes', 'sun'] as const)[i]} /><b>{t}</b></A.Card> }))} />, wide: true },
  // media
  MiniPlayer: { render: () => <W max={480}><A.MiniPlayer src={TONE_URL()} title="Episode 12: Quiet defaults" subtitle="Field Notes" artwork={ph('mini', '1', 'sun')} /></W> },
  PlaybackRateMenu: { render: () => <Stateful init={1}>{(r, set) => <I><A.PlaybackRateMenu rate={r} onRate={set} /><span className="aui-muted aui-num">{r}× speed</span></I>}</Stateful> },
  // social & AI
  MessageGroup: { render: () => <W max={480}><A.MessageGroup messages={[{ id: '1', author: 'Liu Wen', time: '9:40', text: 'Morning! Site visit is confirmed.' }, { id: '2', author: 'Liu Wen', time: '9:40', text: 'Bring the soil probes.' }, { id: '3', author: 'You', mine: true, time: '9:42', text: 'Will do — see you at 10.', status: 'read' }]} /></W> },
  ModelSelector: { render: () => <Stateful init="balanced">{(v, set) => <A.ModelSelector value={v} onValueChange={set} models={[{ value: 'fast', label: 'Fast', description: 'Quick answers' }, { value: 'balanced', label: 'Balanced' }, { value: 'deep', label: 'Thorough', description: 'Slower, more careful' }]} />}</Stateful> },
  ModeSelector: { render: () => <Stateful init="chat">{(v, set) => <A.ModeSelector value={v} onValueChange={set} modes={[{ value: 'chat', label: 'Chat' }, { value: 'write', label: 'Write' }, { value: 'research', label: 'Research' }]} />}</Stateful> },
  ReasoningLevelSelector: { render: () => <Stateful init="medium">{(v, set) => <A.ReasoningLevelSelector value={v} onValueChange={set} />}</Stateful> },
  // developer tools
  ApiKeyList: { render: () => <A.ApiKeyList onRevoke={() => {}} keys={[{ id: 'k1', name: 'Production server', prefix: 'demo_live_7Hc2…', created: 'Sep 2, 2026', lastUsed: '2 min ago', env: 'production' }, { id: 'k2', name: 'CI pipeline', prefix: 'demo_test_Q9x1…', created: 'Oct 14, 2026', lastUsed: 'Yesterday', env: 'staging' }]} />, wide: true },
  HttpMethodSelector: { render: () => <Stateful init="GET">{(v, set) => <A.HttpMethodSelector value={v} onValueChange={set} />}</Stateful> },
  EnvironmentSelector: { render: () => <Stateful init="staging">{(v, set) => <A.EnvironmentSelector envs={['production', 'staging', 'preview', 'development']} value={v} onValueChange={set} />}</Stateful> },
};
void [Bell, Search, Settings, Heart, Mail, Camera, Music, Cloud, Leaf, Truck, Bolt, people];
