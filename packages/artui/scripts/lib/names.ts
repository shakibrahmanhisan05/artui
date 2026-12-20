/** Kebab-case slug of a registry name (PX-059): DatePicker -> date-picker, CODNotice -> cod-notice, FAQAccordion -> faq-accordion. */
export const slugOf = (name: string) =>
  name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2').toLowerCase();

/** URL slug of a free-text title ("Bars, headers, navigation, and menus" -> "bars-headers-navigation-and-menus"). */
export const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/** "PrimaryButton" -> "Primary button" (used for the label inside generated examples). */
export const words = (name: string) => {
  const w = slugOf(name).split('-').join(' ');
  return w.charAt(0).toUpperCase() + w.slice(1);
};
