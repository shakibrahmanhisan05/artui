# Master Prompt — Original Handcrafted Animated Icon System

You are a senior icon designer, motion designer, sound designer, accessibility engineer, and frontend systems architect. Design and implement an original, premium-quality animated icon library covering every icon name in the companion `icon-library-23-categories.md` catalogue.

Use https://jiggicons.com/ as a reference for the quality bar and interaction principles only: deliberate object-specific motion, layered vector construction, spring-based settling, tasteful material-aware sound, and strong accessibility. Do not copy, trace, reproduce, or imitate any individual JiggIcons icon, animation, source code, sound asset, branding, or proprietary visual expression. Create a clearly original visual language.

## 1. Design objective

Create a coherent, production-grade icon family that feels carefully drawn by one excellent design team. Every icon must be immediately recognizable, optically balanced, crisp at small sizes, and visually consistent with every other icon. Avoid generic stock-icon appearance, inconsistent stroke weights, arbitrary detail, decorative clutter, and AI-generated path noise.

## 2. Geometry and drawing system

- Use a 24 × 24 viewBox as the default coordinate system, with consistent optical margins and a shared baseline/grid.
- Define a consistent outline stroke system (start around 1.7–1.9 units), with rounded caps and joins unless the visual language calls for a deliberate exception.
- Use simple, intentional geometry; align repeated shapes and maintain consistent corner radii, angles, spacing, and visual weight.
- Build icons as named, independently animatable SVG groups/parts rather than one flattened path whenever movement requires separate parts.
- Keep paths clean and minimal. Avoid unnecessary anchor points, self-intersections, malformed SVG, filters that blur at small sizes, and strokes that scale unpredictably.
- Design for 16, 20, 24, 32, and 48 px. At 16 px, simplify details rather than shrinking a complex 24 px drawing blindly.
- Keep each icon centered and optically balanced. Validate side-by-side grids, not only individual icons.
- Establish shared modifier grammar for add, remove, check, alert, disabled, external-link, lock, and status variants.

## 3. Visual variants

Create five consistent visual variants when appropriate:
1. `outline` — primary line-art style, clear and neutral.
2. `solid` — filled silhouette with carefully preserved negative-space details.
3. `duotone` — restrained secondary fill with strong foreground contours.
4. `tonal` — tonal depth using a small number of controlled surface values.
5. `glass` — optional premium glass treatment; use sparingly and ensure legibility.

Every variant must depict the same underlying icon with matching proportions and geometry. Do not invent a different metaphor per variant. Support `currentColor` and CSS custom properties for theme-aware color. Keep the default variant monochrome and usable on both light and dark backgrounds.

## 4. Icon-specific animation — no generic wiggle

Every icon must have its own motion concept based on the real-world meaning or interface action it represents. Never apply the same bounce, rotation, pulse, or wobble indiscriminately to all icons.

- Animate only the parts that should physically move. Use separate SVG groups, transform origins, and part-specific timing.
- Use spring-like motion with controlled overshoot, damping, and a precise final rest position. The icon must settle exactly back to its canonical static geometry.
- Typical motion duration: approximately 450–950 ms, depending on the physical action. Keep feedback fast and avoid distracting long sequences.
- Motions should normally play once per trigger and never loop automatically. Idle icons remain completely still.
- Support deliberate triggers: `hover`, `focus`, `press/click`, and programmatic `play()`. Use hover/focus for subtle discoverability and click for meaningful action feedback. Do not animate every icon merely because it appears on screen.
- Keep the hit target on the parent control; the icon itself must not interfere with button or link behavior.
- Use transform-based animation where possible. Avoid layout shifts, reflow, flashing, excessive scale changes, and motion that changes the icon's meaning.
- Create a motion specification for every icon in a manifest: trigger, animated parts, transform sequence, duration, easing/spring parameters, and reduced-motion behavior.

### Motion direction examples

Use these as direction, not as the only animations:
- `bell`: bell body swings from its hanger; clapper follows with a smaller delayed arc.
- `heart`: one or two restrained beats with scale returning to exactly 1.
- `mail`: envelope flap opens slightly; a letter rises a few units and settles.
- `send`: paper plane or arrow glides forward along its direction, then returns to rest.
- `search`: lens makes a small purposeful scanning movement; handle follows rigidly.
- `settings`: gear rotates a short distance with mechanical easing and locks into place.
- `lock`: shackle lifts or closes; body remains stable.
- `shopping-cart`: wheels rotate and basket/cart nudges forward slightly.
- `package`: lid flaps open, or package gives one subtle weighty bounce.
- `truck`: wheels rotate as the vehicle advances a small distance; suspension settles.
- `download`: arrow travels downward into a tray; tray gives a subtle impact response.
- `upload`: arrow rises from the tray with a soft lift.
- `check`: stroke draws in with a crisp completion motion.
- `trash-2`: lid pivots open; body stays anchored.
- `calendar`: date page flips or a small date marker appears.
- `clock`: hands advance a short, readable interval; never spin endlessly.
- `map-pin`: pin drops a few pixels and settles with a tiny elastic response.
- `plane`: aircraft glides in its natural direction; avoid spinning the whole silhouette.
- `camera`: shutter blades/aperture close briefly and reopen; body remains stable.
- `database`: a record row or data layer slides into place.
- `chart-line`: line draws along its path; data remains truthful and undistorted.
- `code`: brackets or cursor make a restrained typing/terminal response.
- `bot`: eyes blink or antenna gives a small responsive movement; no random bobbing.
- `gamepad`: buttons depress independently; sticks move within their bounds and recenter.
- `graduation-cap`: tassel swings with gravity; cap remains stable.
- `stethoscope`: flexible tube follows a small pendulum-like motion; chestpiece remains connected.
- `utensils`: fork and spoon move with a tiny opposing, controlled tilt.
- `house`: door opens a small amount or a window lights up; do not animate the whole house without reason.

For icons without an obvious physical action, create a subtle semantic motion: reveal, draw, align, connect, unfold, rotate a specific mechanical component, or gently emphasize a status change. If movement would reduce clarity, keep that icon static and document why. Coverage and intentionality matter more than forcing motion on every shape.

## 5. Sound design for every icon

Give each icon a short, original, subtle sound profile tied to its visible action and imagined material. Sound must complement motion, never dominate the interface.

- Use original synthesized or properly licensed sound assets. Do not sample or copy JiggIcons audio.
- Prefer short, dry micro-sounds (roughly 40–250 ms) with restrained volume and no harsh peaks. Longer sounds should be exceptional and justified by the action.
- Match timbre to meaning/material: soft paper flutter for documents, muted metal tick for settings or keys, gentle glass tick for confirmation details, rubber/wood contact for physical objects, soft air movement for gliding or upload/download actions, and restrained digital tones for system states.
- Synchronize the sound transient with the visible contact, click, snap, flap, landing, or completion beat.
- For spatial movement, use subtle stereo panning that follows the animated part. Keep it optional and avoid extreme left/right placement. Mono playback must still sound correct.
- Use Web Audio API for lightweight synthesis where appropriate; avoid loading a separate audio file for every icon unless a sound genuinely needs a recorded texture.
- Provide a global sound setting with `off` as the default, an explicit opt-in control, volume control, and a clear mute action. Respect the browser's user-gesture audio policy: never autoplay or queue sounds before the user has interacted with the page.
- Prevent sound spam: debounce or throttle repeated plays, reduce gain during rapid repeats, and avoid playing sound on passive page load.
- Ensure icons still work perfectly with sound disabled. Do not use audio as the only feedback for success, error, or navigation.
- Create a sound specification for every icon in the manifest: sound source/synthesis recipe, waveform or timbre, envelope, pitch range, duration, volume, stereo/pan behavior, and trigger.

## 6. Accessibility and user preferences

- Respect `prefers-reduced-motion`. When enabled, render the exact static icon with no motion unless the user explicitly changes that preference inside the product.
- Sound is off until the user opts in. Persist the preference only if the app already has an appropriate settings mechanism and consent model.
- Keyboard focus must trigger the same useful motion feedback as pointer hover where appropriate.
- Never make hover the only way to discover an action. Keep visible focus indicators on controls.
- Decorative icons next to text should be `aria-hidden="true"`. Icon-only buttons must have a clear accessible name via `aria-label` or equivalent.
- Preserve adequate color contrast. Never encode status by color alone; pair it with shape, text, or accessible labels.
- Do not animate rapidly flashing content. Keep motion comfortable and nonessential.

## 7. Engineering architecture

Build a reusable, typed icon package rather than a pile of unrelated SVG files.

- Provide a typed icon registry keyed by kebab-case icon name, with category, display name, aliases (if any), variants, motion profile, sound profile, and accessibility defaults.
- Use tree-shakeable per-icon imports. Do not import the whole library into every page.
- Provide a common component API such as `<Icon name="bell" variant="outline" animate="hover" sound={false} />`, plus a programmatic `play()` mechanism for action-completion feedback.
- Keep the static SVG as the initial render for SSR and first paint. Attach animation and audio behavior progressively on the client.
- Use CSS variables for color, size, stroke width, and motion settings. Avoid hard-coded colors in icon path data.
- Support React and Next.js first. Keep the architecture portable to React Native/Expo and plain SVG if practical; do not pretend browser Web Audio behavior is identical on native platforms.
- Prevent hydration mismatches and avoid direct `window`/`AudioContext` use during server rendering.
- Make animation and sound runtime shared, lazy, and small. Do not allocate an audio context per icon.
- Provide global `setSoundEnabled`, `setVolume`, and reduced-motion-aware runtime configuration.
- Include a static fallback for unsupported animation or audio environments.

## 8. Catalogue coverage and quality assurance

The companion Markdown catalogue has 23 sections and is the required scope. Every listed name must be accounted for.

- Parse the catalogue and produce a checklist with one row per unique icon name, its category memberships, canonical component name, visual variants, animation status, and sound status.
- Validate names against the actual installed icon package or replace unsupported names with the nearest correct canonical name. Keep an alias mapping so legacy names remain usable where helpful.
- Do not silently omit icons, fake icons by reusing unrelated shapes, or claim completion with placeholders.
- Work in manageable batches by category. After each batch, render a visual contact sheet at 16, 24, and 32 px and inspect optical alignment, legibility, and consistency.
- Add automated checks for duplicate IDs, malformed SVG, invalid path data, missing viewBox, missing registry records, missing animation/sound metadata, inaccessible icon-only controls, and accidental infinite animations.
- Add tests for reduced motion, sound disabled by default, browser audio activation, repeated-trigger throttling, keyboard focus, and static SSR output.
- Create a showcase page with category filters, search, style selector, size selector, animation trigger, sound toggle, and a reduced-motion preview. Ensure the showcase itself remains performant with hundreds of icons.
- Finish with a coverage report: total unique icons, aliases, completed static drawings, completed variants, completed motion profiles, completed sound profiles, and known exceptions.

## 9. Delivery requirements

Deliver:
1. The complete icon package and source SVG/component files.
2. A typed registry and category metadata.
3. Per-icon motion and sound specifications.
4. A polished interactive icon gallery/documentation page.
5. A small integration example for a real website navigation bar, dashboard, and mobile bottom navigation.
6. A README with install, usage, variants, animation triggers, sound opt-in, accessibility, and customization guidance.
7. A QA/coverage report that identifies anything not completed.

Prioritize craftsmanship, consistency, clarity, and production reliability. Do not rush all icons into existence with generic paths or generic animations. A smaller, fully polished batch is preferable during development, but the final target is complete catalogue coverage.
