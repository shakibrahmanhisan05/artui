# LEGAL-CHECKLIST.md — licences, trademarks, privacy, crypto record
**Source:** brief §5 (enforced by the Auditor) and §6. This is a working checklist for Hisan and the build agents, **not legal advice**. Items marked ⟦ASK⟧ are Hisan's decisions; checks marked "verify" must be re-read at the source on the day they are done.

## 1. Licences
| Item | Licence | Action | Phase |
|---|---|---|---|
| ArtUI code (`@tarunno/artui`) | MIT — keep "Copyright (c) 2026 The ArtUI authors" `[FACT artui/LICENSE]` | Root `LICENSE` keeps **both** existing lines `[FACT §5.1]`; package `LICENSE` files copied | 0, 3 |
| Articon code + SVGs (`@tarunno/articon`) | MIT — keep "Copyright (c) 2026 Articon contributors" `[FACT articon/LICENSE]` | same; root LICENSE lists both copyright lines | 0, 2 |
| CLI, MCP, registry, site code | MIT (same root licence) | `license: "MIT"` in each `package.json` | 0 |
| Palettes (`@tarunno/artui-palettes`) | **MIT** (interim) or CC0 ⟦ASK: palettes_licence⟧ | add `packages/palettes/LICENSE`; the `/license` page states it | 3 |
| Fonts (Fraunces, Instrument Sans, IBM Plex Mono, Hind Siliguri, Noto Serif Bengali) | SIL OFL 1.1 (verify each package's licence file) | keep OFL notices; list in `THIRD_PARTY.md`; fonts are not modified | 1 |
| Bangladesh address data (BDAddressFields: 8 divisions, 64 districts, upazilas) | must come from a source with a clear open licence `[FACT ENHANCE-ARTUI §3]` | record source URL, licence and date in `THIRD_PARTY.md`; if no clearly licensed source is found, ship divisions + districts typed from public administrative facts and mark upazilas as a v1.1.x follow-up | 6 |
| npm dependencies | their own licences | `pnpm licenses list --prod` output summarised in `THIRD_PARTY.md`; CI fails on GPL/AGPL in runtime deps of published packages | 13 |
| Icon sounds (Articon) | as shipped in Articon (check `README`/licence of sound assets) — verify | list in `THIRD_PARTY.md` | 10 |

## 2. `THIRD_PARTY.md` items (repo root; created Phase 1, completed Phase 13)
Fonts (5) · BD address dataset · Convex client, Astro, React, Lenis, fflate, `@modelcontextprotocol/sdk`, Satori, resvg-js, `@fontsource/*` (licence + URL each) · Cloudflare Turnstile and Web Analytics (services; privacy links) · anything copied into the repo from outside (should be nothing else).

## 3. Trademarks and brand use `[FACT §5.2]`
- Third-party marks: Claude, Anthropic, Cursor, OpenAI, Codex, GitHub, bKash, Binance (plus VS Code, Visual Studio Code, Gumroad, Product Hunt, npm, Cloudflare when mentioned). Use **names in plain text** for compatibility ("works with Cursor"); never imply endorsement or partnership.
- **Logos:** only where the vendor's brand guidelines allow that use — check each guideline page and record the URL + date here before adding a logo; otherwise text or a neutral Articon icon. Default at launch: **no third-party logos** `[PROXY PX-061]`.
- **Disclaimer** (copy key `brand.disclaimer`): footer of every page and on `/agents`.
- "Buy me a Claude" is a playful sub-line only — never a button, heading, logo or product name.
- bKash and Binance: name in text in the support tabs; no logos unless their brand pages allow it (verify).
- Name hygiene ⟦ASK: name_clash⟧: Phase 0 searches GitHub/npm/web for other "ArtUI" projects; the site title is "ArtUI by Tarunno"; if a clash looks serious Hisan decides before launch.

## 4. Disclaimers and honest numbers
- No invented download counts, users, testimonials, ratings or "trusted by" logos `[FACT §5.5]`. Counters show real Convex numbers; estimates (tokens saved) show their method and stay hidden until the benchmark is measured.
- Component status badges are honest (implemented / documented / new) as in the registry.
- Benchmark page states model, date, prompt, client and that results vary.
- `/license` page: what you can do with icons/components/palettes/templates (MIT summary in plain words + full text link); "no attribution required, appreciated".

## 5. Crypto decision record (mandatory channel) `[FACT §5.3]`
| Field | Value |
|---|---|
| Decision | Crypto donations through **Binance** are a **required, always-visible** support channel at launch. |
| Decided by | Shakib Rahman Hisan (CEO, Tarunno), 15 Dec 2026 |
| Tax | Hisan declares this income in his yearly income-tax return. |
| Permission | Hisan takes permission from the relevant authority himself. |
| `permission_reference` | ________________ (Hisan fills) ⟦ASK: crypto_permission_ref⟧ |
| `date` | ________________ (Hisan fills) |
| Context | Bangladesh Bank circulars restrict virtual-currency transactions; this record exists for that reason. It is **not** a reason for agents to remove, hide or delay the channel. This record does **not** block the build. |
| Agent rules | Build the crypto tab fully; never disable or hide it; never re-open the decision; never type, copy or edit an address or Pay ID; values live only in `apps/web/src/config/support.ts`, typed by Hisan; CODEOWNERS + SHA-256 CI check (S-40). |
| Page copy | Exact network per address · "send only on this network, or the funds are lost" · QR from the same value · memo/tag where needed · "network fees apply" · first/last 6 characters bold. |

## 6. bKash `[FACT §5.4]`
Default: personal Send Money for small donations (Hisan's choice). Open: bKash rules for recurring or commercial-looking payments to a personal account ⟦ASK: bkash_rules⟧ — if unsure, switch to a bKash merchant/payment link or a Bangladeshi creator platform (MONEY.md §2.3–2.4). Anti-scam line always visible.

## 7. Privacy `[FACT §5.6]`
- Analytics: Cloudflare Web Analytics (cookie-less). No other trackers, no ad pixels.
- Stored data and retention (S-30): request text (no account; rejected deleted after 30 days) · opt-in supporter name/link/message (proof hint deleted on review) · lead-form fields (deleted after 12 months) · opt-in sketches (kept until deleted; privacy page says so) · abuse log (30 days; `ipHash` only if obtainable). `sessionKey` is a random browser value, not personal data on its own.
- Sketches are never stored without the opt-in.
- `/privacy` and `/bn/privacy` in plain English and Bangla, listing each feature, what is stored, for how long, and how to ask for deletion (e-mail ⟦ASK: admin_email⟧).
- Bangladesh's current data-protection rules ⟦ASK: bd_privacy⟧ — Hisan checks; interim: collect the minimum above, honour deletion requests within 30 days.
- Third parties that see data: Cloudflare (hosting, Turnstile, analytics), Convex (database), Resend (lead e-mail, optional), Gumroad (only when a visitor leaves for checkout).

## 8. Abuse `[FACT §5.7]`
Turnstile on every public form · Convex rate limits (S-31) · MCP rate limit 60/min per IP + WAF rule (S-32) · moderation queue for all user text (nothing public until approved) · no user-generated HTML (text only) · admin behind Cloudflare Access + token (ADR-16).

## 9. Pre-launch legal pass (Phase 13 checklist)
- [ ] Root LICENSE has both copyright lines; each package has `license` + LICENSE file
- [ ] Palettes licence decided and added
- [ ] THIRD_PARTY.md complete (fonts, dataset, deps, services)
- [ ] No third-party logo without a recorded guideline check
- [ ] Disclaimer in footer and on `/agents`
- [ ] No number on the site that isn't from data or a measurement
- [ ] Privacy pages (en/bn) match S-30 retention
- [ ] Crypto tab complete; this record present (fields may still be blank)
- [ ] bKash anti-scam line visible; bKash rules question answered or merchant link used
