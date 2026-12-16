# Production Design System and Engineering Readiness

## UX, Architecture, Reliability, Security, Scale, Operations and Launch Standards

**Document purpose:** This companion document defines how the product
should look, behave, scale, and operate in production. It is intended
for an AI coding agent modifying an existing application.

**Primary instruction:** Inspect the existing UI and design system
first. Reuse existing components and tokens where they are sound. Do not
replace the whole interface with a generic dashboard template. Build a
consistent, polished product with a clear editing workflow.

------------------------------------------------------------------------

# 1. Product design principles

The product should feel like a focused creative tool, not a collection
of unrelated SaaS screens.

Design priorities: 1. Make finding a reaction clip fast. 2. Make the
path from selected clip to edited export obvious. 3. Keep the editor
visually focused on the video. 4. Keep complex controls discoverable
without overwhelming new users. 5. Make rendering, billing, publishing
and approval states transparent. 6. Use real user data and real system
states; never fake progress or analytics. 7. Maintain a consistent
design language across marketing pages and the app. 8. Optimize desktop
editing first, while keeping browsing and management usable on mobile.

## 1.1 Visual direction

Use a modern, professional creative-software aesthetic: - Neutral base
surfaces. - Strong typography hierarchy. - Clear spacing and
alignment. - Restrained accent color from the existing brand. -
Consistent border, radius, shadow and focus treatments. - High-contrast
text and controls. - Minimal decorative gradients. - No excessive
glassmorphism, neon effects, or distracting animation. - Use motion only
to communicate state or provide editing feedback.

Do not invent a new logo or brand palette if the repository already
contains approved brand assets. Inspect and reuse the current brand.

## 1.2 Design tokens

Centralize tokens using the existing styling system (CSS variables,
Tailwind theme, or equivalent).

Define semantic tokens for: - Background. - Surface and elevated
surface. - Primary and secondary text. - Muted text. - Border and subtle
border. - Primary action. - Secondary action. - Success, warning, danger
and informational states. - Focus ring. - Overlay/backdrop. - Timeline
track and playhead colors.

Define consistent: - Spacing scale. - Typography scale. - Border
radii. - Shadows. - Control heights. - Icon sizes. - Breakpoints.

Avoid one-off arbitrary values where a token exists. Preserve
accessibility contrast in light/dark themes if both are supported.

------------------------------------------------------------------------

# 2. Information architecture

Recommended main navigation:

## Public website

-   Home.
-   Reaction Library / Explore.
-   Templates.
-   Tools.
-   Pricing.
-   Journal.
-   Contact.
-   Sign in / Get started.

## Authenticated workspace

-   Overview.
-   Reaction Library.
-   Studio.
-   Campaigns.
-   Calendar.
-   Analytics.
-   Brand.
-   Connected Accounts.
-   Billing / Plans.
-   Workspace Settings.

## Admin area

-   Asset Library.
-   Ingestion Jobs.
-   License Review.
-   Categories and Tags.
-   Render Jobs.
-   Publishing Jobs.
-   Payments/Entitlements.
-   Users and Workspaces.
-   System Health.

Do not expose admin navigation to ordinary users. Enforce admin
authorization on the server.

------------------------------------------------------------------------

# 3. Public website design

## 3.1 Homepage

The homepage should explain the product in a few seconds: - A library of
ready-to-use reaction footage. - A simple editor to add text and
customize clips. - AI-assisted product ad creation. - Export and
optional social publishing.

Recommended sections: 1. Hero with clear product promise and primary
CTA. 2. Short product demonstration or interactive preview. 3. Reaction
library preview grid. 4. Three-step workflow: choose, customize, export.
5. Studio editing feature demonstration. 6. AI advertising workflow. 7.
Publishing/scheduling capability, only to the extent currently live. 8.
Pricing summary. 9. FAQ. 10. Final CTA.

Never advertise a feature as available if it is still gated behind
missing credentials or unapproved provider access. Use accurate wording
such as "connect supported accounts" only when the integration is
genuinely available.

## 3.2 Library landing and catalog

Public visitors may browse safe previews. Clearly explain what a
one-time purchase unlocks.

Catalog UI: - Search bar with clear search affordance. - Category chips
or filter panel. - Sort selector. - Responsive card grid. -
Thumbnail/poster. - Short title and useful metadata. - Preview
interaction. - Locked/unlocked indicator where relevant. - Clear CTA for
purchase or opening in Studio.

Avoid autoplaying every card. A card should not download the full
original video merely to show a preview.

## 3.3 Pricing page

Separate: - One-time reaction-library purchase. - Recurring Studio
subscriptions.

Clearly display: - Exact current price. - What is included. - What is
not included. - Credit allowance. - Renewal frequency. - Cancellation
behavior. - Whether library access persists after subscription
cancellation. - Whether future library additions are included. - Refund
policy and relevant terms.

Do not invent prices or quantities. Read configured products from the
actual billing configuration or maintain one source of truth.

------------------------------------------------------------------------

# 4. Authenticated application shell

Use a stable application shell: - Sidebar navigation on desktop. -
Collapsible sidebar where appropriate. - Top bar with workspace selector
if multi-workspace is supported. - Account menu. - Credit balance and
plan indicator. - Main content area with consistent max width and
spacing. - Mobile navigation that does not obscure critical actions.

The credit balance should come from the server's authoritative
ledger/balance calculation. Never display a hardcoded balance.

Provide: - Active navigation state. - Breadcrumbs for deep pages. - Page
titles and concise context. - Loading skeletons. - Empty states with
useful next actions. - Error states with retry or support guidance. -
Toasts for short-lived feedback. - Persistent banners for important
account/provider issues.

------------------------------------------------------------------------

# 5. Reaction library UX

## 5.1 Catalog card

Each card should show: - Poster image. - Clip title or short label. -
Duration. - Category/tags where useful. - Preview affordance. -
Lock/unlock status. - Favorite action.

Use stable card dimensions to reduce layout shift. Load poster images
lazily. Do not render thousands of DOM nodes at once.

## 5.2 Preview behavior

-   Preview plays only after user interaction or a deliberate hover
    behavior supported by the design.
-   Pause when the card leaves the active viewport.
-   Keep audio muted in grid previews.
-   Provide an accessible play/pause control.
-   Use preview renditions, not original source files.
-   Show a loading state while the preview initializes.
-   Handle unsupported media and network errors.

## 5.3 Search and filtering

-   Search should be debounced.
-   Filters should be reflected in URL query parameters when useful so
    users can share/bookmark results.
-   Preserve filter state when opening a clip and returning to the
    catalog.
-   Show selected filter chips and a clear-all action.
-   Provide useful no-results messaging.
-   Use server-side filtering and pagination for large catalogs.

## 5.4 Favorites and collections

Favorites should be user/workspace-scoped. Prevent duplicate favorites
with a database uniqueness constraint. If collections are implemented,
define whether they are private to the user or shared with the
workspace.

------------------------------------------------------------------------

# 6. Studio UX and interaction design

The Studio is the core product experience. It must receive the greatest
design and QA attention.

## 6.1 Desktop editor layout

Recommended layout: - **Top toolbar:** back to projects, project name,
save state, undo, redo, preview, export. - **Left asset panel:** library
clips, uploads, brand assets, text, templates, audio. - **Center
stage:** 9:16 canvas preview with safe-area guides. - **Right
inspector:** selected element properties. - **Bottom timeline:**
tracks/layers, playhead, duration, trim controls.

The canvas should remain the visual focus. Side panels should be
resizable only if the existing architecture can support it reliably.

## 6.2 Reaction editor first-run experience

When a user selects a reaction clip: 1. Open Studio with the source clip
already loaded. 2. Show the clip in the canvas. 3. Provide a clear "Add
text" action. 4. Offer a small set of professionally designed text
styles. 5. Allow direct canvas positioning where feasible. 6. Allow
timing controls for each text layer. 7. Provide preview playback. 8.
Show export requirements and credit cost before rendering.

Do not force the user through AI brand setup to edit a reaction clip.

## 6.3 Canvas behavior

-   Maintain a consistent aspect ratio.
-   Scale the preview without changing project coordinates.
-   Show safe areas for important text.
-   Support selection outlines and resize handles.
-   Keep text within configurable safe bounds by default.
-   Allow users to move elements using pointer and keyboard where
    practical.
-   Provide numeric position/size controls for precision.
-   Ensure the canvas preview matches the rendered output.
-   Do not let selection handles appear in the exported video.

## 6.4 Timeline

The initial timeline should support: - Video source track. -
Text/overlay tracks. - Optional image and audio tracks. - Start/end
positions. - Playhead and current time. - Trim handles. - Element
selection. - Dragging to reposition timing. - Zoom in/out or
fit-to-project. - Track visibility/mute where relevant.

Do not implement a complicated professional editing timeline before the
basic editing model is stable. The first release should make text
overlays and timing easy and reliable.

## 6.5 Undo/redo

Use a predictable command/history model for editor operations. Avoid
storing an unbounded full project snapshot on every pointer movement.
Group continuous drag/resize changes into a single undoable operation.
Persist autosaves separately from transient UI state.

## 6.6 Autosave

-   Debounce frequent edits.
-   Show Saving, Saved, and Save failed states.
-   Do not claim Saved until the server confirms persistence.
-   Handle network interruption.
-   Prevent an older autosave response from overwriting a newer version.
-   Use optimistic concurrency/version numbers or another safe conflict
    strategy.
-   Warn users before leaving if unsaved changes remain.

## 6.7 Export experience

Before export: - Show estimated duration and selected output preset. -
Show credit cost. - Check available credits server-side. - Explain any
unsupported feature or missing provider. - Confirm export action.

During export: - Show queued, processing, uploading and finalizing
states where available. - Poll efficiently or use existing realtime
infrastructure. - Allow navigation away and return. - Allow cancellation
only where the worker can safely stop. - Do not show fabricated
percentage progress if the renderer cannot report it.

After export: - Verify the file is ready. - Show preview and download. -
Offer "Open Campaigns", "Schedule", and "Edit again". - Clearly show
failure and whether the credit was released.

------------------------------------------------------------------------

# 7. AI advertising UX

Keep AI-generated and manually authored content distinguishable.

## 7.1 Brand onboarding

Use a clear URL entry step. Explain what information will be extracted.
Show progress only for real operations.

After extraction, show a review screen: - Brand name. - Product
summary. - Offer. - Audience suggestion. - Value proposition. - Brand
colors/logo. - Extracted images. - Source URL and extraction date.

Allow manual corrections. The user should approve the brand profile
before using it for generated ads.

## 7.2 Script editor

Display three variations in a clear comparison or selectable card
layout. Each should show: - Hook. - Spoken body. - CTA. - Estimated
duration. - Tone. - Optional visual suggestions.

Allow editing inline. Provide regenerate actions at appropriate
granularity. Avoid losing user edits when regenerating one section.

## 7.3 Voice selection

Show: - Voice name. - Language/accent. - Short sample playback if the
provider permits. - Usage/cost information if applicable. - Clear
unavailable state when no TTS provider is configured.

Do not imply the script is spoken in the exported video until audio has
actually been generated and included.

------------------------------------------------------------------------

# 8. Campaigns, calendar, approvals and analytics UX

## 8.1 Campaigns

Use a table/grid with: - Thumbnail. - Title. - Project type. - Created
date. - Render status. - Publication status. - Actions.

Filters: - All. - Reaction projects. - AI advertisements. - Drafts. -
Rendered. - Failed. - Published/scheduled.

Provide pagination and bulk actions only when they can be made safe.

## 8.2 Calendar

-   Month/week/list views as appropriate.
-   Platform indicators.
-   Clear scheduled/pending approval/published/failed statuses.
-   User timezone display.
-   Create/edit/cancel actions.
-   Confirmation for destructive cancellation.
-   Do not imply deleting a scheduled entry deletes a post already
    published to a platform.

## 8.3 Approval interface

Show approver: - Video preview. - Caption. - Platform/account. -
Scheduled time. - Creator. - Relevant changes. - Approve and reject
actions.

Require a rejection reason if product policy wants the creator to know
what to fix. Record approver identity and timestamp.

## 8.4 Analytics

Use clear empty states. For an empty workspace, explain that metrics
appear after supported posts are published and metrics are retrieved.

Show: - Metric definition. - Platform. - Date range. - Last synchronized
time. - Missing/unavailable state. - Links to the original published
post when available.

Do not merge different platform definitions into a single misleading
total.

------------------------------------------------------------------------

# 9. Accessibility and responsive design

Target WCAG 2.2 AA where practical.

Requirements: - Semantic HTML. - Keyboard navigation. - Visible focus. -
Labels for controls. - Accessible dialog focus management. -
Screen-reader status announcements for saves and renders. - Sufficient
color contrast. - Reduced-motion support. - Captions/alternatives for
instructional media where applicable. - Do not communicate status
through color alone.

Responsive priorities: - Mobile: public site, catalog browsing, preview,
account/billing, campaign status and calendar. - Tablet: browsing and
simplified Studio controls. - Desktop: full Studio timeline and advanced
editing.

Test actual small-screen layouts. Do not merely shrink desktop controls.

------------------------------------------------------------------------

# 10. Production architecture principles

The coding agent must adapt these recommendations to the existing stack.

## 10.1 Keep responsibilities separated

Suggested logical modules: - Web application/UI. -
Authentication/workspace authorization. - Catalog and asset metadata. -
Object storage/media delivery. - Project/editor domain. - Render
orchestration. - Background workers. - AI provider adapters. -
Payment/entitlement/credit domain. - Social integration adapters. -
Publishing scheduler/workers. - Analytics ingestion. - Admin/operations.

These can initially live in a modular monolith. Do not introduce
microservices solely for architectural fashion. Separate the
resource-intensive rendering workers from the web process.

## 10.2 Database

Use the existing relational database if suitable. PostgreSQL is a strong
default for workspace-scoped relational data, payment references,
projects, jobs, entitlements and analytics snapshots.

Potential core entities: - User reference (from Clerk). - Workspace. -
WorkspaceMember. - BrandProfile. - ReactionAsset. - AssetCategory. -
AssetTag. - AssetLicense. - AssetProcessingJob. - LibraryEntitlement. -
Subscription. - CreditAccount or derived balance. - CreditLedgerEntry. -
VideoProject. - ProjectVersion. - ProjectElement (or versioned project
JSON). - RenderJob. - Export. - Campaign. - ConnectedSocialAccount. -
ScheduledPost. - Approval. - PublishingAttempt. - AnalyticsSnapshot. -
WebhookEvent. - AuditLog.

Adapt names and normalization to existing schema. Avoid duplicating the
Clerk user store unnecessarily. Keep provider-specific IDs and raw event
references where needed for reconciliation, but do not store secrets in
plaintext.

## 10.3 Object storage

Use Cloudflare R2 or the repository's existing compatible object
storage.

Separate logical storage areas: - `library-originals/` -
`library-previews/` - `library-thumbnails/` - `user-uploads/` -
`generated-audio/` - `exports/` - `brand-assets/` - `legal-evidence/`
(private administrative documents)

These are conceptual prefixes; use safe generated keys rather than
user-supplied paths.

Rules: - Originals private by default. - Previews public only if
approved for public display. - Exports private by default. - Issue
short-lived signed URLs after authorization. - Validate ownership and
entitlement before URL issuance. - Do not trust object keys supplied by
the browser. - Use lifecycle policies for temporary render files and
expired uploads. - Keep license evidence private and admin-restricted. -
Use checksums/metadata to detect incomplete uploads.

## 10.4 Media delivery

Use a CDN/custom domain for public thumbnails and approved preview media
where appropriate. Test cache headers and invalidation. Do not
accidentally cache private signed content publicly.

For original video access, use short-lived signed URLs or a secure
authenticated delivery mechanism. Avoid routing all large video bytes
through the Next.js application server if object storage can safely
serve them.

## 10.5 Queue and workers

Use a durable queue. BullMQ with Redis is one option if compatible with
the existing deployment. A managed durable queue is also valid.

Separate queues or concurrency pools for: - Asset
ingestion/transcoding. - AI/script/TTS tasks. - Video rendering. -
Scheduled publishing. - Analytics synchronization. - Cleanup/retention.

Worker requirements: - Idempotency. - Retry policy. - Backoff. -
Dead-letter/failure visibility. - Lease/heartbeat. - Concurrency
controls. - Graceful shutdown. - Per-job timeout. - Structured logs. -
Resource limits.

A worker must not process the same non-idempotent job concurrently. Use
atomic job claims or queue guarantees plus database state transitions.

------------------------------------------------------------------------

# 11. Scalability strategy

Do not design for an imaginary number of users. Build measurable
capacity and scale based on workload.

## 11.1 Catalog scale

3,000 assets is not a large database problem. The important factors are
media delivery, search behavior, thumbnails and concurrent previews.

-   Add indexes for common filters and sort orders.
-   Use pagination/cursors.
-   Cache public catalog metadata where appropriate.
-   Generate multiple image sizes.
-   Use lazy loading.
-   Avoid N+1 database queries.
-   Avoid fetching media metadata synchronously on every card.
-   Add search infrastructure only when database search is no longer
    sufficient.

## 11.2 Rendering scale

Rendering is likely to be the most resource-intensive part of the
product.

-   Keep rendering off the web process.
-   Measure CPU, memory, render duration and output size by preset.
-   Use bounded concurrency.
-   Scale workers horizontally.
-   Separate queues by job size/priority if needed.
-   Apply per-plan usage/concurrency limits.
-   Prevent one workspace from monopolizing all workers.
-   Store temporary artifacts in a controlled location and clean them
    up.
-   Track queue wait time and render failure rate.
-   Test long videos and high-resolution outputs.

Do not promise instant rendering. Give users durable job status and
allow them to leave the page.

## 11.3 Database scale

-   Add indexes based on query patterns.
-   Use pagination and avoid unbounded queries.
-   Keep analytics snapshots append-oriented where useful.
-   Archive old operational logs according to retention policy.
-   Avoid large unbounded JSON fields for frequently queried data.
-   Use connection pooling compatible with the hosting environment.
-   Run migrations through a controlled deployment process.
-   Monitor slow queries, connection saturation and lock contention.

## 11.4 Tenant fairness

Apply per-workspace quotas and limits: - Concurrent renders. - Maximum
render duration/resolution. - AI generation frequency. - URL analysis
frequency. - Upload size and storage allowance. - Scheduled posts/queue
rate. - API request rate.

Exact limits should be configured by plan and tuned using measured cost
data. Do not invent fixed quotas in code.

------------------------------------------------------------------------

# 12. Security requirements

Security is part of the feature, not a final polish task.

## 12.1 Authentication and authorization

-   Continue using Clerk.
-   Verify sessions server-side.
-   Verify workspace membership and role on every private operation.
-   Scope database reads and writes by workspace.
-   Prevent insecure direct object references.
-   Do not rely on client-supplied workspace IDs without checking
    membership.
-   Require owner/admin permission for billing, member management,
    export and deletion.
-   Require approver permission for approvals.
-   Require admin permission for asset/license operations.

## 12.2 SSRF and URL fetching

Treat product URL analysis as a high-risk endpoint: - Reject
private/reserved/local IPv4 and IPv6 ranges. - Resolve DNS and validate
each redirect target. - Revalidate the connected IP where possible. -
Defend against DNS rebinding. - Block metadata endpoints. - Limit
redirects, response bytes, content types and execution time. - Do not
execute fetched JavaScript in the application server. - Use isolated
screenshot infrastructure. - Rate-limit requests. - Never expose
internal network errors or addresses to end users.

## 12.3 Upload security

-   Validate MIME type and file signature.
-   Limit file size, duration, dimensions and supported codecs.
-   Generate storage keys server-side.
-   Use short-lived upload credentials/URLs.
-   Do not accept arbitrary object keys for rendering.
-   Scan or safely process untrusted media in isolated workers.
-   Keep uploaded files private until validated.
-   Avoid shell command injection in FFmpeg/FFprobe calls; pass
    arguments safely without shell interpolation.
-   Enforce CPU, memory and time limits for media processing.

## 12.4 Payment security

-   Verify webhook signatures.
-   Store provider event IDs and deduplicate.
-   Do not trust client checkout claims.
-   Keep entitlements and credit ledger changes transactional.
-   Audit refunds and manual adjustments.
-   Handle webhook retries and out-of-order events.
-   Reconcile provider state when needed.

## 12.5 Social token security

-   Encrypt tokens at rest using managed secrets/encryption where
    available.
-   Never send tokens to the client.
-   Never log tokens or authorization headers.
-   Request minimum required scopes.
-   Handle revocation and expiration.
-   Provide disconnect and reauthorization.
-   Restrict access to token-decryption operations.
-   Audit sensitive account actions.

## 12.6 General web security

-   CSRF protection where applicable.
-   Secure cookie/session configuration through Clerk's recommended
    integration.
-   Content Security Policy appropriate to the app.
-   Output encoding and HTML sanitization.
-   Rate limiting.
-   Safe error messages.
-   Dependency updates and vulnerability checks.
-   Secret scanning.
-   Audit logs for privileged actions.
-   Backup protection and access control.

------------------------------------------------------------------------

# 13. Reliability and data consistency

## 13.1 State machines

Use explicit state transitions for: - Asset processing. - Render jobs. -
Payments/entitlements. - Credit reservations. - Scheduled posts. -
Publishing attempts. - Approval workflows.

Reject invalid transitions. Avoid loosely related booleans that permit
contradictory states.

## 13.2 Idempotency

Idempotency is mandatory for: - Payment webhooks. - Entitlement
grants. - Credit reservation/commit/release. - Render job creation and
retries. - Scheduled publishing. - Approval links. - Analytics ingestion
where duplicate snapshots must be avoided.

Use stable idempotency keys and database uniqueness constraints. A retry
must not charge twice or publish twice.

## 13.3 Failure recovery

Document behavior for: - Web process restart. - Worker crash. -
Redis/queue outage. - Database outage. - Object storage outage. - AI
provider timeout. - TTS provider failure. - Social API rate limit. -
Expired OAuth token. - Payment webhook delay. - Partial upload. - Render
success but database update failure.

Use durable state and reconciliation jobs. Do not rely solely on
in-memory state.

## 13.4 Backups and restore

-   Automated database backups.
-   Point-in-time recovery if available and appropriate.
-   Object storage retention/versioning strategy where supported.
-   Documented restore procedure.
-   Periodic restore drills.
-   Backup access controls.
-   Defined recovery point objective (RPO) and recovery time objective
    (RTO).

Do not claim backups are effective until restoration has been tested.

------------------------------------------------------------------------

# 14. Observability and operations

## 14.1 Logging

Use structured logs with: - Timestamp. - Severity. - Environment. -
Request/correlation ID. - Workspace ID where safe. - User reference
where safe. - Job/render/post ID. - Provider name. - Error category.

Never log credentials, tokens, full payment details, or unnecessary
sensitive user content.

## 14.2 Metrics

Monitor: - Request latency and error rates. - Database query latency and
connection pool. - Queue depth and queue wait time. - Render duration,
success rate and failure reasons. - Worker CPU and memory. - Object
storage upload failures. - AI/TTS latency and provider errors. - Credit
reservation/refund anomalies. - Payment webhook processing delay. -
Social publishing success/failure. - OAuth token expiration/reconnect
rates. - Analytics sync freshness.

## 14.3 Alerts

Create alerts for: - Render failure spikes. - Queue backlog growth. -
Worker crash loops. - Payment webhook failures. - Credit ledger
inconsistencies. - Publishing failures. - Storage upload failures. -
Database availability/connection saturation. - Unusual API abuse. -
Provider credential/configuration failures.

Alerts should be actionable and routed to the operators responsible for
the service.

## 14.4 Admin operational views

Provide operational screens for: - Queue health. - Asset processing. -
Render jobs. - Publishing jobs. - Payment events. - Entitlement
status. - Credit ledger. - Provider configuration status. - Asset
license/takedown status.

Do not expose secrets in these views.

------------------------------------------------------------------------

# 15. Performance standards

Set measurable targets after observing the hosting environment. The
following are engineering goals, not guarantees:

-   Public page content should render quickly and avoid unnecessary
    client JavaScript.
-   Catalog browsing should remain responsive with 3,000+ records.
-   Images should use optimized sizes and modern formats where
    supported.
-   Video previews should start without downloading full originals.
-   Private dashboard pages should avoid repeated waterfalls.
-   Search should return within an acceptable product-defined latency
    budget.
-   Render jobs should be asynchronous and survive page navigation.
-   Large uploads should use direct/resumable or multipart upload where
    supported.
-   API endpoints should have explicit timeouts and payload limits.

Measure Core Web Vitals and real-user performance. Do not optimize based
only on local development.

------------------------------------------------------------------------

# 16. SEO and public-page readiness

-   Use unique, accurate titles and meta descriptions.
-   Use canonical URLs.
-   Generate sitemap entries only for intended public/indexable pages.
-   Keep private workspace and user pages out of sitemaps and search
    indexes.
-   Use appropriate robots directives.
-   Add structured data only when it accurately represents visible
    content.
-   Ensure public template and library pages have useful unique content.
-   Avoid thousands of thin near-duplicate pages.
-   Use descriptive internal links.
-   Use server-rendered content for indexable pages where appropriate.
-   Keep marketing claims consistent with actual product capabilities.
-   Do not publish fake testimonials, fake customer logos, fake usage
    numbers, or unverified performance claims.

------------------------------------------------------------------------

# 17. Privacy, legal and content governance

Before launch, obtain appropriate legal review for target markets and
the actual content workflow.

Required product work: - Privacy policy. - Terms of service. -
Cookie/consent handling where required. - Content license and
acceptable-use terms. - Reaction asset licensing records. -
Copyright/takedown process. - Creator/likeness permissions where
relevant. - Data retention/deletion policy. - Subprocessor/provider
disclosure. - Data export and account deletion. - Social platform terms
compliance. - Clear customer responsibility for rights to uploaded
materials.

The company must be able to explain what rights it has to each reaction
clip and what rights customers receive.

Do not use public social-media videos as a source of a commercial stock
library without documented authorization.

------------------------------------------------------------------------

# 18. Testing strategy

Use the existing test framework. Add tests at multiple levels.

## 18.1 Unit tests

-   Credit ledger calculations.
-   Entitlement checks.
-   Project schema validation.
-   State transitions.
-   URL/IP validation.
-   Caption timing utilities.
-   Permission policies.
-   Pricing/plan feature checks.

## 18.2 Integration tests

-   Database workspace isolation.
-   Payment webhook signature and idempotency.
-   Entitlement creation/revocation.
-   Credit reserve/commit/refund.
-   Object storage access authorization.
-   Render job creation and completion.
-   OAuth token lifecycle with mocked provider responses.
-   Approval link expiry and replay prevention.
-   Publishing worker state transitions.

## 18.3 End-to-end tests

-   Browse public catalog.
-   Purchase test library entitlement.
-   Open clip in Studio.
-   Add text and save.
-   Render and download.
-   Create AI brand profile with a controlled test page.
-   Generate a validated script.
-   Schedule a post in a mocked/test integration.
-   Approve and verify the publisher's eligibility logic.
-   Confirm analytics empty state and populated state from fixture API
    responses.

Never use production credentials or real social posts in routine
automated tests.

## 18.4 Load and resilience tests

-   Catalog browsing with realistic concurrency.
-   Thumbnail/preview delivery.
-   Concurrent render queue.
-   Worker crash/restart.
-   Queue outage/recovery.
-   Object storage timeout.
-   Payment webhook duplicate delivery.
-   Social API rate limits.
-   Database connection pressure.

------------------------------------------------------------------------

# 19. CI/CD and deployment

The agent must inspect the current deployment model before changing it.

Recommended pipeline: 1. Install dependencies using the repository's
lockfile. 2. Run formatting/lint checks. 3. Run type checks. 4. Run
unit/integration tests. 5. Build production application. 6. Validate
migrations. 7. Deploy web app and workers with compatible versions. 8.
Run health checks. 9. Verify queue connectivity and provider readiness.
10. Monitor deployment and roll back if critical checks fail.

Requirements: - Separate development, staging and production
credentials. - No secrets in source control. - Controlled database
migrations. - Worker/web version compatibility. - Graceful worker
shutdown. - Health/readiness checks. - Rollback plan. - Feature flags
for incomplete external integrations.

Do not run destructive production migrations without explicit approval
and a backup/recovery plan.

------------------------------------------------------------------------

# 20. Cost control and unit economics

Track variable costs by workspace and operation: - Storage GB-month. -
Object requests. - Video delivery/processing. - Render CPU time. - AI
input/output usage. - TTS generation. - Social API operations where
relevant. - Database/queue usage. - Email delivery. - Monitoring.

Measure: - Average cost per successful export. - Average render duration
by preset. - Average AI/TTS cost per generated ad. - Storage per active
customer. - Preview delivery volume. - Cost per active workspace. -
Gross margin by plan.

Use these measurements to set plan credits and limits. Do not promise
unlimited exports until measured costs support it.

A one-time library payment should have a clear scope and abuse controls.
If the user receives unlimited original downloads, model the bandwidth
and redistribution risks even if object storage has no egress fee.

------------------------------------------------------------------------

# 21. Launch readiness checklist

## Product

-   [ ] Core reaction library journey works.
-   [ ] Search/filter/pagination work with production-sized catalog.
-   [ ] Purchase grants correct entitlement.
-   [ ] Studio opens selected clip.
-   [ ] Text editing and preview work.
-   [ ] Export produces valid MP4.
-   [ ] Failed renders release credits.
-   [ ] Projects can be reopened.
-   [ ] AI features clearly distinguish unavailable providers.
-   [ ] Campaigns reflect actual exports.
-   [ ] Social features are only advertised where actually
    approved/live.

## Content and licensing

-   [ ] Every published reaction asset has a documented rights basis.
-   [ ] Commercial and advertising rights are verified.
-   [ ] Creator/likeness permissions are addressed.
-   [ ] Music/audio rights are addressed.
-   [ ] Takedown and dispute process exists.

## Security

-   [ ] Workspace isolation tested.
-   [ ] Server-side permission checks tested.
-   [ ] Private asset URLs protected.
-   [ ] SSRF controls tested.
-   [ ] Upload validation tested.
-   [ ] Payment webhooks verified and idempotent.
-   [ ] Social tokens encrypted and never exposed.
-   [ ] Rate limits configured.
-   [ ] Secrets scanned.

## Reliability

-   [ ] Durable queue configured.
-   [ ] Worker restart/recovery tested.
-   [ ] Render retries are safe.
-   [ ] Credit ledger reconciliation tested.
-   [ ] Payment webhook replay tested.
-   [ ] Publishing duplicate prevention tested.
-   [ ] Backup restore tested.
-   [ ] Monitoring and alerts configured.

## Legal and operations

-   [ ] Terms and privacy pages reviewed.
-   [ ] Data deletion/export tested.
-   [ ] Provider terms reviewed.
-   [ ] Support process defined.
-   [ ] Incident response contact/process defined.
-   [ ] Admin access restricted and audited.

------------------------------------------------------------------------

# 22. Agent workflow and completion reporting

The coding agent must work in this order:

1.  Read both product and production documents.
2.  Audit the repository and report the existing implementation.
3.  Propose a milestone plan mapped to actual files/modules.
4.  Implement one milestone at a time.
5.  Add/update tests with each feature.
6.  Run checks after each milestone.
7.  Verify behavior in the actual UI and backend.
8.  Update documentation and environment examples.
9.  Report blockers and external approvals honestly.

At the end of each milestone, report:

``` text
Milestone:
Status: complete / partial / blocked

Implemented:
- ...

Existing code reused:
- ...

Files changed:
- ...

Database migrations:
- ...

Environment variables/providers:
- ...

Tests and checks run:
- ...

Manual verification:
- ...

Known limitations:
- ...

Security/reliability considerations:
- ...

Next milestone:
- ...
```

## Definition of production-ready

The application is not production-ready merely because it builds or
because all pages render.

A feature is production-ready only when: - Its complete user journey
works. - Its authorization and tenant boundaries are tested. - Its
failure states are handled. - Its provider dependencies are real and
correctly configured. - Its data changes are durable and auditable. - It
is observable in production. - It has tests appropriate to its risk. -
It has operational recovery procedures. - Its marketing claims match its
actual capability.

**Final instruction:** Favor a reliable, maintainable modular system
over a large one-shot implementation. Preserve existing working code,
build on it, and never disguise a mock or unavailable integration as a
completed production feature.
