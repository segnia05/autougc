# Structured data inventory

Rendered JSON-LD must match the visible page. There is no rating, review count, or retired $49–$199 offer.

| Page | Types | Matches visible content |
| --- | --- | --- |
| `/` | Organization, WebSite, FAQPage | Name, description, and the ten questions in the FAQ |
| `/pricing` | Three Offers, BreadcrumbList | $149.99, $50, $30, and the breadcrumb |
| `/guides/text-on-a-reaction-clip` | HowTo, FAQPage, BreadcrumbList | The seven steps, three questions, and breadcrumb |
| `/library` | BreadcrumbList | Home / Library |
| `/library/{id}` | BreadcrumbList | Home / Library / clip title |

Not used:

- `AggregateRating` or `Review`
- `VideoObject` on clip pages
- `SoftwareApplication` on the old template and tool pages
- A site search action. Public search is not a stable indexable URL.

`tests/seoValidation.test.ts` checks that the homepage graph has no rating and that the pricing graph is 149.99, 50.00, and 30.00.
