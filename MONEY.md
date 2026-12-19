# MONEY.md — support and revenue setup
**Source:** brief §6 (checked by Hisan's advisor on 15 Dec 2026) and §5.3–5.4. **Every fee, limit and payout rule below is "verify at setup"** — read the provider's current pricing page the day you set it up and note the date in `PROGRESS.md`. No numbers here are promises.
**Who does what:** Hisan creates every account, signs in, completes KYC/ID checks, accepts terms and types every payout detail himself. Agents write code and copy, and never touch accounts, payments or addresses. Crypto addresses and the Binance Pay ID are typed **only by Hisan** into `apps/web/src/config/support.ts` (S-40).
**Principle `[FACT §6]`:** everything stays free. Money comes from support buttons and from paid services built on the free product.

## 1. `/support` page (S-20)
Three equal, always-visible tabs: **Card / Apple Pay / Google Pay** · **Crypto (Binance)** · **bKash (Bangladesh)**. Visitors from Bangladesh (CF-IPCountry = BD) open on bKash; everyone else on Card. Crypto is always one tap away and never hidden `[FACT §6.1]`. Copy keys: `support.*` in BRAND-VOICE.md.

## 2. Channels — setup steps
### 2.1 Gumroad "Supporter Pack" (launch) ⟦ASK: gumroad⟧ ⟦ASK: supporter_pack⟧
1. Hisan creates/uses his Gumroad account; completes ID + bank verification for **BDT local bank payouts** (Gumroad lists Bangladesh `[FACT §6.1]`; verify minimum payout and fees — about 10% + processing per the brief, **verify**).
2. Product "ArtUI Supporter Pack": pay what you want, **$3 minimum** `[FACT §6.1]`; contents = a real digital thank-you: supporter wallpaper set (palette-themed, 4 sizes) + an icon-badge pack (SVG) + optional name on `/supporters` (opt-in form, S-25). Agents can make the wallpapers/badges from ArtUI palettes and Articon icons in Phase 11; Hisan uploads them.
3. Optional monthly membership tier (same contents + monthly wallpaper) — Hisan decides.
4. Paste the product URL into `support.ts` → `gumroad.url` (Hisan, or Hisan tells the agent the URL in his own message — it is not secret).
5. The site links out with a plain `<a>` (no Gumroad script, ADR-14).
Refund wording ⟦ASK: refund_wording⟧ — interim: "Digital product; refunds follow Gumroad's policy."

### 2.2 Crypto — Binance (launch, **mandatory**) ⟦ASK: crypto_addresses⟧
1. Hisan opens Binance Pay in his account, copies his **Pay ID** and the deposit addresses for the coins/networks **he chooses** (e.g. USDT on TRC20 or BEP20 — only networks he provides `[FACT §5.3]`).
2. Hisan types them into `apps/web/src/config/support.ts` himself, on his machine, and commits (CODEOWNERS requires his review anyway).
3. Hisan computes SHA-256 of each value (command in START-HERE.md) and stores the newline-separated list as the GitHub Actions secret `SUPPORT_SHA256`.
4. CI checks every value against that list; on `main` an empty crypto list fails the build (S-40).
5. Page copy (S-20): exact network per address, "Send only on this network, or the funds are lost", QR built from the same string at build time, memo/tag where needed, "network fees apply" (never "0% fee" alone), first and last 6 characters bold.
6. Record-keeping: see LEGAL-CHECKLIST §5 (decision record; income declared in the yearly tax return).

### 2.3 bKash Send Money (launch) ⟦ASK: bkash_number⟧ ⟦ASK: bkash_rules⟧
1. Hisan decides which number appears (personal Send Money is his stated default `[FACT §5.4]`).
2. Hisan checks bKash's current rules for receiving many small or recurring payments on a personal account. If unclear → use a bKash merchant/payment link, or SupportKori (2.4) instead.
3. Number goes into `support.ts` → `bkash.number`; optional QR image (Hisan exports it from his bKash app) → `public/support/bkash-qr.png`.
4. Page: 4 "Send Money" steps, number + Copy, ৳50 / ৳100 / ৳500 suggestion chips, anti-scam line always visible.

### 2.4 SupportKori (optional) ⟦ASK: supportkori⟧
Bangladeshi creator page with bKash/Nagad payouts; launched Jan 2026 and run by one founder `[FACT §6.1]`, so it is never the only channel. If Hisan wants it: link appears inside the bKash tab as "Prefer a page? Support on SupportKori".

### 2.5 Open Source Collective (week 2) ⟦ASK: open_collective⟧
Apply once the repo is public with an OSI licence and some activity `[FACT §6.1]`. About 10% host fee; KYC; expenses paid by PayPal or Wise (**verify**). After approval add `open_collective: <slug>` to FUNDING.yml and a line on `/support`.

### 2.6 Patreon (post-launch, optional)
Only if Gumroad memberships aren't enough; avoid too many buttons `[FACT §6.1]`.

## 3. `.github/FUNDING.yml`
```yaml
custom: ["<gumroad-product-url>", "https://artui.tarunno.tech/support"]
# open_collective: <slug>   # add after approval (week 2)
```
Agents create the file with the placeholder; Hisan pastes the Gumroad URL.

## 4. Transparency note (on `/support`, copy key `support.where`)
"Where the money goes: AI tokens to draw and animate new icons, the domain, and the tools we build with." No public totals unless Hisan chooses `[FACT §6.1]`.

## 5. Revenue that pays (`/hire`, S-23)
| Stream | Status | Draft terms (Hisan edits) |
|---|---|---|
| **Hire Tarunno** — sites and apps built with the kit | Launch ⟦ASK: hire_offer⟧ | Offer wording on `/hire` (copy keys `hire.*`): "We build sites and apps with ArtUI — the same components you see here, tuned for your brand." Leads go to Convex + e-mail to ⟦ASK: lead_email⟧. Invoicing: Payoneer internationally; bank/bKash in Bangladesh `[FACT §6.2]`. No prices on the page unless Hisan adds them. |
| **Commission an icon or template pack** | Launch (form option "icons"/"templates") ⟦ASK: commission_terms⟧ | Draft: "Custom work is released free for everyone, credited 'Sponsored by {company}', unless you pay extra for exclusivity." Scope, price and timeline agreed by e-mail; nothing is sold on the site. |
| **Sponsor slots** (1–3, clearly labelled "Sponsor") | Post-launch, after traffic exists ⟦ASK: sponsor_terms⟧ | Draft: footer + README, monthly, invoiced via Payoneer or Open Collective; sponsors never change content or rankings; developer-tool companies only; Hisan can decline any sponsor. |
| **Bangla workshops / course** ("Build with Claude Code + ArtUI") | Post-launch | Paid in BDT; announced in `/bn` and the Bangla guide later. |
Honest expectation `[FACT §4.6]`: donations from Bangladesh will be small; Bangladeshi income comes mainly from SMEs hiring Tarunno and future workshops.

## 6. What agents must never do
Create or sign in to any money account · type or copy any address, Pay ID, number or bank detail from anywhere except Hisan's own message · change `support.ts` values · run a test payment · accept terms · change payout settings · show totals or invented supporter counts.
