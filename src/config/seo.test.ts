import { describe, expect, it } from 'vitest';
import {
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  buildCreativeWorkJsonLd,
  buildPersonJsonLd,
  buildWebSiteJsonLd,
} from './seo';

describe('seo structured data builders', () => {
  const siteUrl = 'https://qrospars.github.io/portfolio/';

  it('builds WebSite and Person JSON-LD from verified profile and discipline config', () => {
    const website = buildWebSiteJsonLd(siteUrl);
    expect(website['@type']).toBe('WebSite');
    expect(website.url).toBe(siteUrl);
    expect(website.inLanguage).toBe('en');
    expect(website.keywords).toContain('Artificial intelligence');
    expect(website.keywords).toContain('UX personalisation');
    expect(website.about).toContain('UX personalization');

    const person = buildPersonJsonLd(siteUrl, 'https://qrospars.github.io/portfolio/_astro/portrait.webp');
    expect(person['@type']).toBe('Person');
    expect(person.name).toBe('Quentin Rospars');
    expect(person.homeLocation).toEqual({ '@type': 'Place', name: 'Copenhagen' });
    expect(person.knowsAbout).toContain('User research');
    expect(person.knowsAbout).toContain('AI agents');
    expect(person.knowsAbout).toContain('Artificial intelligence');
    expect(person.knowsAbout).toContain('UX personalisation');
    expect(person.knowsAbout).toContain('UX personalization');
    expect(person.sameAs).toHaveLength(3);
    expect(person.image).toBe('https://qrospars.github.io/portfolio/_astro/portrait.webp');
  });

  it('builds CollectionPage, BreadcrumbList, and CreativeWork JSON-LD', () => {
    const collection = buildCollectionPageJsonLd({
      name: 'Work — Quentin Rospars',
      description: 'Projects and visual work.',
      url: `${siteUrl}work/`,
      siteUrl,
    });
    expect(collection['@type']).toBe('CollectionPage');

    const breadcrumb = buildBreadcrumbJsonLd([
      { name: 'Home', url: siteUrl },
      { name: 'Work', url: `${siteUrl}work/` },
    ]);
    expect(breadcrumb['@type']).toBe('BreadcrumbList');
    expect((breadcrumb.itemListElement as unknown[]).length).toBe(2);

    const work = buildCreativeWorkJsonLd({
      name: 'KPI Frameworks',
      description: 'Outcome-driven measurement model.',
      url: `${siteUrl}work/kpi-frameworks/`,
      siteUrl,
      disciplines: ['dataStrategy', 'cro'],
      year: '2024',
    });
    expect(work['@type']).toBe('CreativeWork');
    expect(work.keywords).toBe('Data strategy, CRO');
    expect(work.temporalCoverage).toBe('2024');
  });
});
