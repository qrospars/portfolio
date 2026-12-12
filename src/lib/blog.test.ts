import { describe, expect, it } from 'vitest';
import type { ImageMetadata } from 'astro';
import {
  buildBlogPostSeo,
  buildBlogPostingJsonLd,
  computeReadingTime,
  formatBlogDate,
  getAdjacentBlogPosts,
  sortBlogPosts,
  type BlogPostSummary,
} from './blog';

function createSummary(overrides: Partial<BlogPostSummary> = {}): BlogPostSummary {
  return {
    id: 'example-post',
    slug: 'example-post',
    href: '/blog/example-post/',
    title: 'Customer Journey Foundation in Practice',
    seoTitle: 'Customer Journey Foundation in Practice',
    description: 'How a shared customer journey model helped a product team align research and activation.',
    publishedAt: new Date('2026-04-15T00:00:00Z'),
    disciplines: ['userResearch', 'dataStrategy'],
    disciplineLabels: ['User research', 'Data strategy'],
    tags: ['customer-journey'],
    readingTimeMinutes: 3,
    readingTimeLabel: '3 min read',
    draft: false,
    ...overrides,
  };
}

describe('blog helpers', () => {
  it('computes reading time from markdown/mdx bodies', () => {
    expect(computeReadingTime('')).toEqual({ minutes: 1, words: 0, label: '1 min read' });

    const words = Array.from({ length: 450 }, (_, index) => `word${index}`).join(' ');
    const mdxBody = `import Callout from '@/components/Callout.astro';\n\n# Heading\n\n${words}\n`;
    expect(computeReadingTime(mdxBody)).toEqual({
      minutes: 3,
      words: 451,
      label: '3 min read',
    });
  });

  it('sorts posts newest-first without mutating input and resolves adjacent posts', () => {
    const older = createSummary({ id: 'older', publishedAt: new Date('2026-01-10T00:00:00Z') });
    const middle = createSummary({ id: 'middle', publishedAt: new Date('2026-03-10T00:00:00Z') });
    const newer = createSummary({ id: 'newer', publishedAt: new Date('2026-05-10T00:00:00Z') });

    const input = [older, newer, middle];
    const sorted = sortBlogPosts(input);

    expect(sorted.map((post) => post.id)).toEqual(['newer', 'middle', 'older']);
    expect(input[0]?.id).toBe('older');

    expect(getAdjacentBlogPosts(sorted, 'middle')).toEqual({ newer, older });
    expect(getAdjacentBlogPosts(sorted, 'newer')).toEqual({ newer: undefined, older: middle });
    expect(getAdjacentBlogPosts(sorted, 'older')).toEqual({ newer: middle, older: undefined });
  });

  it('formats UTC dates consistently', () => {
    expect(formatBlogDate(new Date('2026-04-15T00:00:00Z'))).toBe('April 15, 2026');
  });

  it('builds BlogPosting JSON-LD and optional FAQPage schema', () => {
    const post = createSummary({
      updatedAt: new Date('2026-04-20T00:00:00Z'),
      faq: [{ question: 'Why start small?', answer: 'It validates assumptions quickly.' }],
    });

    const jsonLd = buildBlogPostingJsonLd({
      post,
      url: 'https://qrospars.github.io/portfolio/blog/example-post/',
      siteUrl: 'https://qrospars.github.io/portfolio/',
      imageUrl: 'https://qrospars.github.io/portfolio/_astro/cover.png',
    });

    expect(Array.isArray(jsonLd)).toBe(true);
    const [posting, faq] = jsonLd as Record<string, unknown>[];
    expect(posting?.['@type']).toBe('BlogPosting');
    expect(posting?.datePublished).toBe('2026-04-15T00:00:00.000Z');
    expect(posting?.dateModified).toBe('2026-04-20T00:00:00.000Z');
    expect(posting?.keywords).toBe('User research, Data strategy, customer-journey');
    expect(faq?.['@type']).toBe('FAQPage');
  });

  it('builds article SEO metadata with base-safe canonical and OG fields', () => {
    const post = createSummary({
      seoTitle: 'Custom SEO Title',
      cover: { src: '/portfolio/_astro/cover.png' } as ImageMetadata,
      coverAlt: 'Cover alt',
    });

    const seo = buildBlogPostSeo(post, 'https://qrospars.github.io', '/portfolio/blog/example-post/');
    expect(seo.title).toBe('Custom SEO Title');
    expect(seo.ogType).toBe('article');
    expect(seo.canonicalUrl).toBe('https://qrospars.github.io/portfolio/blog/example-post/');
    expect(seo.image).toBe('/portfolio/_astro/cover.png');
    expect(seo.imageAlt).toBe('Cover alt');
    expect(seo.articleTags).toEqual(['User research', 'Data strategy', 'customer-journey']);

    const schemas = Array.isArray(seo.jsonLd) ? seo.jsonLd : [seo.jsonLd];
    expect(schemas.map((item) => item['@type'])).toEqual(['BlogPosting', 'BreadcrumbList']);
    const breadcrumb = schemas[1] as { itemListElement: { name: string; item: string }[] };
    expect(breadcrumb.itemListElement.map((entry) => entry.name)).toEqual([
      'Home',
      'Blog',
      'Customer Journey Foundation in Practice',
    ]);
  });
});
