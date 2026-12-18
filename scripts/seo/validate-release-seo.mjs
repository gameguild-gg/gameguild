#!/usr/bin/env node
/**
 * Reproducible live-page SEO release validation harness (issue #1225, Epic #1212).
 *
 * Separates live-page deployment correctness (robots, sitemap, canonicals,
 * hreflang, JSON-LD, redirect chains, soft-404s, internal discoverability) from
 * Google Search Console indexed-state validation (which reflects Googlebot's
 * crawl/index queue and lags live deploys).
 *
 * Usage:
 *   node scripts/seo/validate-release-seo.mjs --base-url https://gameguild.gg [--sample 30] [--json-out report.json] [--md-out report.md]
 */

import { writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const EXCLUDED_AUTH_PATH_PATTERN =
  /^\/(?:(?:en-US|pt-BR)\/)?(?:sign-in|sign-up|verify|verify-email|magic-link|email-code|forgot-password|reset-password|auth\/)/i;

const SOFT_404_PATTERNS = [
  /page\s+not\s+found/i,
  /404\s*[-:|—]\s*/i,
  /this\s+page\s+could\s+not\s+be\s+found/i,
];

/**
 * Parses a sitemap XML document into `{ loc, lastmod }` entries and audits
 * auth-route exclusion and `lastmod` freshness diversity.
 */
export function parseSitemapXml(xml) {
  const entries = [];
  const urlBlockRe = /<url\b[^>]*>([\s\S]*?)<\/url>/gi;
  let match;
  while ((match = urlBlockRe.exec(xml)) !== null) {
    const block = match[1];
    const locMatch = /<loc>\s*([^<]+?)\s*<\/loc>/i.exec(block);
    if (!locMatch) continue;
    const lastmodMatch = /<lastmod>\s*([^<]+?)\s*<\/lastmod>/i.exec(block);
    entries.push({
      loc: locMatch[1].trim(),
      lastmod: lastmodMatch ? lastmodMatch[1].trim() : null,
    });
  }

  const excludedAuthUrls = [];
  const distinctLastmods = new Set();

  for (const entry of entries) {
    try {
      const parsed = new URL(entry.loc);
      if (EXCLUDED_AUTH_PATH_PATTERN.test(parsed.pathname)) {
        excludedAuthUrls.push(entry.loc);
      }
    } catch {
      // Malformed URL flagged separately by caller.
    }
    if (entry.lastmod) {
      distinctLastmods.add(entry.lastmod);
    }
  }

  return {
    entries,
    totalUrls: entries.length,
    excludedAuthUrls,
    distinctLastmodCount: distinctLastmods.size,
    allLastmodsIdentical: entries.length > 1 && distinctLastmods.size <= 1,
  };
}

function getAttr(tag, attrName) {
  const re = new RegExp(`\\b${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i');
  const match = re.exec(tag);
  return match ? (match[1] ?? match[2] ?? '').trim() : null;
}

function extractJsonLdTypes(node, out) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const item of node) extractJsonLdTypes(item, out);
    return;
  }
  const typeVal = node['@type'];
  if (typeof typeVal === 'string' && typeVal.trim()) {
    out.add(typeVal.trim());
  } else if (Array.isArray(typeVal)) {
    for (const item of typeVal) {
      if (typeof item === 'string' && item.trim()) out.add(item.trim());
    }
  }
  if (Array.isArray(node['@graph'])) {
    extractJsonLdTypes(node['@graph'], out);
  }
}

/**
 * Inspects rendered HTML for SEO invariants: title, description, robots,
 * declared canonical, hreflang alternates, JSON-LD types, soft-404 signals,
 * and internal links.
 */
export function inspectHtmlSeo(html, pageUrl) {
  const titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const title = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim() : null;

  let description = null;
  let robots = null;
  const metaRe = /<meta\b[^>]*>/gi;
  let metaMatch;
  while ((metaMatch = metaRe.exec(html)) !== null) {
    const tag = metaMatch[0];
    const name = getAttr(tag, 'name')?.toLowerCase();
    const content = getAttr(tag, 'content');
    if (name === 'description' && content) description = content;
    if (name === 'robots' && content) robots = content;
  }

  const canonicals = [];
  const hreflangs = {};
  const linkRe = /<link\b[^>]*>/gi;
  let linkMatch;
  while ((linkMatch = linkRe.exec(html)) !== null) {
    const tag = linkMatch[0];
    const rel = getAttr(tag, 'rel')?.toLowerCase();
    const href = getAttr(tag, 'href');
    if (!rel || !href) continue;
    const relTokens = rel.split(/\s+/);
    if (relTokens.includes('canonical')) {
      canonicals.push(href);
    }
    if (relTokens.includes('alternate')) {
      const lang = getAttr(tag, 'hreflang');
      if (lang) {
        hreflangs[lang] = href;
      }
    }
  }

  const jsonLdTypes = new Set();
  let jsonLdParseErrors = 0;
  const ldRe = /<script\b[^>]*type\s*=\s*(?:"application\/ld\+json"|'application\/ld\+json')[^>]*>([\s\S]*?)<\/script>/gi;
  let ldMatch;
  while ((ldMatch = ldRe.exec(html)) !== null) {
    try {
      const parsed = JSON.parse(ldMatch[1]);
      extractJsonLdTypes(parsed, jsonLdTypes);
    } catch {
      jsonLdParseErrors += 1;
    }
  }

  const internalLinks = new Set();
  const baseOrigin = (() => {
    try {
      return new URL(pageUrl).origin;
    } catch {
      return null;
    }
  })();

  const anchorRe = /<a\b[^>]*>/gi;
  let anchorMatch;
  while ((anchorMatch = anchorRe.exec(html)) !== null) {
    const href = getAttr(anchorMatch[0], 'href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) continue;
    try {
      const resolved = new URL(href, pageUrl);
      if (baseOrigin && resolved.origin === baseOrigin) {
        internalLinks.add(resolved.pathname);
      }
    } catch {
      // Ignore malformed hrefs.
    }
  }

  const normalizedPage = (() => {
    try {
      const u = new URL(pageUrl);
      return `${u.origin}${u.pathname.replace(/\/+$/, '') || '/'}`;
    } catch {
      return pageUrl;
    }
  })();

  const declaredCanonical = canonicals[0] ?? null;
  const normalizedCanonical = declaredCanonical
    ? (() => {
        try {
          const u = new URL(declaredCanonical, pageUrl);
          return `${u.origin}${u.pathname.replace(/\/+$/, '') || '/'}`;
        } catch {
          return declaredCanonical;
        }
      })()
    : null;

  const isSoft404 = Boolean(
    title && SOFT_404_PATTERNS.some((pattern) => pattern.test(title)),
  );

  const issues = [];
  if (!title) issues.push('missing_title');
  if (title && title.length > 70) issues.push('title_too_long');
  if (!description) issues.push('missing_description');
  if (canonicals.length === 0) issues.push('missing_canonical');
  if (canonicals.length > 1) issues.push('multiple_canonicals');
  if (normalizedCanonical && normalizedCanonical !== normalizedPage) {
    issues.push(`non_self_canonical:${normalizedCanonical}`);
  }
  if (!hreflangs['en-US']) issues.push('missing_hreflang_en-US');
  if (!hreflangs['pt-BR']) issues.push('missing_hreflang_pt-BR');
  if (!hreflangs['x-default']) issues.push('missing_hreflang_x-default');
  if (jsonLdParseErrors > 0) issues.push(`invalid_jsonld:${jsonLdParseErrors}`);
  if (isSoft404) issues.push('soft_404_signal');

  return {
    url: pageUrl,
    title,
    descriptionLength: description?.length ?? 0,
    robots,
    declaredCanonical,
    hreflangs,
    jsonLdTypes: [...jsonLdTypes].sort(),
    internalLinks: [...internalLinks].sort(),
    issues,
  };
}

/**
 * Finds sitemap public paths that received zero internal inbound links across
 * the sampled pages (potential orphan pages for #1225 discoverability audit).
 */
export function auditInternalDiscoverability(sitemapUrls, sampledReports) {
  const inboundCounts = new Map();
  for (const url of sitemapUrls) {
    try {
      const path = new URL(url).pathname;
      inboundCounts.set(path, 0);
    } catch {
      // Ignore malformed URLs.
    }
  }

  for (const report of sampledReports) {
    let sourcePath = '';
    try {
      sourcePath = new URL(report.url).pathname;
    } catch {
      sourcePath = '';
    }
    for (const targetPath of report.internalLinks ?? []) {
      if (targetPath === sourcePath) continue;
      if (inboundCounts.has(targetPath)) {
        inboundCounts.set(targetPath, (inboundCounts.get(targetPath) ?? 0) + 1);
      }
    }
  }

  const orphanPaths = [];
  for (const [path, count] of inboundCounts.entries()) {
    if (path !== '/' && path !== '/pt-BR' && count === 0) {
      orphanPaths.push(path);
    }
  }
  return {
    checkedPaths: inboundCounts.size,
    orphanPaths: orphanPaths.sort(),
  };
}

/**
 * Formats a reproducible Markdown release-validation summary (#1225).
 */
export function formatSeoValidationMarkdown(report) {
  const lines = [
    '# SEO Release Validation Report',
    '',
    `- **Base URL:** ${report.baseUrl}`,
    `- **Validated at (UTC):** ${report.validatedAt}`,
    `- **Scope:** Live-page deployment correctness only (Google Search Console indexed state lags live deployments until recrawled).`,
    `- **Sitemap URLs:** ${report.sitemap.totalUrls} (distinct lastmod values: ${report.sitemap.distinctLastmodCount}, excluded auth URLs: ${report.sitemap.excludedAuthUrls.length})`,
    `- **Sampled routes checked:** ${report.routes.length}`,
    `- **Routes with issues:** ${report.routes.filter((r) => r.issues.length > 0).length}`,
    `- **Potential orphan paths:** ${report.discoverability.orphanPaths.length}`,
    '',
    '## Route Findings',
    '',
    '| URL | HTTP | Redirects | Canonical | JSON-LD Types | Issues |',
    '|---|---|---|---|---|---|',
  ];

  for (const route of report.routes) {
    lines.push(
      `| ${route.url} | ${route.status} | ${route.redirectCount} | ${route.declaredCanonical ?? 'missing'} | ${route.jsonLdTypes.join(', ') || 'none'} | ${route.issues.join(', ') || 'none'} |`,
    );
  }

  if (report.discoverability.orphanPaths.length > 0) {
    lines.push('', '## Potential Orphan Paths (0 inbound links in sample)', '');
    for (const orphan of report.discoverability.orphanPaths) {
      lines.push(`- \`${orphan}\``);
    }
  }

  lines.push(
    '',
    '## Caveats',
    '- Live-page validation confirms deployment markup, not Google indexation or rankings.',
    '- Search Console clicks/impressions and consented Analytics sessions are not expected to match 1:1.',
  );

  return `${lines.join('\n')}\n`;
}

/**
 * Validates that a candidate URL uses http(s) and belongs strictly to the
 * configured validation origin so CLI fetches never follow off-origin redirects.
 */
export function resolveSameOriginUrl(candidate, allowedOrigin) {
  const parsed = new URL(candidate, allowedOrigin);
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error(`Unsupported protocol for SEO validation: ${parsed.protocol}`);
  }
  if (parsed.origin !== allowedOrigin) {
    return null;
  }
  return parsed;
}

async function fetchWithRedirectTrace(url, allowedOrigin, maxRedirects = 5) {
  let current = resolveSameOriginUrl(url, allowedOrigin);
  if (!current) {
    return { finalUrl: url, status: 400, redirectCount: 0, hops: [], html: '', offOriginRedirect: true };
  }
  const hops = [];
  for (let i = 0; i <= maxRedirects; i += 1) {
    const res = await fetch(current, { redirect: 'manual' });
    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get('location');
      if (!location) {
        return { finalUrl: current.toString(), status: res.status, redirectCount: hops.length, hops, html: '' };
      }
      // Resolve the Location header against the page we are actually on: a
      // relative Location like "other" or "../other" must stay under the
      // current URL, not the bare origin.
      const next = resolveSameOriginUrl(location, current);
      if (!next) {
        return {
          finalUrl: current.toString(),
          status: res.status,
          redirectCount: hops.length + 1,
          hops: [...hops, { from: current.toString(), to: location, status: res.status }],
          html: '',
          offOriginRedirect: true,
        };
      }
      hops.push({ from: current.toString(), to: next.toString(), status: res.status });
      current = next;
      continue;
    }
    const html = await res.text();
    return { finalUrl: current.toString(), status: res.status, redirectCount: hops.length, hops, html };
  }
  return { finalUrl: current.toString(), status: 310, redirectCount: hops.length, hops, html: '' };
}

async function runCli() {
  const args = process.argv.slice(2);
  const getArg = (flag) => {
    const idx = args.indexOf(flag);
    return idx >= 0 ? args[idx + 1] : undefined;
  };

  const baseInput = (getArg('--base-url') || 'https://gameguild.gg').replace(/\/+$/, '');
  const baseParsed = new URL(baseInput);
  if (baseParsed.protocol !== 'https:' && baseParsed.protocol !== 'http:') {
    throw new Error(`Unsupported --base-url protocol: ${baseParsed.protocol}`);
  }
  const allowedOrigin = baseParsed.origin;
  const baseUrl = `${allowedOrigin}${baseParsed.pathname.replace(/\/+$/, '')}`;
  const sampleLimit = Math.max(1, Number.parseInt(getArg('--sample') || '30', 10) || 30);
  const jsonOut = getArg('--json-out');
  const mdOut = getArg('--md-out');

  // Honor a --base-url path prefix (e.g. staging under /site): the sitemap
  // lives under the same base, not at the bare origin root.
  const sitemapUrl = new URL('sitemap.xml', `${baseUrl}/`);
  const sitemapRes = await fetch(sitemapUrl);
  if (!sitemapRes.ok) {
    throw new Error(`Failed to fetch ${sitemapUrl.toString()}: HTTP ${sitemapRes.status}`);
  }
  const sitemap = parseSitemapXml(await sitemapRes.text());
  const sampled = sitemap.entries.slice(0, sampleLimit);

  const routes = [];
  for (const entry of sampled) {
    // One failing route must not abort the whole audit: record it with its
    // fetch error so the report shows the gap instead of dying.
    let fetched;
    try {
      fetched = await fetchWithRedirectTrace(entry.loc, allowedOrigin);
    } catch (error) {
      fetched = {
        finalUrl: entry.loc,
        status: 0,
        redirectCount: 0,
        hops: [],
        html: '',
        offOriginRedirect: false,
        fetchError: error.message,
      };
    }
    if (fetched.fetchError) {
      routes.push({
        url: fetched.finalUrl,
        title: null,
        descriptionLength: 0,
        robots: null,
        declaredCanonical: null,
        hreflangs: {},
        jsonLdTypes: [],
        internalLinks: [],
        status: fetched.status,
        redirectCount: fetched.redirectCount,
        issues: [`fetch_error:${fetched.fetchError}`],
      });
      continue;
    }
    const inspected = inspectHtmlSeo(fetched.html, fetched.finalUrl);
    const issues = [...inspected.issues];
    if (fetched.status !== 200) issues.push(`http_${fetched.status}`);
    if (fetched.redirectCount > 1) issues.push(`redirect_chain:${fetched.redirectCount}`);
    if (fetched.offOriginRedirect) issues.push('off_origin_redirect');
    routes.push({
      ...inspected,
      status: fetched.status,
      redirectCount: fetched.redirectCount,
      issues,
    });
  }

  const discoverability = auditInternalDiscoverability(
    sampled.map((e) => e.loc),
    routes,
  );

  const report = {
    baseUrl,
    validatedAt: new Date().toISOString(),
    sitemap,
    routes,
    discoverability,
  };

  const markdown = formatSeoValidationMarkdown(report);
  if (jsonOut) await writeFile(jsonOut, JSON.stringify(report, null, 2), 'utf8');
  if (mdOut) await writeFile(mdOut, markdown, 'utf8');
  process.stdout.write(markdown);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runCli().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
