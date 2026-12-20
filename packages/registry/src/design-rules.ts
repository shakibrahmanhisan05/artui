// S-32 design_rules and the rules section of /llms-full.txt (S-42): one list, written from
// packages/palettes/COLOR-PALETTES-AI-INSTRUCTIONS.md (§0 instructions, §1 anti-slop bans), design-reference.md
// (§2 type, §3 layout, §4 motion, §7 anti-slop) and ArtUI's docs (MOTION.md, ACCESSIBILITY.md, BANGLA.md).
// `source` names where each rule comes from. Keep the whole list under 30 KB (S-32 cap; tested).

export const RULE_TOPICS = ['color', 'type', 'motion', 'layout', 'accessibility', 'bangla'] as const;
export type RuleTopic = (typeof RULE_TOPICS)[number];
export interface DesignRule { id: string; topic: RuleTopic; rule: string; why: string; source: string }

const P = 'COLOR-PALETTES-AI-INSTRUCTIONS.md';
const D = 'design-reference.md';

const RULES: Omit<DesignRule, 'id'>[] = [
  // ── colour ──
  { topic: 'color', rule: 'Pick one palette per product and never mix primaries from two palettes. Say which palette you used.', why: 'Two primaries compete for attention and the product stops reading as one brand.', source: `${P} §0.1` },
  { topic: 'color', rule: 'Use semantic roles (bg, surface, text, muted, border, primary, on-primary, accent, accent2, success, warning, danger, info), not raw hex values in components.', why: 'Roles let light and dark modes and every palette swap without touching components.', source: `${P} §0.2` },
  { topic: 'color', rule: 'Follow 60-30-10: about 60% background and surface neutrals, 30% text and structure, 10% primary and accent. Accent2 is seasoning only.', why: 'A dominant neutral keeps the one action colour meaningful.', source: `${P} §0.3; ${D} §7` },
  { topic: 'color', rule: 'Use one CTA colour per view: primary is only for the main action; accent is for highlights, selection and data.', why: 'If everything is colourful, nothing stands out.', source: `${P} §0.4; ${D} §7` },
  { topic: 'color', rule: 'Body text needs at least 4.5:1 contrast; large text and UI parts at least 3:1 (WCAG AA). Accent colours must not carry small text unless their ratio passes.', why: 'Low contrast makes text hard or impossible to read for many people (WCAG 1.4.3).', source: `${P} §0.5` },
  { topic: 'color', rule: 'Dark mode is a redesign, not an inversion: use the paired dark palette, raise surfaces in steps, desaturate large colour fields, keep borders visible, re-check contrast. Avoid pure #000 behind long text.', why: 'Inverted light themes glare, lose hierarchy and fail contrast.', source: `${P} §0.6` },
  { topic: 'color', rule: 'Prefer the palette’s warm off-white for large light areas; keep pure white for cards and surfaces.', why: 'Stark white plus default blue is the fastest route to a template look.', source: `${P} §0.7` },
  { topic: 'color', rule: 'For depth use flat colour fields, hairline borders, subtle grain or one low-opacity accent glow. No multi-stop rainbow gradients.', why: 'Gradients are the most recognisable sign of generated design.', source: `${P} §0.9` },
  { topic: 'color', rule: 'States: hover = primary shifted about 8% (or a 10% accent wash); focus = 2 px primary outline with offset; disabled = muted text on surface with a border; selected = accent wash with primary text or border.', why: 'Consistent state colours make interfaces predictable.', source: `${P} §0.10` },
  { topic: 'color', rule: 'Do not use purple-to-blue gradient heroes, gradient text or gradient buttons.', why: 'Anti-slop ban: it reads as AI-generated.', source: `${P} §1; ${D} §7` },
  { topic: 'color', rule: 'Do not make neon cyan or magenta on pure black the whole identity; one neon accent on a tinted dark is fine.', why: 'Anti-slop ban: neon-on-black is a cliché and tiring to read.', source: `${P} §1; ${D} §7` },
  { topic: 'color', rule: 'Avoid pastel soup (five or more unrelated pastels with no dominant neutral), a different background colour for every section, and a different hue for every icon.', why: 'Colour without a job is noise.', source: `${P} §1` },
  { topic: 'color', rule: 'Do not ship the Tailwind default palette untouched (slate-900 + indigo-600 + emerald-400).', why: 'It reads as a template.', source: `${P} §1; ${D} §7` },
  { topic: 'color', rule: 'Every colour must answer one question: is it structure, action, state or data?', why: 'Decorative colour with no job weakens the colours that carry meaning.', source: `${P} §1` },
  // ── type ──
  { topic: 'type', rule: 'Pair a characterful display face (editorial serif or tight grotesque) with a clean text sans; colour cannot rescue generic type.', why: 'Typography carries most of a page’s character.', source: `${P} §0.8` },
  { topic: 'type', rule: 'Body text is at least 16 px on phones; keep lines at 60–75 characters (about 70 ch for docs prose).', why: 'Small text and long lines slow reading.', source: `${D} §2` },
  { topic: 'type', rule: 'Use tabular numerals in tables and counters.', why: 'Digits line up and do not jump while values change.', source: `${D} §2` },
  { topic: 'type', rule: 'No faux italic or faux bold; no italics in headings.', why: 'Synthesised styles look broken, and break Bengali conjuncts.', source: `${D} §2; ArtUI BANGLA.md §1` },
  // ── motion ──
  { topic: 'motion', rule: 'Motion explains change (where a menu came from, what was added, which tab is selected). Nothing moves on its own except progress, streaming and loading indicators.', why: 'Decorative motion distracts and costs battery.', source: 'ArtUI MOTION.md; design-reference.md §4.1' },
  { topic: 'motion', rule: 'Animate only transform, opacity, clip-path and colour, never layout properties; never block input during an animation.', why: 'Compositor-only properties stay smooth; layout animation janks.', source: `ArtUI MOTION.md (Mechanics); ${D} §4.7` },
  { topic: 'motion', rule: 'Always respect prefers-reduced-motion. A product setting can only reduce motion, never add it back. Reduced motion keeps short fades so state changes stay visible.', why: 'Motion can make some people ill; state still has to be perceivable.', source: 'ArtUI MOTION.md (Preference model); ACCESSIBILITY.md' },
  { topic: 'motion', rule: 'Use ArtUI duration tokens: press 70–160 ms, micro 100–220, control 160–280, menu 160–300, dialog 200–380, spatial 250–500. Pick one motion personality per product.', why: 'Consistent timing makes an interface feel engineered rather than random.', source: 'ArtUI MOTION.md (Personalities)' },
  { topic: 'motion', rule: 'Sound is off by default, starts only after the person opts in, and is never the only signal.', why: 'Unexpected sound is hostile, and some people cannot hear it.', source: 'ArtUI ACCESSIBILITY.md; CLAUDE.md §2.6' },
  { topic: 'motion', rule: 'No autoplay video; no auto-playing sound; scroll-linked effects need a static end state.', why: 'Autoplay costs data and attention; effects must work without scrolling.', source: `${D} §4.4, §4.8, §7` },
  // ── layout ──
  { topic: 'layout', rule: 'Flat surfaces with 1 px borders; keep shadows for overlays (popovers, sheets, dialogs).', why: 'Shadow everywhere flattens hierarchy; borders keep structure calm.', source: `${D} §1, §3` },
  { topic: 'layout', rule: 'Use the spacing scale only (no one-off values); give sections generous vertical rhythm (about 96 px on desktop, 56 px on phones).', why: 'A single scale makes spacing consistent across pages.', source: `${D} §3` },
  { topic: 'layout', rule: 'No glassmorphism everywhere, glowing orbs or blobs, fake browser chrome, stock 3D illustrations or emoji as UI icons.', why: 'Anti-slop bans: these read as generated filler.', source: `${D} §7; ${P} §1` },
  { topic: 'layout', rule: 'Show only real content: no invented testimonials, logos, ratings, user counts or “trusted by” strips.', why: 'Made-up proof breaks trust.', source: `${D} §7` },
  { topic: 'layout', rule: 'Use ArtUI components before writing new ones, and compose pages from a template when one fits.', why: 'Reused parts keep behaviour, accessibility and motion consistent.', source: 'design-reference.md §6' },
  // ── accessibility ──
  { topic: 'accessibility', rule: 'Every interactive element has a visible focus ring; modals trap Tab and return focus to the control that opened them; Escape closes only the top layer.', why: 'Keyboard users must always know where they are.', source: 'ArtUI ACCESSIBILITY.md' },
  { topic: 'accessibility', rule: 'Every pointer interaction has a keyboard path (drag and drop, sliders, charts, drop zones).', why: 'WCAG 2.1.1: everything must work from a keyboard.', source: 'ArtUI ACCESSIBILITY.md' },
  { topic: 'accessibility', rule: 'Icon-only buttons need a label; decorative icons stay hidden from assistive tech; visible text is always part of the accessible name.', why: 'Screen-reader users hear names, not pictures.', source: 'ArtUI ACCESSIBILITY.md; Articon a11y' },
  { topic: 'accessibility', rule: 'Interactive targets are at least 24 × 24 px.', why: 'WCAG 2.5.8 target size.', source: 'ArtUI ACCESSIBILITY.md' },
  { topic: 'accessibility', rule: 'Announce async results once through a polite live region (toasts, uploads, search results), not per update.', why: 'Repeated announcements drown out everything else.', source: 'ArtUI ACCESSIBILITY.md' },
  { topic: 'accessibility', rule: 'Use real buttons and links and a label on every field.', why: 'Native elements bring keyboard and screen-reader support for free.', source: 'CLAUDE.md §6' },
  // ── bangla ──
  { topic: 'bangla', rule: 'Set lang="bn" on Bangla content.', why: 'Without it the browser guesses glyph shapes and line breaking.', source: 'ArtUI BANGLA.md §1' },
  { topic: 'bangla', rule: 'Use typography.script "auto" for bilingual sites and "bengali" for Bangla-only apps; body and UI in Hind Siliguri, headings in Noto Serif Bengali.', why: 'Latin fonts have no Bengali glyphs, and system fallbacks vary.', source: 'ArtUI BANGLA.md §1; design-reference.md §2' },
  { topic: 'bangla', rule: 'Give Bangla text more line height: about 1.7 for body, never below 1.5 (1.4 for headings) in boxes that hide overflow.', why: 'Latin-tuned line heights cut stacked conjuncts such as ক্ষ্ম and স্ত্র.', source: 'ArtUI BANGLA.md §1; CLAUDE.md §6' },
  { topic: 'bangla', rule: 'Never letter-space Bangla text.', why: 'Tracking breaks joined conjuncts.', source: 'ArtUI BANGLA.md §1; CLAUDE.md §6' },
  { topic: 'bangla', rule: 'Use Bangla digits through a formatter, and format taka with South Asian grouping (1,00,000) where people expect it.', why: 'Hand-written digit swaps miss cases and mix numeral systems.', source: 'ArtUI BANGLA.md §2' },
  { topic: 'bangla', rule: 'Pages in English should not download Bengali fonts (use unicode-range).', why: 'It keeps Latin pages light.', source: 'CLAUDE.md §6' },
];

export const DESIGN_RULES: DesignRule[] = (() => {
  const n: Record<string, number> = {};
  return RULES.map((r) => ({ id: `${r.topic}-${(n[r.topic] = (n[r.topic] ?? 0) + 1)}`, ...r }));
})();

export const designRules = (topic: RuleTopic | 'all' = 'all'): DesignRule[] =>
  topic === 'all' ? DESIGN_RULES : DESIGN_RULES.filter((r) => r.topic === topic);
