// Articon's sound engine, fetched on demand by lib/display.ts: when the Display menu is about to open, or at once when
// Sound is already on. Pages where nobody turns Sound on never load it. A static re-export keeps tree-shaking exact.
export { unlockAudio } from '@tarunno/articon';
