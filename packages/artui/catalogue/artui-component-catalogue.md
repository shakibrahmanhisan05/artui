# ArtUI — Master UI Component Catalogue

> A comprehensive catalogue for an original, handcrafted, animated, theme-adaptive website component system. ArtUI is intended to be the component companion to **Articon**: Articon owns icons; ArtUI owns the interactive interface around them.

**Scope:** modern marketing websites, portfolios, editorial sites, blogs, documentation, SaaS, admin dashboards, e-commerce, marketplaces, booking systems, education, healthcare, finance, communities, AI products, developer tools, and mobile-responsive web applications.

**Important:** no catalogue can literally enumerate every component a future product might need. This catalogue covers the reusable component families and common specialist patterns from which uncommon interfaces can be composed. Extend it through the same authoring and QA rules rather than creating one-off, inconsistent widgets.

---

## 0. Product boundary and design philosophy

- **Articon** provides icons, icon artwork variants, icon-specific motion, and optional icon micro-sounds.
- **ArtUI** provides navigation, bars, layouts, controls, surfaces, forms, overlays, data presentation, feedback, and complete interface patterns.
- ArtUI must be visually original. Do not copy the source code, precise visual expression, component skins, motion choreography, or assets of Bootstrap, Material UI, shadcn/ui, Radix themes, Ant Design, Chakra, Mantine, or other component libraries. They may be studied for broad interaction conventions and accessibility patterns only.
- Components are designed as a coherent family but must not force one visual aesthetic onto every product.
- Brand identity, industry, content purpose, palette, typography, density, shape language, material treatment, motion personality, and visual motif must be configurable independently.
- Components should remain useful with motion disabled, sound disabled, JavaScript partially unavailable where practical, and on touch, keyboard, screen-reader, and pointer devices.

## 1. Theme, tokens, and visual identity foundations

These are the system foundations, not optional decorative settings.

### 1.1 Theme engine

- `ThemeProvider` — provides theme tokens and user preferences to descendants.
- `ThemeRoot` — applies theme attributes and CSS custom properties to a bounded application surface.
- `ThemeSwitcher` — switches between named themes or modes.
- `ModeSwitcher` — light, dark, system, or product-defined mode.
- `ThemePresetPicker` — previews and applies curated visual identities.
- `PaletteEditor` — accepts a complete user-supplied palette.
- `BrandIdentityEditor` — configures brand name, logo, motif, tone, and style metadata.
- `ThemePreviewCanvas` — previews components against the current palette and style pack.
- `ThemeTokenInspector` — displays resolved tokens for design and debugging.
- `ThemeExportImport` — serializes and restores a theme configuration.

### 1.2 Required design tokens

**Color roles**

- `color.canvas`, `color.surface`, `color.surface-elevated`, `color.surface-sunken`.
- `color.text`, `color.text-muted`, `color.text-subtle`, `color.text-inverse`.
- `color.brand`, `color.brand-foreground`, `color.brand-hover`, `color.brand-pressed`.
- `color.accent`, `color.accent-foreground`.
- `color.border`, `color.border-strong`, `color.divider`, `color.focus-ring`.
- `color.success`, `color.warning`, `color.danger`, `color.info`, each with foreground, subtle background, strong background, and border roles.
- Optional categorical/data-viz palette with distinguishable values that do not rely on hue alone.

**Shape and depth**

- `radius.none`, `radius.xs`, `radius.sm`, `radius.md`, `radius.lg`, `radius.xl`, `radius.2xl`, `radius.pill`.
- `border.width`, `border.style`, `shadow.xs` through `shadow.2xl`, `shadow.inset`, `shadow.focus`.
- `surface.material` (flat, paper, glass, soft, elevated, outlined, textured) and `surface.opacity`.

**Typography**

- Font families for display, body, interface, and code.
- Type scale, weights, line heights, letter spacing, text measure, and responsive heading steps.
- Optional editorial display face, high-legibility UI face, and tabular-number style.

**Spacing and density**

- Base spacing scale, component padding, control height, row height, and content max-width.
- Density presets: `compact`, `comfortable`, `spacious`, plus custom density.

**Motion**

- Motion enablement, duration scale, easing curves, spring stiffness/damping, stagger interval, and transition distance.
- Personality presets: `calm`, `precise`, `playful`, `energetic`, `luxurious`, `mechanical`, `organic`, `editorial`.

**Motif and brand character**

- Brand motif: geometric, organic, botanical, architectural, scientific, playful, technical, heritage, minimal, editorial, or custom.
- Decorative language: corner cuts, line patterns, dot grids, soft blobs, borders, grain, ruled lines, geometric framing, or no decoration.
- Motifs may decorate nonessential surfaces, dividers, empty states, and transitions; they must never reduce text legibility or control clarity.

### 1.3 Visual style packs

Implement style packs as token profiles and component recipes, not as unrelated duplicate components:

1. `clean-minimal` — restrained borders, quiet surfaces, clear hierarchy.
2. `editorial` — expressive typography, rules, intentional asymmetry, spacious rhythm.
3. `swiss-modernist` — strict grids, strong alignment, systematic typography.
4. `soft-friendly` — rounded geometry, warm surfaces, gentle motion.
5. `premium-luxury` — controlled contrast, refined materials, restrained highlights.
6. `neo-brutalist` — bold borders, hard shadows, confident blocks, direct transitions.
7. `glass-layered` — translucent layers with strong contrast fallbacks.
8. `dark-cinematic` — deep surfaces, focused highlights, restrained light effects.
9. `retro-digital` — pixel-inspired details, monospaced accents, deliberate nostalgia.
10. `organic-botanical` — natural shapes, soft edges, earthy visual language.
11. `technical-industrial` — precise grids, utilitarian controls, compact density.
12. `playful-colorful` — expressive accents and lively but controlled motion.
13. `academic-institutional` — formal hierarchy, clear navigation, calm colors.
14. `clinical-trustworthy` — high legibility, calm surfaces, strong state visibility.
15. `commerce-conversion` — product clarity, focused actions, reassuring checkout cues.

A website can combine a style pack with any palette. A `premium-luxury` style must not require black and gold; a `clinical-trustworthy` style must not require blue; a `playful-colorful` style must not force pastel colors.

---

## 2. Page structure, layout, and responsive primitives

- `AppShell` — full application frame with header, navigation, content, and optional footer.
- `SiteShell` — marketing/content website frame.
- `DashboardShell` — application shell with sidebar, toolbar, and content area.
- `PageContainer` — responsive max-width wrapper.
- `ContentSection` — semantic section with spacing and optional heading.
- `Stack` — vertical spacing layout.
- `Inline` — horizontal alignment layout.
- `Cluster` — wrapping group of related controls.
- `Grid` — responsive grid with explicit column presets.
- `MasonryGrid` — variable-height content layout.
- `SplitPane` — resizable or fixed two-pane layout.
- `ResizablePanels` — multi-panel workspace.
- `SidebarLayout` — primary content with side navigation or context panel.
- `HolyGrailLayout` — header, footer, main, and optional sidebars.
- `StickyRegion` — sticky contextual area with safe stacking rules.
- `ResponsiveSpacer` — breakpoint-aware spacing.
- `AspectRatioBox` — stable media and card ratio.
- `Divider` — horizontal, vertical, labeled, or decorative separator.
- `Rule` — editorial rule or patterned divider.
- `Surface` — token-based surface primitive.
- `Inset` — inset content surface.
- `VisuallyHidden` — accessible visually-hidden content.
- `SkipLink` — skip to main content.
- `ScrollArea` — consistent custom or native scrolling region.
- `ScrollProgress` — page or section reading progress.
- `BackToTop` — accessible return-to-top action.
- `AnchorSection` — scroll-linked content section.

## 3. Bars, headers, navigation, and menus

This is a high-priority family. Every bar must have responsive behavior, active/hover/focus states, overflow rules, and a mobile fallback.

### 3.1 Announcement and utility bars

- `AnnouncementBar` — general site announcement.
- `PromoBar` — offer, discount, campaign, or shipping promotion.
- `CookieNoticeBar` — compact privacy notice with preferences and dismiss.
- `MaintenanceBar` — service maintenance status.
- `SystemStatusBar` — service availability or incident summary.
- `UtilityBar` — small top row for contact, language, currency, store locator, or utility links.
- `SocialProofBar` — compact trust metrics or customer logos.
- `CountdownBar` — event or campaign countdown; must not imply false urgency.
- `DismissibleNoticeBar` — persistent or session-dismissible message.
- `TopProgressBar` — thin page reading or route-loading progress.

### 3.2 Website headers and top navigation bars

- `SiteHeader` — canonical responsive site header.
- `TopNavbar` — horizontal primary navigation.
- `CenteredNavbar` — centered brand with balanced navigation groups.
- `SplitNavbar` — brand and navigation distributed across both sides.
- `MinimalNavbar` — reduced links and compact controls.
- `TransparentHeroNavbar` — transparent header over a hero image, with contrast-safe scroll state.
- `StickyNavbar` — remains visible after scrolling.
- `FixedNavbar` — viewport-fixed header with content offset management.
- `HideOnScrollNavbar` — hides on downward scroll and returns on upward scroll; never hides focused content.
- `FloatingNavbar` — inset or floating pill-style navigation.
- `GlassNavbar` — translucent layer with readable fallback.
- `MegaNavbar` — navigation with large, structured content panels.
- `CommerceNavbar` — store logo, categories, search, account, and cart.
- `DashboardTopbar` — application header with breadcrumbs, search, actions, and profile.
- `WorkspaceTopbar` — contextual workspace or document title and actions.
- `EditorToolbar` — formatting and document tools.
- `SearchHeader` — prominent search-led header.
- `MobileHeader` — compact mobile top navigation.
- `MobileMenuHeader` — header for full-screen or sheet navigation.

### 3.3 Side navigation and rails

- `Sidebar` — full vertical navigation.
- `CollapsibleSidebar` — expanded and icon-only modes.
- `MiniSidebar` — narrow rail with tooltips.
- `FloatingSidebar` — detached navigation surface.
- `InsetSidebar` — sidebar within a content surface.
- `NestedSidebar` — hierarchical sections and child routes.
- `SidebarGroup` — labeled section of links.
- `SidebarItem` — link, active route, disabled route, and badge states.
- `SidebarSubmenu` — nested expandable links.
- `SidebarFooter` — account, help, and settings area.
- `NavigationRail` — compact icon-first navigation rail.
- `ContextualRail` — tools related to current content.
- `TreeNavigation` — hierarchical navigation with keyboard support.

### 3.4 Mobile and bottom bars

- `BottomNavigationBar` — fixed or sticky mobile primary navigation.
- `MobileTabBar` — tab-based bottom navigation.
- `FloatingBottomBar` — floating bottom pill/toolbar.
- `BottomActionBar` — persistent contextual action area.
- `BottomCheckoutBar` — sticky price and checkout action.
- `BottomPlayerBar` — compact persistent media player.
- `BottomSheetNavigation` — expanded navigation in a bottom sheet.
- `MobileActionDock` — floating group of frequent actions.
- `MobileHeaderBar` — compact top row for mobile.
- `MobileSearchBar` — mobile search control with focus mode.
- `MobileToolbar` — horizontally scrollable tool row.
- `MobileOverflowMenu` — overflow actions for narrow screens.
- `SafeAreaBar` — respects device safe-area insets.

### 3.5 Navigation subcomponents and patterns

- `NavLink`, `NavGroup`, `NavList`, `NavSection`, `NavBadge`.
- `DropdownNavigation` — small submenu anchored to a nav item.
- `MegaMenu` — multi-column navigation panel with featured content.
- `CategoryMenu` — product/content category navigation.
- `CommandMenu` — keyboard-driven command list.
- `Breadcrumbs` — hierarchical location trail.
- `Pagination` — previous/next and page selection.
- `InfiniteLoadControl` — explicit load-more control for feed pagination.
- `Tabs` — content tabs.
- `PillTabs` — pill-shaped tabs.
- `UnderlineTabs` — underline-indicator tabs.
- `SegmentedNavigation` — mutually exclusive view selection.
- `AnchorNavigation` — in-page section navigation.
- `TableOfContents` — document outline with active section.
- `Stepper` — multi-step process navigation.
- `ProgressStepper` — step completion and current step.
- `BackLink` — contextual navigation to a parent view.
- `BackButton` — history-aware or configured back action.
- `FooterNavigation` — footer link groups.
- `LanguageSwitcher` — locale selection.
- `CurrencySwitcher` — currency selection.
- `RegionSwitcher` — regional storefront selector.
- `ViewSwitcher` — table/grid/list/kanban mode selector.
- `FilterChipsBar` — active filter chips with clear actions.
- `SelectionActionBar` — actions for selected rows/items.
- `ContextToolbar` — floating contextual tool actions.
- `StickySectionNav` — section navigation that follows scrolling.

### 3.6 Footer systems

- `SiteFooter` — full site footer.
- `MinimalFooter` — compact legal and essential links.
- `MegaFooter` — multi-column footer with newsletter and social links.
- `CommerceFooter` — store support, payment, shipping, and policies.
- `AppFooter` — application links, legal details, and status.
- `FooterLinkGroup` — grouped navigation links.
- `FooterNewsletter` — email subscription form.
- `SocialLinks` — social platform links.
- `LegalBar` — copyright, privacy, terms, and regional links.

---

## 4. Buttons, actions, and action groups

### 4.1 Button family

- `Button` — primary configurable action.
- `PrimaryButton`, `SecondaryButton`, `TertiaryButton`.
- `OutlineButton`, `GhostButton`, `TextButton`, `LinkButton`.
- `DestructiveButton`, `SuccessButton`, `WarningButton`.
- `IconButton` — icon-only button with accessible name.
- `IconTextButton` — icon with visible text.
- `LoadingButton` — loading state without changing width unexpectedly.
- `SplitButton` — primary action plus secondary menu.
- `DropdownButton` — button that opens a menu.
- `ButtonGroup` — related actions with joined visual geometry.
- `ToggleButton` — pressed/unpressed state.
- `ToggleButtonGroup` — single or multiple selection.
- `FloatingActionButton` — primary floating action.
- `ExtendedFab` — icon and label floating action.
- `SpeedDial` — expandable set of floating actions.
- `CopyButton` — copy with visual and optional sound confirmation.
- `DownloadButton`, `UploadButton`, `PrintButton`, `ShareButton`.
- `RetryButton`, `RefreshButton`, `CancelButton`, `CloseButton`.
- `ConfirmAction` — destructive or consequential action with confirmation flow.

### 4.2 Action behavior states

`idle`, `hover`, `focus-visible`, `pressed`, `selected`, `loading`, `success`, `error`, `disabled`, `busy`, and `expanded` where applicable. State changes must be explicit; never rely on color alone to communicate them.

---

## 5. Form fields and input controls

### 5.1 Text and numeric fields

- `TextField`, `TextInput`, `Textarea`, `AutoGrowingTextarea`.
- `SearchField`, `InlineSearch`, `CommandSearch`.
- `EmailField`, `PasswordField`, `UsernameField`, `PhoneField`, `UrlField`.
- `NumberField`, `CurrencyField`, `PercentageField`.
- `MaskedInput`, `CodeInput`, `OtpInput`, `PinInput`.
- `DateField`, `TimeField`, `DateTimeField`, `DateRangeField`.
- `AddressField`, `PostalCodeField`, `InternationalPhoneField`.
- `CharacterCountField`, `WordCountField`.
- `ClearableField`, `LeadingIconField`, `TrailingActionField`.

### 5.2 Selection controls

- `Checkbox`, `CheckboxGroup`, `IndeterminateCheckbox`.
- `Radio`, `RadioGroup`, `RadioCardGroup`.
- `Switch`, `SwitchGroup`, `SettingsSwitch`.
- `Select`, `NativeSelect`, `Combobox`, `Autocomplete`.
- `MultiSelect`, `TagInput`, `TokenInput`.
- `Listbox`, `OptionList`, `OptionCard`.
- `SegmentedControl`, `ChoiceChips`, `FilterChips`.
- `Slider`, `RangeSlider`, `DualRangeSlider`.
- `RatingInput`, `StarRatingInput`, `EmojiRatingInput`.
- `ColorPicker`, `ColorSwatchPicker`, `GradientPicker`.
- `FontPicker`, `IconPicker`, `ThemePicker`.
- `TreeSelect`, `Cascader`, `HierarchicalSelect`.

### 5.3 Date and time controls

- `DatePicker`, `CalendarPicker`, `DateRangePicker`.
- `TimePicker`, `TimeRangePicker`.
- `MonthPicker`, `YearPicker`, `MonthYearPicker`.
- `WeekPicker`, `MultiDatePicker`.
- `TimezonePicker`, `SchedulePicker`, `AvailabilityPicker`.
- `DatePresets` — today, yesterday, last 7 days, custom range.

### 5.4 File and media inputs

- `FileInput`, `FileDropzone`, `MultiFileDropzone`.
- `ImageUploader`, `AvatarUploader`, `DocumentUploader`.
- `UploadQueue`, `UploadProgress`, `FilePreview`, `FileAttachment`.
- `CameraCapture`, `AudioRecorder`, `VideoRecorder`.
- `DragHandle`, `SortableList`, `ReorderableGrid`.

### 5.5 Field composition

- `FormField` — label, control, hint, and error association.
- `FieldLabel`, `FieldHint`, `FieldError`, `FieldDescription`.
- `InputAdornment`, `InputPrefix`, `InputSuffix`.
- `RequiredMark`, `OptionalMark`.
- `FormSection`, `FormGroup`, `FormRow`, `FormActions`.
- `Fieldset`, `Legend`, `InlineValidation`.
- `PasswordStrength`, `PasswordRequirements`.
- `FormSummary`, `ValidationSummary`.
- `AutosaveIndicator`, `UnsavedChangesNotice`.

### 5.6 Bangladesh fields

- `BDPhoneField` — +880/880, spaces and Bangla digits normalised; `^01[3-9]\d{8}# ArtUI — Master UI Component Catalogue

> A comprehensive catalogue for an original, handcrafted, animated, theme-adaptive website component system. ArtUI is intended to be the component companion to **Articon**: Articon owns icons; ArtUI owns the interactive interface around them.

**Scope:** modern marketing websites, portfolios, editorial sites, blogs, documentation, SaaS, admin dashboards, e-commerce, marketplaces, booking systems, education, healthcare, finance, communities, AI products, developer tools, and mobile-responsive web applications.

**Important:** no catalogue can literally enumerate every component a future product might need. This catalogue covers the reusable component families and common specialist patterns from which uncommon interfaces can be composed. Extend it through the same authoring and QA rules rather than creating one-off, inconsistent widgets.

---

## 0. Product boundary and design philosophy

- **Articon** provides icons, icon artwork variants, icon-specific motion, and optional icon micro-sounds.
- **ArtUI** provides navigation, bars, layouts, controls, surfaces, forms, overlays, data presentation, feedback, and complete interface patterns.
- ArtUI must be visually original. Do not copy the source code, precise visual expression, component skins, motion choreography, or assets of Bootstrap, Material UI, shadcn/ui, Radix themes, Ant Design, Chakra, Mantine, or other component libraries. They may be studied for broad interaction conventions and accessibility patterns only.
- Components are designed as a coherent family but must not force one visual aesthetic onto every product.
- Brand identity, industry, content purpose, palette, typography, density, shape language, material treatment, motion personality, and visual motif must be configurable independently.
- Components should remain useful with motion disabled, sound disabled, JavaScript partially unavailable where practical, and on touch, keyboard, screen-reader, and pointer devices.

## 1. Theme, tokens, and visual identity foundations

These are the system foundations, not optional decorative settings.

### 1.1 Theme engine

- `ThemeProvider` — provides theme tokens and user preferences to descendants.
- `ThemeRoot` — applies theme attributes and CSS custom properties to a bounded application surface.
- `ThemeSwitcher` — switches between named themes or modes.
- `ModeSwitcher` — light, dark, system, or product-defined mode.
- `ThemePresetPicker` — previews and applies curated visual identities.
- `PaletteEditor` — accepts a complete user-supplied palette.
- `BrandIdentityEditor` — configures brand name, logo, motif, tone, and style metadata.
- `ThemePreviewCanvas` — previews components against the current palette and style pack.
- `ThemeTokenInspector` — displays resolved tokens for design and debugging.
- `ThemeExportImport` — serializes and restores a theme configuration.

### 1.2 Required design tokens

**Color roles**

- `color.canvas`, `color.surface`, `color.surface-elevated`, `color.surface-sunken`.
- `color.text`, `color.text-muted`, `color.text-subtle`, `color.text-inverse`.
- `color.brand`, `color.brand-foreground`, `color.brand-hover`, `color.brand-pressed`.
- `color.accent`, `color.accent-foreground`.
- `color.border`, `color.border-strong`, `color.divider`, `color.focus-ring`.
- `color.success`, `color.warning`, `color.danger`, `color.info`, each with foreground, subtle background, strong background, and border roles.
- Optional categorical/data-viz palette with distinguishable values that do not rely on hue alone.

**Shape and depth**

- `radius.none`, `radius.xs`, `radius.sm`, `radius.md`, `radius.lg`, `radius.xl`, `radius.2xl`, `radius.pill`.
- `border.width`, `border.style`, `shadow.xs` through `shadow.2xl`, `shadow.inset`, `shadow.focus`.
- `surface.material` (flat, paper, glass, soft, elevated, outlined, textured) and `surface.opacity`.

**Typography**

- Font families for display, body, interface, and code.
- Type scale, weights, line heights, letter spacing, text measure, and responsive heading steps.
- Optional editorial display face, high-legibility UI face, and tabular-number style.

**Spacing and density**

- Base spacing scale, component padding, control height, row height, and content max-width.
- Density presets: `compact`, `comfortable`, `spacious`, plus custom density.

**Motion**

- Motion enablement, duration scale, easing curves, spring stiffness/damping, stagger interval, and transition distance.
- Personality presets: `calm`, `precise`, `playful`, `energetic`, `luxurious`, `mechanical`, `organic`, `editorial`.

**Motif and brand character**

- Brand motif: geometric, organic, botanical, architectural, scientific, playful, technical, heritage, minimal, editorial, or custom.
- Decorative language: corner cuts, line patterns, dot grids, soft blobs, borders, grain, ruled lines, geometric framing, or no decoration.
- Motifs may decorate nonessential surfaces, dividers, empty states, and transitions; they must never reduce text legibility or control clarity.

### 1.3 Visual style packs

Implement style packs as token profiles and component recipes, not as unrelated duplicate components:

1. `clean-minimal` — restrained borders, quiet surfaces, clear hierarchy.
2. `editorial` — expressive typography, rules, intentional asymmetry, spacious rhythm.
3. `swiss-modernist` — strict grids, strong alignment, systematic typography.
4. `soft-friendly` — rounded geometry, warm surfaces, gentle motion.
5. `premium-luxury` — controlled contrast, refined materials, restrained highlights.
6. `neo-brutalist` — bold borders, hard shadows, confident blocks, direct transitions.
7. `glass-layered` — translucent layers with strong contrast fallbacks.
8. `dark-cinematic` — deep surfaces, focused highlights, restrained light effects.
9. `retro-digital` — pixel-inspired details, monospaced accents, deliberate nostalgia.
10. `organic-botanical` — natural shapes, soft edges, earthy visual language.
11. `technical-industrial` — precise grids, utilitarian controls, compact density.
12. `playful-colorful` — expressive accents and lively but controlled motion.
13. `academic-institutional` — formal hierarchy, clear navigation, calm colors.
14. `clinical-trustworthy` — high legibility, calm surfaces, strong state visibility.
15. `commerce-conversion` — product clarity, focused actions, reassuring checkout cues.

A website can combine a style pack with any palette. A `premium-luxury` style must not require black and gold; a `clinical-trustworthy` style must not require blue; a `playful-colorful` style must not force pastel colors.

---

## 2. Page structure, layout, and responsive primitives

- `AppShell` — full application frame with header, navigation, content, and optional footer.
- `SiteShell` — marketing/content website frame.
- `DashboardShell` — application shell with sidebar, toolbar, and content area.
- `PageContainer` — responsive max-width wrapper.
- `ContentSection` — semantic section with spacing and optional heading.
- `Stack` — vertical spacing layout.
- `Inline` — horizontal alignment layout.
- `Cluster` — wrapping group of related controls.
- `Grid` — responsive grid with explicit column presets.
- `MasonryGrid` — variable-height content layout.
- `SplitPane` — resizable or fixed two-pane layout.
- `ResizablePanels` — multi-panel workspace.
- `SidebarLayout` — primary content with side navigation or context panel.
- `HolyGrailLayout` — header, footer, main, and optional sidebars.
- `StickyRegion` — sticky contextual area with safe stacking rules.
- `ResponsiveSpacer` — breakpoint-aware spacing.
- `AspectRatioBox` — stable media and card ratio.
- `Divider` — horizontal, vertical, labeled, or decorative separator.
- `Rule` — editorial rule or patterned divider.
- `Surface` — token-based surface primitive.
- `Inset` — inset content surface.
- `VisuallyHidden` — accessible visually-hidden content.
- `SkipLink` — skip to main content.
- `ScrollArea` — consistent custom or native scrolling region.
- `ScrollProgress` — page or section reading progress.
- `BackToTop` — accessible return-to-top action.
- `AnchorSection` — scroll-linked content section.

## 3. Bars, headers, navigation, and menus

This is a high-priority family. Every bar must have responsive behavior, active/hover/focus states, overflow rules, and a mobile fallback.

### 3.1 Announcement and utility bars

- `AnnouncementBar` — general site announcement.
- `PromoBar` — offer, discount, campaign, or shipping promotion.
- `CookieNoticeBar` — compact privacy notice with preferences and dismiss.
- `MaintenanceBar` — service maintenance status.
- `SystemStatusBar` — service availability or incident summary.
- `UtilityBar` — small top row for contact, language, currency, store locator, or utility links.
- `SocialProofBar` — compact trust metrics or customer logos.
- `CountdownBar` — event or campaign countdown; must not imply false urgency.
- `DismissibleNoticeBar` — persistent or session-dismissible message.
- `TopProgressBar` — thin page reading or route-loading progress.

### 3.2 Website headers and top navigation bars

- `SiteHeader` — canonical responsive site header.
- `TopNavbar` — horizontal primary navigation.
- `CenteredNavbar` — centered brand with balanced navigation groups.
- `SplitNavbar` — brand and navigation distributed across both sides.
- `MinimalNavbar` — reduced links and compact controls.
- `TransparentHeroNavbar` — transparent header over a hero image, with contrast-safe scroll state.
- `StickyNavbar` — remains visible after scrolling.
- `FixedNavbar` — viewport-fixed header with content offset management.
- `HideOnScrollNavbar` — hides on downward scroll and returns on upward scroll; never hides focused content.
- `FloatingNavbar` — inset or floating pill-style navigation.
- `GlassNavbar` — translucent layer with readable fallback.
- `MegaNavbar` — navigation with large, structured content panels.
- `CommerceNavbar` — store logo, categories, search, account, and cart.
- `DashboardTopbar` — application header with breadcrumbs, search, actions, and profile.
- `WorkspaceTopbar` — contextual workspace or document title and actions.
- `EditorToolbar` — formatting and document tools.
- `SearchHeader` — prominent search-led header.
- `MobileHeader` — compact mobile top navigation.
- `MobileMenuHeader` — header for full-screen or sheet navigation.

### 3.3 Side navigation and rails

- `Sidebar` — full vertical navigation.
- `CollapsibleSidebar` — expanded and icon-only modes.
- `MiniSidebar` — narrow rail with tooltips.
- `FloatingSidebar` — detached navigation surface.
- `InsetSidebar` — sidebar within a content surface.
- `NestedSidebar` — hierarchical sections and child routes.
- `SidebarGroup` — labeled section of links.
- `SidebarItem` — link, active route, disabled route, and badge states.
- `SidebarSubmenu` — nested expandable links.
- `SidebarFooter` — account, help, and settings area.
- `NavigationRail` — compact icon-first navigation rail.
- `ContextualRail` — tools related to current content.
- `TreeNavigation` — hierarchical navigation with keyboard support.

### 3.4 Mobile and bottom bars

- `BottomNavigationBar` — fixed or sticky mobile primary navigation.
- `MobileTabBar` — tab-based bottom navigation.
- `FloatingBottomBar` — floating bottom pill/toolbar.
- `BottomActionBar` — persistent contextual action area.
- `BottomCheckoutBar` — sticky price and checkout action.
- `BottomPlayerBar` — compact persistent media player.
- `BottomSheetNavigation` — expanded navigation in a bottom sheet.
- `MobileActionDock` — floating group of frequent actions.
- `MobileHeaderBar` — compact top row for mobile.
- `MobileSearchBar` — mobile search control with focus mode.
- `MobileToolbar` — horizontally scrollable tool row.
- `MobileOverflowMenu` — overflow actions for narrow screens.
- `SafeAreaBar` — respects device safe-area insets.

### 3.5 Navigation subcomponents and patterns

- `NavLink`, `NavGroup`, `NavList`, `NavSection`, `NavBadge`.
- `DropdownNavigation` — small submenu anchored to a nav item.
- `MegaMenu` — multi-column navigation panel with featured content.
- `CategoryMenu` — product/content category navigation.
- `CommandMenu` — keyboard-driven command list.
- `Breadcrumbs` — hierarchical location trail.
- `Pagination` — previous/next and page selection.
- `InfiniteLoadControl` — explicit load-more control for feed pagination.
- `Tabs` — content tabs.
- `PillTabs` — pill-shaped tabs.
- `UnderlineTabs` — underline-indicator tabs.
- `SegmentedNavigation` — mutually exclusive view selection.
- `AnchorNavigation` — in-page section navigation.
- `TableOfContents` — document outline with active section.
- `Stepper` — multi-step process navigation.
- `ProgressStepper` — step completion and current step.
- `BackLink` — contextual navigation to a parent view.
- `BackButton` — history-aware or configured back action.
- `FooterNavigation` — footer link groups.
- `LanguageSwitcher` — locale selection.
- `CurrencySwitcher` — currency selection.
- `RegionSwitcher` — regional storefront selector.
- `ViewSwitcher` — table/grid/list/kanban mode selector.
- `FilterChipsBar` — active filter chips with clear actions.
- `SelectionActionBar` — actions for selected rows/items.
- `ContextToolbar` — floating contextual tool actions.
- `StickySectionNav` — section navigation that follows scrolling.

### 3.6 Footer systems

- `SiteFooter` — full site footer.
- `MinimalFooter` — compact legal and essential links.
- `MegaFooter` — multi-column footer with newsletter and social links.
- `CommerceFooter` — store support, payment, shipping, and policies.
- `AppFooter` — application links, legal details, and status.
- `FooterLinkGroup` — grouped navigation links.
- `FooterNewsletter` — email subscription form.
- `SocialLinks` — social platform links.
- `LegalBar` — copyright, privacy, terms, and regional links.

---

## 4. Buttons, actions, and action groups

### 4.1 Button family

- `Button` — primary configurable action.
- `PrimaryButton`, `SecondaryButton`, `TertiaryButton`.
- `OutlineButton`, `GhostButton`, `TextButton`, `LinkButton`.
- `DestructiveButton`, `SuccessButton`, `WarningButton`.
- `IconButton` — icon-only button with accessible name.
- `IconTextButton` — icon with visible text.
- `LoadingButton` — loading state without changing width unexpectedly.
- `SplitButton` — primary action plus secondary menu.
- `DropdownButton` — button that opens a menu.
- `ButtonGroup` — related actions with joined visual geometry.
- `ToggleButton` — pressed/unpressed state.
- `ToggleButtonGroup` — single or multiple selection.
- `FloatingActionButton` — primary floating action.
- `ExtendedFab` — icon and label floating action.
- `SpeedDial` — expandable set of floating actions.
- `CopyButton` — copy with visual and optional sound confirmation.
- `DownloadButton`, `UploadButton`, `PrintButton`, `ShareButton`.
- `RetryButton`, `RefreshButton`, `CancelButton`, `CloseButton`.
- `ConfirmAction` — destructive or consequential action with confirmation flow.

### 4.2 Action behavior states

`idle`, `hover`, `focus-visible`, `pressed`, `selected`, `loading`, `success`, `error`, `disabled`, `busy`, and `expanded` where applicable. State changes must be explicit; never rely on color alone to communicate them.

---

## 5. Form fields and input controls

### 5.1 Text and numeric fields

- `TextField`, `TextInput`, `Textarea`, `AutoGrowingTextarea`.
- `SearchField`, `InlineSearch`, `CommandSearch`.
- `EmailField`, `PasswordField`, `UsernameField`, `PhoneField`, `UrlField`.
- `NumberField`, `CurrencyField`, `PercentageField`.
- `MaskedInput`, `CodeInput`, `OtpInput`, `PinInput`.
- `DateField`, `TimeField`, `DateTimeField`, `DateRangeField`.
- `AddressField`, `PostalCodeField`, `InternationalPhoneField`.
- `CharacterCountField`, `WordCountField`.
- `ClearableField`, `LeadingIconField`, `TrailingActionField`.

### 5.2 Selection controls

- `Checkbox`, `CheckboxGroup`, `IndeterminateCheckbox`.
- `Radio`, `RadioGroup`, `RadioCardGroup`.
- `Switch`, `SwitchGroup`, `SettingsSwitch`.
- `Select`, `NativeSelect`, `Combobox`, `Autocomplete`.
- `MultiSelect`, `TagInput`, `TokenInput`.
- `Listbox`, `OptionList`, `OptionCard`.
- `SegmentedControl`, `ChoiceChips`, `FilterChips`.
- `Slider`, `RangeSlider`, `DualRangeSlider`.
- `RatingInput`, `StarRatingInput`, `EmojiRatingInput`.
- `ColorPicker`, `ColorSwatchPicker`, `GradientPicker`.
- `FontPicker`, `IconPicker`, `ThemePicker`.
- `TreeSelect`, `Cascader`, `HierarchicalSelect`.

### 5.3 Date and time controls

- `DatePicker`, `CalendarPicker`, `DateRangePicker`.
- `TimePicker`, `TimeRangePicker`.
- `MonthPicker`, `YearPicker`, `MonthYearPicker`.
- `WeekPicker`, `MultiDatePicker`.
- `TimezonePicker`, `SchedulePicker`, `AvailabilityPicker`.
- `DatePresets` — today, yesterday, last 7 days, custom range.

### 5.4 File and media inputs

- `FileInput`, `FileDropzone`, `MultiFileDropzone`.
- `ImageUploader`, `AvatarUploader`, `DocumentUploader`.
- `UploadQueue`, `UploadProgress`, `FilePreview`, `FileAttachment`.
- `CameraCapture`, `AudioRecorder`, `VideoRecorder`.
- `DragHandle`, `SortableList`, `ReorderableGrid`.

### 5.5 Field composition

- `FormField` — label, control, hint, and error association.
- `FieldLabel`, `FieldHint`, `FieldError`, `FieldDescription`.
- `InputAdornment`, `InputPrefix`, `InputSuffix`.
- `RequiredMark`, `OptionalMark`.
- `FormSection`, `FormGroup`, `FormRow`, `FormActions`.
- `Fieldset`, `Legend`, `InlineValidation`.
- `PasswordStrength`, `PasswordRequirements`.
- `FormSummary`, `ValidationSummary`.
; operator-neutral hint.
- `BDAddressFields` — division → district → upazila cascading selects plus an address line (bundled open data).

---

## 6. Cards, surfaces, and content containers

- `Card` — general content surface.
- `InteractiveCard` — complete clickable or keyboard-operable card.
- `FeatureCard`, `BenefitCard`, `ServiceCard`, `SolutionCard`.
- `ProductCard`, `ProductMiniCard`, `ProductBundleCard`.
- `ArticleCard`, `NewsCard`, `BlogCard`, `ResourceCard`, `DocumentationCard`.
- `ProfileCard`, `AuthorCard`, `TeamMemberCard`, `ContactCard`.
- `TestimonialCard`, `ReviewCard`, `QuoteCard`, `CaseStudyCard`.
- `PricingCard`, `PlanCard`, `SubscriptionCard`.
- `StatCard`, `MetricCard`, `KpiCard`, `ScoreCard`.
- `EventCard`, `CourseCard`, `JobCard`, `PropertyCard`, `HotelCard`, `RestaurantCard`.
- `PaymentMethodCard`, `AddressCard`, `OrderCard`, `InvoiceCard`.
- `MediaCard`, `VideoCard`, `GalleryCard`, `PlaylistCard`.
- `GlassCard`, `OutlinedCard`, `ElevatedCard`, `InsetCard`, `HorizontalCard`.
- `CardHeader`, `CardBody`, `CardFooter`, `CardMedia`, `CardActions`.
- `Panel`, `PanelHeader`, `PanelBody`, `PanelFooter`.
- `CalloutCard`, `HighlightCard`, `NoticeCard`.
- `HoverRevealCard` — reveals secondary actions without hiding primary content.
- `ExpandableCard` — disclosure card with clear expanded state.

---

## 7. Feedback, status, and system messages

- `Alert`, `AlertBanner`, `InlineAlert`, `PageAlert`.
- `Toast`, `ToastStack`, `ToastViewport`, `ToastAction`.
- `Snackbar`, `UndoSnackbar`.
- `NotificationBadge`, `NotificationDot`, `StatusBadge`, `StatusPill`.
- `Tag`, `Chip`, `Label`, `CountBadge`, `AvatarBadge`.
- `ProgressBar`, `CircularProgress`, `ProgressRing`, `StepProgress`.
- `Spinner`, `Skeleton`, `SkeletonText`, `SkeletonCard`, `SkeletonTable`.
- `EmptyState`, `ErrorState`, `SuccessState`, `OfflineState`, `MaintenanceState`.
- `ConnectionStatus`, `SyncStatus`, `SaveStatus`, `UploadStatus`.
- `ValidationMessage`, `InlineSuccess`, `InlineError`, `InlineWarning`.
- `LoadingOverlay`, `PageLoader`, `RouteProgress`, `ButtonSpinner`.
- `Countdown`, `Timer`, `LiveIndicator`, `PulseIndicator`.
- `ResultSummary`, `CompletionBanner`, `MilestoneNotice`.

---

## 8. Overlays, dialogs, menus, and anchored surfaces

- `Tooltip` — short, nonessential contextual hint.
- `Popover` — anchored interactive surface.
- `DropdownMenu` — action menu.
- `ContextMenu` — right-click or long-press action menu.
- `NavigationMenu` — structured navigation popup.
- `SelectMenu` — selection popup.
- `ComboboxPopup` — search and suggestion panel.
- `Modal` — general blocking dialog.
- `AlertDialog` — important confirmation or warning.
- `ConfirmDialog` — confirm/cancel action.
- `Drawer` — side overlay panel.
- `RightDrawer`, `LeftDrawer`, `FullScreenDrawer`.
- `BottomSheet`, `PeekSheet`, `DraggableSheet`.
- `CommandPalette` — keyboard-first global commands.
- `SearchOverlay` — expanded search experience.
- `Lightbox` — enlarged image or media viewer.
- `ImageViewer`, `DocumentViewer`, `CodePreviewDialog`.
- `VideoDialog`, `AudioDialog`.
- `NotificationCenter` — grouped notifications panel.
- `HelpPanel`, `SupportPanel`, `CartDrawer`, `FilterDrawer`.
- `OnboardingDialog`, `WelcomeDialog`, `FeedbackDialog`.
- `Coachmark`, `SpotlightTour`, `GuidedTour`.
- `FloatingPanel`, `InspectorPanel`, `SettingsPanel`.
- `PortalLayer`, `OverlayBackdrop`, `FocusScope` — infrastructure primitives.

---

## 9. Lists, tables, and structured data

- `List`, `ListItem`, `DescriptionList`, `KeyValueList`.
- `DataTable`, `SortableTable`, `FilterableTable`, `ExpandableTable`.
- `DataGrid`, `VirtualizedTable`, `EditableTable`.
- `TableToolbar`, `TableHeader`, `TableCell`, `TablePagination`.
- `RowSelection`, `BulkActionBar`, `ColumnVisibilityMenu`.
- `TableEmptyState`, `TableLoadingState`, `TableErrorState`.
- `MasterDetailList`, `ContactList`, `ConversationList`, `FileList`.
- `TreeView`, `NestedList`, `FileExplorer`.
- `KanbanBoard`, `KanbanColumn`, `KanbanCard`.
- `SortableGrid`, `ReorderableList`, `DraggableItem`.
- `Timeline`, `ActivityTimeline`, `HistoryList`, `AuditLog`.
- `ActivityFeed`, `NotificationFeed`, `CommentFeed`.
- `Calendar`, `MonthCalendar`, `WeekCalendar`, `AgendaView`, `ScheduleGrid`.
- `GanttChart`, `Roadmap`, `MilestoneList`.
- `ComparisonTable`, `FeatureMatrix`, `SpecificationTable`.
- `DataInspector`, `MetadataList`, `RawDataViewer`.

---

## 10. Charts, analytics, and metric visualization

- `ChartContainer`, `ChartLegend`, `ChartTooltip`, `ChartControls`.
- `LineChart`, `AreaChart`, `BarChart`, `ColumnChart`.
- `StackedBarChart`, `GroupedBarChart`, `HorizontalBarChart`.
- `PieChart`, `DonutChart`, `RadialChart`.
- `ScatterPlot`, `BubbleChart`, `Heatmap`, `Histogram`.
- `FunnelChart`, `WaterfallChart`, `Treemap`, `SankeyDiagram`.
- `GaugeChart`, `ProgressChart`, `Sparkline`.
- `KpiGrid`, `MetricTrend`, `ComparisonMetric`, `GoalTracker`.
- `DateRangeControl`, `MetricFilter`, `ChartExportMenu`.
- `AnalyticsDashboard`, `ReportHeader`, `ReportSection`.

Chart animations must be data-faithful. Animation must not change values, hide outliers, imply a false trend, or create a misleading scale.

---

## 11. Content, editorial, and documentation components

- `Hero`, `SplitHero`, `CenteredHero`, `VideoHero`, `ProductHero`, `EditorialHero`.
- `SectionHeading`, `Eyebrow`, `LeadParagraph`, `RichText`.
- `ArticleHeader`, `ArticleBody`, `ArticleFooter`, `ArticleMeta`.
- `AuthorByline`, `AuthorProfile`, `ReadingTime`, `PublishDate`.
- `TableOfContents`, `Footnote`, `Citation`, `PullQuote`, `Blockquote`.
- `CodeBlock`, `CodeTabs`, `CodeCopyButton`, `CodeLineNumbers`.
- `MarkdownRenderer`, `RichTextRenderer`, `ContentRenderer`.
- `TagList`, `CategoryLabel`, `RelatedContent`, `RelatedArticles`.
- `NewsletterBlock`, `LeadCaptureBlock`, `SubscribePanel`.
- `LogoCloud`, `ClientLogoGrid`, `PartnerStrip`.
- `FeatureGrid`, `BenefitList`, `ProcessSteps`, `HowItWorks`.
- `ComparisonSection`, `TestimonialSection`, `FAQSection`, `PricingSection`.
- `StatsStrip`, `TrustBar`, `AwardStrip`, `PressMentions`.
- `MapEmbed`, `ContactDetails`, `OfficeLocations`.
- `Disclosure`, `Accordion`, `FAQAccordion`, `CollapsibleSection`.

---

## 12. Media, gallery, and creative controls

- `Image`, `ResponsiveImage`, `Avatar`, `AvatarGroup`, `ImagePlaceholder`.
- `ImageGallery`, `MasonryGallery`, `ThumbnailStrip`, `ImageCarousel`.
- `Carousel`, `SliderCarousel`, `CardCarousel`, `LogoCarousel`.
- `CarouselControls`, `CarouselIndicators`, `ThumbnailNavigation`.
- `VideoPlayer`, `AudioPlayer`, `MediaPlayer`, `MiniPlayer`.
- `PlayButton`, `PlaybackControls`, `VolumeControl`, `PlaybackRateMenu`.
- `TimelineScrubber`, `ProgressScrubber`, `Waveform`, `TranscriptPanel`.
- `CaptionsControl`, `FullscreenControl`, `PictureInPictureControl`.
- `MediaUploadPreview`, `Cropper`, `ImageEditorToolbar`.
- `BeforeAfterSlider`, `CompareViewer`, `PanoramaViewer`.

---

## 13. E-commerce, checkout, and marketplace components

- `ProductGallery`, `ProductImageZoom`, `ProductVariantPicker`.
- `ProductQuantity`, `AddToCartButton`, `BuyNowButton`, `WishlistButton`.
- `ProductPrice`, `PriceBreakdown`, `DiscountLabel`, `StockStatus`.
- `ProductRating`, `ReviewSummary`, `ReviewList`, `ReviewComposer`.
- `ProductCompare`, `CompareTray`, `RecentlyViewed`.
- `CartPage`, `CartDrawer`, `CartLineItem`, `CartSummary`, `CartEmptyState`.
- `PromoCodeField`, `GiftCardField`, `ShippingEstimator`.
- `CheckoutStepper`, `ShippingAddressForm`, `BillingAddressForm`.
- `ShippingMethodPicker`, `DeliverySlotPicker`, `PaymentMethodPicker`.
- `OrderSummary`, `OrderConfirmation`, `OrderTracking`, `ReturnRequest`.
- `InvoicePreview`, `ReceiptView`, `TaxBreakdown`.
- `ProductFilterBar`, `FilterSidebar`, `SortMenu`, `ProductResultsHeader`.
- `MarketplaceSellerCard`, `SellerRating`, `OfferCard`, `BundleBuilder`.

### 13.1 Bangladesh checkout

- `DeliveryZonePicker` — radio cards with a data-driven fee and arrival time.
- `MobileWalletPicker` — brand-neutral wallet list, "send money" steps and a transaction ID field.
- `CODNotice`, `CashOnDeliveryCheckout` — cash on delivery: summary → delivery area → contact → confirm, then "we will call to confirm".

---

## 14. Authentication, account, and onboarding

- `SignInForm`, `SignUpForm`, `ForgotPasswordForm`, `ResetPasswordForm`.
- `MagicLinkForm`, `OtpVerification`, `TwoFactorForm`, `PasskeyPrompt`.
- `SocialLoginButtons`, `AuthDivider`, `AuthShell`.
- `ProfileMenu`, `AccountMenu`, `UserMenu`, `OrganizationSwitcher`.
- `ProfileHeader`, `AvatarEditor`, `AccountDetailsForm`.
- `SecuritySettings`, `SessionList`, `DeviceList`, `ActiveSessionBadge`.
- `BillingSettings`, `PlanUsage`, `SubscriptionManager`.
- `OnboardingFlow`, `OnboardingChecklist`, `ProgressOnboarding`.
- `WelcomeChecklist`, `SetupWizard`, `PreferenceWizard`.
- `PermissionRequest`, `RoleSelector`, `InviteMemberDialog`.

---

## 15. Social, community, messaging, and support

- `Comment`, `CommentThread`, `ReplyComposer`, `MentionInput`.
- `ReactionBar`, `ReactionPicker`, `LikeButton`, `BookmarkAction`.
- `SharePanel`, `SocialShareButtons`, `FollowButton`.
- `ChatLauncher`, `ChatWindow`, `ChatHeader`, `ChatComposer`.
- `MessageBubble`, `MessageGroup`, `ConversationHeader`.
- `TypingIndicator`, `ReadReceipt`, `PresenceIndicator`.
- `AttachmentTray`, `EmojiPicker`, `StickerPicker`, `VoiceMessage`.
- `CommunityFeed`, `PostCard`, `PostComposer`, `PollCard`, `PollResults`.
- `MemberCard`, `MemberDirectory`, `Leaderboard`, `ReputationBadge`.
- `SupportLauncher`, `HelpCenterSearch`, `ContactSupportForm`.

---

## 16. AI product and agent interface components

- `AIChatShell`, `AIConversation`, `AIMessage`, `AIMessageActions`.
- `PromptComposer`, `PromptTextarea`, `PromptSuggestions`, `PromptTemplateCard`.
- `ModelSelector`, `ModeSelector`, `ReasoningLevelSelector`.
- `AttachmentChips`, `FileContextCard`, `ImageContextCard`.
- `ThinkingIndicator`, `StreamingText`, `GenerationProgress`.
- `ToolCallCard`, `ToolExecutionTimeline`, `AgentStatus`, `AgentHandoffCard`.
- `ApprovalRequestCard`, `ConfirmationStep`, `HumanReviewPanel`.
- `SourceCitation`, `SourcesPanel`, `ReferenceCard`, `UsageMeter`.
- `TokenUsage`, `CreditBalance`, `RateLimitNotice`.
- `GeneratedImageCard`, `GeneratedCodeCard`, `ArtifactPreview`.
- `ChatHistorySidebar`, `ConversationSearch`, `NewConversationButton`.
- `VoiceInput`, `VoiceModeControl`, `AudioWaveIndicator`.
- `FeedbackOnAnswer`, `RegenerateButton`, `StopGenerationButton`.

---

## 17. Developer tools, API platforms, and technical dashboards

- `ApiKeyField`, `ApiKeyReveal`, `ApiKeyCreateDialog`, `ApiKeyList`.
- `EndpointCard`, `EndpointMethodBadge`, `RequestBuilder`, `ResponseViewer`.
- `HttpMethodSelector`, `EnvironmentSelector`, `WebhookEditor`.
- `CodeSnippet`, `CodeLanguageTabs`, `CopyCodeButton`, `TerminalPanel`.
- `LogViewer`, `LogLine`, `LogFilter`, `TraceViewer`, `RequestTimeline`.
- `DeploymentCard`, `BuildStatus`, `ReleaseTimeline`, `EnvironmentBadge`.
- `UsageGraph`, `QuotaMeter`, `RateLimitMeter`, `LatencyMetric`.
- `DatabaseTableBrowser`, `SchemaViewer`, `JsonViewer`, `DiffViewer`.
- `FeatureFlagSwitch`, `ConfigEditor`, `SecretField`.
- `StatusPage`, `IncidentCard`, `ServiceHealthGrid`.

---

## 18. Industry-specific component packs

These are composed from the shared core, not separate design systems.

### Education and learning

- `CourseCard`, `LessonList`, `LessonPlayer`, `CourseProgress`, `QuizCard`, `QuizQuestion`, `ExamTimer`, `GradeBadge`, `AssignmentCard`, `SubmissionDropzone`, `StudentRoster`, `InstructorCard`, `CertificatePreview`, `LearningPath`, `AttendanceGrid`.

### Healthcare and appointments

- `ProviderCard`, `ClinicCard`, `AppointmentPicker`, `AppointmentCard`, `PatientSummary`, `MedicationList`, `VisitTimeline`, `VitalsPanel`, `CarePlanCard`, `PrescriptionPreview`, `LabResultCard`, `AvailabilityCalendar`.

### Finance and fintech

- `AccountBalanceCard`, `TransactionList`, `TransactionRow`, `TransferForm`, `BeneficiaryPicker`, `BudgetCard`, `SpendingChart`, `StatementViewer`, `InvoiceBuilder`, `PaymentConfirmation`, `FraudWarning`, `IdentityVerificationStep`.

### Real estate and hospitality

- `PropertyGallery`, `PropertyFacts`, `PropertyMap`, `BookingCalendar`, `RoomPicker`, `GuestSelector`, `AvailabilityCard`, `ReservationSummary`, `HostCard`, `LocationHighlights`.

### Events and ticketing

- `EventCard`, `EventHeader`, `TicketTierPicker`, `TicketWallet`, `QrTicket`, `AttendeeList`, `CheckInScannerState`, `SeatMap`, `EventSchedule`, `SpeakerCard`.

### Jobs and HR

- `JobCard`, `JobFilterPanel`, `CandidateCard`, `ApplicantPipeline`, `ResumePreview`, `InterviewScheduler`, `EmployeeProfile`, `LeaveRequestForm`, `PayrollSummary`, `PerformanceReviewCard`.

### Nonprofit and community services

- `DonationAmountPicker`, `DonationProgress`, `CampaignCard`, `ImpactMetric`, `VolunteerSignup`, `BeneficiaryStory`, `RecurringDonationControl`, `FundraisingLeaderboard`.

### Restaurant and delivery

- `MenuCategoryNav`, `MenuItemCard`, `ModifierPicker`, `OrderTypePicker`, `DeliveryAddressForm`, `DeliveryTracker`, `KitchenStatus`, `ReservationForm`, `TableAvailability`.

### Gaming and esports

- `MatchCard`, `TournamentBracket`, `PlayerCard`, `TeamCard`, `Leaderboard`, `MatchLobby`, `GameStatPanel`, `EsportsSchedule`, `RankBadge`, `SpectatorBar`.

---

## 19. Mobile-first and responsive patterns

Every major component must have a defined mobile adaptation rather than a simple scaled-down desktop layout.

- `MobileNavigationDrawer`, `MobileTabBar`, `MobileBottomSheet`, `MobileActionDock`.
- `MobileFilterSheet`, `MobileSortSheet`, `MobileCartSheet`.
- `MobileDataCard` — table row converted to a readable card when appropriate.
- `MobileOverflowMenu`, `SwipeActions`, `PullToRefresh`.
- `TouchTarget`, `SafeAreaInset`, `StickyMobileFooter`.
- `ResponsiveToolbar`, `OverflowToolbar`, `HorizontalScroller`.
- `MobileSearchOverlay`, `MobileCommandPanel`.
- `ResponsiveDialog` — becomes a sheet only when the interaction remains understandable.
- `ResponsiveFormLayout`, `ResponsiveStepper`, `ResponsiveTableMode`.

Do not force swipe gestures as the only way to perform an action. Provide visible controls and keyboard equivalents where applicable.

---

## 20. Motion and interaction design requirements

ArtUI must not give every component the same bounce or fade. Every interactive component needs a written motion concept tied to its purpose and anatomy.

### 20.1 Motion families

- **Press / release:** controlled compression, surface response, and exact return to rest.
- **Reveal / conceal:** clip, height, opacity, or spatial reveal with no content jump.
- **Travel / dock:** navigation indicators and floating controls move along a defined path.
- **Selection:** active tab, chip, switch, radio, or segmented thumb transitions with a clear state endpoint.
- **Expand / collapse:** accordion, sidebar, tree, and disclosure expose content with clear origin and focus management.
- **Overlay:** backdrop and panel enter/exit with coordinated but distinct timing.
- **Feedback:** success, error, validation, and save state have their own recognizable micro-motion.
- **Reorder:** list and grid items move to make room; no teleporting during drag.
- **Loading:** progress is honest and indeterminate motion is calm; do not fake percentage completion.
- **Data entrance:** charts reveal data without changing actual values or suggesting false movement.

### 20.2 Component-specific examples

- Navbar: underline draws or active pill glides; menus unfold from their anchor; header elevation changes only when scroll state changes.
- Bottom bar: active marker glides to the selected destination; labels reveal or remain stable; no bouncing all tabs.
- Sidebar: width transitions once; labels fade/slide minimally; active route indicator remains visually anchored.
- Mega menu: panel opens from the triggering nav item, with a restrained stagger for groups only if useful.
- Button: subtle press compression; loading spinner replaces or sits beside content without changing width.
- Input: focus ring and border resolve smoothly; labels do not jump; validation state enters without shifting the page.
- Checkbox: check path draws; switch thumb travels and settles; radio dot fills with a short controlled scale.
- Tabs: active indicator travels; panel content transition respects reduced motion and preserves focus.
- Accordion: content expands from its own boundary; icon rotates only if it clarifies state.
- Card: hover elevation or border response; large card movement is avoided; reveal actions remain accessible without hover.
- Dialog: backdrop fades, panel moves a short distance from a logical origin; exit motion is shorter than entry.
- Drawer / sheet: panel travels from its own edge; drag affordance only when drag is supported.
- Toast: arrives from a consistent viewport edge; stack movement is coordinated; dismiss does not cause jarring collapse.
- Tooltip: short fade and tiny offset; never delays access to essential information.
- Carousel: slides travel in the expected direction; controls and pagination remain operable.
- File upload: file card enters, progress advances only with real progress, and completion resolves with a check.
- Table: selected row receives a focused highlight; bulk action bar appears from a stable edge.
- Chart: paths draw or bars grow once on entry; do not loop or distort the scale.
- Chat: new messages enter with a very subtle reveal; streaming cursor remains quiet and stops when generation ends.
- AI agent status: tool execution and approval states have distinct, understandable progression; do not simulate work that is not happening.

### 20.3 Motion budgets

- Micro-interaction: usually 100–220 ms.
- Standard state transition: usually 160–280 ms.
- Panels and menus: usually 180–360 ms.
- Multi-step or spatial transition: usually 250–500 ms when the complexity justifies it.
- Do not use long animation merely to make the interface appear premium.
- No automatic infinite animation except a necessary, low-distraction loading or live indicator; document its purpose and reduced-motion behavior.
- No layout-shifting animation for controls or content without a deliberate layout transition.

---

## 21. Sound design and Articon integration

- Articon remains the source of icon artwork and icon-specific animation/sound.
- ArtUI may provide a small optional set of interface-level sound cues: soft press, selection, success, error, navigation, drop, and completion.
- Do not play both an Articon icon sound and an ArtUI component sound for the same single interaction unless the combination is explicitly designed and tested.
- Sound is globally off by default; explicit user opt-in is required. Include a visible sound setting and volume control where sound is offered.
- Never autoplay, queue missed events, or make sound necessary to understand a state.
- Avoid hover sounds by default. Avoid sounds on every focus event.
- Use one shared audio context / sound bus rather than creating an audio context per component.
- Respect browser user-gesture requirements, rate limits, reduced motion, and user mute preferences.
- For enterprise, education, healthcare, public-service, and high-focus interfaces, default to silent mode and consider omitting sound entirely.

---

## 22. Accessibility and semantics

- Use native semantic elements whenever possible: `button`, `a`, `nav`, `header`, `main`, `footer`, `form`, `label`, `input`, `select`, `textarea`, `table`, and appropriate landmarks.
- Follow the relevant WAI-ARIA Authoring Practices pattern for composite widgets such as menu, tabs, dialog, combobox, tree, grid, and listbox. Do not add ARIA roles when native HTML already supplies the semantics.
- Every interactive component needs keyboard support, a visible focus state, a sensible tab order, and an accessible name.
- Manage focus correctly for dialogs, drawers, menus, command palettes, popovers, and other overlays. Restore focus to the invoking control when an overlay closes.
- Do not make hover the only interaction path. Touch and keyboard interactions must be first-class.
- Use `prefers-reduced-motion`; reduce or replace nonessential motion while preserving state changes and content meaning.
- Meet WCAG 2.2 AA contrast expectations for text and meaningful UI states; never use color as the sole indicator.
- Ensure text can be zoomed and controls remain usable at narrow viewport widths and increased text sizes.
- Support high-contrast / forced-colors mode and system color-scheme behavior where relevant.
- Use correct live regions for asynchronous status updates without making the page excessively verbose.
- Provide clear error text and associate it with the corresponding field.
- Use minimum comfortable touch targets and ensure adjacent actions are not cramped.

---

## 23. Component API conventions

Prefer a consistent set of shared props instead of an unbounded prop explosion.

Common props where relevant:

- `variant` — semantic or visual variant.
- `size` — `xs`, `sm`, `md`, `lg`, `xl` or documented dimensions.
- `tone` — `neutral`, `brand`, `accent`, `success`, `warning`, `danger`, `info`.
- `density` — `compact`, `comfortable`, `spacious`.
- `radius` — token override.
- `elevation` — surface depth token.
- `motion` — `auto`, `full`, `reduced`, `none`, or explicit preset.
- `sound` — `inherit`, `off`, or an explicit cue policy.
- `disabled`, `loading`, `invalid`, `required`, `readOnly`, `busy` when appropriate.
- `className`, `style`, `data-*`, and documented slot props for safe customization.
- `as` or `asChild` only when it preserves valid semantics and does not break refs or keyboard behavior.

Use compound components where a structure has meaningful slots, for example `Card.Root`, `Card.Header`, `Card.Content`, `Card.Footer`, or `Tabs.Root`, `Tabs.List`, `Tabs.Trigger`, `Tabs.Content`.

Document controlled and uncontrolled behavior, callbacks, keyboard patterns, default values, focus behavior, and event sequencing.

---

## 24. Theme configuration contract

A theme must describe purpose and design personality separately from palette values.

Example conceptual configuration:

```ts
const theme = {
  name: 'Botanical Editorial',
  mode: 'light', // 'dark' | 'system'
  identity: {
    brand: 'Example Studio',
    industry: 'creative-services',
    purpose: 'marketing-website',
    personality: ['editorial', 'warm', 'confident'],
    motif: 'botanical-geometric',
  },
  palette: {
    brand: '#315C4A',
    accent: '#C47B53',
    canvas: '#F7F5EF',
    surface: '#FFFFFF',
    text: '#1E2923',
    muted: '#657168',
    border: '#DCE2DA',
    success: '#2F7A53',
    warning: '#A86A16',
    danger: '#B94747',
    info: '#386C91',
  },
  style: 'editorial',
  shape: { radius: 'soft', border: 'fine', elevation: 'subtle' },
  density: 'comfortable',
  typography: { display: 'serif', interface: 'sans' },
  motion: { personality: 'organic', intensity: 'subtle' },
  sound: { enabled: false },
};
```

This is illustrative, not a fixed required schema. The final implementation must provide a typed, validated theme contract and support partial overrides.

### Rules for arbitrary palettes

1. Do not hardcode colors inside component styles or SVG artwork.
2. Resolve semantic color roles from user-provided brand and neutral colors.
3. Generate hover, pressed, subtle, border, and foreground roles from palette tokens using a reliable color calculation and contrast checks.
4. Allow users to supply explicit semantic colors when automatic derivation is inappropriate.
5. Use perceptual color spaces progressively where supported, with a safe fallback strategy.
6. Check text and interactive-state contrast; warn when a palette cannot meet the target.
7. Test every style pack in light and dark modes, including saturated, muted, monochrome, pastel, earthy, and high-contrast palettes.
8. Keep the shape, spacing, and motion systems independent from palette values.

---

## 25. Gallery, documentation, and playground requirements

Build a polished, interactive ArtUI gallery that allows a developer or designer to:

- Browse components by category and search by name, behavior, or use case.
- View desktop, tablet, and mobile previews.
- Switch among style packs and any custom palette.
- Switch light, dark, and system modes.
- Adjust density, radius, typography, shadows, borders, and motion personality.
- Preview component states: default, hover, focus, active, selected, disabled, loading, error, success, expanded, and empty where appropriate.
- Toggle reduced motion and sound, with sound off initially.
- Inspect component anatomy, design tokens, responsive rules, accessibility semantics, and motion choreography.
- Copy usage examples, props, CSS token references, and theme configuration.
- Export a theme JSON file and a minimal CSS token file.
- See a live composition example (header + page + cards + forms + overlays + footer), not only isolated controls.

The gallery must itself use ArtUI components and demonstrate multiple unrelated website identities: SaaS dashboard, editorial publication, e-commerce storefront, university portal, healthcare booking, creative portfolio, and AI workspace.

---

## 26. Quality assurance and completion reporting

Every component in the catalogue must have a manifest entry with:

- canonical component name and aliases;
- category and use cases;
- anatomy/slots;
- supported variants, sizes, and tones;
- theme tokens consumed;
- responsive rules;
- interaction states and state transitions;
- motion concept, animated properties, duration/easing/spring, and reduced-motion fallback;
- sound cue, trigger, and opt-in behavior if sound is applicable;
- keyboard and screen-reader behavior;
- test coverage and current completion status.

Automated and manual QA must cover:

- visual consistency in every style pack and palette family;
- light/dark modes and system color scheme;
- 320 px mobile width through large desktop widths;
- keyboard-only use and focus visibility;
- accessible names, labels, roles, state announcements, and focus management;
- reduced-motion behavior;
- no sound before explicit opt-in;
- no duplicate audio for one event;
- no layout shifts during load, loading, or responsive changes;
- no broken states, dead controls, fake data, or placeholder interactions;
- correct empty, loading, error, success, and disabled states;
- visual regression/contact sheets for each category;
- SSR/hydration safety for frameworks that support server rendering;
- performance and bundle-size checks.

Publish a coverage report. Never claim 100% completion if a component is still a placeholder or only has a static skeleton.

---

## 27. Recommended implementation batches

1. **Foundations:** tokens, theme engine, layout primitives, motion preferences, sound preferences.
2. **Navigation:** announcement bars, top bars, headers, navbars, sidebars, bottom bars, menus, breadcrumbs, tabs, pagination, footer.
3. **Actions and forms:** buttons, fields, selection controls, date pickers, file uploads, validation.
4. **Surfaces and feedback:** cards, panels, badges, alerts, toasts, progress, skeletons, empty states.
5. **Overlays:** tooltips, popovers, menus, dialogs, drawers, sheets, command palette, guided tours.
6. **Data:** lists, tables, trees, kanban, timeline, calendar, charts, analytics.
7. **Content and media:** hero, article, documentation, galleries, carousels, media players.
8. **Commerce and account:** product, cart, checkout, authentication, profiles, billing.
9. **Specialist packs:** community, AI, developer tools, education, healthcare, finance, travel, events, HR, restaurants, gaming.
10. **Showcase and hardening:** responsive compositions, accessibility review, motion QA, sound QA, documentation, release.

A fully polished core should ship before every specialist component is attempted. Continue expanding without lowering the quality bar.

---

## 28. Official implementation references

Use these as behavioral and accessibility references, not visual templates:

- WAI-ARIA Authoring Practices — patterns and examples: https://www.w3.org/WAI/ARIA/apg/patterns/ and https://www.w3.org/WAI/ARIA/apg/example-index/
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- MDN `prefers-reduced-motion`: https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion
- MDN `color-scheme`: https://developer.mozilla.org/en-US/docs/Web/CSS/color-scheme
- Articon local companion API: inspect the supplied `articon.zip` README and package exports before integration.

---

**Design principle:** ArtUI should feel like a carefully authored interface instrument, not a pile of prebuilt widgets. Each component has a purpose, a distinct anatomy, a deliberate state model, a meaningful motion signature, a responsive layout, and a theme contract. The brand identity changes; the craftsmanship does not.
