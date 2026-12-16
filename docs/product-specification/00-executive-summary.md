# 00 — Executive summary

Date: 11 December 2026. Research and documentation only. No application code was changed.

## Product

AutoUGC is a reaction-video SaaS. The operator uploads original reaction clips. A customer browses the library, opens a clip in Studio, adds text overlays, and either downloads the finished MP4 or publishes it to TikTok or Instagram. The original library file is never modified.

## Confirmed commercial rules

These numbers come from the approved product specification. They are **not** the prices or limits currently coded in the application.

| Offer | Price | Library | Weekly allowance |
|---|---:|---|---:|
| Lifetime | $149.99 once | Permanent access to the original launch library (target 3,000+ clips) | 50 downloads or publishes |
| Monthly | $50 per month | Available library (target 1,500+) plus new releases while the subscription is active | 100 downloads or publishes |
| Content pack | $30 once, per batch | Permanent unlock of that release batch for a Lifetime customer | Does not increase the weekly allowance |

Studio editing and previews do not consume the allowance. A finished output that is exported and later published counts as one allowance use, not two. A failed render or a failed publish must release a reservation.

The weekly reset timezone is **not confirmed**. See `16-open-decisions-and-assumptions.md`.

## What already exists

The repository is a Next.js 16.4.3 App Router application (React 19.3, TypeScript 5, Tailwind 4, Prisma 6.19-compatible client 6.4.1 declared, Clerk 7, Polar SDK, Cloudflare R2 through the AWS S3 SDK, Remotion 4.0.538). Neon PostgreSQL is the database.

Working pieces that the next implementation should keep:

- Clerk sign-in. Platform admin is an environment allowlist of Clerk user ids.
- A reaction catalog (`reaction_assets`) with categories, tags, licenses, admin upload of one MP4, publish rules, and signed playback of the original file.
- Studio at `/studio` for one text overlay: font, size, weight, italic, align, color, background, shadow, and drag position. Preview scale matches the Remotion composition.
- Export creates a render job, deducts one **monthly** credit, renders with Remotion, and refunds the credit if the MP4 check fails.
- Polar webhook classification that can grant a single library entitlement and must not grant access from the checkout return URL alone.
- TikTok and Instagram OAuth boundaries, encrypted tokens, and a schedule record. YouTube upload is explicitly unavailable.
- Workspace pages for Home, Exports, Analytics, Settings, and Pricing. Analytics does not pretend platform metrics have been synced.

## What the confirmed model still requires

- Replace Starter/Growth/Scale monthly credit packs ($49/20, $89/60, $199/180) with Lifetime and Monthly as specified.
- Split the library into launch-library access and subscription-library access, plus release batches and $30 pack ownership.
- Replace the monthly credit deduction with a weekly shared allowance ledger that is idempotent across export and publish of the same output.
- Multi-layer text, timing controls in the UI, captions, and text animation. The schema allows up to 20 text elements; the Studio UI currently writes one.
- A two-second preview file. Playback today signs the original MP4.
- A render worker outside the Next.js request process. The queue currently runs inside the web process.
- Official publishing that only reports success when the platform returns a real post id, plus URL-ownership requirements for TikTok pull-from-URL.

## Objectives for the implementation phase

1. Entitlements and the weekly ledger are correct before more catalog content is uploaded.
2. Library queries stay paginated and never send storage keys or full files to the catalog list.
3. Preview and export use the same project document.
4. Publishing and download share one allowance reservation per finished output.

## Highest risks

- Shipping the current $49/$89/$199 plans would contradict the approved $149.99 / $50 / $30 model.
- A monthly credit charged at export, plus a second charge at publish, would violate the shared-allowance rule. The inverse bug, charging nothing for publish after a free export, is also wrong once the weekly allowance exists.
- TikTok `PULL_FROM_URL` fails unless the file host is verified and the URL does not redirect. Current renders are not guaranteed to meet that rule.
- In-process rendering dies if the web process restarts, and a job left in `rendering` can block a new export.
