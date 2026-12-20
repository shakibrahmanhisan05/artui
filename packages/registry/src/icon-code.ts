// S-05 copy formats (exact templates). Shared by the icon pages, the islands, the MCP get_icon tool and the CLI, so the
// grid's Copy mini-button, the detail page's Copy tabs and agents can never disagree.
export type IconVariant = 'outline' | 'solid' | 'duotone' | 'tonal' | 'glass';
export const VARIANTS: IconVariant[] = ['outline', 'solid', 'duotone', 'tonal', 'glass'];
import { SITE } from './install.ts';
export { SITE };

export const reactImport = (component: string) => `import { ${component} } from '@tarunno/articon/react';`;

export const reactCode = (component: string, variant: IconVariant, size: number) =>
  `${reactImport(component)}\n\n<${component} variant="${variant}" size={${size}} animate="hover" />`;

/** The custom element entry `dist/element.js` (Articon Phase 10; see OPEN-QUESTIONS `articon_element_entry`). */
export const htmlCode = (name: string, variant: IconVariant, version: string) =>
  `<script type="module" src="https://cdn.jsdelivr.net/npm/@tarunno/articon@${version}/dist/element.js"></script>\n<articon-icon name="${name}" variant="${variant}" animate="hover"></articon-icon>`;

export const vueCode = (name: string, variant: IconVariant) => `<articon-icon name="${name}" variant="${variant}" animate="hover" />`;

export interface AgentFacts { name: string; displayName: string; component: string; durationMs: number; animatedParts: string[]; suggestedLabel: string }
export const agentPrompt = (f: AgentFacts, variant: IconVariant) =>
  `Use the Articon icon "${f.name}" (${f.displayName}) from @tarunno/articon. React: import { ${f.component} } from '@tarunno/articon/react'. Variant: ${variant}. It animates on hover/focus (${f.durationMs} ms, parts: ${f.animatedParts.join(', ')}); respect prefers-reduced-motion (built in). If it's decorative, leave label unset; otherwise pass label="${f.suggestedLabel}". Docs: ${SITE}/icons/${f.name}`;

const camel = (s: string) => s.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
/**
 * JSX (inline SVG, static): the variant SVG with `className` instead of `class`. Hyphenated attributes are also
 * camel-cased and `style` strings become objects, or the snippet would not compile ⟦ASK: jsx_conversion⟧.
 */
export function jsxCode(svg: string): string {
  return svg
    .replace(/\sclass="/g, ' className="')
    .replace(/\s(?!data-|aria-)([a-z]+(?:-[a-z]+)+)=/g, (_, a: string) => ` ${camel(a)}=`)
    .replace(/\sstyle="([^"]*)"/g, (_, css: string) => {
      const pairs = css.split(';').filter(Boolean).map((d) => {
        const i = d.indexOf(':');
        return `${camel(d.slice(0, i).trim())}: '${d.slice(i + 1).trim()}'`;
      });
      return ` style={{ ${pairs.join(', ')} }}`;
    });
}
