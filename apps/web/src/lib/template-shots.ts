// The two QA screenshots of each template, straight from the registry. Astro turns them into WebP at build (astro:assets).
import type { ImageMetadata } from 'astro';

const DIR = '../../../../packages/registry/out/shots';
const files = import.meta.glob<{ default: ImageMetadata }>('../../../../packages/registry/out/shots/*.png', { eager: true });
export const templateShot = (slug: string, view: 'desktop' | 'phone'): ImageMetadata | undefined => files[`${DIR}/${slug}-${view}.png`]?.default;
