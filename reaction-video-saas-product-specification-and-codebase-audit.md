# Reaction Video SaaS — Product Specification & Codebase Audit

## Role and objective

Act as a principal software architect, senior full-stack engineer, product analyst, database architect, security engineer, and technical researcher. Inspect the existing repository and research https://volumereel.com/ to produce an implementation-ready specification for this reaction-video SaaS.

**This is a research and documentation phase only. Do not modify application code, database schemas, environment files, dependencies, or production configuration. Do not begin implementation.**

Study the reference product for relevant public capabilities and user journeys, but do not assume every reference feature belongs in this project. The confirmed requirements below take priority. Do not copy its branding, proprietary code, or assets.

## 1. Expected technology stack

- Next.js
- TypeScript
- Tailwind CSS
- Neon.tech PostgreSQL
- Prisma ORM
- Clerk authentication
- Polar payments
- Cloudflare storage

Inspect the actual repository and report exact versions, architecture, routes, database configuration, integrations, deployment, and existing media-processing infrastructure. Preserve working technology. If the codebase differs from this expected stack, document the difference and recommend the least disruptive approach.

**Authentication boundary:** Clerk handles sign-up, sign-in, sessions, and identity. Do not build a separate authentication system. The application must still implement server-side authorization, ownership checks, admin roles, and entitlement checks.

## 2. Confirmed business model

These rules are authoritative. Do not silently change prices, access periods, or limits.

### Lifetime plan
- $149.99 one-time payment.
- Permanent access to the original launch library of 3,000+ reaction videos.
- 50 weekly downloads or direct publishing operations.
- Full Studio editing.
- Optional $30 one-time purchases of individual monthly content release packs.

Lifetime ownership never expires because of subscription billing logic.

### Monthly plan
- $50 per month.
- Access to a library of 1,500+ available reaction videos.
- Automatic access to newly released reaction videos while the subscription is active.
- 100 weekly downloads or direct publishing operations.
- Full Studio editing.

The 1,500+ figure describes the available library, not a download count. New content is expected to be added at approximately 200+ videos per week / 800 per month. These are operational targets, not hard-coded assumptions.

When canceled, access continues through the paid-through period if the provider confirms the subscription remains active until then. After entitlement expires, subscription-only content access ends.

### Lifetime content packs
- $30 per pack, one-time payment; never auto-renewing.
- Each pack represents a specific monthly release batch.
- Successful purchase permanently unlocks every video in that batch, even after the month ends.
- Skipped packs remain locked until purchased.
- Customers may purchase eligible packs later, subject to the approved pack availability policy.
- Buying a pack does not increase the 50/week allowance.
- Tie each purchase to the exact release batch.
- Prevent duplicate entitlements or duplicate charges from webhook retries.
- Lifetime customers do not automatically receive future packs.

### Weekly usage limits
| Plan | Weekly allowance |
|---|---:|
| Lifetime | 50 |
| Monthly | 100 |

Downloads and successful direct social publications share the same allowance. Browsing, opening previews, editing, and saving unfinished projects do not consume it.

If a user exports a finished video and subsequently publishes that same output, do not accidentally charge twice for the same output. Design a transactional, idempotent usage reservation and ledger. Define when usage is reserved, consumed, released, or refunded. Failed rendering or publishing must not permanently consume an allowance.

The weekly reset boundary and timezone are not yet confirmed. Identify this as an open decision; recommend a configurable, consistent policy rather than silently hard-coding a local timezone.

## 3. Functional requirements to research and specify

### Reaction video library
Users can browse, search, filter, preview, and select reaction videos to open in Studio. Support categories, emotions, tags, metadata, pagination, entitlement indicators, and locked-content handling. The system must support thousands of assets without loading every full video into the browser. Specify secure media delivery and efficient queries.

### Categories and metadata
Use admin-managed, flexible categories rather than hard-coded categories. Model primary category, emotions, tags, and optional descriptive metadata. Suggested initial categories:
- Funny & Comedy
- Surprise & Shock
- Confusion
- Anger & Frustration
- Sadness & Emotion
- Celebration
- Side-Eye & Judgment
- Thinking & Realization
- Animals
- Babies & Kids
- Celebrities & Public Figures
- Sports Reactions
- Romance
- Dramatic Reactions

These are suggestions, not immutable categories. Admins should create, edit, reorder, and deactivate categories. Specify many-to-many relationships where appropriate.

### Studio editor
Selecting a library video opens Studio with that source loaded. Users can:
- Add multiple independent text layers.
- Edit text and change font, size, weight, color, alignment, and style.
- Position and resize layers.
- Set start time and duration.
- Animate text.
- Add captions and caption animations.
- Configure caption appearance and timing.
- Preview the composition.
- Save and reopen editable projects.
- Render, download, and publish the final video.

The original reaction source must remain unchanged. Persist structured overlay/project instructions; the final render combines the original source with overlays. Specify a versioned project data model, timeline/layer representation, preview/render consistency, supported output formats and aspect ratios, persistence, validation, and failure behavior.

### Rendering and export
Inspect existing media infrastructure. Specify render-job creation, background processing, status/progress, failures, retries, output storage, secure retrieval, retention, cleanup, and quota settlement. Do not run lengthy rendering inside ordinary Next.js request handlers. Recommend a queue and worker architecture appropriate to the actual deployment. Evaluate FFmpeg or another renderer against the real editor requirements.

### Social connections and publishing
Initial platforms: TikTok and Instagram. Research current official publishing APIs, permissions, app review, account eligibility, media restrictions, and limitations. Do not promise unsupported capabilities.

Specify OAuth, callbacks, secure token storage, refresh/expiry, revocation, account selection, publishing jobs, upload/processing states, retries, idempotency, external post IDs, and platform-specific validation. Never expose tokens to client code. Downloads and publishing share the weekly allowance; exporting and publishing the same output must follow the shared-operation rule.

### Admin content management
Admins need a protected panel to:
1. Upload original reaction videos.
2. Upload or generate a two-second preview.
3. Assign category, emotion, and tags.
4. Enter title, description, and metadata.
5. Assign original launch library or release batch.
6. Save drafts and publish.
7. Edit metadata.
8. Archive/remove assets safely.

New content may be added daily or weekly. Investigate bulk upload, batch metadata editing, duplicate detection, validation, and scheduled publication. Admins manage release batches and review users, plans, purchases, content-pack ownership, usage, render jobs, publishing jobs, failures, and inventory. Protect sensitive data.

### Payments and entitlements
Polar handles:
- $149.99 lifetime one-time purchase.
- $50 recurring monthly subscription.
- $30 one-time content-pack purchase.

Separate payment records from entitlements. Specify signed webhook verification, event deduplication, idempotent processing, event logs, retry-safe state transitions, reconciliation, and failure recovery. Never grant entitlements from a client-side success redirect alone. Document refund, chargeback, cancellation, failed-renewal, and dispute behavior as policy decisions; do not invent a refund policy.

### User account and projects
Users can view current plan, payment/subscription status, content access, purchased packs, weekly allowance/reset, saved Studio projects, finished exports, connected accounts, and publishing history. Clerk remains the authentication authority; protected server operations must verify the Clerk identity and application authorization.

## 4. Data model and architecture

Inspect the existing Prisma schema first. Evaluate appropriate domain entities, which may include:
- Application user / Clerk identity mapping
- Admin roles and permissions
- Reaction video asset
- Category, emotion, tag, and join tables
- Release batch and batch-asset relationship
- Plan and entitlement configuration
- Lifetime purchase and subscription
- Payment transaction and webhook event
- Content-pack product and purchase
- User content entitlement
- Studio project and project layers
- Caption/animation configuration
- Render job and rendered output
- Usage reservation and usage ledger
- Connected social account and publishing job
- Audit event

Do not create redundant tables just because they appear in this candidate list. For each recommended entity, document purpose, fields, relationships, constraints, indexes, retention/deletion behavior, and authorization. Address duplicate purchases, duplicate entitlements, quota double-counting, unauthorized access, cross-user project access, subscription state, and webhook consistency. Use transactions for atomic multi-record operations.

## 5. Security, scalability, and operations

Specify server-side controls for Clerk identity, user ownership, admin roles, plan entitlements, release-pack ownership, subscription status, downloads, render jobs, and social accounts. Include validation, rate limiting, signed media access, secure file handling, secret management, and audit logs.

Review IDOR, privilege escalation, webhook forgery, token leakage, malicious uploads, replay attacks, and quota manipulation.

Design for thousands of videos, frequent releases, concurrent projects and renders, large uploads/downloads, multiple social accounts, efficient database queries, storage lifecycle management, monitoring, backups, disaster recovery, safe migrations, deployment, and operational alerts. Keep long-running media processing outside request handlers. Cache only where entitlement correctness and freshness remain safe.

## 6. Reference research rules

For https://volumereel.com/ and relevant public documentation, distinguish:
- Verified public functionality.
- Reasonable technical inference.
- Unknown or inaccessible functionality.

Never claim access to private APIs, internal architecture, proprietary algorithms, or unavailable features. For each potentially useful feature, explain what it does, the user problem it solves, whether this product needs it, and whether it is included, excluded, or undecided.

Do not automatically add Discover, developer APIs, group calls, prompt marketplaces, or unrelated features unless explicitly required or approved.

## 7. Explicit exclusions

- No Group Call.
- No UI/UX redesign.
- No custom authentication system.
- No unapproved VolumeReel features.
- No unnecessary technology-stack replacement.

Integrate functionality into the existing application and preserve its established design system.

## 8. Mandatory repository audit

Inspect:
- Project structure and Next.js routing/rendering.
- Existing pages/components.
- Server actions and API routes.
- Prisma schema and migrations.
- Clerk and Polar integrations.
- Cloudflare configuration.
- Upload/rendering code and workers/queues.
- Social integrations.
- Environment variables.
- Tests/scripts.
- Deployment configuration and documentation.

Identify working, partial, broken, missing, and reusable functionality; technical debt; security risks; and architectural conflicts. Do not assume a feature is absent because it is not visible on the homepage. Do not modify source code during this audit.

## 9. Required documentation deliverables

Create `docs/product-specification/` and produce:

1. `00-executive-summary.md` — Scope, confirmed decisions, risks, objectives.
2. `01-reference-product-research.md` — Verified reference research and relevance.
3. `02-existing-codebase-audit.md` — Existing implementation, reusable code, gaps, risks.
4. `03-product-requirements.md` — Functional requirements and acceptance criteria.
5. `04-user-journeys.md` — Lifetime, monthly, content-pack, Studio, download, publishing journeys.
6. `05-pricing-and-entitlements.md` — Prices, access rules, subscription lifecycle, weekly limits.
7. `06-reaction-video-library.md` — Library, search, filters, categories, metadata, access.
8. `07-studio-editor-specification.md` — Layers, captions, animations, preview, persistence.
9. `08-rendering-and-media-pipeline.md` — Upload, processing, rendering, storage, delivery, cleanup.
10. `09-social-publishing.md` — TikTok/Instagram research, API constraints, publishing lifecycle.
11. `10-admin-and-content-operations.md` — Roles, upload workflows, release batches, content management.
12. `11-database-and-data-model.md` — Prisma model, relationships, constraints, migrations.
13. `12-api-and-service-architecture.md` — Server operations, services, workers, queues, integrations.
14. `13-security-and-authorization.md` — Threat model, permissions, ownership, secure operations.
15. `14-testing-and-acceptance-criteria.md` — Unit, integration, E2E, security, performance tests.
16. `15-phased-implementation-roadmap.md` — Dependency-ordered phases and completion gates.
17. `16-open-decisions-and-assumptions.md` — Unresolved decisions and clearly labeled recommendations.

Each requirement must describe purpose, expected behavior, data/services, authorization, edge cases, acceptance criteria, and dependencies. Distinguish confirmed decisions from recommendations. Do not fabricate code, integrations, API capabilities, or test results.

## 10. Final audit report and stop condition

Report what you inspected, what works, what is incomplete, what must be built, major risks, unresolved decisions, implementation order, and paths to all documents.

**Stop after completing the audit and documentation. Do not implement features. Do not proceed automatically. Wait for explicit approval of the specification and roadmap.**
