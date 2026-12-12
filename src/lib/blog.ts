import { getCollection, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { getDisciplineLabel, type DisciplineId } from '@/config/disciplines';
import { buildBreadcrumbJsonLd } from '@/config/seo';
import { withBase } from '@/lib/urls';

export type BlogEntry = CollectionEntry<'blog'>;

export interface BlogFaqItem {
  question: string;
  answer: string;
}

export interface BlogPostSummary {
  id: string;
  slug: string;
  href: string;
  title: string;
  seoTitle: string;
  description: string;
  publishedAt: Date;
  updatedAt?: Date;
  disciplines: DisciplineId[];
  disciplineLabels: string[];
  tags: string[];
  cover?: ImageMetadata;
  coverAlt?: string;
  canonicalUrl?: string;
  keyTakeaways?: string[];
  faq?: BlogFaqItem[];
  readingTimeMinutes: number;
  readingTimeLabel: string;
  draft: boolean;
}

export interface ReadingTimeResult {
  minutes: number;
  words: number;
  label: string;
}

export interface BlogSeoMetadata {
  title: string;
  description: string;
  canonicalUrl?: string;
  ogType: 'article';
  publishedTime: string;
  modifiedTime?: string;
  articleTags: string[];
  image?: string;
  imageAlt?: string;
  jsonLd: Record<string, unknown> | Record<string, unknown>[];
}

const DEFAULT_AUTHOR_NAME = 'Quentin Rospars';

/** Estimates reading time from raw Markdown/MDX body text. */
export function computeReadingTime(body: string | undefined, wordsPerMinute = 200): ReadingTimeResult {
  if (!body) {
    return { minutes: 1, words: 0, label: '1 min read' };
  }

  const plainText = body
    .replace(/^import\s+.*$/gm, ' ')
    .replace(/^export\s+.*$/gm, ' ')
    .replace(/```[\s\S]*?```/g, (block) => block.replace(/```[^\n]*\n?/, ' ').replace(/```$/, ' '))
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~|-]+/g, ' ')
    .trim();

  const words = plainText ? plainText.split(/\s+/).filter(Boolean).length : 0;
  const minutes = Math.max(1, Math.ceil(words / wordsPerMinute));
  return { minutes, words, label: `${minutes} min read` };
}

export function isPublishedBlogPost<T extends { data: { draft: boolean } }>(entry: T): boolean {
  return !entry.data.draft;
}

/** Sorts blog post summaries newest-first without mutating the input array. */
export function sortBlogPosts<T extends { publishedAt: Date }>(posts: readonly T[]): T[] {
  return [...posts].sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());
}

/** Sorts blog collection entries newest-first without mutating the input array. */
export function sortBlogEntries(entries: readonly BlogEntry[]): BlogEntry[] {
  return [...entries].sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
}

export function toBlogPostSummary(entry: BlogEntry): BlogPostSummary {
  const { data } = entry;
  const reading = computeReadingTime(entry.body);

  return {
    id: entry.id,
    slug: entry.id,
    href: `/blog/${entry.id}/`,
    title: data.title,
    seoTitle: data.seoTitle ?? data.title,
    description: data.description,
    publishedAt: data.publishedAt,
    updatedAt: data.updatedAt,
    disciplines: data.disciplines,
    disciplineLabels: data.disciplines.map(getDisciplineLabel),
    tags: data.tags,
    cover: data.cover,
    coverAlt: data.coverAlt,
    canonicalUrl: data.canonicalUrl,
    keyTakeaways: data.keyTakeaways,
    faq: data.faq,
    readingTimeMinutes: reading.minutes,
    readingTimeLabel: reading.label,
    draft: data.draft,
  };
}

export async function getPublishedBlogEntries(): Promise<BlogEntry[]> {
  const entries = await getCollection('blog', isPublishedBlogPost);
  return sortBlogEntries(entries);
}

export async function getPublishedBlogPosts(): Promise<BlogPostSummary[]> {
  const entries = await getPublishedBlogEntries();
  return entries.map(toBlogPostSummary);
}

/** Returns adjacent posts in a newest-first sorted list. */
export function getAdjacentBlogPosts(
  posts: readonly BlogPostSummary[],
  currentId: string,
): { newer?: BlogPostSummary; older?: BlogPostSummary } {
  const index = posts.findIndex((post) => post.id === currentId);
  if (index === -1) return {};

  return {
    newer: index > 0 ? posts[index - 1] : undefined,
    older: index < posts.length - 1 ? posts[index + 1] : undefined,
  };
}

export function formatBlogDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

/** Builds Schema.org BlogPosting JSON-LD (and FAQPage when FAQ items exist). */
export function buildBlogPostingJsonLd(input: {
  post: BlogPostSummary;
  url: string;
  siteUrl: string;
  authorName?: string;
  imageUrl?: string;
}): Record<string, unknown> | Record<string, unknown>[] {
  const { post, url, siteUrl, authorName = DEFAULT_AUTHOR_NAME, imageUrl } = input;
  const keywords = [...new Set([...post.disciplineLabels, ...post.tags])];

  const blogPosting: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.publishedAt.toISOString(),
    ...(post.updatedAt ? { dateModified: post.updatedAt.toISOString() } : {}),
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    url,
    author: {
      '@type': 'Person',
      name: authorName,
      url: siteUrl,
    },
    publisher: {
      '@type': 'Person',
      name: authorName,
      url: siteUrl,
    },
    ...(keywords.length > 0 ? { keywords: keywords.join(', ') } : {}),
    ...(imageUrl ? { image: imageUrl } : {}),
  };

  if (!post.faq?.length) {
    return blogPosting;
  }

  const faqPage: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: post.faq.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return [blogPosting, faqPage];
}

/** Builds BaseLayout-compatible SEO metadata for a blog post detail page. */
export function buildBlogPostSeo(
  post: BlogPostSummary,
  site: URL | string,
  pathname = withBase(post.href),
): BlogSeoMetadata {
  const siteUrl = typeof site === 'string' ? site : site.toString();
  const pageUrl = new URL(pathname, siteUrl).toString();
  const canonical = post.canonicalUrl ?? pageUrl;
  const image = post.cover?.src;
  const imageUrl = image ? new URL(image, siteUrl).toString() : undefined;
  const articleTags = [...new Set([...post.disciplineLabels, ...post.tags])];

  const siteRoot = new URL(withBase('/'), siteUrl).toString();
  const blogUrl = new URL(withBase('/blog/'), siteUrl).toString();
  const postingOrGraph = buildBlogPostingJsonLd({
    post,
    url: pageUrl,
    siteUrl: siteRoot,
    imageUrl,
  });
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: 'Home', url: siteRoot },
    { name: 'Blog', url: blogUrl },
    { name: post.title, url: pageUrl },
  ]);
  const jsonLd = Array.isArray(postingOrGraph)
    ? [...postingOrGraph, breadcrumb]
    : [postingOrGraph, breadcrumb];

  return {
    title: post.seoTitle,
    description: post.description,
    canonicalUrl: canonical,
    ogType: 'article',
    publishedTime: post.publishedAt.toISOString(),
    modifiedTime: post.updatedAt?.toISOString(),
    articleTags,
    image,
    imageAlt: post.coverAlt,
    jsonLd,
  };
}
