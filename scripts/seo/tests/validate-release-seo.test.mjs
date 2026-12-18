import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  auditInternalDiscoverability,
  formatSeoValidationMarkdown,
  inspectHtmlSeo,
  parseSitemapXml,
  resolveSameOriginUrl,
} from '../validate-release-seo.mjs';

describe('validate-release-seo harness (issue #1225)', () => {
  it('parses sitemap XML, detects excluded auth routes, and flags identical lastmod noise', () => {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
      <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
        <url><loc>https://gameguild.gg/</loc><lastmod>2026-11-01T00:00:00Z</lastmod></url>
        <url><loc>https://gameguild.gg/courses</loc><lastmod>2026-11-15T00:00:00Z</lastmod></url>
        <url><loc>https://gameguild.gg/sign-in</loc><lastmod>2026-11-15T00:00:00Z</lastmod></url>
      </urlset>`;

    const parsed = parseSitemapXml(xml);
    assert.equal(parsed.totalUrls, 3);
    assert.deepEqual(parsed.excludedAuthUrls, ['https://gameguild.gg/sign-in']);
    assert.equal(parsed.distinctLastmodCount, 2);
    assert.equal(parsed.allLastmodsIdentical, false);
  });

  it('validates canonical, hreflang alternates, JSON-LD types, and internal links on a healthy page', () => {
    const html = `<!doctype html>
      <html>
        <head>
          <title>Courses — GameGuild</title>
          <meta name="description" content="Learn game development with hands-on courses." />
          <link rel="canonical" href="https://gameguild.gg/courses" />
          <link rel="alternate" hreflang="en-US" href="https://gameguild.gg/courses" />
          <link rel="alternate" hreflang="pt-BR" href="https://gameguild.gg/pt-BR/courses" />
          <link rel="alternate" hreflang="x-default" href="https://gameguild.gg/courses" />
          <script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"Organization"},{"@type":"Course"}]}</script>
        </head>
        <body>
          <a href="/marketplace">Marketplace</a>
          <a href="https://external.example/ref">External</a>
        </body>
      </html>`;

    const result = inspectHtmlSeo(html, 'https://gameguild.gg/courses');
    assert.deepEqual(result.issues, []);
    assert.equal(result.declaredCanonical, 'https://gameguild.gg/courses');
    assert.deepEqual(result.jsonLdTypes, ['Course', 'Organization']);
    assert.deepEqual(result.internalLinks, ['/marketplace']);
  });

  it('flags missing canonical, missing hreflang, non-self canonical, and soft-404 signals', () => {
    const html = `<!doctype html>
      <html>
        <head>
          <title>404 - Page Not Found</title>
          <link rel="canonical" href="https://gameguild.gg/other" />
        </head>
        <body></body>
      </html>`;

    const result = inspectHtmlSeo(html, 'https://gameguild.gg/courses/missing');
    assert.ok(result.issues.includes('missing_description'));
    assert.ok(result.issues.includes('non_self_canonical:https://gameguild.gg/other'));
    assert.ok(result.issues.includes('missing_hreflang_en-US'));
    assert.ok(result.issues.includes('soft_404_signal'));
  });

  it('identifies orphan public routes and renders a reproducible Markdown validation report', () => {
    const discoverability = auditInternalDiscoverability(
      [
        'https://gameguild.gg/',
        'https://gameguild.gg/courses',
        'https://gameguild.gg/orphan-detail',
      ],
      [
        { url: 'https://gameguild.gg/', internalLinks: ['/courses'] },
        { url: 'https://gameguild.gg/courses', internalLinks: ['/'] },
      ],
    );

    assert.deepEqual(discoverability.orphanPaths, ['/orphan-detail']);

    const md = formatSeoValidationMarkdown({
      baseUrl: 'https://gameguild.gg',
      validatedAt: '2026-12-03T01:00:00Z',
      sitemap: { totalUrls: 3, distinctLastmodCount: 2, excludedAuthUrls: [] },
      routes: [
        {
          url: 'https://gameguild.gg/courses',
          status: 200,
          redirectCount: 0,
          declaredCanonical: 'https://gameguild.gg/courses',
          jsonLdTypes: ['Course'],
          issues: [],
        },
      ],
      discoverability,
    });

    assert.match(md, /SEO Release Validation Report/);
    assert.match(md, /\/orphan-detail/);
    assert.match(md, /not expected to match 1:1/);
  });

  it('rejects off-origin URLs in resolveSameOriginUrl to prevent SSRF redirects', () => {
    assert.equal(resolveSameOriginUrl('/courses', 'https://gameguild.gg')?.href, 'https://gameguild.gg/courses');
    assert.equal(resolveSameOriginUrl('https://evil.example/steal', 'https://gameguild.gg'), null);
  });
});
