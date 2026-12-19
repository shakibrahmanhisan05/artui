# START-HERE.md — Hisan's runbook for the 7-day ArtUI build

**Goal:** ArtUI live at `https://artui.tarunno.tech` on **Tue 22 Dec 2026** (Day 7), with Articon, ArtUI, the palettes, the CLI and the MCP server published as `@tarunno/*` 1.0.0.
**Who does what:** three Claude Code sessions (SITE, ARTICON, ARTUI) build; you sign in, approve, type money values and post. Agents never type passwords, card numbers, 2FA codes or payment addresses, and never post, publish, pay or change DNS without your OK in chat.
**Read next:** this file → `CLAUDE.md` → `roadmap.md` §3 (your checkpoints per day). Everything else is for the agents.

---

## 1. Folders (do this first, about 10 minutes)
1. Create the GitHub repo ⟦ASK: github_repo⟧ (interim name `tarunno/artui`, public, empty, no README) and clone it to your computer.
2. Copy **every `.md` file and the `phase-prompts/` and `.claude/` folders from this package** into the repo root (keep the names exactly).
3. Make a folder `incoming/` in the repo root and put the three zips in it: `articon.zip`, `artui.zip`, `color-palettes-68.zip`. `incoming/` is gitignored — never commit it.
4. Commit only the `.md` files and `.claude/` (`git add *.md phase-prompts .claude && git commit -m "docs: spec package" && git push`).

## 2. Accounts checklist (Day 1 morning, about 2 hours in total; sign in yourself)
Tick each one in `PROGRESS.md → Accounts`. Free plans are enough unless a line says otherwise ⟦ASK: cf_paid⟧.

| # | Account | What to do | Needed by |
|---|---|---|---|
| A1 | GitHub | Repo from §1. Turn on secret scanning + push protection (Settings → Code security). Later the agents give you the list of secret *names*; you paste values in Settings → Secrets and variables → Actions. | Phase 0 |
| A2 | Cloudflare ⟦ASK: cloudflare_account⟧ | Sign up / sign in. Phase 0 adds `tarunno.tech` with you (DNS Option A, §3). Create an API token (template "Edit Cloudflare Workers") and paste it as GitHub secret `CLOUDFLARE_API_TOKEN`; copy your Account ID into `CLOUDFLARE_ACCOUNT_ID`. | Phase 0–1 |
| A3 | Convex ⟦ASK: convex_account⟧ | Sign in with GitHub, create project `artui`, create a production deploy key → GitHub secret `CONVEX_DEPLOY_KEY`. | Phase 1 |
| A4 | Turnstile (inside Cloudflare) | Add a widget for `artui.tarunno.tech` (managed). Site key → tell the SITE session (it's public); secret → Convex env `TURNSTILE_SECRET` (you paste it). | Phase 11 |
| A5 | npm ⟦ASK: npm_org⟧ | Create the org `tarunno` (free for public packages). Set up trusted publishing for the repo, or an automation token as GitHub secret `NPM_TOKEN`. | Phase 14 (create by Day 6) |
| A6 | Gumroad ⟦ASK: gumroad⟧ | Create the "Supporter Pack" product (pay what you want, from $3) ⟦ASK: supporter_pack⟧ — steps in `MONEY.md §2.1`. Verify payout setup. | Day 5 |
| A7 | Binance (mandatory) ⟦ASK: crypto_addresses⟧ | Find your **Pay ID** and the deposit addresses + networks you want to show. You will type them yourself in §5. Record the permission reference in `LEGAL-CHECKLIST.md §5` ⟦ASK: crypto_permission_ref⟧. | Day 5 |
| A8 | bKash ⟦ASK: bkash_number⟧ | Decide the personal number to show and read bKash's personal-account rules ⟦ASK: bkash_rules⟧ (`MONEY.md §2.3`). | Day 5 |
| A9 | Google Search Console ⟦ASK: search_console⟧ | Check whether you already have a **Domain** property for `tarunno.tech` (it covers the subdomain). If not, Phase 14 adds a URL-prefix property with you. | Phase 14 |
| A10 | Bing Webmaster ⟦ASK: bing⟧ | Sign in; Phase 14 imports from Search Console or verifies with you. | Phase 14 |
| A11 | Open Collective ⟦ASK: open_collective⟧ | Week 2 only (`MONEY.md §2.5`). | After launch |
| A12 | Resend (optional) ⟦ASK: lead_email⟧ | Only if you want `/hire` leads by e-mail (`ADRs.md` ADR-18). | Phase 11 |

## 3. Domain: `artui.tarunno.tech` (Phase 0, with you, about 30 minutes + waiting)
The plan is **Option A**: move only the *DNS* of tarunno.tech from get.tech to Cloudflare; your main site stays on Vercel and your Titan e-mail keeps working ⟦ASK: dns_option⟧.
1. The SITE session opens Cloudflare and the get.tech DNS panel in Chrome **after you sign in** and builds a side-by-side table of every record.
2. You check the table (especially MX, SPF, DKIM, DMARC — copied character for character) and say "OK" in chat.
3. **You** change the nameservers at get.tech to the two Cloudflare shows.
4. When Cloudflare says *Active*, open `https://tarunno.tech` and send yourself a test e-mail to your Titan inbox. Until it's active, the site runs on a `*.workers.dev` address.
5. Rollback any time: put the old nameservers back at get.tech.
Choose **Option B** (Cloudflare Pages + a CNAME at get.tech, no DNS move) if the panel shows something that can't be copied or you'd rather change nothing today.

## 4. Claude Code: Chrome and three parallel sessions
**Chrome.** Install the Claude in Chrome extension and sign in to it. Start Claude Code with Chrome enabled: `claude --chrome`, or run `/chrome` inside a session. Flags change — check `claude --help` first. You sign in to every website yourself; the agents only use pages you've opened in that browser.
**Three sessions with git worktrees.** Phase 0 (SITE) creates the worktrees. After the Phase 0 PR is merged:
```bash
# terminal 1 — SITE (repo root)
cd ~/code/artui && git switch track/site && claude --chrome
# terminal 2 — ARTICON
cd ~/code/artui-articon && claude --chrome
# terminal 3 — ARTUI
cd ~/code/artui-artui && claude --chrome
```
(Replace `~/code/artui` with your clone path. Phase 0 prints the exact paths into `PROGRESS.md`.)
**Kickoff message** — paste this as the first message in the SITE session on Day 1:
```
Read CLAUDE.md and AGENTS.md. Then run phase-prompts/PHASE-0-setup.md exactly. Work one task at a time, report in the phase's §11 format, and stop at every human checkpoint.
```
For every next phase, paste: `Run phase-prompts/PHASE-<n>-<name>.md exactly.` (ARTICON starts with PHASE-2, ARTUI with PHASE-3, both after Phase 0 is merged.)

## 5. Your money values (Day 5, about 20 minutes — only you)
1. Open `apps/web/src/config/support.ts` in your editor and type the Gumroad URL, Binance Pay ID, each crypto `{coin, network, address}` and the bKash number. Agents created the file with empty strings and never touch the values.
2. Make the hash list for CI. In **your own terminal** (not in a Claude chat), for the Pay ID and each address:
   ```bash
   printf '%s' 'PASTE-VALUE-HERE' | sha256sum | cut -d' ' -f1
   ```
   (macOS: `shasum -a 256`.) Put the hashes, one per line, into GitHub secret `SUPPORT_SHA256`.
3. Set the GitHub repo **variable** `SUPPORT_REQUIRED` to `true` (Settings → Secrets and variables → Actions → Variables). From now on CI fails if the crypto values are empty or changed without a new hash (`specs.md` S-40, PX-064).
4. Commit `support.ts` yourself (CODEOWNERS requires your review on any change to it).

## 6. Daily routine (each build day)
- **09:00** read `PROGRESS.md` (each session writes there) and `OPEN-QUESTIONS.md` (answer what you can in one line each).
- Paste the day's phase prompts into the three sessions (`roadmap.md §3` lists them).
- Do your checkpoints for that day (`roadmap.md §3`, right column) — each is short; the sessions stop and wait for you.
- **Merges** at 18:00 on Day 2 (M1), Day 4 (M2), Day 5 (M3): open the PRs, check CI is green, merge. Day 6 12:00 is the cut-off; later work ships as 1.1.x.
- **Evening:** glance at the live preview at phone size; reply "OK" or list issues.
- Never paste a password, token, address or 2FA code into a chat.

## 7. Launch-day checklist (Day 7, Tue 22 Dec)
- [ ] CI green on `main`; `SUPPORT_REQUIRED=true`; `/support` shows the crypto tab with your values.
- [ ] npm org exists; approve the publish in chat; check the five packages on npm.
- [ ] Approve `INDEXING=on`; check `https://artui.tarunno.tech/robots.txt` allows crawling.
- [ ] Submit the sitemap in Search Console and Bing (you press Submit).
- [ ] 11:00 post on LinkedIn and X; 20:00 Bangla Facebook post — drafts are in `launch/drafts/`; you edit and post them yourself (`LAUNCH-PLAN.md`).
- [ ] Watch `/mcp` errors and Convex usage with the SITE session until the evening.
- [ ] Write the launch-day line in `PROGRESS.md`.

## 8. Weekly maintenance after launch (about 30 minutes, once a week)
1. **Moderation:** open `/admin`; approve or reject new requests, supporter names and shared sketches (nothing goes public without you).
2. **Requests:** read the top-voted requests; tell a session which ones to plan next (one line each in `OPEN-QUESTIONS.md`).
3. **Health:** check the last CI run on `main`, Workers errors for `/mcp`, and Convex usage against the free-plan limits.
4. **Dependencies:** merge the week's Dependabot PRs that are green; leave anything red for a session to fix.
5. **Money:** check Gumroad, Binance and bKash yourself; update the transparency note on `/support` if you want (`MONEY.md §4`).
6. **Leads:** answer `/hire` leads; leads older than 12 months without a project are deleted (PX-028).
