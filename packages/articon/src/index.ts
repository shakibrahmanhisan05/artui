// articon — core (framework-agnostic). Icons are imported individually from 'articon/icons/<name>'
// or as React components from 'articon/react'.
export type { IconDef, Variant, Trigger, Motion, SoundEv, PartDef, El, IconMeta } from './core/types';
export { VARIANTS } from './core/types';
export { renderSVG, renderInner, opticalStroke, type RenderOptions, type SvgOptions } from './core/render';
export { play, attach, normalizeTriggers, HOST_SELECTOR, type AnimateProp, type SoundMode, type PlayOptions } from './core/attach';
export { playMotion, cancelMotion, compileMotion, isPlaying } from './core/motion';
export { playSound, unlockAudio, audioState, AUDIO_LIMITS } from './core/audio';
export * from './core/config';
export { resolveName, loadIcon, ICON_NAMES, ALIASES, type IconName, type IconAlias } from './generated/loaders';
