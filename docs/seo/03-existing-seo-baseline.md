# Phase 0 — Existing SEO baseline

Checked by reading the repository on 2026-12-18. Local pages were not recrawled as a search engine. No webmaster account was opened.

## What is already in place

- `src/app/robots.ts` and `src/app/sitemap.xml/route.ts` exist and name `https://autougc.ai`.
- Middleware sends `X-Robots-Tag: noindex, nofollow` on protected app routes, API routes, and `/admin`.
- Admin pages also set `robots: { index: false, follow: false }`.
- Homepage and pricing have unique titles and descriptions that match the reaction product and the real prices.
- Terms and privacy were rewritten to the same product facts: allowance, Monday 00:00 UTC reset, refund behavior, and no YouTube posting from Tikreels.
- Clip pages can set a title from the published asset title.
- Security headers, including HSTS, are set in `next.config.ts`.

## What is not in place

- No `metadataBase`, no default canonical, no Open Graph image.
- No JSON-LD on the homepage or pricing page.
- The only shared JSON-LD builder still describes AutoUGC, retired prices, and a rating.
- The sitemap advertises legacy template and tool URLs.
- Individual published clips are not in the sitemap.
- Blog articles are hardcoded in a client component and have no per-article routes in the sitemap.
- No hreflang. English only. Do not add locale URLs.
- No IndexNow, no Search Console verification file found in this pass.
- `tests/seoValidation.test.ts` was not executed in this phase. Reading it shows it would pass the fabricated rating, which is the opposite of the skill rule.

## Product conflicts to keep out of public copy

- Do not claim the library already contains 3,000 or 1,500 clips.
- Do not claim a 4.9 rating or 248 reviews.
- Do not claim $49, $89, or $199 plans.
- Do not claim voice generation, YouTube posting, or a 15-second render.
- Do not claim a 14-day guarantee or a 99.9% SLA. Those were removed from the terms page.

## Measurement baseline

Impressions, clicks, indexed URL counts, and Core Web Vitals field data: unknown. They stay unknown until Search Console or an analytics export is supplied.
