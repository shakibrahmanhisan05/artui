// The components shop window (PRESS-IT.md §6.4, S-07 v2): eight shelves that group the registry's 18 categories, six
// hand-picked tiles on each for /components, and the tile model every components list shares (index, group pages,
// category pages). Membership and counts come from the registry; only the grouping and the 48 picks are written here.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { components, componentCategories, isBehaviourTested, type ComponentEntry } from './registry.ts';
import type { ComponentCategory } from 'registry/types';
import lines from '../data/component-lines.json';

export interface Shelf {
  slug: string;
  /** i18n key of the shelf name (`shelf.<slug>`). */
  key: `shelf.${string}`;
  /** Category slugs, in the order the group page lists them. */
  categories: string[];
  /** Six components, by registry name, in tile order. Each must be a catalogue component of the shelf (checked below). */
  picks: string[];
}

// Dashboards first, page structure last (PRESS-IT.md §6.4).
export const SHELVES: Shelf[] = [
  {
    slug: 'dashboards', key: 'shelf.dashboards',
    categories: ['charts-analytics-and-metric-visualization', 'lists-tables-and-structured-data', 'developer-tools-api-platforms-and-technical-dashboards'],
    picks: ['AnalyticsDashboard', 'LineChart', 'DonutChart', 'DataTable', 'KanbanBoard', 'TerminalPanel'],
  },
  {
    slug: 'ai-and-chat', key: 'shelf.ai-and-chat',
    categories: ['ai-product-and-agent-interface-components', 'social-community-messaging-and-support'],
    picks: ['AIChatShell', 'PromptComposer', 'ToolCallCard', 'AIMessage', 'ChatWindow', 'PollCard'],
  },
  {
    slug: 'shop-and-accounts', key: 'shelf.shop-and-accounts',
    categories: ['e-commerce-checkout-and-marketplace-components', 'authentication-account-and-onboarding'],
    picks: ['ProductVariantPicker', 'ReviewSummary', 'CartLineItem', 'SignInForm', 'OtpVerification', 'SubscriptionManager'],
  },
  {
    slug: 'forms-and-buttons', key: 'shelf.forms-and-buttons',
    categories: ['form-fields-and-input-controls', 'buttons-actions-and-action-groups'],
    picks: ['Button', 'DatePicker', 'GradientPicker', 'FileDropzone', 'RadioCardGroup', 'PasswordRequirements'],
  },
  {
    slug: 'menus-and-pop-ups', key: 'shelf.menus-and-pop-ups',
    categories: ['bars-headers-navigation-and-menus', 'overlays-dialogs-menus-and-anchored-surfaces', 'mobile-first-and-responsive-patterns'],
    picks: ['CommandMenu', 'Tabs', 'MegaMenu', 'BottomNavigationBar', 'Stepper', 'SwipeActions'],
  },
  {
    slug: 'content-and-media', key: 'shelf.content-and-media',
    categories: ['content-editorial-and-documentation-components', 'media-gallery-and-creative-controls', 'cards-surfaces-and-content-containers'],
    picks: ['PricingCard', 'Accordion', 'Carousel', 'VideoPlayer', 'BeforeAfterSlider', 'TestimonialCard'],
  },
  {
    slug: 'industry-packs', key: 'shelf.industry-packs',
    categories: ['industry-specific-component-packs'],
    picks: ['SeatMap', 'TournamentBracket', 'QrTicket', 'VitalsPanel', 'LessonPlayer', 'DonationAmountPicker'],
  },
  {
    slug: 'messages-and-layout', key: 'shelf.messages-and-layout',
    categories: ['feedback-status-and-system-messages', 'page-structure-layout-and-responsive-primitives'],
    picks: ['Toast', 'Alert', 'EmptyState', 'DashboardShell', 'Countdown', 'ResizablePanels'],
  },
];

export const shelfOf = (categorySlug: string): Shelf | undefined => SHELVES.find((s) => s.categories.includes(categorySlug));

// ---- pictures (scripts/shots-components.mjs) ----
/** A tile's picture: its file names and pixel size, and the tile shape chosen from the component's own shape. */
export interface Shot {
  light: string; dark: string;
  /** srcset for each mode: the 1× file and the 2× file, as widths. */
  lightSet: string; darkSet: string;
  /** The width the picture is shown at, at most: the phone column (100vw − 32 px) while that is narrower, else its own
   *  width. It also sets the picture's size in CSS px, so it is never larger than the picture (never scaled up). */
  sizes: string;
  x: number; y: number; w: number; h: number; sw: number; tall: 's' | 'm' | 'l'; wide: boolean;
  /** The picture shows what the demo opens (Demo.press): it isn't where the closed live demo draws itself. */
  pressed?: boolean }
interface ShotsFile { shots: Record<string, Omit<Shot, 'light' | 'dark' | 'lightSet' | 'darkSet' | 'sizes'>> }
const SHOTS = path.resolve(process.cwd(), 'src/data/component-shots.json');
let shotsCache: ShotsFile['shots'] | undefined;
const shotData = () => (shotsCache ??= existsSync(SHOTS) ? (JSON.parse(readFileSync(SHOTS, 'utf8')) as ShotsFile).shots : {});
export function shotOf(c: ComponentEntry): Shot | null {
  const s = shotData()[c.slug];
  if (!s) return null;
  // Pictures are taken at 2× (scripts/shots-components.mjs) and also kept at 1×.
  const set = (dir: string) => `${dir}${c.slug}.webp ${s.w}w, ${dir}${c.slug}.2x.webp ${s.w * 2}w`;
  return {
    light: `/shots/components/${c.slug}.webp`, dark: `/shots/components/dark/${c.slug}.webp`,
    lightSet: set('/shots/components/'), darkSet: set('/shots/components/dark/'),
    sizes: `(max-width: ${s.w + 32}px) calc(100vw - 32px), ${s.w}px`,
    ...s,
  };
}

// ---- tiles ----
export interface Chip { name: string; slug: string; label: string; tested: boolean }
export interface Tile { item: ComponentEntry; chips: Chip[]; shot: Shot | null }

/** "PrimaryButton" of Button → "Primary"; "CenteredNavbar" of SiteHeader → "Centered Navbar". */
export function chipLabel(preset: string, parent: string): string {
  const bare = preset.endsWith(parent) && preset !== parent ? preset.slice(0, -parent.length) : preset;
  return bare.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2');
}

/**
 * The tiles for a list of catalogue items: presets ride as chips on their parent's tile wherever the parent lives
 * (a preset listed in another category still shows on its parent); a preset whose parent is not in the catalogue is a
 * tile of its own. `items` decides which tiles appear and in what order.
 */
export function tilesOf(items: ComponentEntry[]): Tile[] {
  const all = components();
  const names = new Set(all.map((c) => c.name));
  const presetsOf = new Map<string, ComponentEntry[]>();
  for (const p of all) if (p.kind === 'preset' && p.presetOf && names.has(p.presetOf)) presetsOf.set(p.presetOf, [...(presetsOf.get(p.presetOf) ?? []), p]);
  return items
    .filter((c) => !(c.kind === 'preset' && c.presetOf && names.has(c.presetOf)))
    .map((c) => ({ item: c, shot: shotOf(c), chips: (presetsOf.get(c.name) ?? []).map((p) => ({ name: p.name, slug: p.slug, label: chipLabel(p.name, c.name), tested: isBehaviourTested(p) })) }));
}

/** A shelf's items: every catalogue item of its categories, in catalogue order, plus each parent's presets as chips. */
export function shelfItems(shelf: Shelf): ComponentEntry[] {
  return components().filter((c) => shelf.categories.includes(c.categorySlug));
}

/** The shelf's categories with their items, for the group page's headings. */
export function shelfSections(shelf: Shelf): { cat: ComponentCategory; items: ComponentEntry[] }[] {
  const cats = componentCategories();
  return shelf.categories.map((slug) => ({ cat: cats.find((c) => c.slug === slug)!, items: components().filter((c) => c.categorySlug === slug) }));
}

export function picksOf(shelf: Shelf): ComponentEntry[] {
  const byName = new Map(components().map((c) => [c.name, c]));
  return shelf.picks.map((n) => byName.get(n)!);
}

// Build-time guard: every category in exactly one shelf, every pick a non-preset catalogue item of its shelf.
{
  const cats = componentCategories().map((c) => c.slug);
  const placed = SHELVES.flatMap((s) => s.categories);
  const missing = cats.filter((c) => !placed.includes(c));
  const twice = placed.filter((c, i) => placed.indexOf(c) !== i);
  const unknown = placed.filter((c) => !cats.includes(c));
  if (missing.length || twice.length || unknown.length) throw new Error(`shelves.ts: categories missing ${missing} · twice ${twice} · unknown ${unknown}`);
  const byName = new Map(components().map((c) => [c.name, c]));
  for (const s of SHELVES) {
    if (s.picks.length !== 6) throw new Error(`shelves.ts: ${s.slug} has ${s.picks.length} picks, not 6`);
    for (const n of s.picks) {
      const c = byName.get(n);
      if (!c || c.kind === 'preset' || !s.categories.includes(c.categorySlug)) throw new Error(`shelves.ts: pick ${n} is not a component of ${s.slug}`);
    }
  }
}

/** A category name inside a sentence: lower-case first letter, unless it opens with an acronym ("AI product…"). */
export const midSentence = (title: string) => (/^[A-Z]{2}/.test(title) ? title : title.charAt(0).toLowerCase() + title.slice(1));

// ---- the component page's one sentence (PRESS-IT.md §6.5) ----
const LINES: Record<string, string | undefined> = lines.lines;
// Both generated forms: "X is a component in the Y category." and "… category (Subgroup)."
const FILLER = / is a component in the .+ category\b/;
/** One true sentence: the written one, else the registry description's first sentence, else nothing (never filler). */
export function componentLine(c: { name: string; description: string }): string | null {
  const own = LINES[c.name];
  if (own) return own;
  const d = c.description.replace(/\s+/g, ' ').trim();
  if (!d || FILLER.test(d)) return null;
  const first = (d.match(/^(.+?[.!?])(?:\s+(?=[A-Z(`])|$)/)?.[1] ?? d).replace(/`/g, '');
  // "Hero." or "Bottom sheet." only repeats the name: nothing is better.
  const bare = (x: string) => x.toLowerCase().replace(/[^a-z0-9]/g, '');
  return bare(first) === bare(c.name) ? null : first;
}
