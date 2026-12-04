import { websiteConfig } from '@/config/website';
import { m } from '@/locale/paraglide/messages';
import { getCanonicalUrlForLocale, getImageUrl } from '@/lib/urls';
import { localeConfig, type Locale } from '@/lib/locale';

export function jsonLdScript(data: unknown) {
  return {
    type: 'application/ld+json',
    // Prevent content containing HTML from terminating the script element.
    children: JSON.stringify(data).replace(/</g, '\\u003c'),
  };
}

export function organizationStructuredData(locale: Locale) {
  const url = getCanonicalUrlForLocale('/', locale);
  const logo = websiteConfig.metadata?.images?.logoLight;
  return {
    '@type': 'Organization',
    '@id': `${url}#organization`,
    name: websiteConfig.metadata?.name ?? '',
    url,
    ...(logo && { logo: getImageUrl(logo) }),
    sameAs: Object.values(websiteConfig.social ?? {}).filter(
      (value): value is string => typeof value === 'string' && !!value
    ),
  };
}

const PUBLIC_PAGE_TYPES: Record<string, string> = {
  '/': 'WebPage',
  '/about': 'AboutPage',
  '/contact': 'ContactPage',
  '/blog': 'CollectionPage',
  '/changelog': 'CollectionPage',
  '/roadmap': 'WebPage',
  '/waitlist': 'WebPage',
  '/pricing': 'WebPage',
  '/ai': 'WebPage',
  '/ai-clipping-tool': 'WebPage',
  '/free-clipping-tool': 'WebPage',
  '/alternatives': 'WebPage',
  '/how-it-works': 'WebPage',
  '/privacy': 'WebPage',
  '/terms': 'WebPage',
  '/cookie': 'WebPage',
};

/**
 * 内页面包屑的短名字。用的是导航标签，不再单独维护一套文案。
 */
const BREADCRUMB_NAMES: Record<string, () => string> = {
  '/ai-clipping-tool': () => m.nav_ai_clipping_tool(),
  '/free-clipping-tool': () => m.nav_free_clipping_tool(),
  '/alternatives': () => m.nav_alternatives(),
  '/how-it-works': () => m.nav_how_it_works(),
};

export function pageStructuredData(
  path: string,
  options: {
    url: string;
    title: string;
    description?: string;
    locale: Locale;
  }
) {
  const type =
    PUBLIC_PAGE_TYPES[path] ??
    (path.startsWith('/blog/') ? 'WebPage' : undefined);
  if (!type) return [];
  const home = getCanonicalUrlForLocale('/', options.locale);
  const organization = organizationStructuredData(options.locale);
  const website = {
    '@type': 'WebSite',
    '@id': `${home}#website`,
    url: home,
    name: websiteConfig.metadata?.name ?? '',
    description: websiteConfig.metadata?.description ?? '',
    inLanguage: localeConfig[options.locale].hreflang,
    publisher: { '@id': organization['@id'] },
  };
  const breadcrumbName = BREADCRUMB_NAMES[path];
  const breadcrumb = breadcrumbName
    ? {
        '@type': 'BreadcrumbList',
        '@id': `${options.url}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: m.common_home(),
            item: home,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: breadcrumbName(),
            item: options.url,
          },
        ],
      }
    : null;

  // 工具本体是免费的浏览器应用，挂 SoftwareApplication 比只挂 WebPage 更准
  const application =
    path === '/'
      ? {
          '@type': 'SoftwareApplication',
          '@id': `${home}#application`,
          name: websiteConfig.metadata?.name ?? '',
          applicationCategory: 'MultimediaApplication',
          operatingSystem: 'Web browser',
          url: home,
          ...(websiteConfig.metadata?.description && {
            description: websiteConfig.metadata.description,
          }),
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          isPartOf: { '@id': website['@id'] },
        }
      : null;

  return [
    jsonLdScript({
      '@context': 'https://schema.org',
      '@graph': [
        organization,
        website,
        {
          '@type': type,
          '@id': `${options.url}#webpage`,
          url: options.url,
          name: options.title,
          ...(options.description && { description: options.description }),
          inLanguage: localeConfig[options.locale].hreflang,
          isPartOf: { '@id': website['@id'] },
          ...(breadcrumb && { breadcrumb: { '@id': breadcrumb['@id'] } }),
          ...(path === '/about' && { about: { '@id': organization['@id'] } }),
        },
        ...(breadcrumb ? [breadcrumb] : []),
        ...(application ? [application] : []),
      ],
    }),
  ];
}
