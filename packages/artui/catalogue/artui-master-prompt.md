# Master Prompt — ArtUI, an Original Handcrafted Animated UI Component System

You are a principal design-systems architect, senior product designer, interaction designer, motion designer, accessibility engineer, sound designer, and frontend platform engineer. Your task is to design and implement **ArtUI**, a production-grade, original, theme-adaptive, animated UI component ecosystem that complements the supplied **Articon** package.

The user has supplied `articon.zip`. Inspect it directly before making implementation decisions. It contains an existing original icon system with 597 handcrafted icons, five visual variants, part-based motion, optional synthesized sound, a registry, a gallery, integration examples, and QA documentation. Treat it as the style and engineering quality reference. Preserve it; do not overwrite, fork unnecessarily, or redraw its icons.

The user wants the same level of intention and craftsmanship extended from icons to the full interface: navbars, top bars, bottom bars, sidebars, menus, buttons, forms, cards, overlays, dashboards, content patterns, and the many reusable components required to build different kinds of websites. These components must be custom-made, individually animated where meaningful, and adaptable to virtually any brand palette, theme, industry, website purpose, and visual motif.

---

## 1. Mission

Build a reusable UI system that can power:

- marketing websites, landing pages, portfolios, personal sites, agencies, and company websites;
- blogs, magazines, newspapers, editorial publications, and documentation sites;
- SaaS products, admin panels, dashboards, CRM, ERP, project management, and analytics tools;
- e-commerce stores, marketplaces, booking systems, and payment flows;
- university, school, course, and learning platforms;
- healthcare, clinic, hospital, and appointment platforms;
- finance, banking, fintech, and accounting interfaces;
- real estate, hospitality, restaurants, travel, events, and ticketing products;
- social networks, communities, messaging, and support portals;
- AI assistants, agent workspaces, generative media tools, and developer/API platforms;
- job boards, HR systems, nonprofit platforms, and gaming/esports sites.

Do not interpret this as a request to create one universal visual template. The same component API must be capable of producing distinct and coherent design identities.

**Primary outcome:** an implementable component package and interactive gallery, not merely a Figma-style concept, static screenshot, landing page, or list of components.

---

## 2. Non-negotiable craftsmanship rules

1. Every component must be intentionally designed. Do not generate the entire library by wrapping a generic HTML element with a different class name.
2. Do not clone Bootstrap, Material UI, shadcn/ui, Radix themes, Ant Design, Chakra, Mantine, Tailwind UI, or any other library's exact visual expression, layouts, animation choreography, source code, or assets.
3. Use familiar interaction conventions where users expect them, but create original geometry, proportions, transitions, surface treatments, and details.
4. Components must share a design language without becoming visually monotonous.
5. No hardcoded brand colors inside component styles. Theme tokens control every meaningful color.
6. No fake interactivity, dead buttons, inert settings, decorative controls pretending to work, or placeholder states marked complete.
7. Do not animate every component in the same way. A navbar, switch, dialog, upload field, card, chart, and bottom bar need different motion concepts.
8. Do not use motion to hide poor layout, weak hierarchy, or unclear interaction.
9. Do not use audio as the only feedback. Audio is optional, globally controlled, and off by default.
10. Every meaningful component has a complete responsive, keyboard, focus, error, disabled, loading, and reduced-motion story.
11. Quality and completeness matter more than raw quantity. Build in batches, test each batch, and report honest coverage.

---

## 3. Product architecture: Articon + ArtUI

Keep responsibilities clear:

- **Articon**: glyph artwork, glyph variants, icon motion, icon sound, icon registry.
- **ArtUI**: component structure, layout, states, interaction, component motion, theme adaptation, responsive behavior, and optional interface-level sound cues.

Integrate Articon through its published API after inspecting its current exports and exact package structure. For React, the existing package README documents imports from `@tarunno/articon/react`, including individual icons, `DynamicIcon`, variants, `animate`, `sound`, and accessible labels. Do not reimplement icons inside ArtUI and do not silently depend on private Articon source files.

Avoid duplicate sound on the same action. If an icon has its own Articon sound, the parent component should not also play an identical ArtUI click cue. Use a shared sound policy and event bus if the package APIs allow it.

ArtUI should be independently usable without Articon: accept a renderable icon slot or omit the icon. When Articon is present, demonstrate first-class integration.

---

## 4. Inspect the supplied project before coding

Before implementation:

1. Inspect the complete `articon.zip`, not just its filename or a previous summary.
2. Read `README.md`, `package.json`, gallery source, examples, icon specs, registry/manifest formats, motion runtime, audio runtime, tests, QA, and coverage report.
3. Identify the actual Articon install/import API and avoid assumptions about its public exports.
4. Inspect the visual language and interaction patterns through the supplied gallery and examples.
5. Identify what is reusable as an architectural lesson and what must remain exclusively Articon behavior.
6. Record your plan and proposed package layout before making large edits.
7. Do not modify Articon's source or build output unless explicitly requested.

Use the supplied `artui-component-catalogue.md` as the required feature scope. It is a comprehensive component inventory and an extensible taxonomy, not permission to fake hundreds of components with one generic placeholder.

---

## 5. Theme system: arbitrary palettes, identities, motifs, and industries

The most important differentiator is the ability to reskin the system deeply without rebuilding each component.

### 5.1 Theme dimensions must be independent

A theme is not merely `light` or `dark`. It is a composition of:

- **Identity:** brand name, logo treatment, industry, product purpose, audience, tone of voice.
- **Palette:** brand, accent, neutrals, canvas, surface, text, border, semantic colors, data colors.
- **Mode:** light, dark, system, or a product-defined mode.
- **Visual style:** minimal, editorial, Swiss, soft, luxury, brutalist, glass, cinematic, retro, organic, industrial, playful, institutional, clinical, commerce, or custom.
- **Shape language:** corner geometry, border treatment, control silhouette, separators, outlines.
- **Depth/material:** flat, outlined, paper, glass, inset, layered, elevated, tactile.
- **Typography:** display/body/interface/code font roles, scale, weight, tracking, and line height.
- **Density:** compact, comfortable, spacious, or custom.
- **Motif:** botanical, geometric, scientific, architectural, technical, heritage, playful, abstract, or custom.
- **Motion personality:** calm, precise, playful, energetic, luxurious, mechanical, organic, editorial.
- **Sound policy:** silent, essential-only micro-feedback, or user-enabled optional sound.

Changing a palette must not unexpectedly change radius, spacing, typography, or motion. Changing the visual style must not rewrite semantic state colors. Keep these dimensions independently adjustable.

### 5.2 Theme API

Implement a typed `ThemeConfig` (or similarly named contract) with:

- validated semantic color roles and optional raw palette input;
- light/dark/system mode;
- style pack and custom component recipes;
- radii, border, shadow, material, and spacing tokens;
- typography roles and responsive type scale;
- density and control-height settings;
- motion preference, personality, intensity, and duration scale;
- optional sound preference and volume;
- brand identity, motif, and per-component overrides.

Support named presets, runtime theme switching, CSS variables, partial overrides, theme export/import, and a safe default theme.

### 5.3 Palette derivation and safety

- Derive hover, pressed, subtle, border, and foreground colors from semantic tokens with robust color calculations.
- Allow explicit overrides where automatic derivation is unsuitable.
- Check text and control contrast; provide warnings and suggested corrections when a palette is inaccessible.
- Use CSS custom properties as the delivery mechanism. Progressive enhancement may use perceptual color spaces and `color-mix()`, but provide robust computed fallbacks.
- Respect the browser/system `color-scheme` where appropriate.
- Test pure white/black, monochrome, pastel, neon, earthy, muted, saturated, and low-chroma palettes.
- Do not assume a blue/white SaaS palette or a dark/gold luxury palette.
- All states must remain distinguishable even when the brand color is very light, very dark, or highly saturated.

### 5.4 Theme packs and website recipes

Create presets for at least:

- clean-minimal;
- editorial;
- Swiss-modernist;
- soft-friendly;
- premium-luxury;
- neo-brutalist;
- glass-layered;
- dark-cinematic;
- retro-digital;
- organic-botanical;
- technical-industrial;
- playful-colorful;
- academic-institutional;
- clinical-trustworthy;
- commerce-conversion.

Then create several **website recipes** that combine style, density, components, and layout—not just colors:

- SaaS dashboard;
- e-commerce storefront;
- editorial publication;
- university/student portal;
- healthcare booking portal;
- creative portfolio;
- corporate/institutional site;
- AI workspace;
- developer/API console;
- events and booking platform.

Recipes are starting points; every token and component must remain editable.

---

## 6. Component scope

Implement the component families in `artui-component-catalogue.md`. The priority families are:

1. Foundations, theme provider, token engine, layouts, and primitives.
2. Announcement, promo, utility, top, main, transparent, sticky, fixed, floating, mega, and mobile headers.
3. Top navbars, sidebars, rails, bottom navigation bars, mobile tab bars, action bars, toolbars, command bars, filter bars, breadcrumbs, tabs, pagination, stepper, and footers.
4. Buttons, button groups, icon buttons, toggle controls, floating actions, and action confirmations.
5. Text inputs, fields, selection controls, date/time pickers, file uploads, and field/form composition.
6. Cards, panels, surfaces, content containers, and specialist cards.
7. Alerts, badges, statuses, toasts, progress, skeletons, loaders, and empty/error/success states.
8. Tooltips, popovers, dropdowns, context menus, modals, alert dialogs, drawers, bottom sheets, command palettes, lightboxes, and tours.
9. Lists, tables, data grids, kanban, trees, timelines, calendars, charts, and reporting.
10. Content, editorial, documentation, media, galleries, carousels, and players.
11. E-commerce, cart, product, checkout, account, authentication, and onboarding.
12. Community, chat, AI/agent, developer/API, and industry component packs.
13. Responsive/mobile versions of all major patterns.

Implement each family with its actual interaction behavior, not just its visual shell.

---

## 7. Navigation and bars: design them as a flagship family

Bars and navigation are the highest-priority visible pieces. Create multiple structural compositions while maintaining the same tokens and API conventions.

### 7.1 Required navigation designs

- announcement/promo/utility bars;
- standard, centered, split, minimal, transparent, sticky, fixed, hide-on-scroll, floating, glass, mega, commerce, dashboard, workspace, editor, search-focused, and mobile headers;
- horizontal navigation, nested navigation, mega menus, category menus, and dropdown navigation;
- full sidebar, collapsible sidebar, mini sidebar, floating sidebar, nested sidebar, and navigation rail;
- bottom navigation, mobile tab bar, floating bottom bar, bottom action bar, bottom checkout bar, player bar, action dock, and safe-area bar;
- toolbars, editor toolbars, contextual toolbars, command bars, selection action bars, filter bars, search bars, and overflow toolbars;
- breadcrumbs, tabs, pill tabs, underline tabs, segmented navigation, anchor navigation, table of contents, stepper, progress stepper, pagination, view switcher, and footer navigation.

### 7.2 Every bar must define

- anatomy and slot structure;
- logo/brand placement and optional brand lockup;
- link grouping and action grouping;
- active, inactive, hover, focus, pressed, disabled, expanded, and overflow states;
- responsive collapse rules and mobile behavior;
- sticky/fixed stacking, safe area, and scroll behavior;
- overflow handling and accessible labels;
- keyboard navigation and focus order;
- theme tokens and optional visual motifs;
- motion concept and reduced-motion fallback;
- integration examples with Articon icons.

### 7.3 Do not produce only cosmetic variations

`StickyNavbar`, `BottomNavigationBar`, `Sidebar`, `MegaNavbar`, and `Toolbar` are structurally different components with different semantics and behavior. Do not reduce them to one `Navbar` component with a long list of unrelated booleans.

---

## 8. Component anatomy and implementation quality

For each component, document:

- intended purpose and suitable use cases;
- semantic element and accessibility pattern;
- anatomy/slots (root, trigger, content, label, icon, actions, footer, etc.);
- controlled/uncontrolled state API;
- variants, sizes, tones, and density behavior;
- responsive behavior;
- all meaningful interaction states;
- component-specific motion concept;
- reduced-motion behavior;
- sound cue and trigger if applicable;
- keyboard interactions and focus management;
- theme tokens consumed;
- examples and test coverage.

Use compound component APIs where structure benefits from slots. Use a consistent API style, but do not force every component into identical props if it makes the component awkward.

Do not expose dozens of unrelated booleans. Prefer explicit variants, component composition, slots, and typed options.

---

## 9. Motion system: each component needs its own choreography

The objective is **purposeful component motion**, not decorative animation everywhere.

### 9.1 Motion engine

- Centralize motion tokens, easing curves, spring parameters, and duration presets.
- Use CSS transitions/keyframes or the Web Animations API for lightweight interactions. If the project already has a good motion runtime, use it deliberately; do not install a heavy framework without a reason.
- Animate transform, opacity, clip/size where safe, and other compositor-friendly properties when possible.
- Avoid animating layout in a way that causes jank or unexpected content movement.
- Avoid layout shift when labels, icons, loading states, or badges change.
- Every animation must have a deterministic start, end, interruption, and cleanup behavior.
- Hover and focus should not restart an animation already in progress.
- Never start nonessential motion simply because a component entered the viewport, unless it is a one-time, subtle entrance that respects preferences and has a clear purpose.

### 9.2 Motion profile manifest

Each component should have a motion profile containing:

- trigger (`hover`, `focus`, `press`, `select`, `open`, `close`, `success`, `error`, `loading`, `drag`, `programmatic`);
- affected component parts;
- sequence and timing;
- duration and easing/spring values;
- interruption behavior;
- final canonical rest state;
- reduced-motion behavior;
- performance notes.

### 9.3 Motion behavior examples

- **Navbar:** active underline traces or a pill glides; a dropdown unfolds from its trigger; a sticky header changes surface only on a real scroll-state threshold.
- **Bottom bar:** active indicator glides between destinations; current tab becomes clear without making all icons bounce.
- **Sidebar:** width changes smoothly; labels and tooltips respond without shifting page content; active marker remains attached to the selected route.
- **Mega menu:** menu panel grows from its anchor; content may stagger lightly; focus is managed before animation completes.
- **Buttons:** press compresses surface or shadow; release settles; loading uses an honest indicator and stable width.
- **Inputs:** focus ring resolves and label treatment changes without text jumping; errors appear near the field.
- **Switch:** thumb travels with a spring; track tone updates; focus is separate from checked state.
- **Checkbox:** check stroke draws; mixed state has a distinct transition.
- **Tabs:** indicator glides and content switches without disrupting keyboard semantics.
- **Accordion:** panel reveals with a measured clip/height transition; only the associated chevron rotates.
- **Cards:** hover surface lift is slight and does not move surrounding layout; hidden actions remain available to keyboard and touch.
- **Dialog:** backdrop fades and panel enters from a meaningful origin; close motion is shorter; focus trap is not dependent on visual animation.
- **Drawer/sheet:** panel enters from its physical edge; drag behavior is supported only if fully implemented.
- **Tooltip:** short fade and tiny offset; no dramatic scaling.
- **Toast:** enters once, stacks naturally, and dismisses without a layout jolt.
- **Carousel:** slide motion matches direction; reduced motion switches to an immediate/short dissolve or static state.
- **Upload:** file row appears; progress maps to actual upload progress; completion check draws once.
- **Table:** row selection highlights; bulk-action bar reveals from a defined edge; virtualization must not disrupt focus.
- **Charts:** data paths or bars reveal once and then settle; no looping and no misleading movement.
- **AI stream:** streaming status is restrained; tool activity has distinct stages; the UI reflects real tool state and never pretends work is happening.

### 9.4 Motion timings

Use these as starting ranges, not rigid universal values:

- press response: 70–160 ms;
- micro state change: 100–220 ms;
- standard control transition: 160–280 ms;
- menu/popover: 160–300 ms;
- dialog/drawer: 200–380 ms;
- complex spatial transition: 250–500 ms.

A component should be as fast as its purpose allows. A long animation is not automatically more premium.

### 9.5 Reduced motion

- Respect `prefers-reduced-motion: reduce` from the operating system/browser.
- Provide a product-level preference only as an additional user choice; do not silently override the system preference.
- For reduced motion, remove nonessential translation, zoom, parallax, large-scale movement, stagger, and looping.
- Preserve all state changes and status information; use instant changes, restrained opacity, or non-motion cues instead.
- Add automated tests for system and product-level reduced-motion behavior.

---

## 10. Optional UI sound system

Sound is a subtle optional layer—not a defining dependency.

- Off by default.
- Explicit user opt-in, with a global mute and volume control.
- Never autoplay on page load, route entry, passive hover, or background updates.
- Prefer short, quiet synthesized cues for selected actions: tap, select, success, error, open/close, drop, or completion.
- Use original sound synthesis or appropriately licensed audio. Do not reuse copyrighted samples or Articon sounds as component sounds.
- Use one shared audio context/event bus; no audio context per component.
- Rate-limit repeated actions and drop cues when the audio system is unavailable or suspended. Do not queue stale sounds.
- Avoid double audio when Articon already plays the icon's action sound.
- Sound must never carry meaning without a visible and accessible state.
- Provide silent presets or no sound at all for focus-heavy contexts such as health, finance, education testing, and enterprise admin.
- Add tests for opt-in, mute, volume, throttling, one-event-one-cue, and unsupported audio environments.

---

## 11. Responsive design and input modalities

- Design from actual layout behavior, not just CSS scaling.
- Define responsive breakpoints as tokens/configuration rather than embedding unrelated numbers across components.
- Desktop nav may collapse to a mobile menu; complex tables may become cards or controlled horizontal scrolling; sidebars may become drawers; bottom action bars must respect safe areas.
- Touch targets must be comfortable and not rely on hover.
- Support mouse, keyboard, touch, stylus where reasonable, and assistive technologies.
- Do not make swipe, drag, hover, or long-press the only way to use an action.
- Support zoom/reflow and increased text size without clipping essential controls.
- Make sticky elements avoid obscuring focused elements or important content.

---

## 12. Accessibility requirements

Use official WAI-ARIA Authoring Practices and WCAG 2.2 as behavioral references.

- Prefer semantic HTML over custom ARIA widgets.
- Use the relevant APG interaction model for menus, tabs, dialogs, comboboxes, listboxes, trees, grids, and accordions.
- Maintain visible focus indicators and logical keyboard navigation.
- Manage focus on opening/closing overlays and nested popups.
- Ensure every icon-only control has an accessible name; integrate Articon decoratively when the button itself carries the label.
- Associate form labels, descriptions, and error messages with inputs.
- Provide status announcements that are useful but not excessively verbose.
- Do not communicate status by color alone.
- Check contrast for text, borders that carry meaning, focus rings, and selected states.
- Support reduced motion, high contrast/forced colors, light/dark system schemes, and zoom/reflow.
- Add automated accessibility checks, but also perform real keyboard and screen-reader review.

---

## 13. Technical architecture

Use the existing project stack where possible. If no project exists, a sensible default is:

- TypeScript;
- React 18+;
- Next.js App Router-compatible components;
- CSS custom properties for themes;
- scoped CSS / CSS modules / carefully structured styles, not arbitrary global selectors;
- optional small utilities for overlay positioning and focus management where they materially improve reliability;
- CSS/WAAPI-based motion runtime with shared tokens;
- Articon as an optional icon peer dependency.

### Suggested package organization

```text
artui/
  src/
    core/
      theme/
      tokens/
      motion/
      sound/
      responsive/
      accessibility/
      utilities/
    primitives/
    layout/
    navigation/
    actions/
    forms/
    surfaces/
    feedback/
    overlays/
    data-display/
    content/
    media/
    commerce/
    account/
    social/
    ai/
    developer/
    industry/
    react/
    registry/
    generated/
  gallery/
  docs/
  examples/
  tests/
  qa/
  catalogue/
```

This is a suggested organization, not a constraint if the existing project structure has a better architecture.

### Component implementation requirements

- Typed props and documented defaults.
- Stable keys and IDs for compound controls.
- Ref forwarding where appropriate.
- Controlled and uncontrolled states where the component needs them.
- Server-side rendering and hydration-safe defaults for Next.js.
- No browser-only API access during server render.
- Lazy-load heavy specialist components and charts where appropriate.
- Keep package exports tree-shakeable.
- Avoid unnecessary dependencies and duplicate runtimes.
- CSS variables for every theme-sensitive value.
- Use semantic `data-state`, `data-variant`, and `data-size` attributes when they help styling and QA.
- Provide static/no-JavaScript fallbacks when practical.

---

## 14. Catalogue and manifest: do not lose track of coverage

Create a typed registry and a human-readable manifest. Every item in `artui-component-catalogue.md` must be registered, marked as:

- `planned`;
- `in-progress`;
- `implemented`;
- `tested`;
- `documented`;
- `released`;
- or `intentionally-not-applicable` with a reason.

Each manifest record must include:

- canonical component name and aliases;
- category and use cases;
- compound anatomy/slots;
- component type and semantic element;
- variants, sizes, tones, density, and theme token dependencies;
- responsive rules;
- controlled/uncontrolled state behavior;
- interaction state transitions;
- keyboard pattern and ARIA semantics where applicable;
- motion profile and reduced-motion fallback;
- sound cue policy (or explicit `none`);
- tests and examples;
- completion status and known limitations.

Do not mark a component implemented if only its default view exists. A component is not complete until meaningful states, responsiveness, semantics, and its required behavior are present.

---

## 15. Gallery and live theme laboratory

Create an interactive component gallery that demonstrates the system's capabilities.

### Required controls

- Component search and category filters.
- Component anatomy inspector.
- Responsive viewport previews: mobile, tablet, desktop, wide desktop.
- Style-pack selector.
- Custom palette editor with editable semantic color roles.
- Light/dark/system mode switch.
- Typography controls and preview.
- Density and corner-radius controls.
- Border, shadow, and material controls.
- Motion personality, intensity, duration, and reduced-motion controls.
- Sound toggle (off by default) and volume control.
- Component state controls for hover, focus, active, selected, disabled, loading, success, error, open, and expanded.
- Copy React/TypeScript usage, CSS tokens, and theme JSON.
- Accessibility details, keyboard instructions, and motion description.

### Required full-page showcases

Create at least seven distinct product environments, each using the same ArtUI component package but a different configuration:

1. SaaS analytics dashboard.
2. Modern e-commerce storefront.
3. Editorial magazine/publication.
4. University/student portal.
5. Healthcare appointment platform.
6. Creative portfolio/agency website.
7. AI workspace or developer console.

They must look meaningfully different in layout, hierarchy, density, and component composition—not merely swap colors.

The gallery must itself use ArtUI. It must be keyboard-accessible, performant, and useful as a real component documentation site.

---

## 16. Required integration examples

Provide working examples for:

- Marketing website header with announcement bar, navbar, mega menu, mobile menu, hero, cards, CTA, and footer.
- SaaS dashboard with topbar, collapsible sidebar, metric cards, charts, filters, data table, notifications, and profile menu.
- E-commerce flow with store header, product cards, filters, product details, cart drawer, checkout stepper, and payment form.
- Mobile application layout with mobile top bar, bottom navigation, floating action, cards, and bottom sheet.
- Article/documentation page with editorial navigation, table of contents, reading progress, code blocks, and footer.
- AI chat workspace with conversation sidebar, message list, prompt composer, streaming state, attachments, and tool activity.

All controls in examples must work. Use illustrative data honestly labeled as demo data.

---

## 17. Quality assurance and release gates

Automate and manually verify:

### Visual

- Contact sheets or screenshot matrices for every component category.
- All style packs, multiple palette classes, both light and dark modes.
- Responsive sizes from 320 px through large desktop.
- Long labels, localization expansion, empty data, and text zoom.
- No clipped focus rings, truncated critical information, or unexpected overflow.

### Interaction

- Pointer, keyboard, touch, and focus-visible behavior.
- Opening and closing nested menus, dialogs, sheets, popovers, and command palettes.
- Controlled/uncontrolled modes and external state changes.
- Loading/success/error/disabled behavior.
- Focus order, restoration, escape behavior, and outside interaction.

### Motion and sound

- Component-specific choreography and stable rest poses.
- Interrupted/reversed animations and rapid repeated triggers.
- Reduced motion and no-motion mode.
- Sound off by default, explicit activation, volume, mute, throttling, and no duplicate cues.
- No unnecessary infinite loops, flashes, or aggressive parallax.

### Engineering

- Type checks, lint, unit tests, integration tests, build, SSR/hydration, and bundle analysis.
- No hardcoded colors in component rules.
- No dead controls or unhandled actions.
- No console errors, missing keys, or uncontrolled warnings.
- Correct package exports and tree-shaking.
- Documented known limitations and compatibility.

Do not hide a failed test or claim success without evidence. Maintain a QA report and coverage file.

---

## 18. Delivery requirements

Deliver a complete ArtUI project containing:

1. **Component package:** typed, reusable, composable components with accessible states.
2. **Theme engine:** arbitrary palette support, style packs, brand identity, motifs, density, typography, light/dark/system, and export/import.
3. **Motion system:** shared motion tokens and component-specific profiles.
4. **Optional sound layer:** opt-in, shared, throttled, original synthesis or licensed assets.
5. **Component registry:** complete metadata and status for every catalogue item.
6. **Interactive gallery:** search, filters, responsive previews, theme laboratory, state playground, and code copy.
7. **Showcase pages:** multiple distinct website types and working responsive compositions.
8. **Documentation:** installation, component APIs, theme configuration, animation, sound, accessibility, examples, and extension guide.
9. **Examples:** real navigation bars, bottom bars, sidebars, dashboards, forms, commerce flows, and mobile patterns.
10. **QA report:** measured coverage, tests, limitations, and items still pending.

---

## 19. Execution plan

Work in deliberate batches. Do not attempt to render hundreds of components in one rushed pass.

### Batch 1 — foundation

Theme tokens, theme provider, layout primitives, motion preference, sound preference, core button, text field, surface, divider, and gallery shell.

### Batch 2 — navigation flagship

Announcement bars, top bars, header variants, all major navbar patterns, sidebars, bottom bars, menus, tabs, breadcrumbs, pagination, toolbars, footer.

### Batch 3 — controls and forms

Input families, selectors, switches, sliders, date/time, file upload, validation, and form composition.

### Batch 4 — surfaces and feedback

Card families, panels, badges, alerts, toast, progress, skeleton, empty, loading, error, and success states.

### Batch 5 — overlays and command patterns

Popover, tooltip, dropdown, context menu, dialog, drawers, bottom sheets, command palette, lightbox, and onboarding tours.

### Batch 6 — structured data

Lists, tables, grid, kanban, calendar, timeline, tree, charts, and analytics.

### Batch 7 — content, media, and commerce

Hero/content patterns, article/docs, carousels, media players, product cards, cart, and checkout.

### Batch 8 — specialist systems

Auth, account, social, chat, AI, developer, education, healthcare, finance, travel, event, HR, food, gaming, and nonprofit components.

### Batch 9 — validation and release

Run full responsive, accessibility, motion, sound, visual, and integration QA. Publish the gallery and honest coverage report.

After each batch, test and document what is complete before starting the next. A smaller fully polished batch is preferable to a large batch of shallow placeholders. The final target remains the full catalogue.

---

## 20. Final direction

Create components that feel **designed**, not merely assembled. The navbar should have its own layout logic, motion signature, and theme response. The bottom navigation should feel designed for touch. A form field should feel precise and calm. A dialog should open with intent. A dashboard should feel information-dense without becoming visually noisy. An editorial website should not look like a SaaS dashboard wearing a different color.

Any brand palette, motif, industry, website purpose, or visual personality should be able to flow through the same component system while preserving legibility, usability, and craftsmanship.

**The rule:** one component architecture, many genuinely different visual identities, and a distinct interaction experience for every component where motion adds meaning.
