// UI text named in specs.md S-01 prose that has no copy-table key yet ⟦ASK: copy_keys_missing⟧.
// English verbatim from S-01; moves into specs.md tables (and en.ts/bn.ts via gen-copy) when Hisan adds keys.
export const pending = {
  'shell.brand.by': 'by Tarunno', // S-01 Header @1440
  // Title templates (S-05 SEO line; S-36 table uses "·" instead of "|" ⟦ASK: seo_title_separator⟧, interim S-05).
  'seo.title.icon': '{displayName} animated icon — free SVG & React | ArtUI',
  'seo.title.page': '{title} | ArtUI',
  'shell.breadcrumb': 'Breadcrumb', // a11y label for breadcrumbs (S-05 layout names breadcrumbs; no key)
  'shell.lang.bn': 'Bangla', // v2 (PRESS-IT.md §6.1, §7): menu and footer link to /bn, in Latin letters; no header link
  'shell.logo': 'ArtUI home', // v2 header: the five-key logo link
  'shell.sound.on': 'Turn sound on', // v2 home hero's labelled sound key
  'shell.sound.off': 'Turn sound off',
  'shell.display.more': 'Display settings', // v2 phone menu: the folded row holding the Display controls
  'shell.menu.close': 'Close menu',
  'shell.lang.en': 'English', // the header/footer language link on Bangla pages
  'shell.menu': 'Menu', // header menu button label @390
  'shell.nav.label': 'Main', // a11y label of the main navigation
  'shell.search.allicons': 'See all {n} icons', // S-01 Search, exact
  'shell.search.pages': 'Pages', // S-01 Search group
  'shell.footer.library': 'Library', // S-01 Footer @1440 column titles
  'shell.footer.build': 'Build',
  'shell.footer.tarunno': 'Tarunno',
  'shell.footer.legal': 'Legal',
  'shell.footer.docs': 'Docs', // S-01 Footer link labels
  'shell.footer.cli': 'CLI',
  'shell.footer.changelog': 'Changelog',
  'shell.footer.github': 'GitHub repo',
  'shell.footer.hire': 'Hire the team',
  'shell.footer.about': 'About',
  'shell.footer.support': 'Support',
  'shell.footer.supporters': 'Supporters',
  'shell.footer.requests': 'Requests',
  'shell.footer.privacy': 'Privacy',
  'shell.footer.licence': 'Licence',
  // Phase 7 (S-07…S-16): UI text named in the specs' prose or layout lines with no copy-table key ⟦ASK: copy_keys_missing⟧.
  'comps.filters': 'Filters', // S-07 @390 "Filters" BottomSheet
  'comps.kind.label': 'Show', // a11y label of the kind SegmentedControl
  'comps.results': '{n} shown', // live result count
  'comps.categories': 'Categories', // category rail label
  'compcat.intro': '{count} {category}, each themed by one config and ready to copy, install or hand to your agent.', // S-09 prose
  'compcat.related': 'Related categories', // S-09 prose
  'comp.props.description': 'Description',
  'comp.props.fixed': 'Fixed by this preset: {value}',
  'comp.yes': 'Yes',
  'comp.no': 'No',
  'comp.notifications': 'Notifications',
  'comp.sound.silent': 'Plays no sound.',
  'comp.agent': 'Ask your agent: "Use the ArtUI component {Name} (get_component name={name})."', // S-08 install, exact
  'comp.agent.link': 'Set up your agent', // link to /agents
  'comp.install.agent': 'Agent',
  'comp.states.note': 'States this component supports:', // interim for the States playground ⟦ASK: component_states_playground⟧
  'comp.demo.frame': 'Live demo: {Name}', // iframe title
  'pal.empty': 'No {mode} palettes in this group.', // S-10 states, exact
  'pal.group.label': 'Group',
  'pal.mode.label': 'Mode',
  'pal.mode.all': 'All',
  'palgroup.h1': '{group} palettes', // S-12, exact
  'palgroup.intro': '{count} palettes in the {group} group, each with contrast numbers and ready-to-copy tokens.', // S-12, exact
  'pald.role': 'Role',
  'pald.pairing': 'Preview its pair',
  'pald.pairing.own': 'This palette',
  'pald.preview.frame': 'Preview of {name}',
  'palgroup.intro.bn': '{group} গ্রুপে {count}টি প্যালেট, প্রতিটির কনট্রাস্ট সংখ্যা আর কপি-রেডি টোকেনসহ।', // S-12, exact (Bangladesh group shows it first)
  'pal.groups': 'Palette groups',
  // Palette preview composition (S-11 "a fixed composition"): neutral sample UI text, not claims about ArtUI.
  'pald.sample.brand': 'Studio',
  'pald.sample.nav1': 'Work',
  'pald.sample.nav2': 'About',
  'pald.sample.nav3': 'Contact',
  'pald.sample.cta': 'Get started',
  'pald.sample.hero': 'A calm place to start',
  'pald.sample.lead': 'Every colour on this page comes from one palette.',
  'pald.sample.plan': 'Starter',
  'pald.sample.price': 'Free',
  'pald.sample.f1': 'One project',
  'pald.sample.f2': 'Email support',
  'pald.sample.f3': 'Community access',
  'pald.sample.field': 'Email address',
  'pald.sample.hint': 'We never share it.',
  'pald.sample.success': 'Saved',
  'pald.sample.warning': 'Check your details',
  'pald.sample.danger': 'Payment failed',
  'pald.sample.info': 'New version available',
  'pald.sample.table': 'Recent orders',
  'pald.sample.order': 'Order',
  'pald.sample.customer': 'Customer',
  'pald.sample.status': 'Status',
  'pald.sample.toast': 'Changes saved',
  'pald.sample.toast.body': 'Your profile is up to date.',
  'pald.hex': 'Hex',
  'pald.pair': 'Pair',
  'pald.ratio': 'Ratio',
  'pald.level': 'Level',
  'pald.contrast.text_on_bg': 'Text on background',
  'pald.contrast.muted_on_bg': 'Muted text on background',
  'pald.contrast.primary_on_bg': 'Primary on background',
  'pald.contrast.on_primary': 'Text on primary',
  'pald.large': 'large text only',
  'pald.export.css': 'CSS variables',
  'pald.export.tailwind': 'Tailwind v4 @theme',
  'pald.export.shadcn': 'shadcn variables',
  'pald.export.tokens': 'Design Tokens JSON',
  'pald.export.themeconfig': 'ArtUI ThemeConfig',
  'pald.export.json': 'Raw JSON',
  'lab.controls': 'Theme controls', // S-16 @390 BottomSheet title / panel label
  'lab.frame': 'Component sheet preview', // iframe title
  'lab.export': 'Export', // S-16 bottom bar group label
  'lab.site.body': 'Your theme now styles this site. Open any page to see it; "Back to the ArtUI theme" undoes it.', // S-16 "This site" target, interim ⟦ASK: copy_keys_missing⟧
  'seo.title.component': '{Name} — React component · ArtUI', // S-36 table
  'seo.title.compcat': '{category} — React components · ArtUI', // S-36 table
  'seo.title.palette': '{name} colour palette — CSS, Tailwind & tokens · ArtUI', // S-36 table
  'seo.desc.component': '{description} Accessible, themeable, with copy-paste source and shadcn install.', // S-36 table
  'seo.desc.compcat': '{count} accessible {category} for React, themed by one config. Copy, install or use via MCP.', // S-36 table
  'seo.desc.palette': '{vibe}. {mode} palette for {bestFor}. Contrast {ratio}:1. Copy as CSS, Tailwind or JSON.', // S-36 table
  // Phase 4 (S-03…S-05): UI text the specs name without a copy-table key ⟦ASK: copy_keys_missing⟧.
  'icons.categories': 'Categories', // S-03 rail label
  'icons.variant.outline': 'Outline', // S-03 Variant SegmentedControl options (Articon variant names)
  'icons.variant.solid': 'Solid',
  'icons.variant.duotone': 'Duotone',
  'icons.variant.tonal': 'Tonal',
  'icons.variant.glass': 'Glass',
  'icons.colour.custom': 'Custom', // S-03 "Colour picker: Theme / custom hex"
  'icons.colour.pick': 'Custom colour',
  'icon.copy.formats': 'Code formats', // S-05 Copy tabs label
  'icon.copy.vue.note': "Register the element once with import '@tarunno/articon/element', and tell Vue that articon-icon is a custom element.", // S-05 "a one-line note"
  'icon.copies': '{n} copies', // live copy count (S-39)
  'icon.preview': 'Preview', // S-05 controls group label
  'icon.tags': 'Tags',
  // S-04 H1/intro need a short category name; Articon's titles are sentences ⟦ASK: icon_category_names⟧.
  'iconcat.name.universal': 'Universal',
  'iconcat.name.accounts': 'Accounts & profiles',
  'iconcat.name.communication': 'Communication',
  'iconcat.name.ecommerce': 'E-commerce',
  'iconcat.name.saas-dashboards': 'SaaS & dashboard',
  'iconcat.name.content-cms': 'Content & CMS',
  'iconcat.name.search-maps': 'Search & maps',
  'iconcat.name.education': 'Education',
  'iconcat.name.medical': 'Medical',
  'iconcat.name.food': 'Food & restaurant',
  'iconcat.name.real-estate': 'Real estate',
  'iconcat.name.travel': 'Travel',
  'iconcat.name.social': 'Social',
  'iconcat.name.jobs-hr': 'Jobs & HR',
  'iconcat.name.finance': 'Finance',
  'iconcat.name.technology': 'Technology',
  'iconcat.name.ai-automation': 'AI & automation',
  'iconcat.name.creative': 'Creative',
  'iconcat.name.security': 'Security',
  'iconcat.name.events': 'Events',
  'iconcat.name.charity': 'Charity',
  'iconcat.name.gaming': 'Gaming',
  'iconcat.name.mobile-app': 'Mobile app',
  'iconcat.name.bangladesh': 'Bangladesh & South Asia', // specs.md S-00 counts line
  'iconcat.empty': 'No icons in this category yet.', // S-04 empty state for `bangladesh` until the BD pack lands ⟦ASK: bd_category_empty⟧
  'seo.title.iconcat': '{category} icons — free animated SVG · ArtUI', // S-36 table
  'seo.desc.iconcat': '{count} free animated {category} icons for React and HTML, with SVG downloads and agent-ready code.', // S-36 table
  'seo.desc.icon': '{description} Free SVG, React and agent-ready code in 5 variants.', // S-36 table
  // Phase 8 (S-17 /agents, S-18 docs): UI text named in the layout lines with no copy-table key ⟦ASK: copy_keys_missing⟧.
  'agents.tabs': 'Your client', // label of the client Tabs / Select (S-17)
  'agents.code.terminal': 'Terminal', // code block titles
  'agents.code.transport': 'Streamable HTTP', // endpoint card: the transport (S-32)
  'agents.code.remote': 'Remote server',
  'agents.code.stdio': 'Local server (stdio)',
  'agents.step.run': 'Run this in a terminal:', // S-17 "steps (≤ 3)"
  'agents.step.config': 'Or add it to the config file:',
  'agents.step.cursorJson': 'Paste this into your Cursor mcp.json:', // Cursor tab until the deeplink is click-tested (S-17)
  'agents.step.plugin': 'Want the skill too? Install the plugin below.',
  'agents.step.other': 'Add one of these to your client’s MCP settings. Remote needs nothing installed; local works offline after one run.',
  'agents.step.local': 'Runs on your computer with a copy of the registry. Add it to your client with one of these:',
  'agents.tools.inputs': 'Inputs', // S-17 tools list: "input names"
  'agents.tools.example': 'Example call', // S-17 tools list: "example call"
  'agents.plugin.body': 'Adds the MCP server and a skill that tells Claude Code when to use ArtUI and which tools to call first. Run these in Claude Code:',
  'agents.llms.body': 'Plain-text summaries of ArtUI for agents and search tools:', // S-17 "llms.txt links"
  'docs.nav': 'Docs pages', // S-18 left nav label / @390 Select label
  'docs.intro': 'How to use ArtUI: icons, components, theming, palettes, templates, the MCP server and the CLI.', // /docs index
  'docs.code.copy': 'Copy', // S-18 "Code blocks with Copy"
  'docs.code.copied': 'Copied',
  // Phase 8 (S-06): /draw text the spec names without a key ⟦ASK: copy_keys_missing⟧.
  'draw.live': '{n} matches, top: {name}', // S-06 Accessibility: the live announcement, exact
  'draw.tools': 'Drawing tools', // toolbar a11y label
  'draw.stroke.label': 'Stroke width', // the Thin/Bold SegmentedControl's a11y label
  // Phase 11 (S-20 support): text the layout lines or states name with no copy-table key ⟦ASK: copy_keys_missing⟧.
  'support.tabs': 'Ways to support', // a11y label of the three tabs
  'support.card.pack': 'a supporter wallpaper and icon-badge pack, and your name on the supporters wall if you want', // interim ⟦ASK: supporter_pack⟧
  'support.card.refund': 'Digital product; refunds follow Gumroad’s policy.', // MONEY.md §2.1 interim ⟦ASK: refund_wording⟧
  'support.card.pending': 'The card option is being set up. Please check back soon.', // empty gumroad.url
  'support.bkash.pending': 'The bKash number is being added. Please check back soon.', // empty bkash.number
  'support.bkash.qr': 'bKash QR code',
  'support.crypto.payid.qr': 'QR code for this Binance Pay ID',
  'support.crypto.copy.payid': 'Copy Pay ID',
  'support.crypto.copy.address': 'Copy address',
  'support.crypto.copy.memo': 'Copy memo / tag',
  'support.other.contribute': 'Contribute an icon or a fix', // S-20 "Other ways to help": contribute
  // Phase 11 (S-23, S-24, S-25): text the layout lines name with no copy-table key ⟦ASK: copy_keys_missing⟧.
  'forms.choose': 'Choose…', // placeholder of an optional Select
  'support.gift.refund': 'Donations are gifts and are not refundable.', // ⟦ASK: refund_wording⟧ interim, crypto and bKash
  'forms.close': 'Close', // after a request or a supporter name is sent
  'list.more': 'Show more', // next page of requests or supporters
  'hire.svc.title': 'What we do', // heading over the three service cards
  'hire.proof.title': 'Our work',
  'hire.proof.templates': 'See the templates',
  'hire.faq.title': 'Questions', // heading over the FAQ
  'req.tabs': 'Sort requests', // a11y label of Top · New · Done
  'req.exists': 'We already have something similar: {title}. Take a look?', // S-24 hint when the match is a shipped icon or component
  // Phase 11 (S-01, S-26, S-27): text the specs name or describe without a key ⟦ASK: copy_keys_missing⟧.
  'shell.more': 'More', // the header menu that takes links that don't fit
  'shell.more.menu': 'More pages',
  'shell.current': 'Current page',
  'legal.about.intro': 'Who makes ArtUI, why it is free, and how it is made.',
  'legal.privacy.what': 'What',
  'legal.privacy.why': 'Why',
  'legal.privacy.keep': 'How long',
  'legal.license.intro': 'Everything in ArtUI is free to use, change and sell with, in personal and paid work. No attribution required, appreciated.',
  'legal.license.icons': 'Icons (Articon), with their SVGs, motion and sounds: MIT.',
  'legal.license.components': 'Components, templates, the command line tool and the MCP server: MIT.',
  'legal.license.palettes': 'Palettes: MIT.', // interim ⟦ASK: palettes_licence⟧
  'legal.license.fonts': 'The fonts this site uses belong to their makers and are under the SIL Open Font License.',
  'legal.license.mit': 'The MIT licence',
  'legal.license.third': 'Other people’s work we use',
  'legal.license.marks': 'Trademarks',
  'legal.license.pay': 'bKash and Binance are trademarks of their owners; we only name them to show how to pay.', // S-27, exact
  'legal.license.repo': 'This licence file on GitHub',
  'log.h1': 'Changelog', // S-26, exact (the H1 and intro stand in the page spec, without keys)
  'log.intro': 'What changed in ArtUI, Articon and the palettes, newest first.',
  'log.site': 'Site', // the chip of apps/web/CHANGELOG.md entries
  'log.release': 'Release on GitHub',
  'log.more': '{n} more changes on GitHub',
  'log.rss': 'Follow with RSS',
  'err.home': 'Home', // S-29 links
  // S-28 /admin: the labels its table leaves out (English only)
  'admin.h1': 'Admin',
  'admin.token.hint': 'Kept in this browser tab only, until you close it.',
  'admin.open': 'Open',
  'admin.signout': 'Forget token',
  'admin.tabs': 'Admin sections',
  'admin.tab.requests': 'Requests',
  'admin.tab.supporters': 'Supporters',
  'admin.tab.leads': 'Leads',
  'admin.tab.sketches': 'Sketches',
  'admin.tab.counters': 'Counters',
  'admin.tab.health': 'Health',
  'admin.cancel': 'Cancel',
  'admin.refresh': 'Refresh',
  'admin.status.pending': 'Waiting',
  'admin.status.approved': 'Approved',
  'admin.done.link': 'Link (optional)',
  'admin.done.link.hint': 'A page on this site, like /icons/bell.',
  'admin.proof': 'Payment hint',
  'admin.wall.on': 'On the wall',
  'admin.wall.off': 'Take down',
  'admin.channel.card': 'Card',
  'admin.channel.crypto': 'Crypto',
  'admin.channel.bkash': 'bKash',
  'admin.lead.new': 'New',
  'admin.lead.replied': 'Replied',
  'admin.lead.notemailed': 'No e-mail alert sent',
  'admin.sketches': '{n} sketches stored.',
  'admin.sketches.more': 'More than {n} sketches stored.',
  'admin.sketches.delete': 'Delete all sketches',
  'admin.sketches.gone': 'Deleting every sketch now. Large sets take a minute.',
  'admin.counters.item': 'Top 20 by copies, last 7 days',
  'admin.counters.copies': 'Copies',
  'admin.counters.partial': 'A busy day had more rows than one read allows, so these counts are too low.',
  'admin.health.convex': 'Convex answered at',
  'admin.health.registry': 'Library version on this site',
  'admin.health.email': 'E-mail alerts for new leads',
  'admin.health.turnstile': 'Bot check (Turnstile) secret',
  'admin.health.mcp': 'MCP usage counts',
  'admin.health.refused': 'Refused in the last 24 hours',
  'admin.health.yes': 'Set up',
  'admin.health.no': 'Not set up',
  'admin.health.none': 'None',
  // S-21 /bn
  'bn.lowdata.close': 'Got it',
  'bn.demo.label': 'Type an amount in taka',
  'bn.part.phone': 'Phone number',
  'bn.part.address': 'Address by division and district',
  'bn.part.zone': 'Delivery zone',
  'bn.part.wallet': 'Mobile wallet',
  'bn.part.cod': 'Cash on delivery notice',
  'bn.part.checkout': 'Whole checkout form',
  'bn.icons.shop': 'Icons for your shop', // in place of bn.icons.title while there is no Bangladesh icon pack
  'bn.tpl.bd-cod-storefront': 'Online shop with cash on delivery',
  'bn.tpl.coaching-centre': 'Coaching centre',
  'bn.end': 'Where next',
  'seo.title.bn': 'ArtUI — Bangla UI components, icons and templates', // S-36 table
  'seo.desc.bn': 'Hand-animated icons, Bangla-ready components, taka formatting and cash-on-delivery checkout, free for everyone.',
  // S-22 /bn/guide
  'guide.s1.title': 'Install Node.js',
  'guide.s1.check': 'Then open a new terminal and run this. If it prints v20 or higher, you are ready.',
  'guide.s2.body': 'Run this once in your terminal. There is no key and no sign-up.',
  'guide.s2.check': 'Check that "artui" is in the list:',
  'guide.s3.body': 'In your project folder, make a file called .cursor/mcp.json and paste this into it. If the file already has other servers, add only the "artui" part.',
  'guide.s3.after': 'Then restart Cursor. ArtUI appears in the MCP section of its settings.',
  'guide.s4.body': 'Write this to your agent. It should answer with the code of a bell icon.',
  'guide.s4.more': 'Then try these:',
  'guide.s5.body': 'This makes a full online shop with cash on delivery in a new folder.',
  'guide.fix.notfound': 'Node.js is not installed, or the terminal was open before you installed it. Do step 1, close the terminal and open it again.',
  'guide.fix.mcp.title': 'The MCP connection failed',
  'guide.fix.mcp': 'Check your internet connection and that the address is copied exactly. If it still fails, use the local server, which runs on your own computer:',
  'guide.fix.rate': 'Too many calls in one minute. Wait a minute, or use the local server above, which has no limit.',
  'guide.fix.npm': 'npm has no permission to install for the whole computer. You don’t need that: npx runs the tool without installing it.',
  'guide.fix.cursor.title': 'The Cursor button doesn’t open',
  'guide.fix.cursor': 'Paste the JSON yourself instead, as in this step:',
  // S-02 home
  'seo.title.home': 'ArtUI — free animated icons, UI components & templates', // S-36 table
  'seo.desc.home': 'Hand-animated icons, 650+ React components, 68 palettes and templates. Free forever, accessible, and ready for your AI agent over MCP.',
  'home.hero.icons': 'Sample icons', // S-02 aria-label
  'home.draw.error': 'Shapes couldn’t load. Check your connection and reload.', // draw.error.* without "search by text above", which this page has not got
  'home.draw.worker': 'Your browser blocked the matching engine.',
  'home.card.name': 'Everything here', // the story ends on this card, which states real facts only
  'home.card.period': 'forever',
  'home.card.icons': '{n} animated icons',
  'home.card.components': '{n} components',
  'home.card.palettes': '{n} palettes',
  'home.card.licence': 'MIT licence',
  'home.card.cta': 'Copy this card',
  'home.lab.palette': 'Palette',
  'home.lab.pack': 'Style pack',
  'home.stack.title': 'Order 1042', // Theme Lab teaser: sample interface text
  'home.stack.status': 'Paid',
  'home.stack.l1': 'Clay teapot',
  'home.stack.l2': 'Delivery',
  'home.stack.button': 'Send receipt',
  'home.stack.second': 'View order',
  'home.stack.field': 'Delivery note',
  'home.stack.value': 'Call before you come',
  'home.stack.note': 'Payment received',
  'home.bd.sub.nopack': 'Bangla fonts, taka formatting, BD phone and address fields, and cash-on-delivery checkout, all built in.', // home.bd.sub without the icon pack, which does not exist yet
  // Templates (S-13…S-15): names and labels the copy tables leave out ⟦ASK: copy_keys_missing⟧.
  'seo.title.template': '{name} template — free, built with ArtUI', // S-36 table
  'seo.desc.template': '{description} Start with one command for Astro, Next.js or Vite.', // S-36 table
  'tpl.count': '{n} templates',
  'tpl.filter': 'Filter templates',
  'tpl.empty.request': 'Request a template',
  'tpl.shot': '{name} on a desktop screen',
  'tpld.frame': '{name}, live preview',
  'tpld.device': 'Screen size',
  'tpld.target': 'Framework',
  'tpld.target.astro': 'Astro',
  'tpld.target.next': 'Next.js',
  'tpld.target.vite': 'Vite',
  'pald.templates': 'Templates it suits', // S-36 internal links: palette → templates recommending it
  'home.templates.pause': 'Pause',
  'home.templates.play': 'Play',
  'lab.template': 'Template', // S-16: the Select beside the Template target
  // PRESS-IT.md §7: the /bn/guide section that holds the Bangla code samples (shown only in Bangla).
  'guide.s5.bangla': 'The shop opens in English. To show it in Bangla, write this line in src/App.tsx like this:',
  'guide.bangla.title': 'Bangla in your own code',
  'guide.bangla.search': 'Icon search works with Bangla words too:',
  'guide.bangla.money': 'Taka and numbers the Bangladeshi way, in Bangla digits:',
  'guide.bangla.renders': 'That renders {amount}.',
} as const;
