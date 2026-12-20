// @tarunno/articon: core (framework-agnostic). Icons are imported individually from '@tarunno/articon/icons/<name>'
// or as React components from '@tarunno/articon/react'.
export type { IconDef, Variant, Trigger, Motion, SoundEv, PartDef, El, IconMeta } from './core/types';
export { VARIANTS } from './core/types';
export { renderSVG, renderInner, opticalStroke, type RenderOptions, type SvgOptions } from './core/render';
export { play, attach, normalizeTriggers, HOST_SELECTOR, type AnimateProp, type SoundMode, type PlayOptions } from './core/attach';
export { playMotion, cancelMotion, compileMotion, isPlaying } from './core/motion';
export { playSound, unlockAudio, audioState, AUDIO_LIMITS } from './core/audio';
export * from './core/config';
export { resolveName, loadIcon, ICON_NAMES, ALIASES, type IconName, type IconAlias } from './generated/loaders';
// Search (ENHANCE-ARTICON §2.3, S-35.2). `@tarunno/articon/search` also exposes the normaliser helpers.
export {
  searchIcons,
  createIconSearch,
  SEARCH_WEIGHTS,
  SEARCH_TIEBREAK,
  CATEGORY_SLUGS,
  type IconSearch,
  type IconSearchResult,
  type SearchIndexData,
  type SearchOptions,
  type SearchWeights,
  type SearchSignal,
  type CategorySlug,
} from './search/index';
