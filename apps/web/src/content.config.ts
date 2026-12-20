// S-18 docs: nine MDX pages in src/content/docs, ordered by `order`.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const docs = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/docs' }),
  schema: z.object({
    title: z.string(),
    description: z.string().max(170),
    order: z.number().int(),
  }),
});

export const collections = { docs };
