# vision.md — ArtUI
**Status:** APPROVED (Step 1, 15 Dec 2026, by HISAN-PROXY after Auditor PASS) · Owner: Shakib Rahman Hisan (CEO, Tarunno) · Site: `artui.tarunno.tech`

## 1. Product in one line
**ArtUI by Tarunno** — handcrafted icons, UI, palettes and templates: animated, accessible, free forever, and ready for your AI agent.

## 2. Vision statement (chosen: V2, `[PROXY]` PX-001)
> **ArtUI is a free, open-source kit of handcrafted animated icons (Articon), theme-adaptive UI components, 68 curated palettes and full page templates, for developers, designers and the AI agents they build with.** Today a developer who wants one polished, animated, accessible piece of UI either prompts an AI from scratch, which costs time, tokens and rounds of "no, fix that", or settles for a generic look. ArtUI hands them the finished piece in one click, one command or one MCP tool call, already themed, motion-safe and sound-optional. **What makes it different:** every icon and component is drawn and animated by hand rather than generated; a single theme engine re-skins all of it across 68 palettes and 15 style packs; AI agents are first-class users (remote MCP, one-line installs, `llms.txt`); and it is the first design system with first-class Bangla and Bangladesh support — made in Bangladesh, for every screen in the world.

### 2.1 Alternatives offered (not chosen)
- **V1 — "AI-agent first".** ArtUI is the design layer for AI coding agents: a free MCP server and registry that lets Claude Code, Cursor, Codex and any MCP client pull handcrafted, animated icons, components, palettes and templates instead of generating generic UI, so human developers get finished, accessible results in one tool call. *(Not chosen: under-serves designers and Bangladeshi developers, who are named audiences in §4.2.)*
- **V2 — "Finished, not generated"** *(chosen, above)*.
- **V3 — "Bangladesh to the world".** ArtUI is a world-class, free design system built in Bangladesh: animated icons, components, palettes and templates with first-class Bangla, BDT and COD patterns, so Bangladeshi developers ship local products that look global, and global developers get a kit with craft they can't prompt into existence. *(Not chosen as the lead: the international developer audience and AI agents drive reach; Bangladesh stays the differentiator inside V2.)*

## 3. Tagline (chosen: T1, `[PROXY]` PX-002)
**"Handcrafted once. Free forever. One command away."**

Alternatives offered (the name **ArtUI** is fixed `[FACT §3.6]`, so Step 1 offers taglines instead of names):
- T2 — "Icons that move. UI that sounds right. Free for every builder."
- T3 — "The finished version of the UI you were about to prompt."

The hero headline stays **"Your AI can build this. We already did."** (`BRAND-VOICE.md § Hero`). The tagline is used in the site `<title>` suffix, OG images, the README and package descriptions.

## 4. Who it's for (short; full personas in `user-stories.md § 1`)
AI-first builders · front-end/React developers · designers and no-code makers · Bangladeshi students and developers (low-end Android, slow data) · agencies and freelancers (incl. Tarunno) · companies (sponsorship, commissions) · AI agents themselves.

## 5. The problem and the difference
| Problem today | ArtUI's answer |
|---|---|
| Prompting one polished animated component costs time, tokens and correction rounds ⟦MEASURE: benchmark⟧ | Copy, install, `npx`, or one MCP tool call |
| Generated UI looks the same everywhere ("AI slop") | Hand-drawn icons, original components, curated palettes with anti-slop rules |
| Icon sets are static; motion and sound are bolted on | 597 (→617) icons with part-based spring motion and opt-in sound |
| Design systems ignore Bangla, BDT, COD and BD addresses | Bangla typography, BDT formatting, BD phone/address fields, COD checkout, a Bangladesh icon pack and 8 Bangladesh palettes |
| Agents can't easily find good UI | Remote MCP server, local stdio MCP, one-line installs, `llms.txt` |

## 6. Success goals (targets, not claims — measured, never estimated in public copy)
| ID | Goal | Target | Time frame | How measured |
|---|---|---|---|---|
| **G1** Launch | Public site live at `artui.tarunno.tech` with every Must feature passing its acceptance criteria (`PRD.md § 5`) | 100% of Must acceptance checks green | by **22 Dec 2026, 23:59 Asia/Dhaka** | `review-log.md` traceability matrix + `PROGRESS.md` |
| **G2** Quality | Lighthouse **mobile**: Performance ≥ 90, Accessibility ≥ 95, SEO ≥ 95, Best practices ≥ 90 on `/`, `/icons`, `/icons/bell`, `/components/button`, one template preview; axe 0 serious/critical | all 5 pages | at launch, re-checked weekly for 4 weeks | Lighthouse CI + axe in CI; Chrome QA (390/1440) |
| **G3** Agent onboarding | Time from opening `/agents` to the first successful MCP tool call | ≤ 2 min for Claude Code, Cursor and Codex | at launch | Hisan times each client once ⟦MEASURE: mcp_install_time⟧ |
| **G4** Draw to find | Top-5 accuracy on a 50-sketch test set drawn by Hisan; p95 latency on a mid-range Android | baseline ⟦MEASURE: draw_top5⟧ at launch; target ≥ 60% top-5 and ≤ 200 ms p95 within 30 days | launch + 30 days | `qa/draw/eval.ts` report; Chrome performance trace on Hisan's phone |
| **G5** Discovery | Icon pages indexed in Google; MCP directory listings | ≥ 300 icon pages indexed (Search Console) and listed in ≥ 3 MCP directories | within 30 days of launch (directories within 14) | Search Console coverage report; directory URLs in `LAUNCH-PLAN.md` |

Not a goal: download counts, user counts or revenue figures in public copy. Revenue is tracked privately by Hisan (`MONEY.md § 7`).

## 7. Principles (from `[FACT §9.1]`, in priority order)
1. Ship in 7 days with Must features — cut scope, never quality.
2. Truth: no invented numbers, claims or legal conclusions; ⟦MEASURE⟧ until measured.
3. Legal and licence safety (`LEGAL-CHECKLIST.md`).
4. A "wow" first impression on phone and desktop, with reduced motion and data saving honoured.
5. Fastest path from landing to copy/install, for humans and agents.
6. ৳0 per month at launch on free tiers.
7. One-person maintainability: one registry, typed code, CI, few dependencies.
8. SEO and shareability on every page from day 1.
