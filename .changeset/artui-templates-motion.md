---
"@tarunno/artui": minor
---

Templates, illustrations and marketing motion:
- **14 templates** at `@tarunno/artui/templates/<slug>` (page component plus `meta`), with a lazy loader at `@tarunno/artui/templates`: SaaS landing page, SaaS dashboard, AI workspace, agency, portfolio, editorial, storefront, Bangladeshi cash-on-delivery storefront (Bangla), restaurant, healthcare, university, coaching centre (Bangla), NGO donation and mobile app. All sample content is labelled as demo content.
- **Starter export:** `template:export <slug> --target vite|next|astro` writes a runnable project. `templates:build` writes the same starters as JSON for `artui create` and the site.
- **`ScenePlaceholder`:** 12 original flat illustration scenes drawn with theme tokens only, so they follow every palette in light and dark.
- **Marketing motion:** `ScrollReveal`, `NumberTicker`, `TextReveal`, `Marquee`, `SpotlightCard` and `StickyStorySection`. Each has a static rest state in the server render and a reduced-motion path. `Marquee`, `StickyStorySection` and `ScrollProgress` also follow a `data-aui-motion` change mid-session (for example a Display-menu toggle).
- **`labels` prop** on `LearningPath`, `LessonList`, `QuizQuestion` and `CertificatePreview`, so these components can show text in other languages, such as Bangla (including the certificate's Print button). English stays the default.
- **`formatNumber` prop** on `LessonList`, `LearningPath` and `LegalBar` (default Latin digits), for example `toBanglaDigits` on a Bangla page. `LegalBar` also takes a `label` for its links list.
- **Fix:** a `ScenePlaceholder` inside card media now fills the box instead of leaving an empty band below the art.
- **Fix:** `ScrollProgress` now has a reduced-motion path: under OS reduced motion or `data-aui-motion="reduced|none"` it stops listening to scroll and hides the bar (its space is kept).
- **Fix:** content waiting for a `ScrollReveal` or `TextReveal` entrance is shown when motion is turned down mid-session and when the page is printed.
