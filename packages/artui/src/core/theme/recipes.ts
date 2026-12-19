import type { ThemeConfig } from './types';

export interface WebsiteRecipe {
  id: string;
  label: string;
  description: string;
  /** Structural guidance the showcases follow; every value stays editable. */
  layout: { shell: 'dashboard' | 'site' | 'store' | 'reader' | 'portal' | 'workspace'; header: string; navigation: string; density: string };
  theme: ThemeConfig;
}

/** Ten website recipes: starting points that combine style, density, a curated palette, motion and sound policy.
 *  Each recipe names its palette by `paletteId`; `withPalette` (or resolveTheme) expands it to every colour role. */
export const RECIPES: WebsiteRecipe[] = [
  {
    id: 'saas-dashboard', label: 'SaaS dashboard', description: 'Dense analytics workspace: collapsible sidebar, topbar with search, metric cards and tables.',
    layout: { shell: 'dashboard', header: 'DashboardTopbar', navigation: 'CollapsibleSidebar', density: 'compact' },
    theme: { name: 'Northwind Analytics', style: 'clean-minimal', density: 'compact', mode: 'light', identity: { brand: 'Northwind', industry: 'software', purpose: 'analytics' },
      paletteId: 'soft-slate-teal', motion: { personality: 'precise', intensity: 'subtle' }, sound: { policy: 'silent' } },
  },
  {
    id: 'ecommerce-storefront', label: 'E-commerce storefront', description: 'Product-first store with promo bar, category navigation, filters, cart drawer and checkout.',
    layout: { shell: 'store', header: 'CommerceNavbar', navigation: 'CategoryMenu', density: 'comfortable' },
    theme: { name: 'Fieldnote Supply', style: 'commerce-conversion', identity: { brand: 'Fieldnote', industry: 'retail', purpose: 'storefront' },
      paletteId: 'universal-khaki-ink', motion: { personality: 'energetic', intensity: 'subtle' }, sound: { policy: 'optional' } },
  },
  {
    id: 'editorial-publication', label: 'Editorial publication', description: 'Serif magazine with ruled navigation, reading progress, table of contents and pull quotes.',
    layout: { shell: 'reader', header: 'CenteredNavbar', navigation: 'TableOfContents', density: 'spacious' },
    theme: { name: 'The Long Field', style: 'editorial', identity: { brand: 'The Long Field', industry: 'media', purpose: 'publication' },
      paletteId: 'jade-plum-editorial', motion: { personality: 'editorial', intensity: 'subtle' }, sound: { policy: 'silent' } },
  },
  {
    id: 'university-portal', label: 'University / student portal', description: 'Institutional portal: formal header, course cards, timetable, tasks and clear wayfinding.',
    layout: { shell: 'portal', header: 'SiteHeader (ruled)', navigation: 'Tabs + Sidebar', density: 'comfortable' },
    theme: { name: 'Halden University', style: 'academic-institutional', identity: { brand: 'Halden University', industry: 'education', purpose: 'student portal' },
      paletteId: 'ivory-bordeaux', motion: { personality: 'calm', intensity: 'subtle' }, sound: { policy: 'silent' } },
  },
  {
    id: 'healthcare-booking', label: 'Healthcare booking', description: 'High-legibility appointment flow: provider cards, availability picker, calm confirmation.',
    layout: { shell: 'site', header: 'SiteHeader', navigation: 'Stepper', density: 'spacious' },
    theme: { name: 'Riverbend Clinic', style: 'clinical-trustworthy', identity: { brand: 'Riverbend Clinic', industry: 'healthcare', purpose: 'appointments' },
      paletteId: 'health-calm-teal-cream', motion: { personality: 'calm', intensity: 'subtle' }, sound: { policy: 'silent' } },
  },
  {
    id: 'creative-portfolio', label: 'Creative portfolio / agency', description: 'Expressive agency site: announcement bar, mega menu, oversized type and case-study grid.',
    layout: { shell: 'site', header: 'MegaNavbar', navigation: 'MegaMenu', density: 'spacious' },
    theme: { name: 'Studio Ostra', style: 'neo-brutalist', identity: { brand: 'Studio Ostra', industry: 'creative services', purpose: 'portfolio' },
      paletteId: 'persimmon-wasabi-pop', motion: { personality: 'energetic', intensity: 'expressive' }, sound: { policy: 'optional' } },
  },
  {
    id: 'corporate-institutional', label: 'Corporate / institutional', description: 'Trust-led corporate site with utility bar, mega footer and restrained motion.',
    layout: { shell: 'site', header: 'SplitNavbar', navigation: 'DropdownNavigation', density: 'comfortable' },
    theme: { name: 'Meridian Holdings', style: 'swiss-modernist', identity: { brand: 'Meridian', industry: 'finance', purpose: 'corporate' },
      paletteId: 'porcelain-cobalt', motion: { personality: 'mechanical', intensity: 'subtle' }, sound: { policy: 'silent' } },
  },
  {
    id: 'ai-workspace', label: 'AI workspace', description: 'Conversation sidebar, message stream, prompt composer, tool activity and approvals.',
    layout: { shell: 'workspace', header: 'WorkspaceTopbar', navigation: 'ChatHistorySidebar', density: 'comfortable' },
    theme: { name: 'Lumen', style: 'dark-cinematic', mode: 'dark', identity: { brand: 'Lumen', industry: 'AI', purpose: 'assistant workspace' },
      paletteId: 'aubergine-night', motion: { personality: 'calm', intensity: 'standard' }, sound: { policy: 'optional' } },
  },
  {
    id: 'developer-console', label: 'Developer / API console', description: 'Compact technical console: environment switcher, keys, endpoints, logs and quotas.',
    layout: { shell: 'dashboard', header: 'DashboardTopbar', navigation: 'NavigationRail', density: 'compact' },
    theme: { name: 'Relay API', style: 'technical-industrial', mode: 'dark', identity: { brand: 'Relay', industry: 'developer tools', purpose: 'API console' },
      paletteId: 'midnight-ink-sky', motion: { personality: 'precise', intensity: 'subtle' }, sound: { policy: 'silent' } },
  },
  {
    id: 'events-booking', label: 'Events & booking', description: 'Playful event platform: countdown bar, ticket tiers, schedule and sticky checkout bar.',
    layout: { shell: 'site', header: 'FloatingNavbar', navigation: 'PillTabs', density: 'comfortable' },
    theme: { name: 'Loud Garden Festival', style: 'playful-colorful', identity: { brand: 'Loud Garden', industry: 'events', purpose: 'ticketing' },
      paletteId: 'festival-poster', motion: { personality: 'playful', intensity: 'expressive' }, sound: { policy: 'optional' } },
  },
];
export const recipe = (id: string) => RECIPES.find((r) => r.id === id)!;

