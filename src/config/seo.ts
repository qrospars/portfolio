import { DISCIPLINES, getDisciplineLabel, type DisciplineId } from '@/config/disciplines';
import { PROFILE } from '@/config/profile';

export const SEO = {
  siteName: 'Quentin Rospars',
  defaultTitle: 'Quentin Rospars — Portfolio',
  authorName: 'Quentin Rospars',
  /**
   * Google Search Console HTML-tag verification token. Can be overridden via
   * PUBLIC_GOOGLE_SITE_VERIFICATION in the environment or GitHub Actions variables.
   */
  googleSiteVerification:
    import.meta.env.PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() ||
    'iqUWe2vzVCwH-rY_BtjiMlGBd43PLeVzoXUAlq4JsxI',
  /**
   * Optional GA4 Measurement ID (e.g. G-XXXXXXXXXX). Set PUBLIC_GA_MEASUREMENT_ID
   * in the environment or GitHub Actions variables to enable gtag.js.
   */
  gaMeasurementId: import.meta.env.PUBLIC_GA_MEASUREMENT_ID?.trim() || undefined,
  sameAs: [
    'https://www.linkedin.com/in/quentin-rospars-a073b6150/',
    'https://www.instagram.com/quentin_rsprs/',
    'https://github.com/qrospars',
  ],
  targetTopics: [
    'Artificial intelligence',
    'Applied AI tooling',
    'UX personalisation',
    'UX personalization',
    'Personalisation strategy',
    'UX optimisation',
    'Product craft',
    'Data activation',
    'Customer data platforms',
    'Creative technology',
  ],
} as const;

const KNOWS_ABOUT = [
  ...new Set([
    ...Object.values(DISCIPLINES).map((discipline) => discipline.label),
    ...SEO.targetTopics,
  ]),
];

export function buildWebSiteJsonLd(siteUrl: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SEO.defaultTitle,
    url: siteUrl,
    description: PROFILE.defaultDescription,
    inLanguage: 'en',
    keywords: KNOWS_ABOUT.join(', '),
    about: [
      'Artificial intelligence',
      'UX personalisation',
      'UX personalization',
      'Product & UX',
      'Data strategy',
      'User research',
    ],
    author: {
      '@type': 'Person',
      name: SEO.authorName,
      url: siteUrl,
    },
  };
}

export function buildPersonJsonLd(siteUrl: string, imageUrl?: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: SEO.authorName,
    url: siteUrl,
    description: PROFILE.defaultDescription,
    homeLocation: {
      '@type': 'Place',
      name: 'Copenhagen',
    },
    knowsAbout: KNOWS_ABOUT,
    sameAs: [...SEO.sameAs],
    ...(imageUrl ? { image: imageUrl } : {}),
  };
}

export function buildCollectionPageJsonLd(input: {
  name: string;
  description: string;
  url: string;
  siteUrl: string;
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: input.name,
    description: input.description,
    url: input.url,
    isPartOf: {
      '@type': 'WebSite',
      name: SEO.defaultTitle,
      url: input.siteUrl,
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: readonly { name: string; url: string }[],
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildCreativeWorkJsonLd(input: {
  name: string;
  description: string;
  url: string;
  siteUrl: string;
  disciplines: readonly DisciplineId[];
  year?: string;
  imageUrl?: string;
}): Record<string, unknown> {
  const keywords = input.disciplines.map(getDisciplineLabel).join(', ');
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: input.name,
    description: input.description,
    url: input.url,
    author: {
      '@type': 'Person',
      name: SEO.authorName,
      url: input.siteUrl,
    },
    ...(keywords ? { keywords } : {}),
    ...(input.year ? { temporalCoverage: input.year } : {}),
    ...(input.imageUrl ? { image: input.imageUrl } : {}),
  };
}
