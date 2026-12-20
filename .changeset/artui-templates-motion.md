---
"@tarunno/artui": minor
---

Templates, illustrations and marketing motion:
- **14 templates** at `@tarunno/artui/templates/<slug>` (page component plus `meta`), with a lazy loader at `@tarunno/artui/templates`: SaaS landing page, SaaS dashboard, AI workspace, agency, portfolio, editorial, storefront, Bangladeshi cash-on-delivery storefront (Bangla), restaurant, healthcare, university, coaching centre (Bangla), NGO donation and mobile app. All sample content is labelled as demo content.
- **Starter export:** `template:export <slug> --target vite|next|astro` writes a runnable project. `templates:build` writes the same starters as JSON for `artui create` and the site.
- **`ScenePlaceholder`:** 12 original flat illustration scenes drawn with theme tokens only, so they follow every palette in light and dark.
- **Marketing motion:** `ScrollReveal`, `NumberTicker`, `TextReveal`, `Marquee`, `SpotlightCard` and `StickyStorySection`. Each has a static rest state in the server render and a reduced-motion path.
- **`labels` prop** on `LearningPath`, `LessonList`, `QuizQuestion` and `CertificatePreview`, so these components can show text in other languages, such as Bangla (including the certificate's Print button). English stays the default.
- **Fix:** a `ScenePlaceholder` inside card media now fills the box instead of leaving an empty band below the art.
