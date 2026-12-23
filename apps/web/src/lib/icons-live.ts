// The animated Articon runtime for the icon pages, loaded on the first hover or press (never in the first paint).
// The definitions themselves come in lazy packs (/data/icon-packs/<pack>.json) or inline on an icon's own page.
export { mount } from '@tarunno/articon/dom';
export { playSound } from '@tarunno/articon';
export type { IconDef } from '@tarunno/articon';
