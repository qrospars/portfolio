import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import {
  blogAuthoringSchema,
  caseStudyAuthoringSchema,
  milestoneAuthoringSchema,
  pieceAuthoringSchema,
  seriesAuthoringSchema,
} from './content.schemas';

const caseStudies = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/case-studies' }),
  schema: ({ image }) => caseStudyAuthoringSchema.extend({
    cover: image(),
  }),
});

const series = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/series' }),
  schema: ({ image }) => seriesAuthoringSchema.extend({
    cover: image(),
  }),
});

const pieces = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/pieces' }),
  schema: ({ image }) => pieceAuthoringSchema.extend({
    image: image(),
    series: reference('series'),
  }),
});

const milestones = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/milestones' }),
  schema: milestoneAuthoringSchema,
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: ({ image }) => blogAuthoringSchema.extend({
    cover: image().optional(),
  }).refine((data) => !data.cover || Boolean(data.coverAlt), {
    message: 'coverAlt is required when cover is provided.',
    path: ['coverAlt'],
  }),
});

export const collections = { caseStudies, series, pieces, milestones, blog };
