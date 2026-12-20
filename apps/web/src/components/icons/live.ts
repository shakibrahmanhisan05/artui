// The animated Articon runtime, loaded on demand (first hover/focus of a tile or the detail preview), so it never
// weighs on the first paint of /icons or /icons/[name] (S-38). Static imports here keep Rollup tree-shaking exact.
export { Icon, type IconHandle } from '@tarunno/articon/react';
export { loadIcon, getConfig, configure, playSound, unlockAudio, type IconDef } from '@tarunno/articon';
