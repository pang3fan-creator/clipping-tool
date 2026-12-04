import { createFileRoute } from '@tanstack/react-router';
import { getBaseUrl } from '@/lib/urls';
import { renderSitemap } from '@/lib/sitemap';
import { getPageLocales } from '@/lib/pages';
import type { Locale } from '@/lib/locale';

/**
 * Dynamic sitemap.xml
 * https://tanstack.dev/start/latest/docs/framework/react/guide/seo#dynamic-sitemap
 */
export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () => {
        const base = getBaseUrl().replace(/\/$/, '');
        // 只放我们真正想被收录的页面。模板自带的示例页（about/ai/changelog/
        // roadmap/contact/waitlist/blog）没有任何站内入口，放进来只会浪费抓取。
        const CONTENT_UPDATED = '2026-12-04';
        const staticUrls: {
          path: string;
          changefreq?: string;
          priority?: string;
          lastmod?: string;
          availableLocales?: Locale[];
        }[] = [
          {
            path: '/',
            changefreq: 'weekly',
            priority: '1.0',
            lastmod: CONTENT_UPDATED,
          },
          {
            path: '/ai-clipping-tool',
            changefreq: 'monthly',
            priority: '0.8',
            lastmod: CONTENT_UPDATED,
          },
          {
            path: '/free-clipping-tool',
            changefreq: 'monthly',
            priority: '0.8',
            lastmod: CONTENT_UPDATED,
          },
          {
            path: '/alternatives',
            changefreq: 'monthly',
            priority: '0.7',
            lastmod: CONTENT_UPDATED,
          },
          {
            path: '/how-it-works',
            changefreq: 'monthly',
            priority: '0.6',
            lastmod: CONTENT_UPDATED,
          },
          {
            path: '/terms',
            changefreq: 'yearly',
            priority: '0.2',
            lastmod: CONTENT_UPDATED,
          },
          {
            path: '/privacy',
            changefreq: 'yearly',
            priority: '0.2',
            lastmod: CONTENT_UPDATED,
          },
          {
            path: '/cookie',
            changefreq: 'yearly',
            priority: '0.2',
            lastmod: CONTENT_UPDATED,
          },
        ];

        const pages = staticUrls.map((page) => ({
          ...page,
          availableLocales: ['/terms', '/privacy', '/cookie'].includes(
            page.path
          )
            ? getPageLocales(page.path.slice(1))
            : undefined,
        }));
        const sitemap = renderSitemap(base, pages);

        return new Response(sitemap, {
          headers: {
            'Content-Type': 'application/xml; charset=utf-8',
          },
        });
      },
    },
  },
});
