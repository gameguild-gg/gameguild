# Search Console Baseline, Indexation Monitoring & Release Validation

Reproducible baseline methodology, live-page validation harness, and
post-release SEO monitoring runbook for issue **#1225** (Epic **#1212**).

## 1. Live-Page Validation vs Indexed-State Validation

Always keep two distinct verification layers separate (per Google Search
Central debugging guidance):

1. **Live-page deployment correctness (`T+0`):** verified immediately after
   deploy with `scripts/seo/validate-release-seo.mjs`, confirming HTTP 200,
   absent redirect chains, self-referencing `<link rel="canonical">`, `hreflang`
   (`en-US`, `pt-BR`, `x-default`), valid JSON-LD, truthful `lastmod`, and no
   auth routes in `sitemap.xml`.
2. **Indexed-state & search performance (`T+7d`, `T+28d`, `T+90d`):** verified
   in Google Search Console after Googlebot recrawls and reprocesses updated
   URLs. Earlier indexed observations persist until recrawl.

*No ranking or traffic gain is claimed solely from Lighthouse scores or valid
structured-data markup.*

## 2. Reproducible Live Release Check

Run against staging or production after every SEO-impacting release:

```bash
node scripts/seo/validate-release-seo.mjs \
  --base-url https://gameguild.gg \
  --sample 30 \
  --json-out artifacts/seo/release-validation.json \
  --md-out artifacts/seo/release-validation.md
```

The harness verifies:
- `sitemap.xml` URL count, `lastmod` diversity, and zero excluded auth URLs (`/sign-in`, `/sign-up`, `/verify`, `/magic-link`, etc.).
- Per-route HTTP status, redirect chains (`> 1` hop flagged), title/description presence, single self-referencing canonical, `hreflang` coverage (`en-US`, `pt-BR`, `x-default`), JSON-LD `@type` parsing, and soft-404 title detection.
- Internal discoverability audit flagging sitemap routes with zero inbound links across the sampled hub pages.

## 3. Search Console Baseline Capture Procedure

When capturing a baseline (or post-release comparison) for the verified
`https://gameguild.gg/` production property:

1. **Confirm property & sitemap:** verify authorized Search Console access and
   confirm `https://gameguild.gg/sitemap.xml` is submitted with status *Success*
   and zero fetch/parse errors.
2. **Export 28-day & 90-day Performance baseline:** record total **Clicks**,
   **Impressions**, **CTR**, and **Average Position**, plus breakdowns by:
   - Top landing pages & content groups (`/courses/*`, `/marketplace/*`, `/blogs/*`, `/testing-lab/*`, `/jobs`, `/members/*`)
   - Locale segments (`en-US` unprefixed vs `/pt-BR/*`)
   - Branded (`gameguild`, `game guild`) vs non-branded queries
   - Device (Mobile / Desktop / Tablet), Country, and Search Appearance (Course info, Product snippets, Rich results)
3. **Pages (Indexing) audit:** record counts and representative URLs for every
   exclusion bucket:
   - *Duplicate without user-selected canonical* / *Google chose different canonical than user* (compare declared vs Google-selected canonical via URL Inspection)
   - *Soft 404* and *Not found (404)*
   - *Page with redirect* (confirm no redirect chains remain in `sitemap.xml` or internal nav)
   - *Crawled — currently not indexed* / *Discovered — currently not indexed*
4. **Internal discoverability & competing-page review:**
   - Check orphan detail pages flagged by `auditInternalDiscoverability`,
     pagination links, breadcrumbs, and hub links to newly published courses,
     products, and blog posts.
   - Flag pairs of URLs competing for the same query intent (for example
     `/programs` vs `/courses`, or duplicate locale/tag pages) and record
     consolidation or differentiation actions with affected URLs, evidence,
     priority, and follow-up owner.

## 4. Release Annotation & Post-Release Review Windows

| Window | Check | Authority |
|---|---|---|
| `T+0` (Deploy) | Run `validate-release-seo.mjs`; record release commit SHA, date, and changed templates | Live HTML + `sitemap.xml` |
| `T+7 days` | Inspect URL Inspection on 1 representative URL per template (Home, Course, Product, Blog, Event, Jobs, Profile); confirm recrawl timestamp > deploy date and declared == Google-selected canonical | Search Console URL Inspection |
| `T+28 days` | Compare Indexing exclusion counts, Rich Result valid/invalid counts, and locale/template impressions vs baseline | Search Console Pages + Enhancements + Performance |
| `T+90 days` | Evaluate sustained non-branded clicks, CTR, and position trends across content groups | Search Console Performance |

## 5. Reconciliation Note

Search Console clicks/impressions and consented GA4/Firebase sessions are **not
expected to match one-to-one**:
- Search Console counts organic Google Search clicks regardless of client-side
  cookie consent or ad blockers.
- GA4/Firebase exclude visitors who decline analytics consent or enable Do Not
  Track (#1206), and count all acquisition channels and multi-page sessions.
