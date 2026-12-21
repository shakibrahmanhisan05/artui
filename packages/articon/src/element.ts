/**
 * Self-registering `<articon-icon>` entry for plain HTML and CDN use:
 *
 *   <script type="module" src="https://cdn.jsdelivr.net/npm/@tarunno/articon@1/dist/element.js"></script>
 *   <articon-icon name="bell" variant="outline" animate="hover"></articon-icon>
 *
 * Importing this module is the side effect. It does nothing without `customElements` (SSR, old
 * runtimes) and never redefines the tag. Icons load lazily, one chunk each, through relative
 * imports, so the file works when served straight from a CDN.
 */
import { defineArticonElement } from './dom/index';
import { loadIcon } from './generated/loaders';

if (typeof customElements !== 'undefined' && !customElements.get('articon-icon')) defineArticonElement(loadIcon);

export {};
