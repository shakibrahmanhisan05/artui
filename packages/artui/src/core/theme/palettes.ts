/**
 * The 68 curated palettes (Top 2026, Elegant, Minimal White, Vibrant, Dark Premium, Industry, Bangladesh).
 * Each is a complete set of roles for its native mode; the other mode comes from its listed pair where one
 * exists, otherwise it is derived from the palette's own primary and accent by the theme engine.
 * Source: the palette pack supplied with this project (catalogue/palettes/palettes.json). Hex values are data, not component CSS.
 */
import type { ColorRoles, PaletteInput, ThemeConfig } from './types';
import { contrast, mix, oklch } from './color';

export type PaletteCategory = 'Top 2026' | 'Elegant' | 'Minimal White' | 'Vibrant' | 'Dark Premium' | 'Industry' | 'Bangladesh';
export interface PaletteColors { bg: string; surface: string; surface_raised: string; text: string; muted: string; border: string; border_strong: string; primary: string; on_primary: string; accent: string; accent2: string; focus: string; selection: string; success: string; warning: string; danger: string; info: string }
export interface CuratedPalette {
  rank: number; slug: string; name: string; category: PaletteCategory; mode: 'light' | 'dark';
  vibe: string; bestFor: string; colors: PaletteColors;
  /** Measured WCAG ratios against the palette background (on-primary is against primary). */
  contrast: { text: number; muted: number; primary: number; onPrimary: number };
  /** The suggested partner palette for the other mode. */
  pair?: string;
}

export const PALETTE_CATEGORIES: PaletteCategory[] = ['Top 2026', 'Elegant', 'Minimal White', 'Vibrant', 'Dark Premium', 'Industry', 'Bangladesh'];

export const PALETTES: CuratedPalette[] = [
  { rank: 1, slug: 'cloud-dancer-persimmon', name: 'Cloud Dancer Persimmon', category: 'Top 2026', mode: 'light', vibe: 'Calm warm white, one confident warm-orange voice', bestFor: 'Premium SaaS, agency, editorial landing', pair: 'plum-noir-wasabi',
    colors: { bg: '#F0F0EB', surface: '#FFFDF8', surface_raised: '#F8F6F1', text: '#1D1B16', muted: '#5F5A4E', border: '#DDD8CC', border_strong: '#87837A', primary: '#C23B1E', on_primary: '#FFFFFF', accent: '#FF5C34', accent2: '#315C4D', focus: '#C23B1E', selection: '#F5BCAB', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 15.05, muted: 6.0, primary: 4.66, onPrimary: 5.33 } },
  { rank: 2, slug: 'transformative-teal', name: 'Transformative Teal', category: 'Top 2026', mode: 'light', vibe: 'Deep blue-green renewal on quiet mist', bestFor: 'Sustainability, wellness, fintech', pair: 'monsoon-teal-marigold',
    colors: { bg: '#F2F7F5', surface: '#FFFFFF', surface_raised: '#F8F8F8', text: '#10201E', muted: '#47605B', border: '#CFE0DA', border_strong: '#798A85', primary: '#006D77', on_primary: '#FFFFFF', accent: '#E9F056', accent2: '#C2410C', focus: '#006D77', selection: '#EFF5BD', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 15.55, muted: 6.27, primary: 5.62, onPrimary: 6.08 } },
  { rank: 3, slug: 'plum-noir-wasabi', name: 'Plum Noir Wasabi', category: 'Top 2026', mode: 'dark', vibe: 'Dark plum-brown luxury cut with electric chartreuse', bestFor: 'Fashion, beauty, nightlife, Gen-Z brand', pair: 'cloud-dancer-persimmon',
    colors: { bg: '#21141B', surface: '#2E1B25', surface_raised: '#3A2831', text: '#F7EDEA', muted: '#D3BCC2', border: '#4A303C', border_strong: '#98858A', primary: '#E9F056', on_primary: '#111111', accent: '#FF5C34', accent2: '#D7EFFF', focus: '#E9F056', selection: '#6F2D24', success: '#4ADE80', warning: '#FBBF24', danger: '#F87171', info: '#38BDF8' },
    contrast: { text: 15.46, muted: 9.95, primary: 14.45, onPrimary: 15.34 } },
  { rank: 4, slug: 'cool-blue-jade', name: 'Cool Blue Jade', category: 'Top 2026', mode: 'light', vibe: 'Glacial blue calm with mossy jade depth', bestFor: 'Health, wellness, travel, calm tech', pair: 'ocean-trench-coral',
    colors: { bg: '#EEF6FB', surface: '#FFFFFF', surface_raised: '#F8F8F9', text: '#14242E', muted: '#45606F', border: '#CFE1EC', border_strong: '#7B8C96', primary: '#0369A1', on_primary: '#FFFFFF', accent: '#5B7553', accent2: '#C2410C', focus: '#0369A1', selection: '#BBC9C0', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 14.54, muted: 6.09, primary: 5.43, onPrimary: 5.93 } },
  { rank: 5, slug: 'mocha-mousse-cream', name: 'Mocha Mousse Cream', category: 'Top 2026', mode: 'light', vibe: 'Milk-chocolate warmth, quiet sophistication', bestFor: 'Coffee, interiors, boutique commerce', pair: 'espresso-noir-caramel',
    colors: { bg: '#F7F1EA', surface: '#FFFDF9', surface_raised: '#F9F6F2', text: '#2B1D16', muted: '#6B5548', border: '#E2D3C5', border_strong: '#908176', primary: '#7C4A2D', on_primary: '#FFFFFF', accent: '#A47864', accent2: '#33566B', focus: '#7C4A2D', selection: '#DAC7BB', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 14.51, muted: 6.2, primary: 6.51, onPrimary: 7.31 } },
  { rank: 6, slug: 'universal-khaki-ink', name: 'Universal Khaki Ink', category: 'Top 2026', mode: 'light', vibe: 'Grounded khaki, ink, and antique gold', bestFor: 'Architecture, menswear, heritage brand',
    colors: { bg: '#F2EFE6', surface: '#FFFDF6', surface_raised: '#F8F6EF', text: '#20201A', muted: '#5A584A', border: '#DCD6C4', border_strong: '#878478', primary: '#4F6128', on_primary: '#FFFFFF', accent: '#B7791F', accent2: '#9A3412', focus: '#4F6128', selection: '#DDC6A0', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 14.24, muted: 6.23, primary: 5.94, onPrimary: 6.83 } },
  { rank: 7, slug: 'clubroom-noir-gold', name: 'Clubroom Noir Gold', category: 'Top 2026', mode: 'dark', vibe: 'Matte black and metallic gold, members-club restraint', bestFor: 'Luxury, hospitality, finance, watches', pair: 'champagne-charcoal',
    colors: { bg: '#11100E', surface: '#1C1A16', surface_raised: '#292722', text: '#F5EFE3', muted: '#CFC2AB', border: '#3A3428', border_strong: '#8E887C', primary: '#C9A227', on_primary: '#111111', accent: '#F5EFE3', accent2: '#9A4A2F', focus: '#C9A227', selection: '#615E59', success: '#4ADE80', warning: '#FBBF24', danger: '#F87171', info: '#38BDF8' },
    contrast: { text: 16.61, muted: 10.83, primary: 7.86, onPrimary: 7.81 } },
  { rank: 8, slug: 'banana-editorial', name: 'Banana Editorial', category: 'Top 2026', mode: 'light', vibe: 'Soft banana yellow with ink and deep teal punctuation', bestFor: 'Creator tools, education, playful editorial',
    colors: { bg: '#FFF8DB', surface: '#FFFFF4', surface_raised: '#F8F8ED', text: '#211D0E', muted: '#5F5734', border: '#EDE3B3', border_strong: '#918A69', primary: '#7A4A08', on_primary: '#FFFFFF', accent: '#F2C811', accent2: '#0F766E', focus: '#7A4A08', selection: '#FAE794', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 15.8, muted: 6.8, primary: 7.01, onPrimary: 7.47 } },
  { rank: 9, slug: 'mermaid-lagoon', name: 'Mermaid Lagoon', category: 'Top 2026', mode: 'dark', vibe: 'Deep lagoon, sea-glass aqua, shell pink — flat, no gradient soup', bestFor: 'Beauty, wellness app, lifestyle',
    colors: { bg: '#0C1F22', surface: '#14333A', surface_raised: '#213F45', text: '#EAF7F5', muted: '#B9D4CF', border: '#28505A', border_strong: '#7F9BA0', primary: '#5EEAD4', on_primary: '#111111', accent: '#F2B8C6', accent2: '#FDBA74', focus: '#5EEAD4', selection: '#5C555B', success: '#4ADE80', warning: '#FBBF24', danger: '#F87171', info: '#38BDF8' },
    contrast: { text: 15.49, muted: 10.84, primary: 11.5, onPrimary: 12.76 } },
  { rank: 10, slug: 'warm-grounded-neutrals', name: 'Warm Grounded Neutrals', category: 'Top 2026', mode: 'light', vibe: 'Ivory, taupe, clay, and olive in balance', bestFor: 'Real estate, lifestyle, slow commerce',
    colors: { bg: '#F5F0E8', surface: '#FFFFFB', surface_raised: '#F8F8F4', text: '#26221C', muted: '#5F584C', border: '#DDD3C3', border_strong: '#8B8378', primary: '#9A3412', on_primary: '#FFFFFF', accent: '#61764B', accent2: '#A87C1F', focus: '#9A3412', selection: '#C1C5B1', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 13.94, muted: 6.2, primary: 6.44, onPrimary: 7.31 } },
  { rank: 11, slug: 'persimmon-wasabi-pop', name: 'Persimmon Wasabi Pop', category: 'Top 2026', mode: 'light', vibe: 'Warm cream stage, persimmon CTA, wasabi highlight chips', bestFor: 'Campaigns, events, food, youth brand',
    colors: { bg: '#FFF7ED', surface: '#FFFFFF', surface_raised: '#F8F8F8', text: '#241611', muted: '#654638', border: '#F0D9C8', border_strong: '#948176', primary: '#C2410C', on_primary: '#FFFFFF', accent: '#DCE94A', accent2: '#164E63', focus: '#C2410C', selection: '#F3F2B4', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 16.51, muted: 7.95, primary: 4.88, onPrimary: 5.18 } },
  { rank: 12, slug: 'jade-plum-editorial', name: 'Jade Plum Editorial', category: 'Top 2026', mode: 'light', vibe: 'Muted jade fields with plum headlines and ochre marks', bestFor: 'Magazine, culture, portfolio',
    colors: { bg: '#F3F4EE', surface: '#FFFFFF', surface_raised: '#F9F8F8', text: '#2A1B22', muted: '#5C4D55', border: '#D9DCCB', border_strong: '#8A857F', primary: '#6D213C', on_primary: '#FFFFFF', accent: '#AEB8A0', accent2: '#B45309', focus: '#6D213C', selection: '#DBDFD3', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 14.85, muted: 7.17, primary: 9.82, onPrimary: 10.86 } },
  { rank: 13, slug: 'ivory-bordeaux', name: 'Ivory Bordeaux', category: 'Elegant', mode: 'light', vibe: 'Ivory paper, wine-red authority, brass detail', bestFor: 'Law, wine, premium services',
    colors: { bg: '#FAF6EF', surface: '#FFFFFF', surface_raised: '#F8F8F8', text: '#241619', muted: '#655257', border: '#E7DAD2', border_strong: '#8F827F', primary: '#7F1D2D', on_primary: '#FFFFFF', accent: '#B08D3E', accent2: '#315C4D', focus: '#7F1D2D', selection: '#E0D1B1', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 16.19, muted: 6.73, primary: 9.21, onPrimary: 9.92 } },
  { rank: 14, slug: 'champagne-charcoal', name: 'Champagne Charcoal', category: 'Elegant', mode: 'light', vibe: 'Champagne surfaces, charcoal type, muted gold', bestFor: 'Wedding, hotel, jewellery', pair: 'clubroom-noir-gold',
    colors: { bg: '#F8F3E8', surface: '#FFFDF7', surface_raised: '#F8F6F0', text: '#22201C', muted: '#625C4F', border: '#E4DAC6', border_strong: '#8D867A', primary: '#3F3B33', on_primary: '#FFFFFF', accent: '#A8842C', accent2: '#8A5A44', focus: '#3F3B33', selection: '#DCCCA6', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 14.69, muted: 6.0, primary: 10.07, onPrimary: 11.14 } },
  { rank: 15, slug: 'porcelain-cobalt', name: 'Porcelain Cobalt', category: 'Elegant', mode: 'light', vibe: 'Porcelain white and true cobalt, gallery-like', bestFor: 'Museum, architecture, SaaS with taste', pair: 'midnight-ink-sky',
    colors: { bg: '#F7F8FA', surface: '#FFFFFF', surface_raised: '#F8F8F8', text: '#141A26', muted: '#4D5A6E', border: '#D8DEE8', border_strong: '#808691', primary: '#1E40AF', on_primary: '#FFFFFF', accent: '#C05621', accent2: '#0F766E', focus: '#1E40AF', selection: '#E4BFAE', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 16.39, muted: 6.58, primary: 8.21, onPrimary: 8.72 } },
  { rank: 16, slug: 'blush-espresso', name: 'Blush Espresso', category: 'Elegant', mode: 'light', vibe: 'Blush silk against espresso brown', bestFor: 'Beauty, skincare, boutique',
    colors: { bg: '#FBF1EC', surface: '#FFF9F6', surface_raised: '#F9F2EF', text: '#2A1B16', muted: '#6E554C', border: '#EDD8CF', border_strong: '#95837C', primary: '#5B3428', on_primary: '#FFFFFF', accent: '#C4744E', accent2: '#7A7A52', focus: '#5B3428', selection: '#E8C5B5', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 14.92, muted: 6.16, primary: 9.61, onPrimary: 10.68 } },
  { rank: 17, slug: 'sage-silk', name: 'Sage Silk', category: 'Elegant', mode: 'light', vibe: 'Sage and silk ivory with deep forest ink', bestFor: 'Spa, organic brand, calm commerce', pair: 'deep-forest-brass',
    colors: { bg: '#F1F4EC', surface: '#FCFDF8', surface_raised: '#F5F7F2', text: '#1E2A20', muted: '#52604F', border: '#D8E0CC', border_strong: '#848E7F', primary: '#3F6212', on_primary: '#FFFFFF', accent: '#8FA382', accent2: '#B45309', focus: '#3F6212', selection: '#CFD8C7', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 13.42, muted: 6.01, primary: 6.37, onPrimary: 7.08 } },
  { rank: 18, slug: 'pearl-aubergine', name: 'Pearl Aubergine', category: 'Elegant', mode: 'light', vibe: 'Pearl grey-lilac with aubergine depth', bestFor: 'Fashion e-commerce, editorial',
    colors: { bg: '#F6F3F7', surface: '#FFFFFF', surface_raised: '#F8F8F8', text: '#241826', muted: '#5E5066', border: '#E0D6E4', border_strong: '#8B808E', primary: '#5B21B6', on_primary: '#FFFFFF', accent: '#B7791F', accent2: '#0F766E', focus: '#5B21B6', selection: '#E0C8AB', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 15.47, muted: 6.78, primary: 8.16, onPrimary: 8.98 } },
  { rank: 19, slug: 'sandstone-olive', name: 'Sandstone Olive', category: 'Elegant', mode: 'light', vibe: 'Sandstone warmth, olive, and clay', bestFor: 'Interiors, travel, craft brand',
    colors: { bg: '#F6EFE3', surface: '#FFFDF8', surface_raised: '#F9F6F1', text: '#29241A', muted: '#635A46', border: '#E3D5BC', border_strong: '#8F8573', primary: '#556B2F', on_primary: '#FFFFFF', accent: '#B45309', accent2: '#7C4A2D', focus: '#556B2F', selection: '#DFB897', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 13.5, muted: 5.96, primary: 5.2, onPrimary: 5.95 } },
  { rank: 20, slug: 'rosewood-cream', name: 'Rosewood Cream', category: 'Elegant', mode: 'light', vibe: 'Cream and rosewood with antique rose', bestFor: 'Bakery, florist, romantic brand',
    colors: { bg: '#FBF4EC', surface: '#FFFFFF', surface_raised: '#F9F8F8', text: '#2B1A1A', muted: '#6B4F4F', border: '#ECD9D2', border_strong: '#95837F', primary: '#8A3324', on_primary: '#FFFFFF', accent: '#C98A7D', accent2: '#5B7553', focus: '#8A3324', selection: '#EACFC5', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 15.22, muted: 6.74, primary: 7.46, onPrimary: 8.14 } },
  { rank: 21, slug: 'buttercream-navy', name: 'Buttercream Navy', category: 'Elegant', mode: 'light', vibe: 'Buttercream softness held by navy structure', bestFor: 'Finance with warmth, education',
    colors: { bg: '#FFF9E8', surface: '#FFFFFF', surface_raised: '#F8F8F9', text: '#17233B', muted: '#51607A', border: '#EADFC0', border_strong: '#8B8A84', primary: '#1E3A5F', on_primary: '#FFFFFF', accent: '#D97706', accent2: '#0F766E', focus: '#1E3A5F', selection: '#F2CC99', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 14.9, muted: 6.04, primary: 10.94, onPrimary: 11.5 } },
  { rank: 22, slug: 'terracotta-linen', name: 'Terracotta Linen', category: 'Elegant', mode: 'light', vibe: 'Linen, terracotta, and olive — Mediterranean calm', bestFor: 'Restaurant, homeware, travel',
    colors: { bg: '#F8F1E7', surface: '#FFFDF9', surface_raised: '#F9F6F2', text: '#2B2118', muted: '#665545', border: '#E6D6C2', border_strong: '#928576', primary: '#A64B2A', on_primary: '#FFFFFF', accent: '#61764B', accent2: '#C19A3D', focus: '#A64B2A', selection: '#C3C6B0', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 14.04, muted: 6.35, primary: 5.11, onPrimary: 5.74 } },
  { rank: 23, slug: 'paper-ink-red', name: 'Paper Ink Red', category: 'Minimal White', mode: 'light', vibe: 'Newsprint white, black ink, one editorial red', bestFor: 'Blog, news, portfolio, docs',
    colors: { bg: '#FFFFFF', surface: '#FAFAF8', surface_raised: '#F3F3F1', text: '#111111', muted: '#555555', border: '#E5E2DA', border_strong: '#868480', primary: '#B91C1C', on_primary: '#FFFFFF', accent: '#111111', accent2: '#B7791F', focus: '#B91C1C', selection: '#ACACAC', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 18.88, muted: 7.46, primary: 6.47, onPrimary: 6.47 } },
  { rank: 24, slug: 'soft-slate-teal', name: 'Soft Slate Teal', category: 'Minimal White', mode: 'light', vibe: 'Slate structure with a single teal signal', bestFor: 'Dashboard, B2B SaaS, admin', pair: 'midnight-ink-sky',
    colors: { bg: '#F8FAFC', surface: '#FFFFFF', surface_raised: '#F8F8F9', text: '#0F172A', muted: '#475569', border: '#E2E8F0', border_strong: '#838A97', primary: '#0F766E', on_primary: '#FFFFFF', accent: '#0369A1', accent2: '#B45309', focus: '#0F766E', selection: '#A2C7DC', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 17.06, muted: 7.24, primary: 5.23, onPrimary: 5.47 } },
  { rank: 25, slug: 'nordic-mist', name: 'Nordic Mist', category: 'Minimal White', mode: 'light', vibe: 'Mist blue-grey, pine, and pale birch', bestFor: 'Scandi brand, health, productivity',
    colors: { bg: '#F4F7F7', surface: '#FFFFFF', surface_raised: '#F8F9F9', text: '#1C2B2B', muted: '#506464', border: '#D9E4E2', border_strong: '#849190', primary: '#2F5D5A', on_primary: '#FFFFFF', accent: '#8FB3AD', accent2: '#C05621', focus: '#2F5D5A', selection: '#D1DFDD', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 13.63, muted: 5.82, primary: 6.88, onPrimary: 7.41 } },
  { rank: 26, slug: 'gallery-mono-yellow', name: 'Gallery Mono Yellow', category: 'Minimal White', mode: 'light', vibe: 'Gallery white, black frames, signal yellow', bestFor: 'Art, design studio, exhibition',
    colors: { bg: '#FFFFFF', surface: '#F7F7F2', surface_raised: '#F0F0EB', text: '#141414', muted: '#57534E', border: '#E7E5E0', border_strong: '#888784', primary: '#141414', on_primary: '#FFFFFF', accent: '#EAB308', accent2: '#B91C1C', focus: '#141414', selection: '#F8E4A9', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 18.42, muted: 7.63, primary: 18.42, onPrimary: 18.42 } },
  { rank: 27, slug: 'swiss-grid', name: 'Swiss Grid', category: 'Minimal White', mode: 'light', vibe: 'Strict white grid, black type, Swiss red', bestFor: 'Design agency, type-led brand',
    colors: { bg: '#FFFFFF', surface: '#FFFFFF', surface_raised: '#F8F8F8', text: '#0A0A0A', muted: '#525252', border: '#E5E5E5', border_strong: '#828282', primary: '#D92323', on_primary: '#FFFFFF', accent: '#0A0A0A', accent2: '#1D4ED8', focus: '#D92323', selection: '#A9A9A9', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 19.8, muted: 7.81, primary: 4.98, onPrimary: 4.98 } },
  { rank: 28, slug: 'quiet-stone-green', name: 'Quiet Stone Green', category: 'Minimal White', mode: 'light', vibe: 'Stone neutrals with a whisper of green', bestFor: 'Architecture, minimal commerce',
    colors: { bg: '#F5F5F4', surface: '#FFFFFF', surface_raised: '#F8F8F8', text: '#1C1917', muted: '#57534E', border: '#E7E5E4', border_strong: '#8C8988', primary: '#3F6212', on_primary: '#FFFFFF', accent: '#A8A29E', accent2: '#9A3412', focus: '#3F6212', selection: '#DAD8D6', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 16.03, muted: 6.99, primary: 6.49, onPrimary: 7.08 } },
  { rank: 29, slug: 'white-cobalt-coral', name: 'White Cobalt Coral', category: 'Minimal White', mode: 'light', vibe: 'Crisp white, cobalt links, coral only for action', bestFor: 'Consumer app, marketplace',
    colors: { bg: '#FFFFFF', surface: '#F8FAFC', surface_raised: '#F1F3F6', text: '#172033', muted: '#52607A', border: '#DFE6F0', border_strong: '#858D9B', primary: '#1D4ED8', on_primary: '#FFFFFF', accent: '#E4572E', accent2: '#0F766E', focus: '#1D4ED8', selection: '#F6C4B6', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 16.27, muted: 6.34, primary: 6.7, onPrimary: 6.7 } },
  { rank: 30, slug: 'stone-minimal', name: 'Stone Minimal', category: 'Minimal White', mode: 'light', vibe: 'Warm stone, charcoal, and bronze', bestFor: 'Premium minimal product, furniture',
    colors: { bg: '#F4F1EC', surface: '#FFFFFF', surface_raised: '#F8F8F8', text: '#211D19', muted: '#605850', border: '#E0D8CC', border_strong: '#8A847B', primary: '#44403C', on_primary: '#FFFFFF', accent: '#A8842C', accent2: '#7C4A2D', focus: '#44403C', selection: '#D9CBA9', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 14.86, muted: 6.19, primary: 9.12, onPrimary: 10.27 } },
  { rank: 31, slug: 'coral-reef-pop', name: 'Coral Reef Pop', category: 'Vibrant', mode: 'light', vibe: 'Cream stage, coral CTA, deep-sea teal support', bestFor: 'Food delivery, events, social app', pair: 'charcoal-ember',
    colors: { bg: '#FFF7F0', surface: '#FFFFFF', surface_raised: '#F8F8F8', text: '#26160F', muted: '#6B4A3A', border: '#F3DCCB', border_strong: '#978376', primary: '#BE3E0C', on_primary: '#FFFFFF', accent: '#0E7490', accent2: '#E9C46A', focus: '#BE3E0C', selection: '#ABC9CE', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 16.46, muted: 7.43, primary: 5.1, onPrimary: 5.41 } },
  { rank: 32, slug: 'electric-lime-ink', name: 'Electric Lime Ink', category: 'Vibrant', mode: 'dark', vibe: 'Near-black ink with electric lime and white', bestFor: 'Sports, gaming, streetwear',
    colors: { bg: '#101410', surface: '#1A201A', surface_raised: '#272D27', text: '#F4F7EE', muted: '#B9C4AE', border: '#2E3A2E', border_strong: '#878F84', primary: '#B7E332', on_primary: '#111111', accent: '#FF5C34', accent2: '#7DD3FC', focus: '#B7E332', selection: '#642D1D', success: '#4ADE80', warning: '#FBBF24', danger: '#F87171', info: '#38BDF8' },
    contrast: { text: 17.16, muted: 10.24, primary: 12.44, onPrimary: 12.63 } },
  { rank: 33, slug: 'tangerine-teal', name: 'Tangerine Teal', category: 'Vibrant', mode: 'light', vibe: 'Tangerine energy balanced by teal trust', bestFor: 'Travel, marketplace, kids-adjacent brand',
    colors: { bg: '#FFF8F0', surface: '#FFFFFF', surface_raised: '#F8F9F9', text: '#1E2A2A', muted: '#526664', border: '#F0DFCE', border_strong: '#928E84', primary: '#C2410C', on_primary: '#FFFFFF', accent: '#0F766E', accent2: '#EAB308', focus: '#C2410C', selection: '#ABCAC2', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 14.04, muted: 5.79, primary: 4.92, onPrimary: 5.18 } },
  { rank: 34, slug: 'magenta-marigold-night', name: 'Magenta Marigold Night', category: 'Vibrant', mode: 'dark', vibe: 'Plum-black stage, magenta and marigold lights', bestFor: 'Music, festival, entertainment',
    colors: { bg: '#1D0F1E', surface: '#2A1830', surface_raised: '#37253B', text: '#FFF4E5', muted: '#D8BFD4', border: '#47264E', border_strong: '#9A8392', primary: '#F471B5', on_primary: '#111111', accent: '#FBBF24', accent2: '#67E8F9', focus: '#F471B5', selection: '#6B4D20', success: '#4ADE80', warning: '#FBBF24', danger: '#F87171', info: '#38BDF8' },
    contrast: { text: 16.96, muted: 10.82, primary: 6.91, onPrimary: 7.08 } },
  { rank: 35, slug: 'cobalt-citrus', name: 'Cobalt Citrus', category: 'Vibrant', mode: 'light', vibe: 'Cobalt structure, citrus highlights, white air', bestFor: 'Edtech, fintech for youth',
    colors: { bg: '#F7FAFF', surface: '#FFFFFF', surface_raised: '#F8F8F9', text: '#14213D', muted: '#4A5A78', border: '#D7E3F5', border_strong: '#7F8CA2', primary: '#1D4ED8', on_primary: '#FFFFFF', accent: '#EAB308', accent2: '#E4572E', focus: '#1D4ED8', selection: '#F2E1A9', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 15.27, muted: 6.64, primary: 6.41, onPrimary: 6.7 } },
  { rank: 36, slug: 'cherry-sky-cream', name: 'Cherry Sky Cream', category: 'Vibrant', mode: 'light', vibe: 'Cherry red and sky blue on cream — retro, not neon', bestFor: 'Diner, retail, playful brand',
    colors: { bg: '#FFF8EC', surface: '#FFFFFF', surface_raised: '#F9F8F8', text: '#2A1717', muted: '#6E4F4F', border: '#F0DCC8', border_strong: '#978378', primary: '#B91C1C', on_primary: '#FFFFFF', accent: '#0284C7', accent2: '#E9C46A', focus: '#B91C1C', selection: '#A6CFDF', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 16.13, muted: 6.87, primary: 6.13, onPrimary: 6.47 } },
  { rank: 37, slug: 'ultraviolet-apricot', name: 'Ultraviolet Apricot', category: 'Vibrant', mode: 'dark', vibe: 'Deep violet room, apricot warmth, mint detail', bestFor: 'Creative tool, AI product done tastefully',
    colors: { bg: '#1B1230', surface: '#281B45', surface_raised: '#342850', text: '#F6F0FF', muted: '#C9BCE8', border: '#3D2C63', border_strong: '#9084A9', primary: '#FDBA74', on_primary: '#111111', accent: '#A78BFA', accent2: '#5EEAD4', focus: '#FDBA74', selection: '#4C3C77', success: '#4ADE80', warning: '#FBBF24', danger: '#F87171', info: '#38BDF8' },
    contrast: { text: 16.01, muted: 10.07, primary: 10.59, onPrimary: 11.2 } },
  { rank: 38, slug: 'emerald-coral-sand', name: 'Emerald Coral Sand', category: 'Vibrant', mode: 'light', vibe: 'Emerald authority, coral invitation, sand calm', bestFor: 'Fintech, community, health', pair: 'obsidian-mint',
    colors: { bg: '#F7F3EA', surface: '#FFFFFF', surface_raised: '#F8F8F8', text: '#14261F', muted: '#4E635A', border: '#E0D8C4', border_strong: '#84887A', primary: '#047857', on_primary: '#FFFFFF', accent: '#E4572E', accent2: '#B7791F', focus: '#047857', selection: '#F0BCA8', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 14.29, muted: 5.82, primary: 4.95, onPrimary: 5.48 } },
  { rank: 39, slug: 'indigo-raspberry', name: 'Indigo Raspberry', category: 'Vibrant', mode: 'light', vibe: 'Indigo ink, raspberry action, lilac wash', bestFor: 'Creator platform, beauty-tech',
    colors: { bg: '#F8F7FC', surface: '#FFFFFF', surface_raised: '#F8F8F9', text: '#1E1B3A', muted: '#57517A', border: '#DEDAEE', border_strong: '#88849D', primary: '#4338CA', on_primary: '#FFFFFF', accent: '#BE185D', accent2: '#0F766E', focus: '#4338CA', selection: '#E4A9C4', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 15.48, muted: 6.88, primary: 7.41, onPrimary: 7.9 } },
  { rank: 40, slug: 'festival-poster', name: 'Festival Poster', category: 'Vibrant', mode: 'light', vibe: 'Poster cream, brick red, teal, mustard — print energy', bestFor: 'Festival, culture, campaign site',
    colors: { bg: '#FBF3DF', surface: '#FFFDF4', surface_raised: '#F8F6ED', text: '#26200F', muted: '#655A3A', border: '#EAD9AE', border_strong: '#928666', primary: '#B3341F', on_primary: '#FFFFFF', accent: '#14635D', accent2: '#D9A404', focus: '#B3341F', selection: '#AAC1B2', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 14.65, muted: 6.17, primary: 5.54, onPrimary: 6.13 } },
  { rank: 41, slug: 'midnight-ink-sky', name: 'Midnight Ink Sky', category: 'Dark Premium', mode: 'dark', vibe: 'Deep ink-navy, arctic sky links, green success', bestFor: 'Developer tool, SaaS dark mode', pair: 'porcelain-cobalt',
    colors: { bg: '#0D1117', surface: '#161B22', surface_raised: '#22282F', text: '#E6EDF3', muted: '#9FB0BE', border: '#2A3440', border_strong: '#7F8791', primary: '#58A6FF', on_primary: '#111111', accent: '#3FB950', accent2: '#D29922', focus: '#58A6FF', selection: '#1E4C2B', success: '#4ADE80', warning: '#FBBF24', danger: '#F87171', info: '#38BDF8' },
    contrast: { text: 16.02, muted: 8.5, primary: 7.49, onPrimary: 7.48 } },
  { rank: 42, slug: 'charcoal-ember', name: 'Charcoal Ember', category: 'Dark Premium', mode: 'dark', vibe: 'Charcoal room warmed by ember orange', bestFor: 'Restaurant, automotive, bold brand', pair: 'coral-reef-pop',
    colors: { bg: '#161311', surface: '#221D1A', surface_raised: '#2F2A26', text: '#F7EFE8', muted: '#CBB8A8', border: '#3B322C', border_strong: '#908781', primary: '#F97316', on_primary: '#111111', accent: '#FACC15', accent2: '#E4572E', focus: '#F97316', selection: '#665412', success: '#4ADE80', warning: '#FBBF24', danger: '#F87171', info: '#38BDF8' },
    contrast: { text: 16.27, muted: 9.65, primary: 6.6, onPrimary: 6.74 } },
  { rank: 43, slug: 'deep-forest-brass', name: 'Deep Forest Brass', category: 'Dark Premium', mode: 'dark', vibe: 'Forest green-black with brass and cream', bestFor: 'Luxury eco, hotel, finance', pair: 'sage-silk',
    colors: { bg: '#0E1A14', surface: '#16261D', surface_raised: '#233229', text: '#F0EDE2', muted: '#B7C2B2', border: '#2A3D31', border_strong: '#838C81', primary: '#C9A227', on_primary: '#111111', accent: '#7FB069', accent2: '#E4572E', focus: '#C9A227', selection: '#364E32', success: '#4ADE80', warning: '#FBBF24', danger: '#F87171', info: '#38BDF8' },
    contrast: { text: 15.23, muted: 9.67, primary: 7.38, onPrimary: 7.81 } },
  { rank: 44, slug: 'aubergine-night', name: 'Aubergine Night', category: 'Dark Premium', mode: 'dark', vibe: 'Aubergine depths, lilac text, gold marks', bestFor: 'Beauty, fashion, premium app', pair: 'travel-atlas-sand-sea',
    colors: { bg: '#1C1224', surface: '#291A36', surface_raised: '#352742', text: '#F4EEFA', muted: '#C8B8DC', border: '#3E2A52', border_strong: '#90829E', primary: '#C4B5FD', on_primary: '#111111', accent: '#E9C46A', accent2: '#F2B8C6', focus: '#C4B5FD', selection: '#64503C', success: '#4ADE80', warning: '#FBBF24', danger: '#F87171', info: '#38BDF8' },
    contrast: { text: 15.89, muted: 9.77, primary: 9.79, onPrimary: 10.23 } },
  { rank: 45, slug: 'velvet-nocturne', name: 'Velvet Nocturne', category: 'Dark Premium', mode: 'dark', vibe: 'Velvet purple-grey, pink and mint accents, soft contrast', bestFor: 'Creative app, music, community',
    colors: { bg: '#282A36', surface: '#343746', surface_raised: '#404350', text: '#F8F8F2', muted: '#C3C7D9', border: '#44475A', border_strong: '#95979E', primary: '#FF79C6', on_primary: '#111111', accent: '#50FA7B', accent2: '#8BE9FD', focus: '#FF79C6', selection: '#36734E', success: '#4ADE80', warning: '#FBBF24', danger: '#F87171', info: '#38BDF8' },
    contrast: { text: 13.36, muted: 8.47, primary: 5.97, onPrimary: 7.92 } },
  { rank: 46, slug: 'arctic-slate', name: 'Arctic Slate', category: 'Dark Premium', mode: 'dark', vibe: 'Arctic blue-grey calm, frost and aurora accents', bestFor: 'Dev tool, winter brand, calm dark UI',
    colors: { bg: '#2E3440', surface: '#3B4252', surface_raised: '#464C5C', text: '#ECEFF4', muted: '#C4CEDD', border: '#4C566A', border_strong: '#949BA8', primary: '#88C0D0', on_primary: '#111111', accent: '#A3BE8C', accent2: '#EBCB8B', focus: '#88C0D0', selection: '#57645B', success: '#4ADE80', warning: '#FBBF24', danger: '#F87171', info: '#38BDF8' },
    contrast: { text: 10.84, muted: 7.86, primary: 6.24, onPrimary: 9.44 } },
  { rank: 47, slug: 'pastel-mocha-night', name: 'Pastel Mocha Night', category: 'Dark Premium', mode: 'dark', vibe: 'Mocha dark with pastel peach, mauve, and sky', bestFor: 'Cozy app, journaling, soft dark mode',
    colors: { bg: '#1E1E2E', surface: '#313244', surface_raised: '#3A3C4F', text: '#CDD6F4', muted: '#A6ADC8', border: '#45475A', border_strong: '#82879F', primary: '#F5C2E7', on_primary: '#111111', accent: '#FAB387', accent2: '#89DCEB', focus: '#F5C2E7', selection: '#6B524D', success: '#4ADE80', warning: '#FBBF24', danger: '#F87171', info: '#38BDF8' },
    contrast: { text: 11.34, muted: 7.37, primary: 10.74, onPrimary: 12.37 } },
  { rank: 48, slug: 'retro-terminal-warm', name: 'Retro Terminal Warm', category: 'Dark Premium', mode: 'dark', vibe: 'Warm retro brown-black, cream, orange, aqua', bestFor: 'Indie dev, retro brand, terminal UI',
    colors: { bg: '#282828', surface: '#3C3836', surface_raised: '#46423D', text: '#EBDBB2', muted: '#C9B99A', border: '#504945', border_strong: '#968B76', primary: '#FE8019', on_primary: '#111111', accent: '#8EC07C', accent2: '#FABD2F', focus: '#FE8019', selection: '#4C5D45', success: '#4ADE80', warning: '#FBBF24', danger: '#F87171', info: '#38BDF8' },
    contrast: { text: 10.75, muted: 7.65, primary: 5.84, onPrimary: 7.48 } },
  { rank: 49, slug: 'deep-teal-paper', name: 'Deep Teal Paper', category: 'Dark Premium', mode: 'dark', vibe: 'Deep teal-black, paper cream, muted cyan and amber', bestFor: 'Reading app, docs, calm pro tool',
    colors: { bg: '#002B36', surface: '#073642', surface_raised: '#15414B', text: '#EEE8D5', muted: '#B9C6C2', border: '#14505E', border_strong: '#769494', primary: '#2AA198', on_primary: '#111111', accent: '#B58900', accent2: '#CB4B16', focus: '#2AA198', selection: '#3F4C23', success: '#4ADE80', warning: '#FBBF24', danger: '#F87171', info: '#38BDF8' },
    contrast: { text: 12.25, muted: 8.52, primary: 4.75, onPrimary: 5.98 } },
  { rank: 50, slug: 'obsidian-mint', name: 'Obsidian Mint', category: 'Dark Premium', mode: 'dark', vibe: 'Obsidian black, mint signal, white type', bestFor: 'Fintech, crypto-adjacent, sports tech', pair: 'emerald-coral-sand',
    colors: { bg: '#0A0F0D', surface: '#141B18', surface_raised: '#212825', text: '#F2F7F4', muted: '#AEC2B8', border: '#26332D', border_strong: '#828B87', primary: '#34D399', on_primary: '#111111', accent: '#E9F056', accent2: '#7DD3FC', focus: '#34D399', selection: '#585E27', success: '#4ADE80', warning: '#FBBF24', danger: '#F87171', info: '#38BDF8' },
    contrast: { text: 17.83, muted: 10.31, primary: 10.05, onPrimary: 9.82 } },
  { rank: 51, slug: 'espresso-noir-caramel', name: 'Espresso Noir Caramel', category: 'Dark Premium', mode: 'dark', vibe: 'Espresso black, caramel, cream — café at night', bestFor: 'Coffee, hospitality, premium food', pair: 'mocha-mousse-cream',
    colors: { bg: '#17100C', surface: '#241812', surface_raised: '#31251E', text: '#F7EBDD', muted: '#D2BBA6', border: '#3E2C20', border_strong: '#918275', primary: '#D9A05B', on_primary: '#111111', accent: '#E4572E', accent2: '#8FA382', focus: '#D9A05B', selection: '#5F2918', success: '#4ADE80', warning: '#FBBF24', danger: '#F87171', info: '#38BDF8' },
    contrast: { text: 16.03, muted: 10.22, primary: 8.18, onPrimary: 8.21 } },
  { rank: 52, slug: 'ocean-trench-coral', name: 'Ocean Trench Coral', category: 'Dark Premium', mode: 'dark', vibe: 'Trench navy, coral life, seafoam detail', bestFor: 'Travel, marine, adventure brand', pair: 'cool-blue-jade',
    colors: { bg: '#081C2C', surface: '#0E2C42', surface_raised: '#1B384D', text: '#EAF4F8', muted: '#AFC9D6', border: '#1D4258', border_strong: '#7992A0', primary: '#FF7A59', on_primary: '#111111', accent: '#5EEAD4', accent2: '#F2C811', focus: '#FF7A59', selection: '#266467', success: '#4ADE80', warning: '#FBBF24', danger: '#F87171', info: '#38BDF8' },
    contrast: { text: 15.5, muted: 10.02, primary: 6.74, onPrimary: 7.36 } },
  { rank: 53, slug: 'fintech-emerald-trust', name: 'Fintech Emerald Trust', category: 'Industry', mode: 'light', vibe: 'White trust, emerald growth, ink numbers', bestFor: 'Banking, payments, investing',
    colors: { bg: '#F7FAF8', surface: '#FFFFFF', surface_raised: '#F8F8F8', text: '#10201A', muted: '#4C6258', border: '#D8E6DE', border_strong: '#7E8D86', primary: '#047857', on_primary: '#FFFFFF', accent: '#0E7490', accent2: '#B7791F', focus: '#047857', selection: '#A5CBD4', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 16.07, muted: 6.25, primary: 5.22, onPrimary: 5.48 } },
  { rank: 54, slug: 'health-calm-teal-cream', name: 'Health Calm Teal Cream', category: 'Industry', mode: 'light', vibe: 'Cream calm, teal care, soft coral reassurance', bestFor: 'Healthcare, therapy, wellness',
    colors: { bg: '#FBF7EF', surface: '#FFFFFF', surface_raised: '#F8F9F9', text: '#1C2B28', muted: '#52665F', border: '#E4DCCB', border_strong: '#8A8C82', primary: '#0F766E', on_primary: '#FFFFFF', accent: '#E88CA0', accent2: '#7FB069', focus: '#0F766E', selection: '#F4D2D3', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 13.79, muted: 5.74, primary: 5.12, onPrimary: 5.47 } },
  { rank: 55, slug: 'education-cobalt-sunshine', name: 'Education Cobalt Sunshine', category: 'Industry', mode: 'light', vibe: 'Cobalt focus with sunshine encouragement', bestFor: 'Edtech, kids learning, courses',
    colors: { bg: '#F7FAFF', surface: '#FFFFFF', surface_raised: '#F8F8F9', text: '#16233F', muted: '#4E5F7E', border: '#D9E4F5', border_strong: '#818DA3', primary: '#1D4ED8', on_primary: '#FFFFFF', accent: '#F2C811', accent2: '#E4572E', focus: '#1D4ED8', selection: '#F5E8AC', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 14.91, muted: 6.15, primary: 6.41, onPrimary: 6.7 } },
  { rank: 56, slug: 'food-market-tomato-basil', name: 'Food Market Tomato Basil', category: 'Industry', mode: 'light', vibe: 'Market cream, tomato, basil, olive oil gold', bestFor: 'Grocery, restaurant, recipe app',
    colors: { bg: '#FFF9EE', surface: '#FFFFFF', surface_raised: '#F9F8F8', text: '#2A1E12', muted: '#66543E', border: '#EFE0C2', border_strong: '#968973', primary: '#C0392B', on_primary: '#FFFFFF', accent: '#3F7A2E', accent2: '#D9A404', focus: '#C0392B', selection: '#BCCDAB', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 15.5, muted: 6.9, primary: 5.19, onPrimary: 5.44 } },
  { rank: 57, slug: 'travel-atlas-sand-sea', name: 'Travel Atlas Sand Sea', category: 'Industry', mode: 'light', vibe: 'Atlas sand, sea teal, stamp red', bestFor: 'Travel, maps, booking', pair: 'aubergine-night',
    colors: { bg: '#F8F3E6', surface: '#FFFDF6', surface_raised: '#F8F7F0', text: '#1E2E33', muted: '#55666B', border: '#E4D9BE', border_strong: '#8B8C7F', primary: '#14635D', on_primary: '#FFFFFF', accent: '#C05621', accent2: '#D9A404', focus: '#14635D', selection: '#E4BCA1', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 12.69, muted: 5.42, primary: 6.38, onPrimary: 7.06 } },
  { rank: 58, slug: 'music-club-neon-noir', name: 'Music Club Neon Noir', category: 'Industry', mode: 'dark', vibe: 'Noir stage, cyan and magenta used like stage lights — sparingly', bestFor: 'Music, nightlife, gaming',
    colors: { bg: '#0B0B12', surface: '#171724', surface_raised: '#242431', text: '#F4F4FA', muted: '#B9B9D0', border: '#2C2C40', border_strong: '#868694', primary: '#22D3EE', on_primary: '#111111', accent: '#F471B5', accent2: '#E9F056', focus: '#22D3EE', selection: '#5D2F4B', success: '#4ADE80', warning: '#FBBF24', danger: '#F87171', info: '#38BDF8' },
    contrast: { text: 17.9, muted: 10.19, primary: 10.85, onPrimary: 10.45 } },
  { rank: 59, slug: 'beauty-pearl-rose', name: 'Beauty Pearl Rose', category: 'Industry', mode: 'light', vibe: 'Pearl, rose, and cocoa — soft but grown-up', bestFor: 'Skincare, beauty commerce',
    colors: { bg: '#FDF6F2', surface: '#FFFFFF', surface_raised: '#F9F8F8', text: '#2E1E1E', muted: '#6E5454', border: '#F0DCD2', border_strong: '#998681', primary: '#9D4E5A', on_primary: '#FFFFFF', accent: '#C98A7D', accent2: '#8FA382', focus: '#9D4E5A', selection: '#EBD0C9', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 14.87, muted: 6.42, primary: 5.35, onPrimary: 5.72 } },
  { rank: 60, slug: 'playful-primary-soft', name: 'Playful Primary Soft', category: 'Industry', mode: 'light', vibe: 'Softened primaries on warm white, friendly not garish', bestFor: 'Kids, family, learning games',
    colors: { bg: '#FFFBF2', surface: '#FFFFFF', surface_raised: '#F8F8F8', text: '#232323', muted: '#5C5C55', border: '#EDE4D2', border_strong: '#928D83', primary: '#2563EB', on_primary: '#FFFFFF', accent: '#E4572E', accent2: '#EAB308', focus: '#2563EB', selection: '#F6C2AD', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 15.22, muted: 6.52, primary: 5.0, onPrimary: 5.17 } },
  { rank: 61, slug: 'dhaka-rickshaw-art', name: 'Dhaka Rickshaw Art', category: 'Bangladesh', mode: 'light', vibe: 'Rickshaw-art red, teal, marigold on warm cream', bestFor: 'Local brand, culture, festival, food', pair: 'monsoon-teal-marigold',
    colors: { bg: '#FFF6E5', surface: '#FFFDF6', surface_raised: '#F9F6EF', text: '#2B1608', muted: '#6B4A2E', border: '#F0DDB8', border_strong: '#978369', primary: '#C1272D', on_primary: '#FFFFFF', accent: '#0E7C6B', accent2: '#F2A900', focus: '#C1272D', selection: '#ABCBBA', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 16.02, muted: 7.4, primary: 5.44, onPrimary: 5.84 } },
  { rank: 62, slug: 'monsoon-teal-marigold', name: 'Monsoon Teal Marigold', category: 'Bangladesh', mode: 'dark', vibe: 'Monsoon-deep teal, marigold light, rain-cream text', bestFor: 'Premium local tech, travel, monsoon campaign', pair: 'transformative-teal',
    colors: { bg: '#0C2422', surface: '#14332F', surface_raised: '#223E3A', text: '#F5EFE0', muted: '#BFD2C8', border: '#27504A', border_strong: '#84988E', primary: '#F2A900', on_primary: '#111111', accent: '#4ECDC4', accent2: '#FF5C34', focus: '#F2A900', selection: '#235F5B', success: '#4ADE80', warning: '#FBBF24', danger: '#F87171', info: '#38BDF8' },
    contrast: { text: 14.18, muted: 10.28, primary: 8.09, onPrimary: 9.4 } },
  { rank: 63, slug: 'jamdani-ivory-indigo', name: 'Jamdani Ivory Indigo', category: 'Bangladesh', mode: 'light', vibe: 'Jamdani ivory, indigo motif, antique gold thread', bestFor: 'Fashion, heritage, craft commerce',
    colors: { bg: '#FAF5E9', surface: '#FFFDF6', surface_raised: '#F8F6F1', text: '#1B2340', muted: '#545E7E', border: '#E4D9BE', border_strong: '#8A8785', primary: '#27356B', on_primary: '#FFFFFF', accent: '#B08D3E', accent2: '#9D4E5A', focus: '#27356B', selection: '#E0D1AD', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 14.18, muted: 5.89, primary: 10.68, onPrimary: 11.62 } },
  { rank: 64, slug: 'sundarbans-mangrove', name: 'Sundarbans Mangrove', category: 'Bangladesh', mode: 'light', vibe: 'Mangrove green, river silt, honey amber', bestFor: 'Eco, NGO, nature, sustainable brand',
    colors: { bg: '#F2F5EC', surface: '#FCFDF7', surface_raised: '#F5F7F0', text: '#1C2A1E', muted: '#50604E', border: '#DCE4CC', border_strong: '#86907E', primary: '#2E5E3A', on_primary: '#FFFFFF', accent: '#C98A1B', accent2: '#14635D', focus: '#2E5E3A', selection: '#E4D0A3', success: '#15803D', warning: '#B45309', danger: '#B91C1C', info: '#0369A1' },
    contrast: { text: 13.61, muted: 6.1, primary: 6.86, onPrimary: 7.56 } },
  { rank: 65, slug: 'dhaka-rickshaw-night', name: 'Dhaka Rickshaw Night', category: 'Bangladesh', mode: 'dark', vibe: 'Rickshaw marigold and vermilion rationed on warm night brown', bestFor: 'Local nightlife, food, festival campaign',
    colors: { bg: '#17110B', surface: '#241A10', surface_raised: '#31271C', text: '#FFF3DF', muted: '#D8C3A5', border: '#43301E', border_strong: '#988875', primary: '#F2A900', on_primary: '#111111', accent: '#E4572E', accent2: '#2EC4B6', focus: '#F2A900', selection: '#5F2A17', success: '#4ADE80', warning: '#FBBF24', danger: '#F87171', info: '#38BDF8' },
    contrast: { text: 17.07, muted: 10.94, primary: 9.32, onPrimary: 9.4 } },
  { rank: 66, slug: 'jamdani-neelambari-night', name: 'Jamdani Neelambari Night', category: 'Bangladesh', mode: 'dark', vibe: 'Indigo night with zari gold thread and madder punctuation', bestFor: 'Heritage fashion, premium craft, Eid collection',
    colors: { bg: '#10182E', surface: '#1A2440', surface_raised: '#273049', text: '#F2ECDC', muted: '#BFC7DA', border: '#33436B', border_strong: '#898F9E', primary: '#D9B45B', on_primary: '#111111', accent: '#C8CFE0', accent2: '#E07A8A', focus: '#D9B45B', selection: '#50586C', success: '#4ADE80', warning: '#FBBF24', danger: '#F87171', info: '#38BDF8' },
    contrast: { text: 14.94, muted: 10.4, primary: 8.92, onPrimary: 9.56 } },
  { rank: 67, slug: 'alpana-on-earth', name: 'Alpana on Earth', category: 'Bangladesh', mode: 'dark', vibe: 'Rice-paste white on fired earth, vermilion and turmeric marks', bestFor: 'Boishakh campaign, culture, restaurant',
    colors: { bg: '#2A1712', surface: '#3A2018', surface_raised: '#462D25', text: '#FFF6EA', muted: '#E0C4AC', border: '#5A3828', border_strong: '#A48E7F', primary: '#F2E3C9', on_primary: '#111111', accent: '#E4572E', accent2: '#E8A812', focus: '#F2E3C9', selection: '#6B2D1C', success: '#4ADE80', warning: '#FBBF24', danger: '#F87171', info: '#38BDF8' },
    contrast: { text: 15.96, muted: 10.3, primary: 13.5, onPrimary: 14.93 } },
  { rank: 68, slug: 'eid-emerald-gold', name: 'Eid Emerald Gold', category: 'Bangladesh', mode: 'dark', vibe: 'Deep emerald room, antique gold, cream — festive restraint', bestFor: 'Eid campaign, premium local finance, hospitality',
    colors: { bg: '#0B211A', surface: '#123128', surface_raised: '#203C33', text: '#F4EFE2', muted: '#BFD2C4', border: '#2A4A3C', border_strong: '#859487', primary: '#C9A227', on_primary: '#111111', accent: '#5FBF97', accent2: '#E8DCC0', focus: '#C9A227', selection: '#285846', success: '#4ADE80', warning: '#FBBF24', danger: '#F87171', info: '#38BDF8' },
    contrast: { text: 14.67, muted: 10.61, primary: 6.96, onPrimary: 7.81 } },
];

const bySlug = new Map(PALETTES.map((p) => [p.slug, p]));
/** Look a palette up by slug (e.g. 'cloud-dancer-persimmon') or by its rank number. */
export const getPalette = (id: string | number): CuratedPalette | undefined => (typeof id === 'number' ? PALETTES.find((p) => p.rank === id) : bySlug.get(id));

/** Chart series in the order the pack prescribes — primary → accent → accent2 → semantic (reordered only to keep
 *  neighbours distinct) — then
 *  tints and shades of the palette's own colours to reach eight. Red is left out so red/green never pair. */
export function paletteData(c: PaletteColors): string[] {
  const out: string[] = [];
  // Perceptual distance in OKLab, so two hues of equal lightness still count as different series.
  const lab = (x: string) => { const o = oklch(x); const r = (o.h * Math.PI) / 180; return [o.l, o.c * Math.cos(r), o.c * Math.sin(r)]; };
  const dist = (x: string, y: string) => { const [a, b] = [lab(x), lab(y)]; return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); };
  const add = (x: string) => { if (!out.some((y) => dist(x, y) < 0.06)) out.push(x); };
  // Keep the pack's order, but never put two near-identical colours side by side (stacked bars, pies):
  // the next series is the first remaining colour that differs clearly from the previous one.
  const queue = [c.accent, c.accent2, c.info, c.warning, c.success];
  add(c.primary);
  while (queue.length) {
    const prev = out[out.length - 1];
    let k = queue.findIndex((x) => dist(x, prev) >= 0.16);
    if (k < 0) k = queue.reduce((best, x, i) => (dist(x, prev) > dist(queue[best], prev) ? i : best), 0);
    add(queue.splice(k, 1)[0]);
  }
  for (const x of [mix(c.primary, c.text, 0.45), mix(c.accent2, c.surface, 0.4), mix(c.accent, c.text, 0.4), mix(c.primary, c.surface, 0.45), mix(c.info, c.text, 0.4), mix(c.border_strong, c.text, 0.3)]) if (out.length < 8) add(x);
  while (out.length < 8) out.push(mix(c.text, c.surface, 0.2 + out.length * 0.05));
  return out.slice(0, 8);
}
/** The palette as engine input (the engine keeps given values and only adjusts what fails contrast). */
export function paletteInput(p: CuratedPalette): PaletteInput {
  const c = p.colors;
  return { brand: c.primary, accent: c.accent, canvas: c.bg, surface: c.surface, text: c.text, muted: c.muted, border: c.border, success: c.success, warning: c.warning, danger: c.danger, info: c.info, data: paletteData(c) };
}
/** Roles the pack specifies exactly and the engine would otherwise derive. */
export function paletteRoles(p: CuratedPalette): Partial<Omit<ColorRoles, 'data'>> {
  const c = p.colors;
  return {
    ...(contrast(c.on_primary, c.primary) >= 4.5 ? { brandFg: c.on_primary } : {}),
    borderStrong: c.border_strong, focusRing: c.focus, selection: c.selection, accent2: c.accent2,
    ...(p.mode === 'dark' ? { surfaceElevated: c.surface_raised } : {}),
  };
}
/** How the palette's other mode is produced. */
export function partnerOf(p: CuratedPalette): { palette?: CuratedPalette; how: 'pair' | 'derived' } {
  const q = p.pair ? bySlug.get(p.pair) : undefined;
  return q && q.mode !== p.mode ? { palette: q, how: 'pair' } : { how: 'derived' };
}
/**
 * Apply a curated palette to a theme. Its native mode uses the palette exactly; the other mode uses the
 * paired palette when one is listed, otherwise the engine derives it from this palette's primary and accent.
 * Mode defaults to the palette's native mode unless the theme already chose one.
 */
export function withPalette(theme: Partial<ThemeConfig>, id: string | number, opts: { mode?: ThemeConfig['mode']; keepMode?: boolean } = {}): ThemeConfig {
  const p = getPalette(id);
  if (!p) throw new Error(`Unknown palette: ${id}`);
  const partner = partnerOf(p).palette;
  const light = p.mode === 'light' ? p : partner;
  const dark = p.mode === 'dark' ? p : partner;
  const { palette, darkPalette, colors, darkColors, ...rest } = theme;
  void palette; void darkPalette; void colors; void darkColors;
  return {
    ...rest,
    paletteId: p.slug,
    mode: opts.mode ?? (opts.keepMode && theme.mode ? theme.mode : p.mode),
    palette: paletteInput(light ?? p),
    ...(light ? { colors: paletteRoles(light) } : {}),
    ...(dark ? { darkPalette: paletteInput(dark), darkColors: paletteRoles(dark) } : {}),
  } as ThemeConfig;
}
