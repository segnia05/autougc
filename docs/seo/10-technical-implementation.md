# Technical implementation

Date: 2026-12-18. This changes discovery signals. It does not submit the site to a search engine and it does not prove indexation.

## Indexable URLs

The sitemap now lists only:

- `https://autougc.ai/`
- `https://autougc.ai/pricing`
- `https://autougc.ai/contact`
- `https://autougc.ai/terms`
- `https://autougc.ai/privacy`
- `https://autougc.ai/cookies`

`robots.txt` allows `/` and disallows only `/api/`. Private and legacy HTML pages stay crawlable so their `noindex` tag can be read. `noindex` is not the access control. Studio, projects, dashboard, and admin still require a Clerk session.

## Metadata

`metadataBase` is `https://autougc.ai` unless `NEXT_PUBLIC_APP_URL` is an https host that is not the example placeholder. Each indexable page has its own title, description, canonical, and Open Graph title, description, and URL. The homepage canonical is the origin. Pricing canonical is `/pricing`, not the homepage. There is no Open Graph image yet because the repo has no dedicated share image.

## Structured data

Homepage JSON-LD is Organization, WebSite, and FAQPage. The FAQ answers are the same ten answers rendered in the page. Pricing JSON-LD is three offers: $149.99, $50.00, and $30.00. The old SoftwareApplication graph with a $49–$199 range and a 4.9 rating is no longer rendered.

## Noindex

Sign-in, the library browser, clip pages, templates, tools, blog, brands, and retention send `noindex`. Clip pages stay out of the sitemap because playback uses an expiring signed URL. Projects redirect unsigned visitors to sign-in with `X-Robots-Tag: noindex, nofollow`.

## Checks

`npx tsx tests/seoValidation.test.ts` passed. It asserts ten FAQ entities, no rating, and the three live prices.

Local HTML on 2026-12-18:

- `/` 200, canonical `https://autougc.ai`, `index, follow`, FAQPage present, no `aggregateRating`.
- `/pricing` 200, canonical `https://autougc.ai/pricing`.
- `/sitemap.xml` contains the six URLs above and no template or tool URLs.
- `/robots.txt` allows `/` and disallows `/api/`.
- `/sign-in`, `/library`, and `/templates/b2b-saas` return `noindex, nofollow` and no rating.
- `/projects` returns 307 to sign-in with `X-Robots-Tag: noindex, nofollow`.

Search Console and Bing were not used.
