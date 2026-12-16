# Next.js architecture

Framework: Next.js 16.4.3 (`package.json` exact, lockfile `16.4.3`) with the App Router. React 19.3.0. The root `AGENTS.md` warns that this Next.js version may differ from older training data. Conclusions below come from this repo’s config and source, not from a production `next build`.

## Routing

All routes are App Router files under `src/app`. There is no `pages/` directory.

Dynamic routes:

- `sign-in/[[...sign-in]]` and `sign-up/[[...sign-up]]` — Clerk catch-all.
- `templates/[slug]` — `generateStaticParams` from `TEMPLATES_CATALOG` (six slugs). `params` is a `Promise`, which matches the async params API used in this tree.
- `tools/[slug]` — three static slugs defined in the page file.
- `social/connect/[platform]` and `social/callback/[platform]`.

`src/app/radar/page.tsx` is a server component that calls `redirect("/contact")`.

There is no route group `(marketing)` or `(app)`. Marketing pages and the product shell are siblings. Product pages each compose `AppShell` themselves. There is no nested `dashboard/layout.tsx`.

## Layout hierarchy

`src/app/layout.tsx` is the only layout file found.

It loads Newsreader, Plus Jakarta Sans, Inter, and Geist Mono via `next/font/google` with `display: "swap"`, sets `metadataBase` to `https://autougc.ai`, and wraps children in `ClerkProvider`, `SentryErrorBoundary`, and `PostHogProvider` inside `Suspense`.

A skip link points at `#main-content`. Individual pages must render that id. It was not verified on every page.

`error.tsx` and `global-error.tsx` exist and are client components. `not-found.tsx` exists.

## Server and client boundaries

Almost every product and marketing screen starts with `"use client"`: home, pricing, blog, brands, tools index, templates index, contact, onboarding, dashboard, campaigns, studio, brand, analytics, settings.

Server components that were confirmed: root layout, `templates/[slug]`, `tools/[slug]`, `radar` redirect, and the route handlers. Legal pages (`privacy`, `terms`, `cookies`, `retention`) are not in the `"use client"` search list, so they are server components unless a child forces the client boundary.

Consequences:

- The homepage and pricing page ship their content through the client bundle. Crawlers that execute JavaScript can still see it; the HTML shell is thinner than a server-rendered page.
- Data loading is `useEffect` + `fetch`. There is no server-side `fetch` cache, no `revalidateTag`, and no React `cache()` usage found in `src`.
- Studio imports Remotion player pieces on the client path. That pulls a large client graph into `/studio`. Bundle size was not measured.

## `next.config.ts`

```
cacheComponents: true
partialPrefetching: true
turbopack.rules for *.css -> @tailwindcss/turbopack
headers: nosniff, SAMEORIGIN, strict-origin-when-cross-origin, Permissions-Policy camera/mic/geo disabled
```

Not configured:

- `output: "standalone"` — the Dockerfile copies `.next/standalone` anyway.
- `images` remote patterns. `next/image` usage was not the dominant pattern; many UI images are CSS or missing `/public` files.
- redirects, rewrites, or a Content-Security-Policy.
- `poweredByHeader` disable was not set in the file that was read.

`cacheComponents` and `partialPrefetching` are present as config flags. This investigation did not run `next build`, so whether this Next 16.4.3 build accepts them is unverified. Typecheck (`tsc --noEmit`) passed and does not typecheck `next.config.ts` as part of the app graph in a way that failed.

## Middleware

`src/middleware.ts` uses `clerkMiddleware`. Matcher skips Next internals and common static extensions, and always includes `/api` and `/trpc`. There are no tRPC routes.

Public matchers include the marketing pages and a wide API set: scrape, onboarding, workspace, social, campaigns, analytics, videos, audio synthesize, script generate, render status, billing plans, contact, webhooks, health, metrics, and `/api/auth`.

Protected browser matchers: `/onboarding`, `/dashboard`, `/campaigns`, `/studio`, `/brand`, `/radar`, `/analytics`, `/settings`.

Behavior is documented in the auth document. Middleware also sets `x-request-id`, `traceparent`, and copies Clerk `userId` / `orgId` onto the request. It increments a Prometheus counter with status label `200` before the response exists.

## API handlers

Handlers are standard `export async function GET|POST|PATCH|DELETE`. Validation, when present, uses Zod. Several handlers (`onboarding/complete`, `campaigns/approve` POST, `devops/rollback`) read `request.json()` without a schema.

Response shapes vary: `{ success, data, error }`, `{ error }`, `{ success: false, error: "CODE", message }`, and raw HTML from the approval GET. The project standard envelope is not enforced.

## Caching and revalidation

| Layer | Behavior |
| --- | --- |
| Next data cache | No `revalidate` exports or `unstable_cache` usage found. |
| Sitemap | `Cache-Control: public, max-age=86400`. |
| Auth context | `cacheManager.getOrSet` for 30 seconds, keyed by user and org. A role or credit change can be stale for 30 seconds in that process. |
| Rate limit and jobs | Process memory. |
| Screenshot files | 24 hour file mtime check in `public/uploads/screenshots`. |
| Client | No HTTP cache policy on JSON APIs except health (`no-store`) and metrics (`no-store`). Browser `fetch` defaults apply. |

`cacheComponents: true` may change how Next caches component output. Because product pages are client components, that flag does not server-render their data.

## Rendering and streaming

Root layout wraps PostHog in `Suspense` with `fallback={null}`. No `loading.tsx` files were found. Streaming is the default App Router behavior for server pages. The template and tool slug pages are async server components and can stream. Client pages show their own spinners or nothing until effects finish.

## Metadata

Root metadata is static. Template and tool slug pages implement `generateMetadata` with canonical URLs on `https://autougc.ai`. Other client pages inherit the root title and description, including `/studio` and `/dashboard`. Those authenticated URLs are also listed or linkable without `noindex`.

## Security headers

Set globally: `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`.

Missing from config: `Content-Security-Policy`, `Strict-Transport-Security`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`.

## Incorrect client rendering and duplicated server logic

Verified issues:

- Marketing pages that should be indexable (`/`, `/pricing`, `/blog`, `/templates`, `/brands`) are client components.
- Read handlers duplicate “if empty, insert demo rows” instead of sharing one repository.
- Organization lookup `findFirst({ orderBy: { createdAt: "desc" } })` is copied across analytics, videos, accounts, schedule, and workspace routes.
- Stripe plan definitions, credit allowances, and checkout mock allowances are three copies.
- `getSession()` cookie auth and Clerk `getAuthContext` are two session systems. The UI uses Clerk.

## Server-only modules

No `import "server-only"` markers were found. Libraries that use `fs`, `child_process`, Prisma, and `node:crypto` will break if a client component imports them. Current client imports that were observed stay in the component layer and call HTTP. That boundary is by convention, not by the compiler package.
