# SEO-PLAN.md — ArtUI search plan
**Sources:** brief §4.7, specs S-36 (metadata, JSON-LD, sitemaps, robots, IndexNow), S-34 (registry), S-35.4 (OG), S-42 (llms). Where this file and specs.md differ, **specs.md wins** and this file is fixed.
**Expectation `[FACT §4.7]`:** indexing takes days to weeks. Launch-week traffic comes from community posts (LAUNCH-PLAN.md); search compounds later. No ranking or traffic numbers are promised anywhere.

## 1. URL map (real URLs only; never hash routes)
| Pattern | Count at launch | Indexed | Canonical | Notes |
|---|---|---|---|---|
| `/` | 1 | yes | self | hreflang ↔ `/bn` |
| `/icons`, `/icons/[name]`, `/icons/category/[slug]` | 1 + 617 + 24 | yes | self | aliases 301 → target |
| `/draw` | 1 | yes | self | — |
| `/components`, `/components/[name]`, `/components/category/[slug]` | 1 + 665 + 18 | yes | self | 274 alias URLs 301 → target (`_redirects`) |
| `/palettes`, `/palettes/[slug]`, `/palettes/group/[slug]` | 1 + 68 + 7 | yes | self | — |
| `/templates`, `/templates/[slug]` | 1 + ≥14 | yes | self | `/templates/[slug]/preview` = noindex |
| `/theme-lab`, `/agents`, `/benchmark`, `/support`, `/hire`, `/changelog`, `/requests`, `/supporters`, `/privacy`, `/license`, `/about` | 11 | yes | self (Theme Lab ignores `?t=`) | `/support` ↔ `/bn/support` |
| `/docs/*` | 9 | yes | self | `/docs/getting-started` ↔ `/bn/guide` |
| `/bn`, `/bn/support`, `/bn/guide`, `/bn/privacy` | 4 | yes | self | `lang="bn"` |
| `/admin`, `/404`, `/500`, `/offline` | — | no | — | robots + noindex |
| `/mcp`, `/r/*.json`, `/data/*` | — | no | — | not HTML; `/mcp` disallowed |
Trailing slash: **none** (Astro `trailingSlash: "never"`; Worker redirects `/x/` → `/x` with 301). Lower-case only; slugs from registry names (kebab-case for icons/palettes/templates; component names are kebab-cased: `/components/date-picker` — S-08 rule).

## 2. Metadata templates
Exact templates: **specs S-36 table**. Rules: title ≤ 60, description ≤ 155, unique per page (CI check over built HTML, AC-S36-1); H1 = item display name; first paragraph = registry `description` (Articon v1.1 adds descriptions and tags to every icon `[FACT ENHANCE-ARTICON]`). Numbers in titles/descriptions only if read from `meta.json` (e.g. "617 icons" is generated, never typed).

## 3. Structured data templates (JSON-LD, one `<script type="application/ld+json">` per page, `@graph` form)
**Icon page:**
```json
{ "@context": "https://schema.org", "@graph": [
  { "@type": "ImageObject", "name": "{displayName} animated icon", "description": "{description}",
    "contentUrl": "https://artui.tarunno.tech/data/registry/svg/{name}-outline.svg",
    "license": "https://artui.tarunno.tech/license", "acquireLicensePage": "https://artui.tarunno.tech/license",
    "creator": { "@type": "Organization", "name": "Tarunno", "url": "https://tarunno.tech" },
    "creditText": "Articon icons by ArtUI" },
  { "@type": "SoftwareSourceCode", "name": "{Component} (Articon)", "programmingLanguage": "TypeScript",
    "runtimePlatform": "React", "codeRepository": "https://github.com/{github_repo}",
    "license": "https://artui.tarunno.tech/license" },
  { "@type": "BreadcrumbList", "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Icons", "item": "https://artui.tarunno.tech/icons" },
    { "@type": "ListItem", "position": 2, "name": "{category}", "item": "https://artui.tarunno.tech/icons/category/{slug}" },
    { "@type": "ListItem", "position": 3, "name": "{displayName}" } ] } ] }
```
**Component page:** `SoftwareSourceCode` (name, description, programmingLanguage "TypeScript", runtimePlatform "React", codeRepository, license, `isPartOf` → `{"@type":"SoftwareSourceCode","name":"ArtUI"}`) + `BreadcrumbList`.
**Palette page:** `CreativeWork` (name, description = vibe + best for, `keywords` = group + mode, license) + `BreadcrumbList`.
**Template page:** `SoftwareSourceCode` + `CreativeWork` (image = screenshot URL) + `BreadcrumbList`.
**Docs:** `TechArticle` (headline, dateModified from git, author Organization Tarunno).
**Home:** `WebSite` (+ `potentialAction` `SearchAction` target `https://artui.tarunno.tech/icons?q={search_term_string}`) + `Organization` (Tarunno, logo = wordmark PNG).
**Never:** `AggregateRating`, `Review`, `Product` with offers, FAQ markup without visible FAQ, anything not visible on the page. `codeRepository` uses ⟦ASK: github_repo⟧ (interim `tarunno/artui`).
Validation: Schema.org validator + Google Rich Results test on 10 sample URLs before launch (AC-S36-2).

## 4. Sitemaps, robots, llms
- Sitemap index + 8 section sitemaps (S-36); `lastmod` = item source-hash change date; excluded: aliases, previews, noindex.
- `robots.txt` exact text in S-36; **staging/pre-launch:** `INDEXING=off` → `Disallow: /` + noindex meta on all pages. Phase 14 flips it to `on` on launch day, then submits sitemaps.
- `/llms.txt` and `/llms-full.txt` per S-42; linked from `/agents` and `/docs/agents`; not in sitemaps.

## 5. OG images (S-35.4)
1200×630 PNG, < 150 KB each; per type: icon (glyph 360 px on palette bg), component (screenshot), palette (5 swatches + name), template (screenshot), generic (title + wordmark). Text never smaller than 28 px; Bangla OG for `/bn*` uses Hind Siliguri. Cut C-06: per-component OG → one OG per component category.
`twitter:card = summary_large_image`; `og:image:alt` = page H1.

## 6. Keyword clusters (targets, not promises)
| Cluster | Example queries `[FACT §4.7]` + extensions | Landing pages | Content angle |
|---|---|---|---|
| Animated icons | animated bell icon svg · free animated icons react · animated icons for websites · animated svg icons free | `/icons/[name]`, `/icons`, category pages | per-icon description, 5 variants, motion notes, copy formats |
| Icon by topic | {topic} icon svg (e.g. shopping cart, hospital, wallet) | `/icons/category/[slug]` | category intro, count from data |
| Bangladesh icons | taka icon svg · ৳ icon · rickshaw icon · bkash style icon (no brand use) | `/icons/category/bangladesh`, `/icons/taka-sign` | BD pack story, Bangla keywords (`keywordsBn`) |
| React components | react ui components with sound · accessible react components · {component} react component | `/components/[name]`, `/components` | states, keyboard, ARIA, honest status |
| Bangla UI | bangla ui components · বাংলা UI কম্পোনেন্ট · bd phone number input react · taka format javascript | `/bn`, `/bn/guide`, BD components | Bangla-first copy |
| Templates | free website templates bangladesh · cod checkout template · ngo donation template · coaching centre website template | `/templates/[slug]` | one-command start |
| Palettes | {mood} color palette · dark premium palette · tailwind color palette {name} | `/palettes/[slug]`, groups | contrast data, exports |
| Agents/MCP | mcp server for icons · design system for ai agents · claude code ui components · cursor mcp ui library | `/agents`, `/docs/agents`, `/benchmark` | exact install strings, tool list |
Rules: no keyword stuffing; Bangla keywords appear only where Bangla text appears; no doorway pages.

## 7. Internal linking (S-36)
Each detail page: breadcrumb, category link, 8 related items (same category, nearest by tags), 1 cross-type link. Index pages link every category. Home links each hub. Footer links: hubs, `/agents`, `/support`, `/hire`, `/bn`, legal. Docs link to relevant components/icons by name. Max 3 clicks from `/` to any item (check with a crawl in Phase 13).

## 8. Search Console, Bing, IndexNow — steps (Phase 14; Hisan signs in himself)
1. **Google Search Console** ⟦ASK: search_console⟧: Hisan adds a **Domain property** for `tarunno.tech` (DNS TXT verification, done by Hisan in Cloudflare DNS) or a URL-prefix property for `https://artui.tarunno.tech` (HTML-tag verification: the agent adds the `<meta name="google-site-verification">` value Hisan pastes into `apps/web/src/config/verification.ts`). Submit `sitemap-index.xml`.
2. **Bing Webmaster Tools** ⟦ASK: bing⟧: import from Search Console (Hisan clicks) or add site + meta tag; submit sitemap.
3. **IndexNow:** key file `/{INDEXNOW_KEY}.txt` deployed; on each deploy with `INDEXING=on` the deploy workflow posts changed URLs (S-36). Bing and Yandex consume it; Google does not.
4. Check "URL inspection" for `/`, `/icons/bell`, `/components/button`, `/bn`, then request indexing for those 4 only.
Agents never sign in to these consoles; Chrome QA may read reports only when Hisan has signed in and asks.

## 9. 30-day post-launch checks
| Day | Check | Action if bad |
|---|---|---|
| 1 | Sitemaps "Success" in GSC and Bing; robots not blocking | fix and resubmit |
| 2 | `site:artui.tarunno.tech` shows any pages; 404 report empty | fix links |
| 3 | Rich Results test on 10 URLs; Core Web Vitals field data (if any) | fix markup / perf |
| 7 | GSC Pages report: indexed vs "Discovered – not indexed"; duplicate-without-canonical count | improve unique copy on thin pages; check alias 301s |
| 7 | Top queries (if any): map to clusters above | add internal links to rising pages |
| 14 | Crawl stats; server errors; Cloudflare analytics referrers | — |
| 14 | `/bn` pages indexed with `lang=bn` | check hreflang pairs |
| 21 | Pages with impressions but CTR < 1 %: rewrite title/description from data (not clickbait) | — |
| 30 | Write `qa/out/seo-30d.md`: indexed count, top 20 queries, top 20 pages, actions taken ⟦MEASURE: cwv⟧ | plan v1.1 content |
`seo-auditor` agent runs the on-site checks (titles, meta, JSON-LD, links, sitemap) before launch and on Day 7 and Day 30.
