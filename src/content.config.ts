import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const diary = defineCollection({
  loader: glob({ base: './diary', pattern: '*.md' }),
  schema: z.object({
    draft: z.boolean().default(false),
  }),
});

const article = defineCollection({
  loader: glob({ base: './article', pattern: '*.md' }),
  schema: z.object({
    title: z.string(),
    heading: z.string().trim().min(1).regex(/^[^\r\n]+$/).optional(),
    date: z.coerce.date(),
    description: z.string(),
    tags: z.array(z.string().trim().min(1)).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { diary, article };
