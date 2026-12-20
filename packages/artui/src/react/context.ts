// Internal: the theme context, shared by the hooks in ./theme and the provider in ./theme-root. Not part of the public API.
import { createContext } from 'react';
import type { ResolvedTheme } from '../core/theme/resolve';
import type { SoundPolicy } from '../core/theme/types';

export interface ThemeCtx { theme: ResolvedTheme; portal: HTMLElement | null; announce: (msg: string, politeness?: 'polite' | 'assertive') => void; soundPolicy: SoundPolicy }
export const ThemeContext = createContext<ThemeCtx | null>(null);
