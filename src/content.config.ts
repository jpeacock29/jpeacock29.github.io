import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';
import { titleCase } from './lib/format';

// Empty strings come from the click-to-edit dashboard when a field is cleared.
const optional = () => z.string().optional().transform((v) => v || undefined);

const papers = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/papers' }),
  schema: z.object({
    title: z.string(),
    authors: z.array(z.string()).min(1),
    date: z.coerce.date(),
    venue: optional(),
    type: z.enum(['Journal article', 'Report']),
    topics: z.array(z.string()).default([]),
    doi: optional(),
    pdf: optional(),
    link: optional(),
    code: optional(),
    image: optional(),
  }),
});

const talks = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/talks' }),
  schema: z.object({
    title: z.string(),
    event: z.string(),
    date: z.coerce.date(),
    kind: z.enum(['Talk', 'Panel', 'Podcast', 'Interview', 'Workshop', 'Poster']),
    speakers: z.array(z.string()).default([]),
    video: optional(),
    link: optional(),
    slides: optional(),
    topics: z.array(z.string()).default([]),
    image: optional(),
  }),
});

// Posts from Substack are written here by scripts/sync-substack.mjs.
// Pieces published elsewhere are added by hand with an `external` link.
const writing = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/writing' }),
  schema: z.object({
    title: z.string().transform(titleCase), // Substack titles come in sentence case
    subtitle: optional(),
    date: z.coerce.date(),
    publication: z.string().default('Alternative Perspective'),
    url: optional(), // where it was first published
    external: z.boolean().default(false), // true: list it and link out, no copy on this site
    image: optional(),
    sync: z.boolean().default(false), // true: the daily Substack sync may overwrite this file
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/pages' }),
  schema: z.object({ title: z.string() }),
});

const site = defineCollection({
  loader: file('./src/data/site.json', { parser: (text) => [{ id: 'site', ...JSON.parse(text) }] }),
  schema: z.object({
    name: z.string(),
    intro: z.string(),
    photo: optional(), // cut-out portrait for the home page
    email: z.string(),
    cv: optional(),
    substack: z.string(),
    umami: optional(), // Umami Cloud website ID (a UUID); empty turns visitor counts off
    links: z.array(z.object({ label: z.string(), url: z.string() })),
    press: z.array(z.object({ outlet: z.string(), logo: z.string(), url: optional() })), // no link: the logo shows without one
  }),
});

export const collections = { papers, talks, writing, pages, site };
