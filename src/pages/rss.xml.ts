import type { APIRoute } from 'astro';
import { PROFILE } from '@/config/profile';
import { getPublishedBlogPosts } from '@/lib/blog';
import { withBase } from '@/lib/urls';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = async ({ site }) => {
  const siteOrigin = site ?? new URL('https://qrospars.github.io');
  const posts = await getPublishedBlogPosts();
  const blogUrl = new URL(withBase('/blog/'), siteOrigin).toString();
  const feedUrl = new URL(`${import.meta.env.BASE_URL.replace(/\/$/, '')}/rss.xml`, siteOrigin).toString();

  const itemsXml = posts
    .map((post) => {
      const postUrl = new URL(withBase(post.href), siteOrigin).toString();
      const categories = [...new Set([...post.disciplineLabels, ...post.tags])]
        .map((category) => `      <category>${escapeXml(category)}</category>`)
        .join('\n');

      return [
        '    <item>',
        `      <title>${escapeXml(post.title)}</title>`,
        `      <link>${escapeXml(postUrl)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(postUrl)}</guid>`,
        `      <pubDate>${post.publishedAt.toUTCString()}</pubDate>`,
        `      <description>${escapeXml(post.description)}</description>`,
        categories,
        '    </item>',
      ]
        .filter(Boolean)
        .join('\n');
    })
    .join('\n');

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    '    <title>Quentin Rospars — Blog</title>',
    `    <link>${escapeXml(blogUrl)}</link>`,
    `    <description>${escapeXml(PROFILE.defaultDescription)}</description>`,
    '    <language>en</language>',
    `    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`,
    itemsXml,
    '  </channel>',
    '</rss>',
    '',
  ]
    .filter((line, index, arr) => !(line === '' && arr[index - 1] === ''))
    .join('\n');

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
};
