# QA and validation

Date: 2026-12-18. Local checks against `http://127.0.0.1:3000`. This is not a Search Console index report.

## Test

`npx tsx tests/seoValidation.test.ts` exited 0.

- Homepage JSON-LD has 10 FAQ answers and no rating.
- Pricing JSON-LD is 149.99, 50.00, and 30.00.

## HTML

| URL | Result |
| --- | --- |
| `/` | 200. Canonical `https://autougc.ai`. `index, follow`. FAQPage present. No rating. Center image `fetchpriority="high"`. |
| `/pricing` | 200. Canonical `https://autougc.ai/pricing`. BreadcrumbList present. No rating. |
| `/guides/text-on-a-reaction-clip` | 200. Own canonical. HowTo, FAQPage, and BreadcrumbList present. |
| `/library` | 200. `noindex` while no clip is published. Breadcrumb present. No signed video URL. |
| `/library/does-not-exist` | 404. |
| `/sitemap.xml` | 200. Home, pricing, contact, terms, privacy, cookies, and the guide. Library omitted while empty. |
| `/robots.txt` | Allows `/`. Disallows `/api/` only. |
| Share image | 200, `image/png`, after the image route was made public. |
| Icon | 200. |

## Not done because the data or the account does not exist

- Search Console and Bing submission.
- Field Core Web Vitals.
- An indexable library list. It turns on when a clip is published.
- Category, country, and comparison pages. The quality gate does not allow them.
