# Phase 0 — Repository audit

Date: 2026-12-18. Scope: inspect only. No production SEO behavior was changed in this phase.

## Stack

- Next.js 16.4.3 App Router, React 19.3, TypeScript, Tailwind 4.
- `cacheComponents: true` in `next.config.ts`. There is no `metadataBase`.
- Package scripts: `dev`, `build`, `lint`, `typecheck`, `test` (a long `tsx` chain that includes `tests/seoValidation.test.ts`).
- Auth: Clerk middleware in `src/middleware.ts`.
- Canonical host hardcoded in robots and the XML sitemap as `https://autougc.ai`. This session did not verify DNS, hosting, or Search Console for that host.

## What Tikreels actually is

A reaction-clip library and a Studio for text placed on a clip. Lifetime is $149.99 once. Monthly is $50. A release pack is $30 and does not add weekly allowance. The stored week policy in `src/lib/billing/commercialPolicy.ts` is Monday 00:00 UTC. Refunds end future access and keep completed renders.

The skill text says the weekly reset is undefined. The code defines it. Follow the code.

The skill text mentions a 3,000+ launch library and a 1,500+ subscriber library, subject to the real catalog. This audit did not count published clips. Do not print those counts on indexable pages unless a query of published assets supports them.

## Rendering

The homepage is a server component. Catalog clips are loaded inside `Suspense` after `connection()`. Pricing, terms, and privacy are server-rendered. The library browser, Studio, blog index, and many older marketing pages are client components, so their primary copy is not in the first server HTML.

`/library/[id]` is a server page with `generateMetadata`. It can put a time-limited signed playback URL in the HTML. That URL is not a stable public video address.

## Discovery files

- `src/app/robots.ts` allows `/`, `/pricing`, `/library`, `/templates`, `/tools`, `/blog`, `/brands`, `/contact`, `/privacy`, `/terms`, `/cookies`, `/retention`.
- It disallows `/api/`, `/dashboard`, `/studio`, `/campaigns`, `/brand`, `/analytics`, `/onboarding`, `/settings`, `/sign-in`, `/sign-up`, `/sso-callback`, `/radar`, `/admin`.
- `/projects` is missing from both lists.
- `src/app/sitemap.xml/route.ts` lists the homepage, pricing, library, templates, tools, blog, brands, contact, privacy, terms, cookies, every template slug, and three tool slugs. It does not list published clip URLs. It has no `lastmod`.
- Middleware adds `X-Robots-Tag: noindex, nofollow` only on protected browser routes, `/api/`, and `/admin`.

## Structured data already in the repo

`src/lib/seo/schema.ts` `buildSoftwareAppJsonLd()` is rendered on template and tool pages. It names the product AutoUGC, prices an aggregate offer from $49 to $199, and includes an aggregate rating and review count. Those prices and ratings do not match the live memberships. The skill forbids fabricated ratings and prices. `tests/seoValidation.test.ts` currently requires that rating block to exist. This phase did not change the test or the schema.

## External tools

Search Console, Bing Webmaster Tools, analytics, and field Core Web Vitals were not available in this session. Nothing here is an indexation or ranking result.

## Phase result

PASS for the audit documents. BLOCKED for implementation until this phase is approved. Recommended next phase is the keyword and URL map, still without publishing new URLs.
