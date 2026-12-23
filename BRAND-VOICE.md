# BRAND-VOICE.md — ArtUI copy deck (English + Bangla)
**Generated from the `| key | en | bn |` tables in `specs.md`** by `scripts/gen-brand-voice.mjs` (Phase 1 ports this Python prototype). `apps/web/src/i18n/en.ts` and `bn.ts` are generated from the same tables, so a change is made **once, in specs.md**, then regenerated. CI fails if `en.ts`/`bn.ts` and this file disagree with specs.md.
**Bangla status:** every Bangla string here is a draft by the spec team. Hisan (or a reviewer he names) proofreads all of it before launch ⟦ASK: bangla_proofread⟧ — launch blocker for `/bn*` pages only.
**Markers:** `{name}` = filled at runtime. ⟦MEASURE: key⟧ = never shown until measured; the copy rule in S-02 picks the `.unmeasured` variant until then.

---

## 1. Voice
- **Who speaks:** Hisan and the Tarunno team, first person plural for the product ("we"), first person singular only in the support band ("refill my tokens").
- **Tone:** plain, warm, a little dry. Confident about what is real; silent about what isn't measured. Short sentences. No hype words ("revolutionary", "game-changing", "10x", "magic").
- **Honesty rules:** no invented numbers, users, logos, testimonials or ratings (§9). Counts come from `meta.json` at build. Benchmark numbers appear only when `benchmark.json.status = "measured"`.
- **Agents:** we say "your AI agent" or name the client (Claude Code, Cursor, Codex) in text. We never imply partnership; the footer says we're not affiliated.
- **Bangla:** natural spoken-standard Bangla (চলিত), not literal translation; English tech terms stay in Latin script where Bangladeshi developers use them (MCP, React, component, CLI); prices in ৳ with Bangla numerals on `/bn`.
- **Buttons:** verb first, ≤ 3 words where possible ("Copy SVG", "Add to my AI agent", "Refill my tokens").
- **Errors:** say what happened and what to do next, never blame the user, never show a stack trace.

## 2. Fixed lines (from the brief §4.3, final)
| key | en | bn |
|---|---|---|
| brand.tagline | Handcrafted icons, UI, palettes and templates — animated, accessible, free forever, and ready for your AI agent. | হাতে বানানো আইকন, UI, প্যালেট আর টেমপ্লেট — অ্যানিমেটেড, অ্যাক্সেসিবল, চিরকাল ফ্রি, আর আপনার AI এজেন্টের জন্য তৈরি। |
| brand.h1 | Your AI can build this. We already did. | আপনার AI এটা বানাতে পারে। আমরা আগেই বানিয়ে রেখেছি। |
| brand.h1.alt | Handcrafted once. Free forever. One command away. | একবার হাতে বানানো। চিরকাল ফ্রি। এক কমান্ড দূরে। |
| brand.support.button | Refill my tokens | আমার টোকেন রিফিল করুন |
| brand.support.sub | (a.k.a. buy me a Claude — every new icon here was paid for in tokens.) | (মানে, আমাকে একটা Claude কিনে দিন — এখানকার প্রতিটি নতুন আইকন টোকেন খরচ করে বানানো।) |
| brand.support.tea | Buy me some tokens for the price of a cup of tea — new icons stay free for everyone. | এক কাপ চায়ের দামে আমাকে কিছু টোকেন কিনে দিন — নতুন আইকন সবার জন্য ফ্রি থাকবে। |
| brand.disclaimer | Not affiliated with Anthropic, OpenAI, Cursor or any agent vendor. | Anthropic, OpenAI, Cursor বা কোনো এজেন্ট কোম্পানির সাথে আমাদের কোনো সম্পর্ক নেই। |
| brand.bd | Made in Bangladesh, for every screen in the world. | বাংলাদেশে তৈরি, পৃথিবীর প্রতিটি স্ক্রিনের জন্য। |
The Bangla tea line and BD line are Hisan's own words `[FACT §4.3]`; the other Bangla lines are drafts. "Buy me a Claude" stays a sub-line only — never a button, heading or logo (LEGAL-CHECKLIST §3).

## 2b. v2 lines ("Press it", 22 Dec 2026, `PRESS-IT.md` §6, §7)
These replace the v1 home copy (S-02 story, Bangladesh band, tea line, "Refill my tokens" band). The S-02 copy tables here and in `specs.md` carry them (Home phase, 23 Dec 2026).
| Where | en |
|---|---|
| Home H1 (never changes) | Press it. |
| Home hero line | {iconCount} icons that move and make sounds. 650+ components. Free forever. (counts from `meta.json`) |
| Hero keys | Press me · See the icons · Send this to my computer · Turn sound on |
| Home section 2 | Looks like yours. · All 68 |
| Home section 3 | Draw something terrible. · Draw your own |
| Home section 4 | Every icon has a sound. · Turn sound on? |
| Home section 6 | Tell your AI agent. · Handcrafted once. Free forever. One command away. |
| Draw dare | Draw a {word}. Badly. |
| Draw snap | Get this icon · Draw another · Share my drawing · I drew this. · ArtUI found this. |
| Icons search | Search {iconCount} icons |
| Language link (menu, footer) | Bangla |
**Rules.** "Handcrafted" is fine for the icons. The film line "Not generated" is never used on the site, because `/about` says AI coding agents help write the code. **No Bangla letters or digits on any page outside `/bn`**; ৳ only where a price really is in taka (`/support`, the taka budget on `/hire`). The Bangla tea line and the Bangladesh band appear on `/bn` only. New Bangla lines written for v2 pages are marked for Hisan to proofread.

## 3. The no-number fallback (benchmark rule, §4.3)
- Until `/benchmark` is measured, the hero uses `home.hero.sub.unmeasured`; `/benchmark` shows `bench.pending`; the tokens-saved line is hidden (S-39).
- If the benchmark is cut (C-05), the hero H1 becomes `home.hero.h1.alt` (PX-053) and no section mentions time or cost.
- When measured: the numbers are filled from `benchmark.json` at build, with the date and model in the linked page — never typed into copy by hand.

## 4. Money copy rules
- Crypto tab: the exact network name in the heading, the warning before the address, "network fees apply", memo when required, QR from the same string; first and last 6 characters bold. Addresses come only from `support.ts`, typed by Hisan.
- bKash tab: "Send Money" only; anti-scam line always visible (`support.bkash.scam`).
- Never promise perks, tax receipts or refunds that aren't set up (refund wording ⟦ASK: refund_wording⟧).

---
## 5. Copy tables by page and system section

### S-00 Conventions (apply to every page)
| key | en | bn |
|---|---|---|
| common.skip | Skip to content | মূল অংশে যান |
| common.copy.done | Copied | কপি হয়েছে |
| common.copy.fail | Couldn't copy. The text is selected — press Ctrl+C or ⌘C. | কপি করা যায়নি। লেখাটি সিলেক্ট করা আছে — Ctrl+C বা ⌘C চাপুন। |
| common.offline.banner | You're offline. Everything you've opened still works; live counts and forms will wait. | আপনি অফলাইনে আছেন। যা খুলেছেন সব চলবে; লাইভ সংখ্যা আর ফর্ম অপেক্ষা করবে। |
| common.retry | Try again | আবার চেষ্টা করুন |
| common.loading | Loading… | লোড হচ্ছে… |
| common.live.unavailable | Live numbers are resting right now. Everything else works. | লাইভ সংখ্যা এখন বিশ্রামে আছে। বাকি সব চলছে। |
| common.disclaimer.vendors | Not affiliated with Anthropic, OpenAI, Cursor or any agent vendor. Product names are trademarks of their owners. | Anthropic, OpenAI, Cursor বা কোনো এজেন্ট কোম্পানির সঙ্গে আমাদের সম্পর্ক নেই। পণ্যের নাম তাদের মালিকদের ট্রেডমার্ক। |
| common.made_in_bd | Made in Bangladesh, for every screen in the world. | বাংলাদেশে তৈরি, পৃথিবীর প্রতিটি স্ক্রিনের জন্য। |
| forms.offline | You're offline. We kept what you typed — send it when you're back. | আপনি অফলাইনে। আপনার লেখা রাখা আছে — নেট ফিরলে পাঠান। |
| forms.sending | Sending… | পাঠানো হচ্ছে… |
| forms.turnstile.fail | We couldn't confirm you're human. Reload the check and try again. | আপনি মানুষ কিনা নিশ্চিত করা যায়নি। যাচাইটি আবার চালিয়ে চেষ্টা করুন। |
| forms.ratelimited | That's a lot in a short time. Please wait a minute and try again. | খুব অল্প সময়ে অনেকবার হয়েছে। এক মিনিট পর আবার চেষ্টা করুন। |
| forms.server | Something went wrong on our side. Your text is still here — try again in a moment. | আমাদের দিকে সমস্যা হয়েছে। আপনার লেখা রাখা আছে — একটু পরে আবার চেষ্টা করুন। |

### S-01 Global shell (header, footer, preferences, search, transitions)
| key | en | bn |
|---|---|---|
| shell.nav.icons | Icons | আইকন |
| shell.nav.draw | Draw | এঁকে খুঁজুন |
| shell.nav.components | Components | কম্পোনেন্ট |
| shell.nav.palettes | Palettes | প্যালেট |
| shell.nav.templates | Templates | টেমপ্লেট |
| shell.nav.themelab | Theme Lab | থিম ল্যাব |
| shell.nav.agents | For agents | এজেন্টের জন্য |
| shell.cta.agent | Add to my agent | আমার এজেন্টে যোগ করুন |
| shell.search.button | Search | খুঁজুন |
| shell.search.placeholder | Search icons, components, palettes, templates… | আইকন, কম্পোনেন্ট, প্যালেট, টেমপ্লেট খুঁজুন… |
| shell.search.empty | Nothing matches "{q}". Try a simpler word, or draw it. | "{q}" এর সঙ্গে কিছু মেলেনি। সহজ শব্দ দিন, অথবা এঁকে দেখুন। |
| shell.search.empty.draw | Draw it instead | বরং এঁকে খুঁজুন |
| shell.search.error | Search couldn't load. Check your connection and try again. | সার্চ লোড হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন। |
| shell.display.title | Display | প্রদর্শন |
| shell.display.sound | Sound | শব্দ |
| shell.display.sound.hint | Off by default. Icons and controls make small sounds when you use them. | শুরুতে বন্ধ। চালু করলে আইকন আর বাটন ছোট শব্দ করে। |
| shell.display.volume | Volume | ভলিউম |
| shell.display.motion | Motion | অ্যানিমেশন |
| shell.display.motion.auto | Auto | স্বয়ংক্রিয় |
| shell.display.motion.reduce | Reduce | কমান |
| shell.display.theme | Theme | থিম |
| shell.display.theme.light | Light | লাইট |
| shell.display.theme.dark | Dark | ডার্ক |
| shell.display.theme.system | System | সিস্টেম |
| shell.display.lowdata | Low-data mode | কম ডেটা মোড |
| shell.display.lowdata.hint | Fewer animations and lighter fonts. On by default on Bangla pages. | কম অ্যানিমেশন, হালকা ফন্ট। বাংলা পাতায় শুরু থেকেই চালু। |
| shell.footer.version | Registry {registryVersion} · Articon {articonVersion} · ArtUI {artuiVersion} | রেজিস্ট্রি {registryVersion} · Articon {articonVersion} · ArtUI {artuiVersion} |

### S-02 Home `/`
| key | en | bn |
|---|---|---|
| home.hero.h1 | Press it. | চাপ দিন। |
| home.hero.line | {iconCount} icons that move and make sounds. 650+ components. Free forever. | {iconCount}টি আইকন, যেগুলো নড়ে আর শব্দ করে। ৬৫০+ কম্পোনেন্ট। চিরকাল ফ্রি। |
| home.press | Press me | আমাকে চাপুন |
| home.board.label | Icon keys | আইকনের কি |
| home.board.open | {name}: open its page | {name}: এর পাতা খুলুন |
| home.see | See the icons | আইকনগুলো দেখুন |
| home.send | Send this to my computer | এটা আমার কম্পিউটারে পাঠান |
| home.send.copied | Link copied. Paste it into a message to yourself. | লিংক কপি হয়েছে। নিজেকে একটা মেসেজে পেস্ট করে পাঠান। |
| home.send.fail | Couldn't copy. The address is {url} | কপি করা গেল না। ঠিকানা: {url} |
| home.browse | Browse components | কম্পোনেন্ট দেখুন |
| home.looks.title | Looks like yours. | আপনার মতো দেখতে। |
| home.looks.caption | A dashboard made only of ArtUI components. Press a palette to re-skin the whole page. | শুধু ArtUI কম্পোনেন্ট দিয়ে বানানো একটা ড্যাশবোর্ড। একটা প্যালেট চাপুন, পুরো পাতার রং বদলে যাবে। |
| home.looks.palettes | Palettes | প্যালেট |
| home.looks.site | ArtUI's own | ArtUI-এর নিজের |
| home.looks.all | All {n} | সব {n}টি |
| home.looks.live | Now showing {paletteName} | এখন দেখাচ্ছে {paletteName} |
| home.draw.title | Draw something terrible. | যা-তা কিছু আঁকুন। |
| home.draw.cta | Draw your own | নিজে আঁকুন |
| home.draw.sample | A rocket, drawn badly, snapping into the {name} icon | যেমন-তেমন করে আঁকা একটা রকেট, যা {name} আইকনে বদলে যায় |
| home.draw.again | Snap it again | আবার দেখুন |
| home.draw.sampleNote | Matches for a sample rocket. Draw on the pad to find yours. | একটা নমুনা রকেটের মিল। নিজেরটা খুঁজতে প্যাডে আঁকুন। |
| home.draw.yours | Matches for your drawing | আপনার আঁকার মিল |
| home.draw.error | Shapes couldn't load. Check your connection and reload. | আকারগুলো লোড হয়নি। ইন্টারনেট দেখে রিলোড করুন। |
| home.draw.worker | Your browser blocked the matching engine. | আপনার ব্রাউজার ম্যাচিং ইঞ্জিন চালাতে দেয়নি। |
| home.sound.title | Every icon has a sound. | প্রতিটি আইকনের নিজের শব্দ আছে। |
| home.sound.ask | Turn sound on? | শব্দ চালু করবেন? |
| home.sound.yes | Turn it on | চালু করুন |
| home.sound.no | Not now | এখন না |
| home.templates.title | Whole pages, ready to ship | পুরো পাতা, ব্যবহারের জন্য তৈরি |
| home.templates.cta | See all {n} templates | সব {n}টি টেমপ্লেট দেখুন |
| home.agent.title | Tell your AI agent. | আপনার AI এজেন্টকে বলুন। |
| home.agent.clients | Choose your agent | এজেন্ট বাছুন |
| home.agent.generic | Any MCP client | যেকোনো MCP ক্লায়েন্ট |
| home.agent.more | All install options | সব ইনস্টল অপশন |
| home.live.title | Real numbers, counted live | আসল সংখ্যা, লাইভ গোনা |
| home.live.copies | copies | কপি |
| home.live.installs | install commands copied | ইনস্টল কমান্ড কপি |
| home.live.mcp | MCP tool calls | MCP টুল কল |
| home.logo.label | ArtUI, one key per letter | ArtUI, প্রতিটি অক্ষর একটা কি |
| home.end | Handcrafted once. Free forever. One command away. | একবার হাতে বানানো। চিরকাল ফ্রি। মাত্র এক কমান্ড দূরে। |
| home.support | Support ArtUI | ArtUI-কে সমর্থন করুন |

### S-03 Icons index `/icons`
| key | en | bn |
|---|---|---|
| icons.h1 | Animated icons | অ্যানিমেটেড আইকন |
| icons.count | {n} hand-drawn icons in 5 variants. Press one to play it. | {n}টি হাতে আঁকা আইকন, ৫টি ভ্যারিয়েন্টে। চালাতে যেকোনোটি চাপুন। |
| icons.search.placeholder | Search {iconCount} icons | ইংরেজি বা বাংলায় আইকন খুঁজুন |
| icons.filters | Filters | ফিল্টার |
| icons.variant | Variant | ভ্যারিয়েন্ট |
| icons.size | Size | সাইজ |
| icons.stroke | Stroke | স্ট্রোক |
| icons.colour | Colour | রং |
| icons.colour.theme | Theme colour | থিমের রং |
| icons.animate | Animate on | কখন নড়বে |
| icons.animate.hover | Hover and focus | হোভার ও ফোকাসে |
| icons.animate.click | Click | ক্লিকে |
| icons.animate.off | Off | বন্ধ |
| icons.all | All icons | সব আইকন |
| icons.results | {n} results for "{q}" | "{q}" এর জন্য {n}টি ফল |
| icons.empty | No icon matches "{q}" yet. | "{q}" এর সঙ্গে মেলে এমন আইকন এখনো নেই। |
| icons.empty.draw | Try drawing it | এঁকে দেখুন |
| icons.empty.request | Request this icon | এই আইকনটি চান |
| icons.tile.copy | Copy React import | React ইমপোর্ট কপি করুন |
| icons.loved | Most loved | সবচেয়ে প্রিয় |
| icons.style | Style | স্টাইল |
| icons.style.title | Icon style | আইকনের স্টাইল |
| icons.style.done | Done | হয়ে গেছে |
| icons.seeall | See all {n} | সব {n}টি দেখুন |
| icons.seeall.label | See all {n} {category} icons | সব {n}টি {category} আইকন দেখুন |
| icons.jump | Jump to a category | কোনো ক্যাটাগরিতে যান |
| icons.sheet.open | Open page | পেজ খুলুন |
| icons.sheet.close | Close | বন্ধ করুন |
| icons.stroke.na | Stroke width applies to outline and duotone only. | স্ট্রোক শুধু আউটলাইন আর ডুয়োটোনে কাজ করে। |

### S-04 Icon category `/icons/category/[slug]` (24)
| key | en | bn |
|---|---|---|
| iconcat.h1 | {category} icons | {category} আইকন |
| iconcat.intro | {count} animated {category} icons, including {a}, {b} and {c}. Free for any project, with React, SVG and agent-ready code. | {count}টি অ্যানিমেটেড {category} আইকন, যেমন {a}, {b} আর {c}। যেকোনো প্রজেক্টে ফ্রি, React, SVG আর এজেন্ট-রেডি কোডসহ। |
| iconcat.related | Related categories | সম্পর্কিত ক্যাটাগরি |

### S-05 Icon detail `/icons/[name]` (617)
| key | en | bn |
|---|---|---|
| icon.play | Play animation | অ্যানিমেশন চালান |
| icon.sound.preview | Preview sound | শব্দ শুনুন |
| icon.sound.preview.hint | Plays once, even with Sound off. | Sound বন্ধ থাকলেও একবার বাজবে। |
| icon.copy.react | React | React |
| icon.copy.jsx | JSX | JSX |
| icon.copy.svg | SVG | SVG |
| icon.copy.html | HTML | HTML |
| icon.copy.vue | Vue | Vue |
| icon.copy.agent | Agent prompt | এজেন্ট প্রম্পট |
| icon.copy.button | Copy | কপি |
| icon.download.svg | Download SVG | SVG ডাউনলোড |
| icon.install | Install | ইনস্টল |
| icon.motion.title | Motion and sound | মোশন ও শব্দ |
| icon.motion.trigger | Trigger | কখন চলে |
| icon.motion.duration | Duration | সময় |
| icon.motion.parts | Moving parts | নড়ে যে অংশগুলো |
| icon.motion.voice | Sound voice | শব্দের ধরন |
| icon.motion.reduced | Reduced motion | রিডিউসড মোশনে |
| icon.motion.reduced.value | Shows the final pose instantly. | সঙ্গে সঙ্গে শেষ অবস্থা দেখায়। |
| icon.a11y.title | Accessibility | অ্যাক্সেসিবিলিটি |
| icon.a11y.body | Decorative by default (hidden from screen readers). Pass label="{suggestedLabel}" when the icon carries meaning on its own. | শুরুতে এটি সাজসজ্জা (স্ক্রিন রিডার এড়িয়ে যায়)। আইকন নিজেই অর্থ বহন করলে label="{suggestedLabel}" দিন। |
| icon.related | Related icons | সম্পর্কিত আইকন |
| icon.usedin | Used in templates | যে টেমপ্লেটে আছে |
| icon.variants | All variants | সব ভ্যারিয়েন্ট |
| icon.bn.keywords | Also found by: {keywordsBn} | এই শব্দেও পাবেন: {keywordsBn} |

### S-06 Draw to find `/draw`
| key | en | bn |
|---|---|---|
| draw.h1 | Draw an icon to find it | আইকন এঁকে খুঁজে নিন |
| draw.hint | Sketch roughly — a few lines are enough. Matches update while you draw. | মোটামুটি আঁকুন — কয়েকটা রেখাই যথেষ্ট। আঁকার সঙ্গে সঙ্গে মিল বদলাবে। |
| draw.canvas.label | Drawing area. Draw with mouse, finger or stylus. | আঁকার জায়গা। মাউস, আঙুল বা স্টাইলাস দিয়ে আঁকুন। |
| draw.undo | Undo | আগের ধাপে |
| draw.clear | Clear | মুছুন |
| draw.stroke.thin | Thin | পাতলা |
| draw.stroke.bold | Bold | মোটা |
| draw.text.label | Searching by text instead? | লিখে খুঁজবেন? |
| draw.results.title | Best matches | সবচেয়ে কাছের মিল |
| draw.results.match | {pct}% match | {pct}% মিল |
| draw.empty | Start drawing — your matches will appear here. | আঁকা শুরু করুন — মিলগুলো এখানে দেখাবে। |
| draw.weak | These are loose matches. Add a detail, or search by name. | মিলগুলো খুব কাছের নয়। আরেকটু আঁকুন, অথবা নাম দিয়ে খুঁজুন। |
| draw.none | None of these? | এগুলোর কোনোটা নয়? |
| draw.request | Request this icon | এই আইকনটি চান |
| draw.loading | Loading shapes… | আকারগুলো লোড হচ্ছে… |
| draw.error.features | Shapes couldn't load. Check your connection and reload — or search by text above. | আকারগুলো লোড হয়নি। ইন্টারনেট দেখে রিলোড করুন — অথবা ওপরে লিখে খুঁজুন। |
| draw.error.worker | Your browser blocked the matching engine. Search by text above instead. | আপনার ব্রাউজার ম্যাচিং ইঞ্জিন চালাতে দেয়নি। ওপরে লিখে খুঁজুন। |
| draw.offline.ready | Ready offline. Drawing works without internet now. | অফলাইনে তৈরি। এখন ইন্টারনেট ছাড়াও আঁকা চলবে। |
| draw.share.optin | Help improve matching: send this sketch to ArtUI (stored without your name) | ম্যাচিং উন্নত করতে সাহায্য করুন: আঁকাটি ArtUI-তে পাঠান (আপনার নাম ছাড়া রাখা হবে) |
| draw.share.send | Send sketch | আঁকাটি পাঠান |
| draw.share.done | Thanks — sketch received. | ধন্যবাদ — আঁকাটি পেয়েছি। |
| draw.share.empty | Draw something first, then send it. | আগে কিছু আঁকুন, তারপর পাঠান। |
| draw.dare | Draw a {word}. Badly. | একটা {word} আঁকুন। যেমন-তেমন করে। |
| draw.dare.an | Draw an {word}. Badly. | একটা {word} আঁকুন। যেমন-তেমন করে। |
| draw.dare.another | Another word | আরেকটা শব্দ |
| draw.best | Best match | সবচেয়ে কাছের মিল |
| draw.snap.get | Get this icon | আইকনটি নিন |
| draw.snap.again | Draw another | আরেকটা আঁকুন |
| draw.snap.share | Share my drawing | আমার আঁকা শেয়ার করুন |
| draw.snap.live | Found it: {name} | পাওয়া গেছে: {name} |
| draw.picture.title | Your picture | আপনার ছবি |
| draw.picture.drew | I drew this. | এটা আমি এঁকেছি। |
| draw.picture.found | ArtUI found this. | ArtUI এটা খুঁজে দিয়েছে। |
| draw.picture.alt | Your drawing next to the {name} icon ArtUI found | আপনার আঁকা, পাশে ArtUI-এর খুঁজে পাওয়া {name} আইকন |
| draw.picture.hold | Press and hold the picture to save it, or download it. | ছবিটি সেভ করতে চেপে ধরুন, অথবা ডাউনলোড করুন। |
| draw.picture.local | Made on your device. Nothing is uploaded. | ছবিটি আপনার ডিভাইসেই তৈরি। কিছুই আপলোড হয় না। |
| draw.picture.share | Share | শেয়ার |
| draw.picture.download | Download | ডাউনলোড |
| draw.more | Can't draw it? | আঁকতে পারছেন না? |
| draw.nojs | Drawing needs JavaScript. Every icon is also listed by name: | আঁকতে JavaScript লাগে। সব আইকন নাম ধরেও দেখা যায়: |
| draw.nojs.link | Browse the icons | আইকনগুলো দেখুন |
| draw.picture.close | Close | বন্ধ করুন |

### S-07 Components index `/components`
| key | en | bn |
|---|---|---|
| comps.h1 | UI components | UI কম্পোনেন্ট |
| comps.count | 650+ components, each themed by one config. Press one to open it. | ৬৫০+ কম্পোনেন্ট, প্রতিটি একটি কনফিগে থিম করা। যেকোনোটি চাপলে খুলবে। |
| comps.search.placeholder | Search components | কম্পোনেন্ট খুঁজুন |
| comps.tested.only | Only behaviour-tested | শুধু টেস্ট করা |
| comps.empty | No component called "{q}". Try a shorter word or a category. | "{q}" নামে কোনো কম্পোনেন্ট নেই। ছোট শব্দ বা ক্যাটাগরি দিয়ে চেষ্টা করুন। |
| comps.empty.request | Request this component | এই কম্পোনেন্টটি চান |
| comps.az | Every component, A to Z | সব কম্পোনেন্ট, A থেকে Z |
| comps.az.intro | Every component and preset by name. Each one opens its own page. | প্রতিটি কম্পোনেন্ট আর প্রিসেট, নাম ধরে। প্রতিটি নিজের পেজ খোলে। |
| comps.shelves | Groups | গ্রুপ |
| shelf.dashboards | Dashboards | ড্যাশবোর্ড |
| shelf.ai-and-chat | AI and chat | AI আর চ্যাট |
| shelf.shop-and-accounts | Shop and accounts | শপ আর অ্যাকাউন্ট |
| shelf.forms-and-buttons | Forms and buttons | ফর্ম আর বাটন |
| shelf.menus-and-pop-ups | Menus and pop-ups | মেনু আর পপ-আপ |
| shelf.content-and-media | Content and media | কনটেন্ট আর মিডিয়া |
| shelf.industry-packs | Industry packs | ইন্ডাস্ট্রি প্যাক |
| shelf.messages-and-layout | Messages and layout | মেসেজ আর লেআউট |
| comps.seeall | See all | সব দেখুন |
| comps.seeall.label | See all {shelf} components | {shelf}-এর সব কম্পোনেন্ট দেখুন |
| comps.variants | Variants of {Name} | {Name}-এর ভ্যারিয়েন্ট |
| comps.chips.more | +{n} | +{n} |
| comps.chips.more.label | {n} more variants of {Name} | {Name}-এর আরও {n}টি ভ্যারিয়েন্ট |
| comps.search.found | {n} found | {n}টি পাওয়া গেছে |
| comps.live.frame | The Dashboards shelf, live | ড্যাশবোর্ড তাক, লাইভ |

### S-08 Component detail `/components/[name]` (665 expected)
| key | en | bn |
|---|---|---|
| comp.demo | Live demo | লাইভ ডেমো |
| comp.install | Install | ইনস্টল |
| comp.install.package | Package | প্যাকেজ |
| comp.install.source | Copy source | সোর্স কপি |
| comp.install.source.download | Download files | ফাইল ডাউনলোড |
| comp.install.shadcn | shadcn | shadcn |
| comp.install.cli | CLI | CLI |
| comp.props | Props | প্রপস |
| comp.props.name | Name | নাম |
| comp.props.type | Type | টাইপ |
| comp.props.default | Default | ডিফল্ট |
| comp.props.required | Required | আবশ্যক |
| comp.anatomy | Anatomy | গঠন |
| comp.keyboard | Keyboard | কিবোর্ড |
| comp.aria | Screen readers | স্ক্রিন রিডার |
| comp.motion | Motion | মোশন |
| comp.motion.reduced | With reduced motion: {reducedBehaviour} | রিডিউসড মোশনে: {reducedBehaviour} |
| comp.sound | Sound | শব্দ |
| comp.sound.body | Uses the {cues} cue(s). Silent unless the user turns sound on. | {cues} শব্দ ব্যবহার করে। ব্যবহারকারী চালু না করলে চুপ থাকে। |
| comp.preset.of | Preset of {Base} | {Base}-এর প্রিসেট |
| comp.related | Related components | সম্পর্কিত কম্পোনেন্ট |
| comp.demo.error | This demo couldn't start. The code and docs below are still correct. | ডেমোটি চালু হয়নি। নিচের কোড আর ডক ঠিক আছে। |
| comp.docs.missing | Detailed props for this item are coming in a later release. The source and install commands work today. | এই আইটেমের বিস্তারিত প্রপস পরের রিলিজে আসবে। সোর্স আর ইনস্টল কমান্ড আজই কাজ করে। |
| comp.stage | Try it | চেষ্টা করুন |
| comp.stage.width | Width | প্রস্থ |
| comp.stage.phone | Phone | ফোন |
| comp.stage.desktop | Desktop | ডেস্কটপ |
| comp.variants | Variants | ভ্যারিয়েন্ট |
| comp.code.label | Install and import | ইনস্টল আর ইমপোর্ট |
| comp.code.copy | Copy | কপি |
| comp.css.smaller | Smaller bundle | ছোট বান্ডল |
| comp.css.smaller.body | Instead of the one stylesheet, import only the files this component uses: | একটি স্টাইলশিটের বদলে শুধু এই কম্পোনেন্টের ফাইলগুলো ইমপোর্ট করুন: |
| comp.more | Keyboard, screen readers, motion and sound | কিবোর্ড, স্ক্রিন রিডার, মোশন আর শব্দ |
| comp.tested.yes | Behaviour-tested: its keyboard and ARIA tests pass in CI. | বিহেভিয়ার-টেস্টেড: এর কিবোর্ড আর ARIA টেস্ট CI-তে পাস করে। |
| comp.tested.no | Not behaviour-tested yet: it renders, hydrates and passes axe, without its own keyboard and ARIA tests. | এখনো বিহেভিয়ার-টেস্ট করা হয়নি: এটি রেন্ডার হয়, হাইড্রেট হয় আর axe পাস করে, তবে নিজস্ব কিবোর্ড আর ARIA টেস্ট নেই। |
| comp.install.more | Other ways to install | অন্যভাবে ইনস্টল |

### S-10 Palettes index `/palettes`
| key | en | bn |
|---|---|---|
| pal.h1 | Colour palettes | রঙের প্যালেট |
| pal.intro | 68 tested palettes with contrast numbers, ready as CSS variables, Tailwind, shadcn tokens or JSON. | ৬৮টি পরীক্ষিত প্যালেট, কনট্রাস্ট সংখ্যাসহ — CSS ভ্যারিয়েবল, Tailwind, shadcn টোকেন বা JSON হিসেবে তৈরি। |
| pal.group.all | All | সব |
| pal.mode.light | Light | লাইট |
| pal.mode.dark | Dark | ডার্ক |
| pal.try | Try on this site | এই সাইটে দেখুন |
| pal.try.done | This site now uses {name}. | সাইটটি এখন {name} ব্যবহার করছে। |
| pal.try.label | Try on this site: {name} | এই সাইটে দেখুন: {name} |
| pal.bd.spotlight | Palettes from Bangladesh: rickshaw art, monsoon, jamdani and more. | বাংলাদেশের প্যালেট: রিকশা আর্ট, বর্ষা, জামদানি আর আরও অনেক। |
| pal.bestfor | Best for: {bestFor} | যেখানে মানায়: {bestFor} |

### S-11 Palette detail `/palettes/[slug]` (68)
| key | en | bn |
|---|---|---|
| pald.swatches | Colours | রং |
| pald.preview | Preview | প্রিভিউ |
| pald.contrast | Contrast | কনট্রাস্ট |
| pald.contrast.pass | Passes {level} | {level} পাস করে |
| pald.contrast.fail | Below AA for body text — use for large text or decoration only | বডি টেক্সটের জন্য AA-এর নিচে — শুধু বড় লেখা বা সাজে ব্যবহার করুন |
| pald.type | Type pairing | ফন্ট জুটি |
| pald.export | Use it | ব্যবহার করুন |
| pald.export.zip | Download all (.zip) | সব ডাউনলোড (.zip) |
| pald.themelab | Open in Theme Lab | থিম ল্যাবে খুলুন |
| pald.similar | Similar palettes | কাছাকাছি প্যালেট |
| pald.copy.hex | Copy {hex} | {hex} কপি করুন |

### S-13 Templates index `/templates`
| key | en | bn |
|---|---|---|
| tpl.h1 | Templates | টেমপ্লেট |
| tpl.intro | Complete pages built only from ArtUI and Articon. Preview them in any palette, then start a project with one command. | শুধু ArtUI আর Articon দিয়ে বানানো পূর্ণ পাতা। যেকোনো প্যালেটে প্রিভিউ দেখুন, তারপর এক কমান্ডে প্রজেক্ট শুরু করুন। |
| tpl.filter.all | All | সব |
| tpl.filter.business | Business | ব্যবসা |
| tpl.filter.commerce | Commerce | কমার্স |
| tpl.filter.bangladesh | Bangladesh | বাংলাদেশ |
| tpl.filter.education | Education | শিক্ষা |
| tpl.filter.health | Health | স্বাস্থ্য |
| tpl.filter.personal | Personal | ব্যক্তিগত |
| tpl.preview | Preview | প্রিভিউ |
| tpl.use | Use template | টেমপ্লেট ব্যবহার করুন |
| tpl.demo.label | All names, prices and images are demo content. | সব নাম, দাম আর ছবি ডেমো কনটেন্ট। |
| tpl.empty | No templates in this group yet. | এই গ্রুপে এখনো কোনো টেমপ্লেট নেই। |

### S-14 Template detail `/templates/[slug]` (≥ 14)
| key | en | bn |
|---|---|---|
| tpld.preview | Live preview | লাইভ প্রিভিউ |
| tpld.device.desktop | Desktop | ডেস্কটপ |
| tpld.device.phone | Phone | ফোন |
| tpld.open | Open full preview | পূর্ণ প্রিভিউ খুলুন |
| tpld.use | Start a project | প্রজেক্ট শুরু করুন |
| tpld.use.hint | Creates a folder with the page, ArtUI, Articon and your chosen palette. | পাতা, ArtUI, Articon আর আপনার বাছাই করা প্যালেটসহ একটি ফোল্ডার তৈরি করে। |
| tpld.github | Use the GitHub template | GitHub টেমপ্লেট ব্যবহার করুন |
| tpld.sections | Sections | অংশগুলো |
| tpld.components | Components used | ব্যবহৃত কম্পোনেন্ট |
| tpld.icons | Icons used | ব্যবহৃত আইকন |
| tpld.palettes | Recommended palettes | প্রস্তাবিত প্যালেট |
| tpld.frame.error | The preview didn't load. Open the full preview instead. | প্রিভিউ লোড হয়নি। পূর্ণ প্রিভিউ খুলুন। |

### S-15 Template preview `/templates/[slug]/preview` (≥ 14)
| key | en | bn |
|---|---|---|
| tplp.back | Back to {name} | {name}-এ ফিরুন |
| tplp.hide | Hide bar | বার লুকান |

### S-16 Theme Lab `/theme-lab`
| key | en | bn |
|---|---|---|
| lab.h1 | Theme Lab | থিম ল্যাব |
| lab.intro | Pick a palette, a style and a motion personality. Everything re-themes live. | একটি প্যালেট, একটি স্টাইল আর একটি মোশন পার্সোনালিটি বাছুন। সবকিছু সঙ্গে সঙ্গে বদলাবে। |
| lab.palette | Palette | প্যালেট |
| lab.shuffle | Shuffle | এলোমেলো |
| lab.mode | Mode | মোড |
| lab.pack | Style pack | স্টাইল প্যাক |
| lab.motion | Motion | মোশন |
| lab.intensity | Intensity | তীব্রতা |
| lab.density | Density | ঘনত্ব |
| lab.script | Script | লিপি |
| lab.sound | Sound | শব্দ |
| lab.target | Preview on | প্রিভিউ যেখানে |
| lab.target.sheet | Component sheet | কম্পোনেন্ট শিট |
| lab.target.template | Template | টেমপ্লেট |
| lab.target.site | This site | এই সাইট |
| lab.site.applied | The whole site now uses your theme. Reset it any time from Display. | পুরো সাইট এখন আপনার থিম ব্যবহার করছে। Display থেকে যেকোনো সময় রিসেট করুন। |
| lab.site.reset | Back to the ArtUI theme | ArtUI থিমে ফিরুন |
| lab.export.json | Copy ThemeConfig | ThemeConfig কপি |
| lab.export.css | Copy CSS variables | CSS ভ্যারিয়েবল কপি |
| lab.export.tailwind | Copy Tailwind @theme | Tailwind @theme কপি |
| lab.export.share | Copy share link | শেয়ার লিংক কপি |
| lab.share.invalid | That theme link was incomplete, so we opened the default theme. | থিম লিংকটি অসম্পূর্ণ ছিল, তাই ডিফল্ট থিম খোলা হয়েছে। |
| lab.contrast.warn | Text contrast in this mix is {ratio}:1, below AA. Try a different palette or mode. | এই মিশ্রণে লেখার কনট্রাস্ট {ratio}:1, AA-এর নিচে। অন্য প্যালেট বা মোড চেষ্টা করুন। |
| lab.v.calm | Calm | শান্ত |
| lab.v.precise | Precise | নিখুঁত |
| lab.v.playful | Playful | খেলাচ্ছলে |
| lab.v.energetic | Energetic | চনমনে |
| lab.v.luxurious | Luxurious | বিলাসী |
| lab.v.mechanical | Mechanical | যান্ত্রিক |
| lab.v.organic | Organic | প্রাকৃতিক |
| lab.v.editorial | Editorial | সম্পাদকীয় |
| lab.v.subtle | Subtle | মৃদু |
| lab.v.standard | Standard | সাধারণ |
| lab.v.expressive | Expressive | জোরালো |
| lab.v.compact | Compact | ঘন |
| lab.v.comfortable | Comfortable | আরামদায়ক |
| lab.v.spacious | Spacious | খোলামেলা |
| lab.v.silent | Silent | নীরব |
| lab.v.essential | Essential only | শুধু জরুরি |
| lab.v.optional | Every sound | সব শব্দ |
| lab.style.label | Style | স্টাইল |
| lab.chip.label | {group}: {value} | {group}: {value} |
| lab.chip.export | Copy or share | কপি বা শেয়ার |

### S-17 Agents `/agents`
| key | en | bn |
|---|---|---|
| agents.h1 | Add ArtUI to your AI agent | আপনার AI এজেন্টে ArtUI যোগ করুন |
| agents.intro | Give Claude Code, Cursor, Codex or any MCP client direct access to every icon, component, palette and template. No key, no sign-up. | Claude Code, Cursor, Codex বা যেকোনো MCP ক্লায়েন্টকে সব আইকন, কম্পোনেন্ট, প্যালেট আর টেমপ্লেটে সরাসরি অ্যাক্সেস দিন। কোনো কী নেই, সাইন-আপ নেই। |
| agents.endpoint | Remote MCP endpoint | রিমোট MCP এন্ডপয়েন্ট |
| agents.endpoint.note | No key. Read-only. Rate-limited. Registry {registryVersion}. | কোনো কী নেই। শুধু পড়া যায়। রেট-লিমিটেড। রেজিস্ট্রি {registryVersion}। |
| agents.tab.claudecode | Claude Code | Claude Code |
| agents.tab.cursor | Cursor | Cursor |
| agents.tab.codex | Codex | Codex |
| agents.tab.vscode | VS Code | VS Code |
| agents.tab.desktop | Claude Desktop | Claude Desktop |
| agents.tab.other | Other clients | অন্যান্য ক্লায়েন্ট |
| agents.tab.local | Local (npx) | লোকাল (npx) |
| agents.cursor.button | Add to Cursor | Cursor-এ যোগ করুন |
| agents.cursor.fallback | If the button doesn't open Cursor, paste this into your mcp.json: | বাটনে Cursor না খুললে এটি আপনার mcp.json-এ পেস্ট করুন: |
| agents.check | Check it works | কাজ করছে কিনা দেখুন |
| agents.check.prompt | Ask your agent: "Use ArtUI to find a bell icon and show me the React code." | আপনার এজেন্টকে বলুন: "ArtUI দিয়ে একটা বেল আইকন খুঁজে React কোড দেখাও।" |
| agents.tools | What your agent can do | আপনার এজেন্ট যা করতে পারে |
| agents.copy | Copy | কপি করুন |
| agents.tools.count | {n} tools, with their inputs and an example call | {n}টি টুল, ইনপুট আর একটি উদাহরণ কলসহ |
| agents.proofs | What your agent gets back | আপনার এজেন্ট কী ফেরত পায় |
| agents.proof.calls | Calls | যে টুল ডাকে |
| agents.proof.icon | Find a bell icon and give me the React code. | একটি বেল আইকন খুঁজে React কোড দাও। |
| agents.proof.palettes | Which dark palettes do you have? | তোমাদের কোন কোন ডার্ক প্যালেট আছে? |
| agents.proof.palettes.back | {n} dark palettes, starting with {names}. | {n}টি ডার্ক প্যালেট, শুরুতে {names}। |
| agents.proof.template | Start my site from the saas-landing template with Astro. | Astro দিয়ে saas-landing টেমপ্লেট থেকে আমার সাইট শুরু করো। |
| agents.examples | Try these prompts | এই প্রম্পটগুলো চেষ্টা করুন |
| agents.ex1 | Build a pricing section with ArtUI components in the cloud-dancer-persimmon palette. | cloud-dancer-persimmon প্যালেটে ArtUI কম্পোনেন্ট দিয়ে একটা প্রাইসিং সেকশন বানাও। |
| agents.ex2 | Find icons for a food-delivery app's bottom navigation. | একটি ফুড-ডেলিভারি অ্যাপের নিচের নেভিগেশনের জন্য আইকন খুঁজে দাও। |
| agents.ex3 | Start my site from the ArtUI "saas-landing" template with Astro. | Astro দিয়ে ArtUI-এর "saas-landing" টেমপ্লেট থেকে আমার সাইট শুরু করো। |
| agents.ex4 | Build a theme: editorial style, calm motion, a Bangladesh palette, dark mode. | একটা থিম বানাও: editorial স্টাইল, calm মোশন, একটি বাংলাদেশ প্যালেট, ডার্ক মোড। |
| agents.ex5 | Before you design this page, read ArtUI's design rules. | এই পাতা ডিজাইন করার আগে ArtUI-এর ডিজাইন নিয়মগুলো পড়ো। |
| agents.plugin | Claude Code plugin and skill | Claude Code প্লাগইন ও স্কিল |
| agents.llms | AI-readable docs | AI-পাঠযোগ্য ডক |
| agents.limits | Limits and privacy | সীমা ও গোপনীয়তা |
| agents.limits.body | Each IP can make {perMinute} calls a minute. We count tool calls by tool name only — never your prompts, code or IP address. | প্রতিটি IP মিনিটে {perMinute}টি কল করতে পারে। আমরা শুধু টুলের নাম ধরে কল গুনি — আপনার প্রম্পট, কোড বা IP কখনো রাখি না। |
| agents.compat | Client names show compatibility only; ArtUI isn't endorsed by these companies. | ক্লায়েন্টের নাম শুধু সামঞ্জস্য বোঝাতে; এই কোম্পানিগুলো ArtUI-কে অনুমোদন দেয়নি। |

### S-18 Docs `/docs`, `/docs/[slug]`
| key | en | bn |
|---|---|---|
| docs.h1 | Docs | ডকুমেন্টেশন |
| docs.onpage | On this page | এই পাতায় |
| docs.edit | Edit this page on GitHub | GitHub-এ এই পাতা সম্পাদনা করুন |
| docs.prev | Previous | আগের |
| docs.next | Next | পরের |

### S-19 Benchmark `/benchmark` (Should; cut C-05)
| key | en | bn |
|---|---|---|
| bench.h1 | We timed an AI agent building UI from scratch | আমরা মেপেছি, শূন্য থেকে UI বানাতে AI এজেন্টের কত সময় লাগে |
| bench.summary | Same agent, same prompt: building from scratch took {time} and {rounds} correction rounds; with ArtUI it took {timeArtui}. | একই এজেন্ট, একই প্রম্পট: শূন্য থেকে লেগেছে {time} আর {rounds} দফা সংশোধন; ArtUI দিয়ে লেগেছে {timeArtui}। |
| bench.prompt | The exact prompt | হুবহু প্রম্পট |
| bench.reproduce | Reproduce it yourself | নিজে চালিয়ে দেখুন |
| bench.limits | What this doesn't prove | এটা যা প্রমাণ করে না |
| bench.limits.body | One task, one model, one person. Your results will differ. Token prices change over time. | একটি কাজ, একটি মডেল, একজন মানুষ। আপনার ফল আলাদা হবে। টোকেনের দাম সময়ের সঙ্গে বদলায়। |
| bench.method | How "tokens saved" is estimated | "টোকেন বাঁচানো" কীভাবে আনুমানিক হিসাব হয় |
| bench.pending | Results coming — we haven't run it yet. We won't show numbers until we have. | ফলাফল আসছে — এখনো চালানো হয়নি। মাপার আগে কোনো সংখ্যা দেখাব না। |
| bench.date | Measured on {date} with {model} in {client}. | {date} তারিখে {client}-এ {model} দিয়ে মাপা। |

### S-20 Support `/support` and `/bn/support`
| key | en | bn |
|---|---|---|
| support.h1 | Refill my tokens | আমার টোকেন রিফিল করুন |
| support.sub | (a.k.a. buy me a Claude — every new icon here was paid for in tokens.) | (মানে, আমাকে একটা Claude কিনে দিন — এখানকার প্রতিটি নতুন আইকন টোকেন দিয়ে কেনা।) |
| support.intro | ArtUI is free and stays free. Your support pays for the AI tokens, the domain and the tools that make new icons and components. | ArtUI ফ্রি, আর ফ্রিই থাকবে। আপনার সহায়তায় নতুন আইকন আর কম্পোনেন্ট বানানোর AI টোকেন, ডোমেইন আর টুলের খরচ চলে। |
| support.tea | Buy me some tokens for the price of a cup of tea — new icons stay free for everyone. | এক কাপ চায়ের দামে আমাকে কিছু টোকেন কিনে দিন — নতুন আইকন সবার জন্য ফ্রি থাকবে। |
| support.tab.card | Card / Apple Pay / Google Pay | কার্ড / Apple Pay / Google Pay |
| support.tab.card.short | Card | কার্ড |
| support.tab.crypto | Crypto (Binance) | ক্রিপ্টো (Binance) |
| support.tab.crypto.short | Crypto | ক্রিপ্টো |
| support.tab.bkash | bKash (Bangladesh) | বিকাশ (বাংলাদেশ) |
| support.tab.bkash.short | bKash | বিকাশ |
| support.card.body | Pay what you want from $3 and get the Supporter Pack: {packContents}. | $3 থেকে যত খুশি দিন, আর পান সাপোর্টার প্যাক: {packContents}। |
| support.card.button | Support on Gumroad | Gumroad-এ সহায়তা করুন |
| support.card.note | Gumroad handles the payment in your currency. We never see your card. | Gumroad আপনার মুদ্রায় পেমেন্ট নেয়। আমরা আপনার কার্ড কখনো দেখি না। |
| support.card.monthly | Prefer monthly? Choose the membership option on the same page. | মাসিক দিতে চান? একই পাতায় মেম্বারশিপ বেছে নিন। |
| support.crypto.payid | Binance Pay ID | Binance Pay ID |
| support.crypto.payid.hint | In the Binance app: Pay → Send → enter this ID. | Binance অ্যাপে: Pay → Send → এই ID দিন। |
| support.crypto.coin | {coin} on {network} | {network}-এ {coin} |
| support.crypto.network | Send only {coin} on the {network} network to this address. Anything else, or any other network, is lost for good. | এই ঠিকানায় শুধু {network} নেটওয়ার্কে {coin} পাঠান। অন্য কিছু বা অন্য নেটওয়ার্কে পাঠালে চিরতরে হারিয়ে যাবে। |
| support.crypto.check | Check the first and last 6 characters before you send. | পাঠানোর আগে প্রথম আর শেষ ৬টি অক্ষর মিলিয়ে নিন। |
| support.crypto.memo | Memo / tag (required): {memo} | মেমো / ট্যাগ (আবশ্যক): {memo} |
| support.crypto.fees | Network fees apply and are paid by the sender. | নেটওয়ার্ক ফি প্রযোজ্য, প্রেরক দেবেন। |
| support.crypto.qr | QR code for this {network} address | এই {network} ঠিকানার QR কোড |
| support.crypto.pending | Crypto details are being added. Please check back soon. | ক্রিপ্টোর তথ্য যোগ করা হচ্ছে। একটু পরে আবার দেখুন। |
| support.bkash.title | Send Money with bKash | বিকাশে সেন্ড মানি করুন |
| support.bkash.step1 | Open bKash and tap Send Money. | বিকাশ খুলে Send Money চাপুন। |
| support.bkash.step2 | Enter this number: {number} | এই নম্বর দিন: {number} |
| support.bkash.step3 | Choose an amount — ৳50, ৳100, ৳500 or any amount you like. | পরিমাণ বাছুন — ৳৫০, ৳১০০, ৳৫০০ বা আপনার ইচ্ছামতো। |
| support.bkash.step4 | Write "ArtUI" in the reference and confirm with your PIN. | রেফারেন্সে "ArtUI" লিখে আপনার পিন দিয়ে নিশ্চিত করুন। |
| support.bkash.copy | Copy number | নম্বর কপি করুন |
| support.bkash.preset | Copy ৳{amount} | ৳{amount} কপি করুন |
| support.bkash.scam | We will never call or message you to ask for money, a PIN or an OTP. This number only receives Send Money. | আমরা কখনো ফোন বা মেসেজ করে টাকা, পিন বা OTP চাইব না। এই নম্বরে শুধু সেন্ড মানি নেওয়া হয়। |
| support.bkash.personal | This is a personal bKash account for small thank-you gifts. | এটি ছোট উপহারের জন্য একটি ব্যক্তিগত বিকাশ অ্যাকাউন্ট। |
| support.other.title | Other ways to help | সাহায্যের অন্য উপায় |
| support.other.star | Star the GitHub repo | GitHub রিপোতে স্টার দিন |
| support.other.share | Share ArtUI with a friend | বন্ধুর সঙ্গে ArtUI শেয়ার করুন |
| support.other.request | Request an icon or component | আইকন বা কম্পোনেন্ট চান |
| support.where.title | Where the money goes | টাকা কোথায় যায় |
| support.where.body | AI tokens for new icons and components, the domain, and the tools we build with. We don't publish totals. | নতুন আইকন ও কম্পোনেন্টের AI টোকেন, ডোমেইন আর আমাদের টুলের খরচে। আমরা মোট অঙ্ক প্রকাশ করি না। |
| support.hire | Want a site built with this? Hire the team. | এটা দিয়ে সাইট বানাতে চান? আমাদের টিমকে কাজ দিন। |
| support.wall | See the supporters wall | সাপোর্টারদের তালিকা দেখুন |

### S-21 Bangla landing `/bn`
| key | en | bn |
|---|---|---|
| bn.hero.eyebrow | Free · Open source · Bangla-ready | ফ্রি · ওপেন সোর্স · বাংলা-রেডি |
| bn.hero.h1 | Your AI can build this. We already did. | আপনার AI এটা বানাতে পারে। আমরা আগেই বানিয়ে রেখেছি। |
| bn.hero.sub | Hand-animated icons, ready UI components, palettes and full templates — free for everyone. Bangla fonts, taka formatting and cash-on-delivery checkout included. | হাতে অ্যানিমেট করা আইকন, তৈরি UI কম্পোনেন্ট, প্যালেট আর পূর্ণ টেমপ্লেট — সবার জন্য ফ্রি। বাংলা ফন্ট, টাকার ফরম্যাট আর ক্যাশ-অন-ডেলিভারি চেকআউটসহ। |
| bn.hero.cta1 | Browse icons | আইকন দেখুন |
| bn.hero.cta2 | How to use with Claude Code / Cursor | Claude Code / Cursor দিয়ে কীভাবে ব্যবহার করবেন |
| bn.ways.title | Three ways to use it | ব্যবহারের তিনটি উপায় |
| bn.ways.copy | Copy: pick an icon or component and copy its code. | কপি: আইকন বা কম্পোনেন্ট বেছে কোড কপি করুন। |
| bn.ways.install | Install: npm i @tarunno/artui @tarunno/articon | ইনস্টল: npm i @tarunno/artui @tarunno/articon |
| bn.ways.agent | Agent: add ArtUI to Claude Code, Cursor or Codex and just ask. | এজেন্ট: Claude Code, Cursor বা Codex-এ ArtUI যোগ করুন, তারপর শুধু বলুন। |
| bn.bdcomp.title | Built for Bangladesh | বাংলাদেশের জন্য বানানো |
| bn.bdcomp.body | Phone fields that accept 01XXXXXXXXX, address fields by division and district, delivery zones, a brand-neutral mobile wallet picker and cash on delivery. | 01XXXXXXXXX মানে এমন ফোন ফিল্ড, বিভাগ ও জেলা ধরে ঠিকানা, ডেলিভারি জোন, ব্র্যান্ড-নিরপেক্ষ মোবাইল ওয়ালেট বাছাই আর ক্যাশ অন ডেলিভারি। |
| bn.bdcomp.demo | ৳১,৫০,০০০ — south-asian grouping with Bangla digits | ৳১,৫০,০০০ — বাংলা অঙ্ক আর দক্ষিণ এশীয় গ্রুপিংয়ে |
| bn.icons.title | Bangladesh icon pack | বাংলাদেশ আইকন প্যাক |
| bn.palettes.title | Bangladesh palettes | বাংলাদেশের প্যালেট |
| bn.templates.title | Templates for Bangladeshi businesses | বাংলাদেশি ব্যবসার টেমপ্লেট |
| bn.guide.link | Read the Bangla guide | বাংলা গাইড পড়ুন |
| bn.support.link | Support with bKash | বিকাশে সহায়তা করুন |
| bn.hire.link | Need a website for your business? Talk to Tarunno. | আপনার ব্যবসার জন্য ওয়েবসাইট দরকার? তারুণ্যের সঙ্গে কথা বলুন। |
| bn.english | Read in English | ইংরেজিতে পড়ুন |
| bn.lowdata.note | Low-data mode is on. Turn it off from Display for animations. | কম ডেটা মোড চালু আছে। অ্যানিমেশন দেখতে Display থেকে বন্ধ করুন। |

### S-22 Bangla guide `/bn/guide` (Should; cut C-08)
| key | en | bn |
|---|---|---|
| guide.h1 | How to use ArtUI with Claude Code and Cursor | Claude Code আর Cursor দিয়ে ArtUI কীভাবে ব্যবহার করবেন |
| guide.intro | A step-by-step guide in Bangla. Commands stay in English — copy them exactly. | ধাপে ধাপে বাংলা গাইড। কমান্ডগুলো ইংরেজিতেই থাকবে — হুবহু কপি করুন। |
| guide.s1 | Install Node.js (version 20 or newer) from nodejs.org. | nodejs.org থেকে Node.js (২০ বা নতুন সংস্করণ) ইনস্টল করুন। |
| guide.s2 | Add ArtUI to Claude Code | Claude Code-এ ArtUI যোগ করুন |
| guide.s3 | Add ArtUI to Cursor | Cursor-এ ArtUI যোগ করুন |
| guide.s4 | Your first prompt | আপনার প্রথম প্রম্পট |
| guide.s5 | Start a project from a template | টেমপ্লেট থেকে প্রজেক্ট শুরু করুন |
| guide.s6 | If something goes wrong | কোনো সমস্যা হলে |

### S-23 Hire `/hire`
| key | en | bn |
|---|---|---|
| hire.h1 | Hire the team behind ArtUI | ArtUI-এর পেছনের টিমকে কাজ দিন |
| hire.intro | Tarunno is a web studio in Bangladesh. We build fast, accessible websites and apps with this kit — for clients worldwide. | তারুণ্য বাংলাদেশের একটি ওয়েব স্টুডিও। আমরা এই কিট দিয়ে দ্রুত, অ্যাক্সেসিবল ওয়েবসাইট আর অ্যাপ বানাই — দেশ-বিদেশের ক্লায়েন্টের জন্য। |
| hire.svc.sites | Websites and web apps | ওয়েবসাইট ও ওয়েব অ্যাপ |
| hire.svc.sites.body | Marketing sites, stores with cash on delivery, dashboards — designed and built with ArtUI. | মার্কেটিং সাইট, ক্যাশ-অন-ডেলিভারি স্টোর, ড্যাশবোর্ড — ArtUI দিয়ে ডিজাইন ও তৈরি। |
| hire.svc.packs | Custom icon or template packs | কাস্টম আইকন বা টেমপ্লেট প্যাক |
| hire.svc.packs.body | Commission a pack for your product. It's released free for everyone unless you pay for exclusivity, and it's credited to you. | আপনার প্রোডাক্টের জন্য প্যাক বানিয়ে নিন। এক্সক্লুসিভিটির জন্য আলাদা টাকা না দিলে এটি সবার জন্য ফ্রি প্রকাশ হয়, আর আপনার নামে ক্রেডিট থাকে। |
| hire.svc.system | Design systems | ডিজাইন সিস্টেম |
| hire.svc.system.body | Your brand as an ArtUI theme: palette, type, motion and components, documented. | আপনার ব্র্যান্ড একটি ArtUI থিমে: প্যালেট, টাইপ, মোশন আর কম্পোনেন্ট, ডকুমেন্টসহ। |
| hire.how.title | How it works | কীভাবে কাজ হয় |
| hire.how.1 | Tell us what you need. | আপনার কী দরকার জানান। |
| hire.how.2 | We reply within two working days with questions or a rough plan. | দুই কর্মদিবসের মধ্যে আমরা প্রশ্ন বা একটি খসড়া পরিকল্পনা নিয়ে উত্তর দিই। |
| hire.how.3 | You get a fixed quote and timeline. | আপনি নির্দিষ্ট দাম আর সময়সূচি পান। |
| hire.how.4 | We build, you review, we launch. | আমরা বানাই, আপনি দেখেন, আমরা লঞ্চ করি। |
| hire.proof | See our work: this site and every template here are built by the same team. | আমাদের কাজ দেখুন: এই সাইট আর এখানকার সব টেমপ্লেট একই টিমের বানানো। |
| hire.form.title | Start a conversation | কথা শুরু করুন |
| hire.f.name | Your name | আপনার নাম |
| hire.f.email | Email | ইমেইল |
| hire.f.company | Company or project (optional) | কোম্পানি বা প্রজেক্ট (ঐচ্ছিক) |
| hire.f.country | Country (optional) | দেশ (ঐচ্ছিক) |
| hire.f.need | What do you need? | আপনার কী দরকার? |
| hire.f.need.site | Website or app | ওয়েবসাইট বা অ্যাপ |
| hire.f.need.icons | Icon pack | আইকন প্যাক |
| hire.f.need.templates | Template pack | টেমপ্লেট প্যাক |
| hire.f.need.system | Design system | ডিজাইন সিস্টেম |
| hire.f.need.other | Something else | অন্য কিছু |
| hire.f.budget | Budget (optional) | বাজেট (ঐচ্ছিক) |
| hire.budget.usd.1 | Under $500 | $৫০০-এর কম |
| hire.budget.usd.2 | $500–$2,000 | $৫০০–$২,০০০ |
| hire.budget.usd.3 | $2,000–$10,000 | $২,০০০–$১০,০০০ |
| hire.budget.usd.4 | Over $10,000 | $১০,০০০-এর বেশি |
| hire.budget.bdt.1 | Under ৳25,000 | ৳২৫,০০০-এর কম |
| hire.budget.bdt.2 | ৳25,000–৳1,00,000 | ৳২৫,০০০–৳১,০০,০০০ |
| hire.budget.bdt.3 | Over ৳1,00,000 | ৳১,০০,০০০-এর বেশি |
| hire.budget.unsure | Not sure yet | এখনো নিশ্চিত নই |
| hire.f.timeline | Timeline (optional) | সময়সীমা (ঐচ্ছিক) |
| hire.timeline.asap | As soon as possible | যত দ্রুত সম্ভব |
| hire.timeline.1to3 | In 1–3 months | ১–৩ মাসের মধ্যে |
| hire.timeline.later | Later | পরে |
| hire.f.message | Tell us about the project | প্রজেক্ট সম্পর্কে লিখুন |
| hire.consent | I agree that Tarunno stores these details to reply to me, and deletes them after 12 months. | আমি সম্মত যে তারুণ্য উত্তর দেওয়ার জন্য এই তথ্য রাখবে এবং ১২ মাস পরে মুছে ফেলবে। |
| hire.submit | Send | পাঠান |
| hire.success | Thanks, {name}. We'll reply to {email} within two working days. | ধন্যবাদ, {name}। দুই কর্মদিবসের মধ্যে {email}-এ উত্তর দেব। |
| hire.faq.1.q | Do I have to use ArtUI? | ArtUI ব্যবহার করতেই হবে? |
| hire.faq.1.a | No, but it's why we're fast: we start from tested components instead of a blank page. | না, তবে এজন্যই আমরা দ্রুত: খালি পাতা থেকে নয়, টেস্ট করা কম্পোনেন্ট থেকে শুরু করি। |
| hire.faq.2.q | How do I pay from abroad? | বিদেশ থেকে কীভাবে টাকা দেব? |
| hire.faq.2.a | We invoice internationally by bank transfer through Payoneer. In Bangladesh, bank transfer or bKash. | আন্তর্জাতিক পেমেন্ট Payoneer-এর মাধ্যমে ব্যাংক ট্রান্সফারে নিই। বাংলাদেশে ব্যাংক ট্রান্সফার বা বিকাশ। |
| hire.faq.3.q | Who owns the code? | কোডের মালিক কে? |
| hire.faq.3.a | You own the code we write for you. ArtUI itself stays MIT-licensed. | আমরা আপনার জন্য যে কোড লিখি তার মালিক আপনি। ArtUI নিজে MIT লাইসেন্সেই থাকে। |
| hire.faq.4.q | Can you work in my time zone? | আমার টাইম জোনে কাজ করতে পারবেন? |
| hire.faq.4.a | We schedule calls in your working hours and reply in writing every working day. | আপনার কর্মঘণ্টায় কল রাখি আর প্রতি কর্মদিবসে লিখে উত্তর দিই। |

### S-24 Requests board `/requests` (Should; cut C-07)
| key | en | bn |
|---|---|---|
| req.h1 | Requests | অনুরোধ |
| req.intro | Ask for an icon, component or template. Vote for the ones you want — we build the most-wanted first. | আইকন, কম্পোনেন্ট বা টেমপ্লেট চেয়ে নিন। যেগুলো চান সেগুলোয় ভোট দিন — সবচেয়ে বেশি চাওয়াগুলো আগে বানাই। |
| req.new | New request | নতুন অনুরোধ |
| req.tab.top | Top | জনপ্রিয় |
| req.tab.new | New | নতুন |
| req.tab.done | Done | সম্পন্ন |
| req.f.type | What is it? | এটা কী? |
| req.f.type.icon | Icon | আইকন |
| req.f.type.component | Component | কম্পোনেন্ট |
| req.f.type.template | Template | টেমপ্লেট |
| req.f.title | Name it in a few words | কয়েক শব্দে নাম দিন |
| req.f.details | Details (optional) | বিস্তারিত (ঐচ্ছিক) |
| req.submit | Send request | অনুরোধ পাঠান |
| req.success | Thanks! It'll appear here after a quick review. | ধন্যবাদ! একটু দেখে নেওয়ার পর এটি এখানে দেখাবে। |
| req.vote | Vote | ভোট |
| req.voted | Voted | ভোট দিয়েছেন |
| req.votes | {n} votes | {n} ভোট |
| req.status.planned | Planned | পরিকল্পিত |
| req.status.done | Done | সম্পন্ন |
| req.empty | No requests yet. Be the first. | এখনো কোনো অনুরোধ নেই। প্রথম হন। |
| req.duplicate | Someone already asked for something similar: {title}. Vote for it instead? | কেউ আগেই এরকম চেয়েছেন: {title}। বরং ওটায় ভোট দেবেন? |

### S-25 Supporters wall `/supporters` (Should; cut C-03)
| key | en | bn |
|---|---|---|
| sup.h1 | Supporters | সাপোর্টাররা |
| sup.intro | The people who keep ArtUI free. Thank you. | যাঁরা ArtUI-কে ফ্রি রাখছেন। ধন্যবাদ। |
| sup.add | Add my name | আমার নাম যোগ করুন |
| sup.f.name | Name to show | যে নাম দেখাবে |
| sup.f.link | Your website (optional) | আপনার ওয়েবসাইট (ঐচ্ছিক) |
| sup.f.message | A short message (optional) | ছোট একটা বার্তা (ঐচ্ছিক) |
| sup.f.channel | How did you support? | কীভাবে সহায়তা করেছেন? |
| sup.f.proof | Something to help us match it (optional) | মেলাতে সাহায্য করে এমন কিছু (ঐচ্ছিক) |
| sup.f.proof.hint | For example the last 4 characters of your transaction ID. Never share a full ID, PIN or password. | যেমন আপনার ট্রানজ্যাকশন আইডির শেষ ৪টি অক্ষর। পুরো আইডি, পিন বা পাসওয়ার্ড কখনো দেবেন না। |
| sup.submit | Send | পাঠান |
| sup.success | Thank you! Your name appears after we match your support. | ধন্যবাদ! সহায়তা মিলিয়ে দেখার পর আপনার নাম দেখাবে। |
| sup.empty | Be the first name on this wall. | এই দেয়ালে প্রথম নামটি আপনার হোক। |

### S-27 Legal pages `/privacy`, `/bn/privacy`, `/license`, `/about`
| key | en | bn |
|---|---|---|
| legal.privacy.h1 | Privacy | গোপনীয়তা |
| legal.privacy.intro | ArtUI has no accounts and no ad trackers. Here is everything we keep, and why. | ArtUI-তে কোনো অ্যাকাউন্ট নেই, বিজ্ঞাপনের ট্র্যাকার নেই। আমরা যা রাখি আর কেন, সব এখানে। |
| legal.license.h1 | Licences | লাইসেন্স |
| legal.about.h1 | About ArtUI | ArtUI সম্পর্কে |
| legal.updated | Last updated {date} | সর্বশেষ হালনাগাদ {date} |

### S-29 404, 500 and offline fallbacks
| key | en | bn |
|---|---|---|
| err.404.h1 | This page doesn't exist | এই পাতাটি নেই |
| err.404.body | The link may be old or mistyped. Search for what you wanted: | লিংকটি পুরোনো বা ভুল হতে পারে। যা খুঁজছিলেন তা সার্চ করুন: |
| err.404.suggest | Did you mean | আপনি কি এটা খুঁজছিলেন |
| err.500.h1 | Something broke on our side | আমাদের দিকে কিছু ভেঙে গেছে |
| err.500.body | It's not you. Try again in a minute; the icons and components pages still work. | আপনার দোষ নেই। এক মিনিট পর আবার চেষ্টা করুন; আইকন আর কম্পোনেন্টের পাতা চলছে। |
| err.offline.h1 | You're offline | আপনি অফলাইনে আছেন |
| err.offline.body | These pages are saved on your device and still work: | এই পাতাগুলো আপনার ডিভাইসে রাখা আছে আর চলবে: |

### S-37 Validation catalogue (shared `packages/validation`, used client + Convex)
| key | en | bn |
|---|---|---|
| val.required | This field is required. | এই ঘরটি পূরণ করতে হবে। |
| val.name.length | Please enter 2 to 80 characters. | ২ থেকে ৮০ অক্ষর লিখুন। |
| val.email | Enter an email like name@example.com. | name@example.com এর মতো একটি ইমেইল দিন। |
| val.message.short | Tell us a little more — at least 20 characters. | আরেকটু লিখুন — অন্তত ২০ অক্ষর। |
| val.message.long | Please keep it under 2,000 characters. | ২,০০০ অক্ষরের মধ্যে রাখুন। |
| val.consent | Please tick the box so we can store your details and reply. | আপনার তথ্য রেখে উত্তর দিতে বক্সটিতে টিক দিন। |
| val.choice | Please choose one option. | একটি অপশন বাছুন। |
| val.req.title | Use 3 to 60 characters. | ৩ থেকে ৬০ অক্ষর ব্যবহার করুন। |
| val.req.details | Please keep details under 500 characters. | বিস্তারিত ৫০০ অক্ষরের মধ্যে রাখুন। |
| val.sup.name | Use 2 to 40 characters, without a link. | লিংক ছাড়া ২ থেকে ৪০ অক্ষর ব্যবহার করুন। |
| val.url | Enter a full link starting with https://. | https:// দিয়ে শুরু পুরো লিংক দিন। |
| val.sup.message | Please keep it under 120 characters. | ১২০ অক্ষরের মধ্যে রাখুন। |
| val.proof.long | Just a few characters are enough — never a full ID. | কয়েকটি অক্ষরই যথেষ্ট — কখনো পুরো আইডি নয়। |
| val.links.max | Please include at most 2 links. | সর্বোচ্চ ২টি লিংক দিন। |
| val.summary | Please fix {n} field(s) below. | নিচের {n}টি ঘর ঠিক করুন। |
| icon.download.fail | Download didn't start. Right-click the preview and save it, or copy the SVG. | ডাউনলোড শুরু হয়নি। প্রিভিউতে রাইট-ক্লিক করে সেভ করুন, অথবা SVG কপি করুন। |
| lab.reduced | Your device asks for reduced motion, so motion previews are paused. | আপনার ডিভাইস কম অ্যানিমেশন চায়, তাই মোশন প্রিভিউ থামানো আছে। |
| iconcat.bd.note | Religious and national symbols are drawn with equal care and only calm motion. | ধর্মীয় ও জাতীয় প্রতীকগুলো সমান যত্নে আঁকা, আর শুধু শান্ত অ্যানিমেশন। |

---
*489 keys. Regenerate with `python3 -I gen_brand_voice.py specs.md BRAND-VOICE.md` (prototype) or `pnpm copy:gen` (Phase 1).*
