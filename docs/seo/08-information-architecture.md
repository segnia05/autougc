# Information architecture

Date: 2026-12-18. This matches the routes that exist. It does not add a new URL family.

## Public and indexable

These pages are allowed in `robots.txt`, have their own canonical on `https://autougc.ai`, and are in the sitemap.

| URL | Job | Links from |
| --- | --- | --- |
| `/` | What Tikreels is, Studio, prices, questions | Header, logo |
| `/pricing` | Lifetime $149.99, Monthly $50, pack $30, weekly allowance | Header Pricing, footer Membership, guide |
| `/guides/text-on-a-reaction-clip` | The only how-to: text on a reaction clip | Homepage Studio section, footer |
| `/contact` | Send a message | Footer |
| `/terms` | What a clip allows | Footer, guide |
| `/privacy` | What the account stores | Footer |
| `/cookies` | Cookie choices | Footer |

`/library` joins this set only while at least one clip is published. While the list is empty it is `noindex` and omitted from the sitemap. Each published clip is `/library/{id}` under the same rule. Anonymous HTML for a clip does not include a video file URL.

## Public and not indexable

`/sign-in`, `/sign-up`, `/blog`, `/templates`, `/templates/{slug}`, `/tools`, `/tools/{slug}`, `/brands`, and `/retention` return `noindex`. They stay reachable. They are not in the sitemap.

## Private

`/studio`, `/dashboard`, `/projects`, `/settings`, `/campaigns`, `/analytics`, `/onboarding`, `/admin`, and `/api/` require a session or are API routes. Unsigned visits to `/projects` redirect to sign-in with `noindex`. `noindex` is not the lock.

## One URL per intent

The homepage introduces the product. `/library` is the catalog. `/pricing` is the price. `/terms` is the rights. The guide is the how-to. There is no second library URL, no `/license`, and no country or category URL.
