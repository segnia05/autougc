# Phase 0 — Technical issue register

Status after the later implementation, 2026-12-18:

| ID | Status |
| --- | --- |
| SEO-01 | Closed. The rating and the $49–$199 offer are not rendered. |
| SEO-02 | Closed. Legacy template, tool, blog, and brands URLs are `noindex` and out of the sitemap. |
| SEO-03 | Closed for the indexable pages. Canonical host is `https://autougc.ai`. |
| SEO-04 | Closed. Signed-out `/library` is server-rendered. It is `noindex` only while no clip is published. |
| SEO-05 | Closed for anonymous HTML. A signed video URL is rendered only for an entitled account. |
| SEO-06 | Closed. Sign-in is crawlable and `noindex`. `/projects` redirects to sign-in with `noindex`. |
| SEO-07 | Closed for home, pricing, contact, terms, privacy, cookies, the guide, and the library. |
| SEO-08 | Closed. The keywords list is gone. Sign-in says Tikreels. |
| SEO-09 | Closed. The sitemap has no priority or changefreq. |
| SEO-10 | Closed. Public copy uses Monday 00:00 UTC. |

Search Console is still not connected. That is a measurement gap, not an indexing claim.

Severity is about search eligibility and accuracy, not a promise of ranking impact. None of these were changed in this phase.

| ID | Severity | Issue | Evidence | Recommended action | Owner |
| --- | --- | --- | --- | --- | --- |
| SEO-01 | High | Template and tool pages emit SoftwareApplication schema with a $49–$199 aggregate offer, a 4.9 rating, and a review count. Live prices are Lifetime $149.99 and Monthly $50. | `src/lib/seo/schema.ts`; used by `src/app/templates/[slug]/page.tsx` and `src/app/tools/[slug]/page.tsx`. `tests/seoValidation.test.ts` requires the rating. | Remove the rating and replace offers with the real plans, or stop rendering this graph, before those URLs stay in the sitemap. Update the test to expect the real facts. | SEO plus billing |
| SEO-02 | High | Sitemap includes legacy template, tool, blog, and brands URLs that describe the old ad product. | `src/app/sitemap.xml/route.ts` | Remove them from the sitemap and noindex them, or replace the pages with reaction-library content that passes the quality gate. Do not add more of these URLs. | SEO |
| SEO-03 | High | No `metadataBase`. Canonicals that do exist are hardcoded to `https://autougc.ai`. Root metadata has no canonical or Open Graph URL. | `src/app/layout.tsx`, `src/app/robots.ts`, sitemap route | Confirm the production host, set `metadataBase`, and give each indexable page one absolute canonical that matches the sitemap. | SEO |
| SEO-04 | Medium | `/library` is in the sitemap and allowed, but the browser is a client component with no page metadata. The root title is reused. | `src/app/library/page.tsx` | Do not treat the signed-in browser as the public catalog URL until it has server-rendered, unique, crawlable content. | Product plus SEO |
| SEO-05 | Medium | Published clip pages are public and server-rendered, but they are absent from the sitemap and can embed an expiring signed video URL. | `src/app/library/[id]/page.tsx` | Decide an index policy. If a clip is public, give it a stable canonical and do not put a signed storage URL in indexable HTML. | Catalog |
| SEO-06 | Medium | `robots.txt` disallows `/sign-in` and `/sign-up` instead of letting crawlers see a noindex directive. `/projects` is in neither list. | `src/app/robots.ts`, `src/middleware.ts` | Allow those URLs to be crawled and send noindex. Add `/projects` to the private set. Disallow is not access control. | Auth plus SEO |
| SEO-07 | Medium | Homepage, pricing, contact, and legal pages lack canonical, robots, and Open Graph fields. Contact is a client page and inherits the homepage title. | `src/app/page.tsx`, `src/app/pricing/page.tsx`, `src/app/contact/page.tsx` | Add unique metadata on the server for every indexable URL. | SEO |
| SEO-08 | Low | Root metadata includes a keywords list. Titles on sign-in still say AutoUGC. | `src/app/layout.tsx`, sign-in page | Drop the keywords meta. Use Tikreels on auth titles. Auth pages stay noindex. | SEO |
| SEO-09 | Low | Sitemap `changefreq` and `priority` are decorative. There is no `lastmod`. | sitemap route | Omit priority and changefreq. Add lastmod only when a real content date exists. | SEO |
| SEO-10 | Info | The skill file says the weekly reset is undefined. The code stores Monday 00:00 UTC. | `src/lib/billing/commercialPolicy.ts` | Use the stored policy in any public copy. | Product |

Search Console and Bing were not connected, so no index coverage row exists yet.
