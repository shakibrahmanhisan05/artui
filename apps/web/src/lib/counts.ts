// PX-057: a count in the copy ("650+ components") may never be higher than the registry's real count.
import { meta } from './registry.ts';
import { toBnDigits } from '../i18n/index.ts';

const latin = (s: string) => Number(s.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d))));
const CLAIMS: { what: 'icons' | 'components' | 'palettes'; re: RegExp }[] = [
  { what: 'icons', re: /([\d০-৯]+)(\+)(?= (?:hand-animated icons|হাতে অ্যানিমেট করা আইকন))/g },
  { what: 'components', re: /([\d০-৯]+)(\+)(?= (?:React )?(?:components|কম্পোনেন্ট))/g },
  { what: 'palettes', re: /([\d০-৯]+)()(?=(?:টি)? (?:palettes|প্যালেট))/g },
];
/** The same sentences without their templates, until the registry has one (CLAUDE.md §2.2). */
const NO_TEMPLATES: [RegExp, string][] = [
  [/, ((?:68 )?palettes) and (?:full )?templates/, ' and $1'],
  [/, UI components & templates/, ' & UI components'],
  [/, icons and templates/, ' and icons'],
  [/this site and every template here are built/, 'this site is built'],
  [/, ((?:৬৮টি )?প্যালেট) আর (?:পূর্ণ )?টেমপ্লেট/, ' আর $1'],
  [/, আইকন ও টেমপ্লেট/, ' ও আইকন'],
];
/** Checks each count in a piece of copy against the registry. "600+ icons" becomes the exact number while the library
 *  has fewer than 600 ⟦ASK: icon_count_wording⟧; any other claim above the real count fails the build. Templates are left out until there are some. */
export function realCounts(text: string): string {
  const { counts } = meta();
  if (!counts.templates) for (const [re, to] of NO_TEMPLATES) text = text.replace(re, to);
  for (const { what, re } of CLAIMS) {
    text = text.replace(re, (all, n: string) => {
      const real = counts[what];
      if (latin(n) <= real) return all;
      if (what === 'icons') return /[০-৯]/.test(n) ? toBnDigits(real) : String(real);
      throw new Error(`Copy says ${all} ${what}, but the registry has ${real} (PX-057)`);
    });
  }
  return text;
}
