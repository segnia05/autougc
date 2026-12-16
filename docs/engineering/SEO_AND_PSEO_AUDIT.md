# SEO and programmatic SEO audit

Reviewed from source. No crawl of a deployed host, no Search Console data, and no Core Web Vitals field measurements.

## What exists

| Piece | Status |
| --- | --- |
| Root metadata | Static title and description in `src/app/layout.tsx`. `metadataBase` is `https://autougc.ai`. Canonical on the root layout is the homepage URL, so child routes that do not override metadata inherit a homepage canonical. |
| Open Graph and Twitter | Root defaults. Template and tool slug pages set their own title, description, canonical, and Open Graph URL. Twitter image is not set. No `openGraph.images` were found in the files read. |
| Canonical host | Hard-coded `https://autougc.ai` in layout, templates, tools, and sitemap. Approval and email code fall back to `https://autougc.com`. Two hosts. |
| Sitemap | `src/app/sitemap.xml/route.ts`. URLs: `/`, `/studio`, six template slugs, three tool slugs. `lastmod` is the date of the request, so every fetch looks freshly updated. |
| Robots | No `robots.ts`, no `robots.txt`. |
| JSON-LD | Template pages emit software app, FAQ, and breadcrumb objects from `src/lib/seo/schema.ts`. Tool pages emit software app and breadcrumb. |
| Static generation | `generateStaticParams` for template and tool slugs. Unknown slugs call `notFound()`. |
| Internal links | Template pages link to `/templates` and to `/studio` with hook query params. Blog cards do not link to article URLs. The only blog href found by search was `/tools`. |
| Redirects | `/radar` to `/contact`. No `redirects` in `next.config.ts`. |
| Indexable authenticated URLs | `/studio` is in the sitemap and is middleware-protected. `/dashboard` and `/onboarding` are not in the sitemap but have no `noindex`. |

Template catalog keys in `src/lib/seo/templatesData.ts`:

- `ecommerce-shopify`
- `b2b-saas`
- `skincare-beauty`
- `fitness-gym`
- `mobile-apps`
- `supplements-dtc`

Tool slugs in `src/app/tools/[slug]/page.tsx`:

- `tiktok-hook-generator`
- `instagram-reels-script-generator`
- `ugc-video-cost-calculator`

## Rendering and indexability

`/`, `/pricing`, `/templates`, `/tools`, `/blog`, and `/brands` are client components. Their copy is in the JavaScript bundle. Google can render JavaScript, but the HTML response is not the article. Template and tool detail pages are server components and are the only programmatic pages that are actually built for indexation.

`/blog` holds article objects in the client, including author names and statistics (“45,000 video ad impressions”, “78% immediate drop-off”). There is no `/blog/[slug]` route. Those claims are not backed by a cited dataset in the repo. Publishing them as if they were research is a trust problem for a future article URL.

Template pages state benchmark CTR and ROAS (`3.84%`, `3.4x`, and similar). Those numbers live in the catalog as constants. Nothing in the database computes them. They should not be presented as measured AutoUGC results.

## Duplicate and thin content

Six niche pages share one layout: hero, sample hook, framework tips, two FAQs, and a studio CTA. The niche name, sample script, and FAQ text change. That is a small catalog, not a thin-content factory yet. It becomes doorway pages if the same layout is multiplied by city, industry, and adjective without new evidence.

The tools are three interactive pages. If `ToolInteractive` only rearranges the same generator with a different title, the pages compete with each other and with `/studio`. The component was not fully read. Treat uniqueness of tool output as unverified.

Sitemap includes `/studio`, a product URL that asks users to sign in. That URL should be `noindex` and absent from the sitemap. Homepage canonical on the root layout can leak onto client pages that never set `alternates.canonical`. Authenticated and utility routes then declare the homepage as their canonical. That is a bug if Next merges layout metadata onto child routes, which is the documented App Router behavior.

Missing from the sitemap while they are public marketing or legal URLs: `/pricing`, `/templates`, `/tools`, `/blog`, `/brands`, `/contact`, `/privacy`, `/terms`, `/cookies`, `/retention`.

`changefreq` and `priority` are ignored by Google. They are harmless.

## Technical gaps

- No robots file to disallow `/api`, `/dashboard`, `/studio`, `/onboarding`, `/sign-in`, `/sign-up`, and `/settings`.
- No `noindex` on app shells, approve HTML, or health JSON. Approval GET returns HTML that could be indexed if linked.
- No hreflang. Copy is English only. `lang="en"` is set on `<html>`.
- No pagination. Not needed at six templates.
- Images: no OG image file was found under `public/`. Social previews will be text-only or empty.
- Fonts are loaded with `next/font` and also a preconnect to `fonts.googleapis.com` in the layout `<head>` while `next/font/google` already hosts the fonts. The extra preconnect does not serve a stylesheet in the snippet that was read. Minor.
- Core Web Vitals: not measured. Client-heavy homepage, Framer Motion, and Remotion on `/studio` are the likely LCP and INP risks. The studio route should not be an SEO landing page.
- Trailing slash and www versus apex are not configured. Pick one host and redirect the other at the edge. The app does not do it.

## Programmatic SEO as it stands

There is no keyword database, no page-generation pipeline, and no indexation control table. The system is a static map:

```
slug in TEMPLATES_CATALOG
  -> generateStaticParams
  -> generateMetadata from the record
  -> one React template
  -> sitemap keys
```

`Tool` pages duplicate that pattern with a second hard-coded map that the sitemap also hard-codes. The sitemap tool list can drift from `TOOLS_CONFIG` because they are separate arrays.

Internal linking is a breadcrumb and a parent index. There is no link from a template to related templates, no link from a tool to the matching template, and no HTML sitemap.

Freshness is fake: `lastmod` is generation time.

## What a serious programmatic set would need

Do not add thousands of URLs on this template. The current page does not have unique evidence per URL. A page is justified only when it has its own intent and its own facts.

Minimum design, not implemented here:

1. One query class per URL, such as “UGC ads for Shopify skincare brands”, not a permutation of synonyms.
2. A source row with unique examples: real anonymized script structure, constraints of that channel, and a worked cost example. No invented CTR.
3. Server-rendered HTML, one canonical, unique title and description, FAQ only when the questions differ.
4. Index only after a quality check: word count is not the check. The check is a distinct primary entity and at least one internal link from a hub that is not the sitemap.
5. Sitemap partitioned by type, with `lastmod` from the content record’s updated time.
6. `noindex` until the row is approved. A draft flag in data, not a hope that Google will ignore thin pages.
7. Robots disallow for the application.
8. Canonical host stored once, from `metadataBase`, not copied as `autougc.ai` and `autougc.com`.

## Opportunities that fit the product

- Server-render `/`, `/pricing`, `/templates`, and `/brands`.
- Add a real `/blog/[slug]` only for articles that are actually written, or remove the article cards.
- Keep the six niche pages, add `noindex` to `/studio`, and fix the sitemap.
- Use the product’s own structure (hook, body, CTA, voice, aspect ratio) as the unique module on each niche page, with a visible sample and a single CTA into onboarding rather than into a signed-in studio URL.
- Add FAQ schema only on pages whose FAQ text is visible, which the template page already aims to do.
- Add an OG image generated from the brand mark, one file, referenced by metadata.

## Risks if the catalog is scaled now

- Doorway pages with the same layout and swapped niche nouns.
- Contradictory performance numbers across templates.
- Sitemap advertising a login wall.
- Inherited homepage canonical on private routes.
- Two apex domains splitting signals.
