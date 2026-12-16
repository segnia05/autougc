# Performance and scalability

No load test was run. No Lighthouse run. No production metrics exist in this repo beyond in-process counters that reset when the process exits. Nothing here is a capacity number.

## How the process spends time

| Work | Where | What happens under load |
| --- | --- | --- |
| HTML and client JS | Client pages for `/`, pricing, dashboard, studio | The server sends the shell. The browser does the work. Studio also loads Remotion player. Bundle size was not measured. |
| Scrape | `fetch` up to 8 seconds plus Cheerio plus Gemini plus Microlink (10 second timeout) plus image download | One request can hold a serverless or Node worker for tens of seconds. The route is public and rate limited only in memory. |
| Render | Child process `renderUgcCli.mjs`, default 90 frames in `renderEngine.ts` | CPU and disk on the web node. Kubernetes memory limit in the manifest is 1024Mi and the root filesystem is read-only. A real Remotion render will not fit that shape. |
| Dispatch | Up to 25 posts per call, each may call TikTok or Meta | The HTTP request waits for all of them. No separate worker. |
| Analytics GET | Several queries plus writes | A page view becomes a transaction. Concurrent dashboard loads can stamp the same posts. |
| Prisma | One `PrismaClient` per Node process | Fine for a long-running server. Neon pooler is assumed by comments and `DATABASE_URL` docs. The client is not the Neon serverless driver. `@neondatabase/serverless` is not a dependency. |

## Caching

`cacheManager` and the rate limiter are `Map`s inside one process. They do not reduce database load across three replicas. Auth context is cached 30 seconds, which can serve stale credits after a deduction on another replica.

Next.js fetch cache is unused. Public pages that are client components get no server HTML cache of their body copy.

Screenshot files cache for 24 hours on local disk. That disk is per pod and is incompatible with `readOnlyRootFilesystem: true`.

## Database

Hot queries that have indexes: videos by org and status, posts by org and schedule, posts by status and schedule, credits by org and time, members by org and user.

Missing or weak:

- Analytics and vault list endpoints can `findMany` posts and videos without a small `take` on some paths. Export is unbounded.
- `deductCredit` is a read then a write. Contention on one subscription row serializes on that row anyway. The bug is correctness, and under contention the second transaction may still overspend.
- Demo seeding adds writes to read traffic. That dominates any index tuning.
- `IdempotencyKey` grows forever. No purge.

N+1: analytics updates posts in a loop of `update` calls, and the publisher updates videos one by one. At 25 posts this is acceptable. It is not a batch design.

`Project.createdByUser` has no `onDelete` and no extra index beyond the foreign key Prisma creates for the relation. PostgreSQL indexes foreign keys that Prisma declares as relations. The schema’s explicit `@@index` covers the main list filters that were identified.

## Client weight

Dependencies that land in client graphs when imported: `framer-motion`, `lucide-react`, `@remotion/player`, Clerk. The homepage imports Framer Motion only if the page file imports it. The page is a client component; its import list was not fully enumerated. Remotion on `/studio` is the largest likely cost.

Images: `next/image` is not the pattern in the files that were sampled. There are almost no binary assets in `public/`. Missing `/videos/creator-sarah.mp4` means the player requests a 404 and the fallback is broken, which is a functional issue more than a performance one.

Fonts: four families from `next/font`. That is reasonable. The extra Google Fonts preconnect is unused overhead.

## Background work and concurrency

The in-memory queue’s `tick` runs jobs on the event loop. A render spawn is async, but the queue state is local. Two replicas mean two queues. A 202 response’s `pollUrl` is sticky only if the load balancer pins the cookie. The Kubernetes service manifest was not read in full. Nothing in the app sets a session affinity cookie for jobs.

`jobQueue` has no dead letter that survives a crash. Retries exist inside the class (max 3 in the enqueue default). A restart drops them.

Redis is in Compose and in the secret template. No application import uses it. Adding replicas does not add a queue.

The publisher’s claim is safe across replicas. The cron trigger is not horizontal by itself: if two crons run, the claim prevents double publish. If no cron runs, nothing publishes. Both are operational facts.

## External bottlenecks

- Gemini latency and quota on scrape and script routes.
- Microlink rate limits and their availability.
- TikTok and Meta publish quotas. The code does not read `dailyPostLimit` in the publisher loop that was read. The column exists on `SocialAccount` and is not enforced there.
- Stripe, Polar, and Paddle availability. Checkout waits on the provider.
- Remotion Lambda is configured in `lambdaConfig.ts` and not used by the render route. Local render will not scale past one CPU-heavy node.

## Memory and disk

- Rate-limit maps and job maps grow with cardinality. The rate limiter sweeps every five minutes. The job map does not show an eviction policy in the first 110 lines. Completed jobs can remain for the life of the process. Unverified past line 110; treat retention as “no durable bound was seen”.
- Renders and screenshots write under `public/`. On a container, that disk is ephemeral. The gitignore excludes those files. A deploy loses them. `videoUrl` paths like `/renders/<id>.mp4` then 404.
- S3 upload exists in `mediaStorage.ts` and is not what `renderEngine.ts` calls. The render path and the storage path are disconnected.

## Rate limits and abuse

In-memory limits do not protect a multi-instance deployment. Scrape and script generation are the expensive public routes. An attacker who rotates `x-forwarded-for` gets a new bucket.

## What would break first

1. Render CPU and disk on the web pod, or an immediate crash if the filesystem is read-only.
2. Scrape and Gemini fan-out from the public route.
3. Lost jobs and 404 videos after a restart or a second replica.
4. Database connection count if many Node processes each hold a Prisma pool against a small Neon compute. Pool size is the Prisma default. Not tuned in `src/db/client.ts`.
5. Analytics write amplification if the dashboard is polled.

## What not to do yet

Do not introduce Kubernetes plus Redis plus Lambda until the render path is a single durable job and the auth bugs are fixed. A second replica today makes renders and rate limits less correct, not more scalable. Measure after the queue is real. This document does not claim a user count the system can hold.
