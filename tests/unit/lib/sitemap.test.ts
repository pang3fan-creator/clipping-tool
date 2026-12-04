import { describe, expect, it } from 'vitest';
import { renderSitemap } from '@/lib/sitemap';

const entries = (xml: string) =>
  [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((match) => match[1]);

describe('renderSitemap', () => {
  it('emits one loc per page with english alternates only', () => {
    const urls = entries(
      renderSitemap('https://example.com/', [{ path: '/about' }])
    );
    expect(urls).toHaveLength(1);
    expect(urls[0]).toMatch(/<loc>https:\/\/example\.com\/about<\/loc>/);
    expect(urls[0]).toContain('hreflang="en" href="https://example.com/about"');
    expect(urls[0]).not.toContain('zh-CN');
  });

  it('omits pages with no available locale', () => {
    const urls = entries(
      renderSitemap('https://example.com', [
        { path: '/blog/english-only', availableLocales: ['en'] },
        { path: '/blog/missing', availableLocales: [] },
      ])
    );
    expect(urls).toHaveLength(1);
    expect(urls[0]).toContain(
      '<loc>https://example.com/blog/english-only</loc>'
    );
  });

  it('does not invent translated URLs for nonlocalized paths', () => {
    const urls = entries(
      renderSitemap('https://example.com', [{ path: '/internal' }])
    );
    expect(urls).toHaveLength(1);
    expect(urls[0]).toContain('<loc>https://example.com/internal</loc>');
    expect(urls[0]).not.toContain('alternate');
  });
});
