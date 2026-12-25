/** Demos for presets: each renders the preset itself, so its fixed props are visible. */
import type { ReactNode } from 'react';
import * as A from '../src';
import { Bell, Home, Search, Settings, User, Heart, Inbox, Calendar, ChartBar, Folder, Sparkles, Download, Trash, Mail, Lock, Book, Code, Cloud, Camera, Music, CreditCard, Shield, Leaf, Truck, MapPin, Zap as Bolt } from '@tarunno/articon/react';
import { type Demo, S, I, W, ph, navItems, people, Stateful, Opener, wait, photo, TONE_URL } from './demo-kit';

const header = { brand: <b>Fieldhouse</b>, items: navItems.slice(2, 5), actions: <A.Button size="sm">Start free</A.Button> };
/** A small scrolling page so fixed, sticky and hide-on-scroll headers can be tried inside the frame. */
type PageKind = 'notes' | 'photos' | 'article';
const NOTES = [['Dec 18', 'Shared notebooks', 'A notebook can now belong to a whole team.'], ['Dec 11', 'Faster search', 'Results come back while you type, even in long notes.'], ['Dec 4', 'Comments on any line', 'Point at the exact sentence you mean.'], ['Nov 27', 'A print view', 'Notes print on plain paper without the menus.'], ['Nov 20', 'Calendar export', 'Dates in a note land in your calendar.'], ['Nov 13', 'Offline drafts', 'Write on the train; it syncs when you are back.']];
const PHOTOS = ['harbour', 'ridge', 'orchard', 'dunes', 'pines', 'lake'];
const ARTICLE = ['Most teams lose a decision twice: once when it is made in a call, and again when nobody can find why it was made.', 'We keep one page per decision. It says what we chose, what we turned down, and who to ask.', 'The page is short on purpose. If it needs more than a screen, it is two decisions.', 'Once a month we read the old pages out loud. About one in five gets changed.', 'Nothing here needs a tool. A shared folder works; this is just easier to search.'];
const pageBody = (kind: PageKind) => kind === 'notes'
  ? <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 14 }}>{NOTES.map(([d, t, x]) => <li key={t} style={{ display: 'grid', gridTemplateColumns: '64px 1fr', gap: 12 }}><span className="aui-muted aui-num">{d}</span><span><b>{t}</b><br /><span className="aui-muted">{x}</span></span></li>)}</ol>
  : kind === 'photos'
    ? <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 10 }}>{PHOTOS.map((p) => <figure key={p} style={{ margin: 0 }}><img src={photo(p)} alt="" style={{ display: 'block', width: '100%', aspectRatio: '3 / 2', objectFit: 'cover', borderRadius: 10 }} /><figcaption className="aui-muted" style={{ marginTop: 4, textTransform: 'capitalize' }}>{p}</figcaption></figure>)}</div>
    : <article style={{ maxWidth: 560 }}><h3 style={{ margin: '0 0 8px' }}>How we write things down</h3>{ARTICLE.map((t) => <p key={t} style={{ margin: '0 0 12px' }}>{t}</p>)}{ARTICLE.slice(0, 3).map((t) => <p key={t + 2} style={{ margin: '0 0 12px' }}>{t}</p>)}</article>;
/** A small scrolling page so fixed, sticky and hide-on-scroll headers can be tried inside the frame; each has its own page. */
const ScrollPage = ({ children, note, kind }: { children: ReactNode; note: string; kind: PageKind }) => <div tabIndex={0} role="region" aria-label="Scrollable page" style={{ position: 'relative', height: 300, overflow: 'auto', transform: 'translateZ(0)', borderRadius: 8, border: '1px solid var(--aui-c-border)' }}>{children}<div style={{ padding: '76px 16px 16px' }}><p className="aui-muted" style={{ marginTop: 0 }}>{note}</p>{pageBody(kind)}</div></div>;
/** A page's first screen under a header: words on one side, one big picture on the other. */
const HeroPage = ({ children }: { children: ReactNode }) => <div style={{ borderRadius: 8, border: '1px solid var(--aui-c-border)', overflow: 'hidden' }}>{children}<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20, alignItems: 'center', padding: 20 }}><div><h3 style={{ margin: '0 0 8px', fontSize: 28, lineHeight: 1.15 }}>Notes your whole team can find.</h3><p className="aui-muted" style={{ margin: '0 0 14px' }}>One page per decision, searchable by anyone on the team.</p><A.Button>Start free</A.Button></div><img src={photo('field-pack', 'product', 640, 400)} alt="" style={{ display: 'block', width: '100%', aspectRatio: '8 / 5', objectFit: 'cover', borderRadius: 12 }} /></div></div>;
const sections: A.SidebarProps['sections'] = [{ items: [{ label: 'Home', icon: Home, href: '#', current: true }, { label: 'Inbox', icon: Inbox, href: '#', badge: 4 }, { label: 'Calendar', icon: Calendar, href: '#' }] }, { label: 'Projects', items: [{ label: 'Reports', icon: ChartBar, href: '#' }, { label: 'Files', icon: Folder, href: '#' }] }];
type SidePage = 'inbox' | 'week' | 'reports' | 'files';
const SIDE_PAGES: Record<SidePage, ReactNode> = {
  inbox: <div><h3 style={{ margin: '0 0 10px' }}>Inbox</h3>{[['Mei Tanaka', 'Can you look at the brief before Friday?'], ['Corner Bakery', 'The December invoice is attached.'], ['Otto Lindqvist', 'Lunch on Thursday?'], ['Ines Duarte', 'Notes from the call are in the doc.']].map(([f, t]) => <p key={f} style={{ margin: '0 0 10px' }}><b>{f}</b><br /><span className="aui-muted">{t}</span></p>)}</div>,
  week: <div><h3 style={{ margin: '0 0 10px' }}>This week</h3>{[['Mon 9:00', 'Stand-up'], ['Tue 14:00', 'Budget review'], ['Wed 10:30', 'Site visit, Hill Street School'], ['Fri 16:00', 'Demo to the board']].map(([d, t]) => <p key={d} style={{ margin: '0 0 10px', display: 'grid', gridTemplateColumns: '84px 1fr', gap: 8 }}><span className="aui-num aui-muted">{d}</span><b>{t}</b></p>)}</div>,
  reports: <div style={{ color: 'var(--aui-c-brand-fg)' }}><h3 style={{ margin: '0 0 14px', color: 'inherit' }}>Reports</h3><div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>{[['Signups', '1,284'], ['Retention', '91%'], ['Open tickets', '37']].map(([k, v]) => <p key={k} style={{ margin: 0 }}><span style={{ fontSize: 13 }}>{k}</span><br /><b className="aui-num" style={{ fontSize: 32 }}>{v}</b></p>)}</div></div>,
  files: <div style={{ background: 'var(--aui-c-surface)', borderRadius: 12, padding: 16, boxShadow: '0 0 0 1px var(--aui-c-border)' }}><h3 style={{ margin: '0 0 10px' }}>Files</h3>{[['Q3 retention.pdf', '1.2 MB'], ['Cohorts.csv', '84 KB'], ['Board deck.key', '18 MB']].map(([f, z]) => <p key={f} style={{ margin: '0 0 8px', display: 'flex', justifyContent: 'space-between', gap: 12 }}><b>{f}</b><span className="aui-muted aui-num">{z}</span></p>)}</div>,
};
const SideFrame = ({ children, page, onColour }: { children: ReactNode; page: SidePage; onColour?: boolean }) => <div style={{ height: 360, display: 'flex', gap: onColour ? 12 : 0, background: onColour ? 'var(--aui-c-brand)' : 'var(--aui-c-surface-sunken)', padding: onColour ? 14 : 8, borderRadius: 8 }}>{children}<div style={{ flex: 1, minWidth: 0, padding: 16, overflow: 'hidden' }}>{SIDE_PAGES[page]}</div></div>;
const footer = { brand: <b>Fieldhouse</b>, tagline: 'Tools for teams who write things down.', groups: [{ title: 'Product', links: [{ label: 'Editor', href: '#' }, { label: 'Pricing', href: '#' }] }, { title: 'Company', links: [{ label: 'About', href: '#' }, { label: 'Careers', href: '#' }] }, { title: 'Help', links: [{ label: 'Docs', href: '#' }, { label: 'Contact', href: '#' }] }], legal: <A.LegalBar owner="Fieldhouse Ltd" links={[{ label: 'Privacy', href: '#' }]} /> };
const locales = [{ value: 'en', label: 'English', short: 'EN', lang: 'en' }, { value: 'pt', label: 'Português', short: 'PT', lang: 'pt' }, { value: 'ja', label: '日本語', short: 'JA', lang: 'ja' }];
const tabsBody = (label: string) => <><A.Tabs.List label={label}><A.Tabs.Trigger value="a">Overview</A.Tabs.Trigger><A.Tabs.Trigger value="b">Activity</A.Tabs.Trigger><A.Tabs.Trigger value="c">Settings</A.Tabs.Trigger></A.Tabs.List><A.Tabs.Panel value="a"><p className="aui-muted">Overview panel.</p></A.Tabs.Panel><A.Tabs.Panel value="b"><p>Activity panel.</p></A.Tabs.Panel><A.Tabs.Panel value="c"><p>Settings panel.</p></A.Tabs.Panel></>;
const btn = (P: (p: A.ButtonProps) => ReactNode, label: string, icon?: A.IconSource) => <I><P icon={icon}>{label}</P><P size="sm">{label}</P><P disabled>{label}</P></I>;
const quarters = ['Q1', 'Q2', 'Q3', 'Q4'];

export const DEMOS_PRESETS: Record<string, Demo> = {
  // navigation
  PromoBar: { render: () => <A.PromoBar>Free shipping on orders over $80</A.PromoBar>, wide: true },
  DismissibleNoticeBar: { render: () => <A.DismissibleNoticeBar tone="info" action={<a href="#">See what’s new</a>}>We’ve moved Reports into the sidebar.</A.DismissibleNoticeBar>, wide: true },
  TopNavbar: { render: () => <HeroPage><A.TopNavbar position="static" {...header} /></HeroPage>, wide: true },
  StickyNavbar: { render: () => <ScrollPage kind="notes" note="Scroll: the header sticks to the top."><A.StickyNavbar {...header} /></ScrollPage>, wide: true },
  FixedNavbar: { render: () => <ScrollPage kind="photos" note="The header is fixed; the pictures scroll under it."><A.FixedNavbar {...header} /></ScrollPage>, wide: true },
  HideOnScrollNavbar: { render: () => <ScrollPage kind="article" note="Scroll down to hide the header, up to bring it back."><A.HideOnScrollNavbar {...header} /></ScrollPage>, wide: true },
  CollapsibleSidebar: { render: () => <SideFrame page="inbox"><A.CollapsibleSidebar header={<b>Tallybrook</b>} sections={sections} /></SideFrame> },
  MiniSidebar: { render: () => <SideFrame page="week"><A.MiniSidebar sections={sections} /></SideFrame> },
  FloatingSidebar: { render: () => <SideFrame page="reports" onColour><A.FloatingSidebar header={<b>Tallybrook</b>} sections={sections} /></SideFrame> },
  InsetSidebar: { render: () => <SideFrame page="files"><A.InsetSidebar header={<b>Tallybrook</b>} sections={sections} /></SideFrame> },
  TreeNavigation: { render: () => <W max={300}><A.TreeNavigation label="Docs" defaultExpanded={['guides']} nodes={[{ id: 'guides', label: 'Guides', icon: Book, children: [{ id: 'g1', label: 'Install', href: '#' }, { id: 'g2', label: 'Theming', href: '#' }] }, { id: 'api', label: 'API reference', icon: Code, children: [{ id: 'a1', label: 'Components', href: '#' }] }]} /></W> },
  FloatingBottomBar: { render: () => <W max={420}><A.FloatingBottomBar position="static" items={[{ label: 'Today', icon: Sparkles, href: '#' }, { label: 'Plan', icon: Calendar, href: '#', current: true }, { label: 'Me', icon: User, href: '#' }]} /></W> },
  MobileToolbar: { render: () => <W max={360}><A.MobileToolbar label="Formatting">{['Bold', 'Italic', 'Underline', 'Link', 'Quote', 'List', 'Code', 'Image'].map((t) => <A.Button key={t} size="sm" variant="ghost" tone="neutral">{t}</A.Button>)}</A.MobileToolbar><p className="aui-muted">Scrolls sideways instead of wrapping.</p></W> },
  MobileOverflowMenu: { press: '', stage: 'phone', render: () => <A.MobileOverflowMenu items={[{ label: 'Share' }, { label: 'Duplicate' }, { type: 'separator' }, { label: 'Delete', tone: 'danger' }]} /> },
  PillTabs: { render: () => <A.PillTabs defaultValue="a">{tabsBody('Pill tabs')}</A.PillTabs> },
  UnderlineTabs: { render: () => <A.UnderlineTabs defaultValue="a">{tabsBody('Underline tabs')}</A.UnderlineTabs> },
  FooterNavigation: { render: () => <A.FooterNavigation groups={footer.groups} />, wide: true },
  LanguageSwitcher: { render: () => <Stateful init="en">{(v, set) => <A.LanguageSwitcher value={v} onValueChange={set} options={locales} />}</Stateful> },
  CurrencySwitcher: { render: () => <Stateful init="EUR">{(v, set) => <A.CurrencySwitcher value={v} onValueChange={set} options={[{ value: 'EUR', label: 'Euro (€)', short: '€ EUR' }, { value: 'USD', label: 'US dollar ($)', short: '$ USD' }, { value: 'JPY', label: 'Yen (¥)', short: '¥ JPY' }]} />}</Stateful> },
  RegionSwitcher: { render: () => <Stateful init="pt">{(v, set) => <A.RegionSwitcher value={v} onValueChange={set} options={[{ value: 'pt', label: 'Portugal' }, { value: 'br', label: 'Brasil' }, { value: 'ao', label: 'Angola' }]} />}</Stateful> },
  MegaFooter: { render: () => <A.MegaFooter {...footer} newsletter={<A.FooterNewsletter onSubscribe={() => wait(500)} />} />, wide: true },
  CommerceFooter: { render: () => <A.CommerceFooter {...footer} trust={<>{[['Lisbon', 'Rua das Flores 14', 'Open 9 to 19'], ['Porto', 'Rua de Cedofeita 80', 'Open 10 to 19'], ['Faro', 'Rua de Santo António 22', 'Open 10 to 18']].map(([c, a, h]) => <p key={c} style={{ margin: 0, display: 'grid', gridTemplateColumns: '28px 1fr', gap: '2px 10px' }}><MapPin size={22} aria-hidden="true" /><b>Fieldhouse {c}</b><span /><span className="aui-muted">{a} · {h}</span></p>)}</>} />, wide: true },
  MobileNavigationDrawer: { press: '', stage: 'phone', render: () => <Opener label="Menu">{(o, set) => <A.MobileNavigationDrawer open={o} onOpenChange={set} brand={<b>Fieldhouse</b>} items={navItems} />}</Opener> },
  // buttons
  PrimaryButton: { render: () => btn(A.PrimaryButton, 'Save changes') },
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
  AudioRecorder: { render: () => <Stateful init={null as string | null}>{(url, set) => <S><A.AudioRecorder onRecorded={(_, u) => set(u)} maxSeconds={60} />{url && <audio controls src={url} aria-label="Your recording" />}</S>}</Stateful> },
  VideoRecorder: { render: () => <Stateful init={null as string | null}>{(url, set) => <S><A.VideoRecorder onRecorded={(_, u) => set(u)} maxSeconds={30} />{url && <video controls src={url} aria-label="Your recording" style={{ maxWidth: 320 }} />}</S>}</Stateful> },
  InputPrefix: { render: () => <W max={320}><A.TextField label="Price" prefix="€" defaultValue="24.00" /><p className="aui-muted">TextField’s prefix renders an InputPrefix.</p></W> },
  InputSuffix: { render: () => <W max={320}><A.TextField label="Weight" suffix="kg" defaultValue="12.5" /></W> },
  GiftCardField: { render: () => <W max={420}><A.GiftCardField onApply={async (c) => { await wait(300); return c.length === 16 ? { ok: true } : { ok: false, message: 'Gift card numbers have 16 characters.' }; }} /></W> },
  ShippingAddressForm: { render: () => <Stateful init={{ country: 'PT' } as Record<string, string>}>{(v, set) => <W max={560}><A.ShippingAddressForm countries={[{ value: 'PT', label: 'Portugal' }, { value: 'US', label: 'United States' }]} value={v} onValueChange={set} /></W>}</Stateful> },
  BillingAddressForm: { render: () => <Stateful init={{ country: 'US' } as Record<string, string>}>{(v, set) => <W max={560}><A.BillingAddressForm countries={[{ value: 'US', label: 'United States' }, { value: 'PT', label: 'Portugal' }]} value={v} onValueChange={set} /></W>}</Stateful> },
  PaymentMethodPicker: { render: () => <W max={460}><A.PaymentMethodPicker defaultValue="card" options={[{ value: 'card', label: 'Card', description: 'Visa ending 4242', icon: CreditCard }, { value: 'bank', label: 'Bank transfer', description: '2–3 business days', icon: Book }, { value: 'wallet', label: 'Mobile wallet', icon: Sparkles }]} /></W> },
  RoleSelector: { render: () => <W max={460}><A.RoleSelector defaultValue="member" roles={[{ value: 'admin', label: 'Admin', description: 'Manage members, billing and settings' }, { value: 'member', label: 'Member', description: 'Create and edit projects' }, { value: 'guest', label: 'Guest', description: 'View and comment only' }]} /></W> },
  MagicLinkForm: { render: () => <W max={400}><A.MagicLinkForm onSubmit={() => wait(500)} /></W> },
  TwoFactorForm: { render: () => <W max={400}><A.TwoFactorForm destination="your authenticator app" onVerify={async (c) => c === '123456' || 'That code didn’t work. Try 123456.'} onResend={() => {}} /></W> },
  // surfaces
  InteractiveCard: { render: () => <W max={340}><A.InteractiveCard><A.Card.Header title={<A.Card.Link href="#">Spring survey</A.Card.Link>} subtitle="42 notes · 6 reports" /><A.Card.Body><p className="aui-muted">The whole card is one link.</p></A.Card.Body></A.InteractiveCard></W> },
  GlassCard: { render: () => <div style={{ position: 'relative', padding: 24, borderRadius: 12, overflow: 'hidden' }}><img src={photo('harbour-dusk', 'pano')} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} /><div style={{ position: 'relative', maxWidth: 320 }}><A.GlassCard><A.Card.Header title="Boarding pass" subtitle="Lisbon to Porto" /><A.Card.Body><p style={{ margin: 0 }}><b className="aui-num" style={{ fontSize: 28 }}>08:40</b> <span className="aui-muted">· Gate 12 · Seat 4A</span></p></A.Card.Body></A.GlassCard></div></div> },
  OutlinedCard: { render: () => <W max={320}><A.OutlinedCard><A.Card.Header title="Parcel NW-48213" subtitle="Out for delivery" /><A.Card.Body><p style={{ margin: 0 }}>Arrives <b>by 18:00</b> today. Someone at home needs to sign for it.</p></A.Card.Body><A.Card.Footer><A.Button size="sm" variant="outline" tone="neutral">Track parcel</A.Button></A.Card.Footer></A.OutlinedCard></W> },
  ElevatedCard: { render: () => <W max={320}><A.ElevatedCard><A.Card.Header title="Note from Mei" subtitle="2 h ago" /><A.Card.Body><p style={{ margin: 0, fontSize: 17 }}>Ask Corner Bakery about the March order before Friday.</p></A.Card.Body><A.Card.Footer><A.Button size="sm">Mark done</A.Button></A.Card.Footer></A.ElevatedCard></W> },
  InsetCard: { render: () => <W max={320}><A.InsetCard><A.Card.Header title="Receipt" subtitle="Corner Bakery, 24 Dec" /><A.Card.Body><dl style={{ margin: 0, display: 'grid', gridTemplateColumns: '1fr auto', gap: '6px 12px' }}><dt>Coffee beans 250 g</dt><dd className="aui-num" style={{ margin: 0 }}>$14.00</dd><dt>Almond croissant</dt><dd className="aui-num" style={{ margin: 0 }}>$3.50</dd><dt><b>Total</b></dt><dd className="aui-num" style={{ margin: 0 }}><b>$17.50</b></dd></dl></A.Card.Body></A.InsetCard></W> },
  HorizontalCard: { render: () => <W max={560}><A.HorizontalCard><A.Card.Media>{ph('hcard', '4 / 3', 'sun')}</A.Card.Media><div><A.Card.Header title="Ridge walk, 14 km" subtitle="Sat 8:00 · meet at the car park" /><A.Card.Body><p className="aui-muted">Bring water and a layer; the top is windy.</p></A.Card.Body></div></A.HorizontalCard></W> },
  HighlightCard: { render: () => <A.Grid min="220px" gap={4}><A.HighlightCard><A.Card.Header title="Your plan renews Jan 18" subtitle="Studio, $24 a month" /><A.Card.Body><p className="aui-muted">Nothing to do unless you want to change it.</p></A.Card.Body></A.HighlightCard><A.HighlightCard tone="success"><A.Card.Header title="Backup finished" subtitle="Today 03:12" /><A.Card.Body><p className="aui-muted">2,480 notes saved to the archive.</p></A.Card.Body></A.HighlightCard></A.Grid> },
  TestimonialSection: { render: () => <A.TestimonialSection title="What teams say" columns={2} items={[{ quote: 'We moved course planning out of six spreadsheets in a week.', name: 'Rafi Karim', role: 'Registrar', avatar: <A.Avatar name="Rafi Karim" /> }, { quote: 'The intake form finally works on patients’ phones.', name: 'Otto Lindqvist', role: 'Practice manager', avatar: <A.Avatar name="Otto Lindqvist" /> }]} />, wide: true },
  ArtifactPreview: { render: () => <W max={360}><A.ArtifactPreview title="Retention summary" kind="Document" preview={ph('artifact', '16 / 10', 'grid')} onOpen={() => {}} /></W> },
  // feedback
  CalloutCard: { render: () => <A.CalloutCard tone="info" title="Tip">Press / anywhere to search.</A.CalloutCard> },
  AlertBanner: { render: () => <A.AlertBanner tone="warning" title="Your trial ends in 3 days" actions={<A.Button size="sm" variant="outline" tone="neutral">Add payment method</A.Button>}>Add a payment method to keep your projects.</A.AlertBanner>, wide: true },
  InlineAlert: { render: () => <A.InlineAlert tone="danger" title="Couldn’t save" actions={<A.Button size="sm" variant="outline" tone="neutral">Try again</A.Button>}>Check your connection and try again.</A.InlineAlert> },
  PageAlert: { render: () => <A.PageAlert tone="success" title="Import complete" actions={<A.Button size="sm" variant="outline" tone="neutral">View contacts</A.Button>}>1,204 contacts were added.</A.PageAlert>, wide: true },
  RateLimitNotice: { render: () => <A.RateLimitNotice resetAt={new Date(Date.now() + 42 * 6e4)} /> },
  UndoSnackbar: { render: () => <Stateful init={false}>{(o, set) => <><A.Button variant="outline" tone="neutral" onClick={() => set(true)}>Archive message</A.Button><A.UndoSnackbar open={o} message="Message archived" onUndo={() => set(false)} onClose={() => set(false)} /></>}</Stateful> },
  StatusBadge: { render: () => <I>{(['active', 'inactive', 'pending', 'success', 'error', 'draft', 'info'] as const).map((s) => <A.StatusBadge key={s} status={s} />)}</I> },
  StatusPill: { render: () => <I>{(['active', 'pending', 'error'] as const).map((s) => <A.StatusPill key={s} status={s} />)}</I> },
  ErrorState: { render: () => <A.Card><A.ErrorState size="sm" title="Couldn’t load invoices" description="Check your connection and try again." actions={<A.RetryButton size="sm" />} /></A.Card> },
  SuccessState: { render: () => <A.Card><A.SuccessState size="sm" title="Payment sent" description="Corner Bakery will receive it within 2 business days." /></A.Card> },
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
  AlertDialog: { press: '', render: () => <Opener label="Leave without saving" icon={undefined}>{(o, set) => <A.AlertDialog open={o} onOpenChange={set} title="Discard your changes?" confirmLabel="Discard" cancelLabel="Keep editing" onConfirm={() => {}}>You’ll lose the edits made since 10:42.</A.AlertDialog>}</Opener> },
  RightDrawer: { press: '', render: () => <Opener label="Open details">{(o, set) => <A.RightDrawer open={o} onOpenChange={set} title="Invoice INV-2041"><A.KeyValueList items={[{ label: 'Client', value: 'Corner Bakery' }, { label: 'Amount', value: '$1,840.00' }, { label: 'Due', value: 'Dec 20' }]} /></A.RightDrawer>}</Opener> },
  LeftDrawer: { press: '', render: () => <Opener label="Open filters">{(o, set) => <A.LeftDrawer open={o} onOpenChange={set} title="Filters"><A.CheckboxGroup legend="Status" options={[{ value: 'open', label: 'Open' }, { value: 'paid', label: 'Paid' }]} /></A.LeftDrawer>}</Opener> },
  FullScreenDrawer: { press: '', stage: 'phone', render: () => <Opener label="Open editor">{(o, set) => <A.FullScreenDrawer open={o} onOpenChange={set} title="Edit report" footer={<A.Button onClick={() => set(false)}>Done</A.Button>}><A.Textarea label="Summary" rows={8} defaultValue="Retention improved to 91%." /></A.FullScreenDrawer>}</Opener> },
  PeekSheet: { press: '', stage: 'phone', render: () => <Opener label="Show route">{(o, set) => <A.PeekSheet open={o} onOpenChange={set} title="Route to Corner Bakery"><p>12 min by bus · 1.2 km</p><p className="aui-muted">Drag the handle up for step-by-step directions.</p></A.PeekSheet>}</Opener> },
  WelcomeDialog: { press: '', render: () => <Opener label="Show welcome">{(o, set) => <A.WelcomeDialog open={o} onOpenChange={set} title="Welcome to Fieldhouse"><p>Start by creating a project. You can invite your team at any time.</p></A.WelcomeDialog>}</Opener> },
  // charts
  StackedBarChart: { render: () => <A.StackedBarChart title="Signups by plan" labels={quarters} series={[{ id: 'f', label: 'Free', values: [320, 360, 410, 470] }, { id: 'p', label: 'Pro', values: [120, 140, 170, 190] }, { id: 't', label: 'Team', values: [30, 42, 55, 61] }]} />, wide: true },
  HorizontalBarChart: { render: () => <A.HorizontalBarChart title="Time to first report" labels={['Clinics', 'Universities', 'Retail', 'Nonprofits']} series={[{ id: 'd', label: 'Days', values: [3.2, 5.1, 2.4, 4.0] }]} format={(v) => `${v} d`} />, wide: true },
  AreaChart: { render: () => <A.AreaChart title="Storage used" labels={['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']} series={[{ id: 's', label: 'GB', values: [12, 18, 23, 31, 36, 42] }]} format={(v) => v + ' GB'} />, wide: true },
  PieChart: { render: () => <A.PieChart title="Traffic sources" data={[{ label: 'Search', value: 48 }, { label: 'Referral', value: 27 }, { label: 'Social', value: 15 }, { label: 'Direct', value: 10 }]} format={(v) => v + '%'} /> },
  BubbleChart: { render: () => <A.BubbleChart title="Projects by effort and impact" xLabel="Effort (weeks)" yLabel="Impact score" points={[{ x: 2, y: 7, r: 12, label: 'Offline drafts' }, { x: 6, y: 9, r: 20, label: 'SSO', group: 1 }, { x: 4, y: 4, r: 8, label: 'Themes', group: 2 }, { x: 8, y: 6, r: 16, label: 'Mobile app', group: 1 }]} />, wide: true },
  // content
  SplitHero: { render: () => <A.SplitHero kicker="For small clinics" title="Every booking on one calm page." lead="Patients pick a time; you see the whole day at a glance." actions={<><A.Button size="lg">Book a demo</A.Button><a href="#" className="aui-hero__link">See a sample day</a></>} media={<A.ScenePlaceholder scene="clinic" ratio="4 / 3" />} />, wide: true },
  CenteredHero: { render: () => <A.CenteredHero title="Run the whole meetup from one page." lead="Tickets, the seat map and the running order, in one place." actions={<><A.Button size="lg">Plan a meetup</A.Button><a href="#" className="aui-hero__link">Book a walkthrough</a></>} media={<A.ScenePlaceholder scene="people" ratio="16 / 7" />} />, wide: true },
  VideoHero: { render: () => <A.VideoHero title="See a survey come together" lead="From first transect to shared report." actions={<A.Button size="lg">Watch the tour</A.Button>} media={<img src={photo('video-hero')} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />} />, wide: true },
  ProductHero: { render: () => <A.ProductHero kicker="New" title="Trail shell jacket" lead="Waterproof, breathable, and light enough to forget it’s there." actions={<A.Button size="lg">Add to cart — $149</A.Button>} media={<img src={photo('jacket', 'product')} alt="Moss trail shell jacket" style={{ width: '100%', borderRadius: 12 }} />} />, wide: true },
  CardCarousel: { render: () => <A.CardCarousel label="Featured courses" slides={['Field methods', 'Data cleaning', 'Writing up', 'Interviews', 'Mapping'].map((t, i) => ({ id: t, content: <A.Card pad="sm"><A.ImagePlaceholder seed={t} ratio="16 / 10" motif={(['sun', 'grid', 'waves', 'shapes', 'sun'] as const)[i]} /><b>{t}</b></A.Card> }))} />, wide: true },
  // media
  MiniPlayer: { render: () => <W max={480}><A.MiniPlayer src={TONE_URL()} title="Episode 12: Quiet defaults" subtitle="Field Notes" artwork={ph('mini', '1', 'sun')} /></W> },
  PlaybackRateMenu: { render: () => <Stateful init={1}>{(r, set) => <I><A.PlaybackRateMenu rate={r} onRate={set} /><span className="aui-muted aui-num">{r}× speed</span></I>}</Stateful> },
  // social & AI
  MessageGroup: { render: () => <W max={480}><A.MessageGroup messages={[{ id: '1', author: 'Dayo Adebayo', time: '9:40', text: 'Morning! Site visit is confirmed.' }, { id: '2', author: 'Dayo Adebayo', time: '9:40', text: 'Bring the soil probes.' }, { id: '3', author: 'You', mine: true, time: '9:42', text: 'Will do — see you at 10.', status: 'read' }]} /></W> },
  ModelSelector: { render: () => <Stateful init="balanced">{(v, set) => <A.ModelSelector value={v} onValueChange={set} models={[{ value: 'fast', label: 'Fast', description: 'Quick answers' }, { value: 'balanced', label: 'Balanced' }, { value: 'deep', label: 'Thorough', description: 'Slower, more careful' }]} />}</Stateful> },
  ModeSelector: { render: () => <Stateful init="chat">{(v, set) => <A.ModeSelector value={v} onValueChange={set} modes={[{ value: 'chat', label: 'Chat' }, { value: 'write', label: 'Write' }, { value: 'research', label: 'Research' }]} />}</Stateful> },
  ReasoningLevelSelector: { render: () => <Stateful init="medium">{(v, set) => <A.ReasoningLevelSelector value={v} onValueChange={set} />}</Stateful> },
  // developer tools
  ApiKeyList: { render: () => <A.ApiKeyList onRevoke={() => {}} keys={[{ id: 'k1', name: 'Production server', prefix: 'demo_live_7Hc2…', created: 'Sep 2, 2026', lastUsed: '2 min ago', env: 'production' }, { id: 'k2', name: 'CI pipeline', prefix: 'demo_test_Q9x1…', created: 'Oct 14, 2026', lastUsed: 'Yesterday', env: 'staging' }]} />, wide: true },
  HttpMethodSelector: { render: () => <Stateful init="GET">{(v, set) => <A.HttpMethodSelector value={v} onValueChange={set} />}</Stateful> },
  EnvironmentSelector: { render: () => <Stateful init="staging">{(v, set) => <A.EnvironmentSelector envs={['production', 'staging', 'preview', 'development']} value={v} onValueChange={set} />}</Stateful> },
};
void [Bell, Search, Settings, Heart, Mail, Camera, Music, Cloud, Leaf, Truck, Bolt, people];
