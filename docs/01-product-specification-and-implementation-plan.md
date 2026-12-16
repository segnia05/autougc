# Product Specification and Implementation Plan

## Reaction Video Library, Creative Studio, AI Ad Builder, and Social Publishing SaaS

**Document purpose:** This is the functional source of truth and
implementation plan for an AI coding agent working inside an existing
repository.

**Primary instruction:** Do not start by rewriting the application.
First inspect the existing codebase, document what is already
implemented, identify reusable components and infrastructure, then
implement the specification incrementally. Preserve working behavior
unless a deliberate migration is documented and approved.

------------------------------------------------------------------------

# 1. Product overview

Build a SaaS platform that combines four connected products:

1.  **Reaction video library:** A searchable catalog of approximately
    3,000 or more reaction videos.
2.  **Creative Studio:** A browser-based editor where a user selects a
    reaction clip or other source media, adds text and visual elements,
    previews the result, and exports a video.
3.  **AI advertising studio:** A workflow that reads a product website,
    extracts brand information, generates advertising scripts,
    optionally generates voice/audio, and produces branded short-form
    videos.
4.  **Social publishing workspace:** A campaign library, connected
    social accounts, scheduling, approvals, publishing, and analytics.

The initial target format is vertical short-form video, especially 9:16.
The product should support a high-quality desktop editing experience and
responsive browsing/dashboard experiences.

## 1.1 Core customer journeys

### Journey A --- Buy and use the reaction library

1.  Visitor browses public library previews.
2.  Visitor purchases lifetime access to the defined reaction-video
    collection through the configured payment provider.
3.  The server verifies the completed payment using a trusted payment
    webhook.
4.  The user receives a library entitlement.
5.  User browses, searches, filters, favorites, and previews clips.
6.  User selects a clip and opens it in Studio.
7.  User adds text and other supported overlays, previews the
    composition, and exports if their plan/credits permit.
8.  User can save the editable project and reopen it later.

A one-time library purchase must not silently grant unlimited rendering,
AI usage, social publishing, or future additions unless the commercial
policy explicitly says so.

### Journey B --- Create an AI product advertisement

1.  User enters a product URL.
2.  Server safely fetches and analyzes the public page.
3.  App extracts brand name, title, description, headings, brand colors,
    suitable images, offer details, and a screenshot/preview where
    technically supported.
4.  If configured, an AI provider derives audience, value proposition,
    differentiators, and possible competitors from the extracted
    evidence.
5.  User reviews and edits the saved brand profile.
6.  User generates multiple script variations.
7.  User edits the hook, spoken lines, and CTA.
8.  User chooses a voice, visual style, and source assets.
9.  User previews the video in Studio.
10. User renders and exports the final MP4.
11. The video appears in Campaigns.

### Journey C --- Schedule and publish

1.  User connects an eligible TikTok, Instagram, or YouTube account
    using the official platform OAuth/API flow.
2.  User chooses a finished campaign video.
3.  User enters caption and platform-specific options.
4.  User schedules a publication date/time.
5.  If approval is required, the post remains pending until an
    authorized approver approves it.
6.  A background publisher checks due posts and publishes only posts
    that are approved and have valid credentials.
7.  The app stores the platform response and publication identifiers.
8.  Analytics synchronization retrieves only metrics actually returned
    by the platform and associates them with posts published by this
    workspace.

### Journey D --- Manage a workspace

Users sign in or sign up through Clerk. Do not replace Clerk with custom
authentication. The app must support workspace-scoped data, brand
settings, subscription/credits, team approvals, data export, and account
deletion.

------------------------------------------------------------------------

# 2. Scope and product boundaries

## 2.1 In scope

-   Public marketing pages: homepage, reaction library landing page,
    templates, tools, pricing, journal/blog, contact, legal pages.
-   Public clip catalog with safe previews.
-   One-time library purchase and entitlement.
-   Clerk sign-in/sign-up integration using the existing implementation.
-   Workspace and brand management.
-   Reaction clip browsing, searching, filtering, favorites, and
    collections.
-   Studio project creation and editing.
-   Text overlays and timeline-based visual elements.
-   Video preview and MP4 rendering.
-   AI product URL analysis.
-   AI script generation.
-   Optional TTS voice generation and audio synchronization.
-   Campaign/video library.
-   Monthly subscription plans: Starter, Growth, Scale.
-   Monthly export credits and a credit ledger.
-   Social account connections and publishing integrations.
-   Scheduling calendar and approval workflow.
-   Analytics based on actual platform data.
-   User data export and account deletion.
-   Admin tooling for managing assets, licenses, jobs, users, plans, and
    operational issues.

## 2.2 Explicit non-goals for the first release

Do not silently expand the first release into a full professional
nonlinear editor. Unless already implemented, defer: - Multi-track audio
mixing with advanced automation. - Frame-accurate keyframe animation for
every property. - Collaborative real-time editing. - Complex color
grading. - AI avatar generation. - Full multi-platform auto-publishing
before platform approvals are obtained. - Unlimited rendering under a
one-time library purchase. - Unlicensed scraping or redistribution of
creator content.

Keep the architecture extensible so these capabilities can be added
later.

## 2.3 Product rules that must remain true

-   A workspace sees only its own private projects, exports, connected
    accounts, posts, analytics, and billing records.
-   Public users may see only public catalog metadata and explicitly
    public preview assets.
-   Original/full-resolution library assets must not be publicly
    downloadable unless the asset license and product policy explicitly
    permit it.
-   A payment success page is not sufficient proof of payment. Grant
    entitlements only after verified provider confirmation.
-   A missing provider key must produce a clear
    unavailable/configuration error. Never simulate a successful live
    operation.
-   Analytics must never invent or seed sample performance numbers.
-   A render failure must not permanently consume a credit.
-   A post must never publish unless it is due, approved when approval
    is required, and connected to a valid authorized social account.
-   A one-time library entitlement and a recurring subscription
    entitlement are separate concepts.
-   Every reaction video must have a documented source and usage-rights
    status before commercial distribution.

------------------------------------------------------------------------

# 3. Repository-first implementation instructions

Before changing code, the agent MUST:

1.  Inspect the repository tree, package manager, framework version,
    runtime, database, ORM, auth integration, payment integration,
    storage integration, render worker, queue, and deployment setup.
2.  Read package manifests, environment examples, schema/migrations,
    route handlers, server actions, UI components, tests, and deployment
    configuration.
3.  Identify existing implementations for each feature and classify
    them:
    -   Complete and tested.
    -   Implemented but incomplete.
    -   UI-only/mock.
    -   Missing.
    -   Broken.
4.  Produce a concise implementation inventory with file paths and
    dependencies.
5.  Identify existing conventions for validation, error handling,
    logging, permissions, API responses, and testing.
6.  Preserve the existing stack unless there is a compelling documented
    reason to change it.
7.  Do not replace a working provider or framework merely because
    another technology is suggested in this document.
8.  Do not add duplicate auth, billing, database, storage, or queue
    systems.
9.  Do not claim a feature is implemented until the complete workflow
    works and is tested.
10. Implement in small, verifiable milestones. Run existing tests and
    relevant type/lint/build checks after each milestone.

If the existing code conflicts with this specification, document the
conflict and choose the least disruptive safe migration. Do not delete
user data or existing features to simplify implementation.

------------------------------------------------------------------------

# 4. User roles and permissions

At minimum support these conceptual roles. Map them to the existing
Clerk/workspace authorization implementation rather than creating a
parallel auth system.

  -----------------------------------------------------------------------
  Role                                Capabilities
  ----------------------------------- -----------------------------------
  Visitor                             View public pages and public
                                      previews

  Signed-in member                    Use authorized workspace features

  Workspace owner                     Manage billing, members, workspace,
                                      data export and deletion

  Workspace admin                     Manage workspace content and
                                      settings according to permissions

  Editor                              Create/edit projects and campaigns

  Approver                            Approve/reject scheduled posts

  Viewer                              View permitted projects, campaigns
                                      and analytics

  Platform admin                      Manage catalog, licenses, users,
                                      system jobs and moderation
  -----------------------------------------------------------------------

All private database queries and storage URL issuance must be scoped by
workspace and verified server-side. Hiding a UI control is not
authorization.

------------------------------------------------------------------------

# 5. Reaction video library

## 5.1 Catalog requirements

The catalog should support at least 3,000 assets without loading all
records or media into the browser at once.

Each catalog item should include: - Stable asset ID. - Display title. -
Description or short context. - Category and tags. - Duration. - Width,
height, aspect ratio, frame rate where known. - Thumbnail/poster key. -
Preview media key. - Original media key. - File size and MIME type. -
Processing status. - Visibility status. - License/source record. -
Created and updated timestamps. - Optional creator/source attribution
where required by license. - Optional language, mood, reaction type, and
searchable descriptors.

Use normalized categories and tags or a well-designed relational model.
Avoid storing every searchable attribute as an opaque JSON blob if
filtering needs to be efficient.

## 5.2 Browsing experience

Provide: - Search by title, tag, category, description, and relevant
metadata. - Category filters. - Duration filters. - Aspect-ratio filters
if useful. - Sort by newest, popular, curated, or relevant. - Pagination
or cursor-based infinite scrolling. - Responsive grid/list layouts. -
Loading, empty, error, and retry states. - Preview player that does not
fetch the original full-resolution asset. - Favorites. - Optional user
collections. - Clear locked/unlocked state. - Clear distinction between
preview and downloadable/editable original.

Use poster images and lazy loading. Do not autoplay hundreds of videos.
Avoid loading full MP4s for every card. Use a lightweight preview or a
short preview rendition, and stop playback when cards leave the active
viewport.

## 5.3 Access and entitlement

The server must check the user's library entitlement before: - Issuing a
signed original-media URL. - Creating a Studio project that uses a
restricted source clip, if policy requires entitlement. - Allowing
full-resolution download. - Allowing commercial-use export from a
licensed clip, if license rules restrict it.

Do not rely on client-side checks or an unguessable object key alone.

A library purchase should create a distinct entitlement record. Store
provider order/payment references, status, purchase time,
refund/chargeback status, and the exact entitlement scope purchased.

Define product policy explicitly: - Does purchase include the current
collection only? - Are future additions included? - Is access lifetime
to the account or transferable? - Are downloads unlimited? - Can the
buyer use the footage in paid advertisements? - Can users redistribute
original clips as a competing stock library? Usually this should be
prohibited unless intentionally licensed.

## 5.4 Asset ingestion and processing

Create an admin-only ingestion workflow: 1. Upload source file to a
private staging location using a secure upload mechanism. 2. Validate
file type by inspecting content, not only filename. 3. Enforce
configured size and duration limits. 4. Scan or validate the media as
appropriate. 5. Extract duration, dimensions, codec and frame rate with
FFprobe. 6. Generate a thumbnail/poster. 7. Generate preview
rendition(s), ideally optimized for browsing. 8. Optionally normalize
source metadata and create a render-friendly proxy. 9. Store processing
outputs in object storage. 10. Create/update catalog metadata. 11.
Attach license/source evidence and allowed-use flags. 12. Publish the
asset only after all required checks pass.

Ingestion must be retryable and idempotent. Failed processing should be
visible to administrators and must not publish a broken catalog record.

## 5.5 Rights management

No clip may be marked commercially usable without a documented basis for
its use.

Track: - Source type: owned, commissioned, licensed, generated, or other
approved category. - Rights holder or supplier. - License agreement
reference. - Commercial use permission. - Paid advertising permission. -
Editing/derivative permission. - Customer download permission. -
Redistribution permission. - Territory restrictions. - Expiration/review
date. - Required attribution. - Evidence/document location. - Takedown
or dispute status.

If a license expires or an asset is disputed, disable new use/downloads
according to legal policy and preserve an audit trail. Do not assume a
public social-media post is free to redistribute.

------------------------------------------------------------------------

# 6. Payments, lifetime library access, plans and credits

## 6.1 Separate products

Implement two separate commercial entitlements:

### A. One-time Reaction Library purchase

-   One-time payment.
-   Grants the defined library access scope.
-   Does not automatically grant unlimited AI, rendering, storage, or
    social publishing.
-   Must support payment pending, completed, failed, refunded,
    disputed/chargeback, and revoked states as supported by the payment
    provider.

### B. Monthly Studio subscription

Plans: - Starter. - Growth. - Scale.

The exact prices, monthly credit amounts, feature limits, and overage
policy must be configuration-driven and confirmed by the product owner.
Do not invent prices or credit quantities.

Subscription entitlements should include: - Current plan. - Billing
period. - Subscription state. - Included monthly export credits. -
Relevant feature limits. - Provider customer/subscription IDs. -
Renewal/cancellation state. - Grace-period policy, if any.

## 6.2 Credit system

Credits represent the configured export allowance unless product policy
explicitly defines additional credit-consuming operations.

Use a ledger, not only a mutable balance: - Grant. - Reserve. -
Commit/spend. - Release/refund. - Adjustment. - Expiration, if
applicable.

Each ledger entry should have: - Workspace ID. - User/actor where
relevant. - Amount. - Entry type. - Related render job/export. -
Idempotency key. - Timestamp. - Reason/source.

A render should reserve a credit before work begins. On successful
verified export, commit the reservation. On terminal failure or
cancellation before billable completion, release/refund it. Use database
transactions and unique constraints to prevent duplicate charges/refunds
from retries or webhook replay.

Define what happens when: - A render is queued but never starts. - A
worker crashes. - A user cancels a render. - A retry succeeds after a
transient failure. - A user loses subscription access while a render is
in progress. - A payment is refunded or charged back. - Monthly credits
renew. - The user has a negative/zero balance due to an administrative
adjustment.

Do not let a client send an arbitrary credit balance or amount.

## 6.3 Provider integration

Use the existing Polar integration if present. Verify webhooks using the
provider's documented signature verification. Process webhooks
idempotently, persist provider event IDs, and reconcile state safely.

A checkout return URL is for user experience only. It must not be the
source of truth for granting entitlements.

------------------------------------------------------------------------

# 7. Product URL analysis and brand profiles

## 7.1 User flow

The user can submit a public product/brand URL from the homepage or
onboarding. The app creates or updates a workspace brand profile.

Extract when available: - Canonical page URL. - Page title. -
Brand/company name. - Meta description. - Main visible headings. -
Product description. - Offer/pricing details visible on the page. -
Brand colors and logo. - Relevant product images. - Screenshot or page
preview. - Evidence/source URLs and extraction timestamp.

AI-derived fields may include: - Target audience. - Main problem
solved. - Value proposition. - Benefits. - Differentiators. - Tone of
voice. - Competitor suggestions.

Mark AI-derived values as suggestions and allow user editing. Do not
present inferred competitor or audience data as verified facts.

## 7.2 URL safety

This endpoint is an SSRF-sensitive feature. The server must: - Accept
only supported HTTP/HTTPS URLs. - Reject localhost, private, loopback,
link-local, multicast, reserved and internal network ranges for IPv4 and
IPv6. - Resolve DNS and validate all resolved addresses. - Revalidate
after redirects and limit redirect count. - Defend against DNS
rebinding. - Use strict connection and response timeouts. - Limit
response bytes and content types. - Avoid forwarding internal cookies,
authorization headers, or secrets. - Block access to cloud metadata
endpoints. - Sanitize extracted HTML and never execute page scripts. -
Use an isolated screenshot/browser service if screenshots require
browser rendering. - Rate-limit by user/workspace/IP as appropriate.

If the page blocks automated fetching, show a useful error and offer
manual brand entry. Do not bypass access controls.

------------------------------------------------------------------------

# 8. AI script generation

## 8.1 Inputs

Send only relevant structured brand context: - Brand name. -
Product/page title. - Product summary. - Offer details, if extracted. -
Audience and value proposition, if available. - Headings and
user-provided notes. - Selected platform and target duration. - Desired
tone and visual concept. - User's explicit instructions.

## 8.2 Output contract

Generate three distinct script variations. Each variation should
include: - Hook. - Spoken lines/body. - Call to action. - Optional
on-screen text suggestions. - Estimated duration. - Tone/style metadata.

Validate AI output against a strict schema. Reject malformed output and
show a recoverable error. Never assume model JSON is valid.

The brand name should be used naturally when relevant, not mechanically
forced into every line if it harms readability. Preserve the user's
ability to edit all generated content.

## 8.3 Fallback behavior

Template-based fallback is acceptable only if clearly labeled as a
fallback and not represented as AI-generated. The UI should
distinguish: - AI-generated. - Template-generated. - User-written.

If the provider key is missing, explain that AI generation is
unavailable and offer manual editing or a clearly labeled template
fallback. Never claim an external AI operation succeeded when it did not
run.

------------------------------------------------------------------------

# 9. Studio editor

## 9.1 Project types

Support at least: - `reaction`: starts from a library reaction clip. -
`advertisement`: starts from brand information, product visuals and a
script. - A generic/custom project type may be added if needed.

A project is editable structured data. A rendered MP4 is an output
artifact, not the editable source of truth.

## 9.2 Editor layout

Recommended desktop layout: - Left panel: media/assets, text, templates,
brand assets and audio. - Center: vertical canvas preview. - Right
panel: selected element properties. - Bottom: timeline/layer tracks. -
Top bar: project name, save status, undo/redo, preview and export.

On smaller screens, use a simplified editing layout. Do not force the
complete desktop timeline into a narrow viewport.

## 9.3 Core editing capabilities

Minimum reaction Studio: - Load selected source clip. - Preview and
playback controls. - Add, edit, duplicate and delete text layers. - Set
text content, font, size, weight, color, alignment, stroke/shadow,
background and opacity. - Position and resize elements on the canvas. -
Set start and end time for each element. - Support safe-area guides for
vertical social video. - Trim source video start/end. - Choose supported
aspect ratio and output dimensions. - Autosave and manual save. -
Undo/redo for core operations. - Preview the actual composition. -
Export and show render status.

AI ad Studio additionally: - Edit hook/body/CTA. - Select TTS voice and
settings. - Add product images/video. - Add captions. - Add brand
logo/colors. - Add music/audio only where the user has rights. - Use
selected advertising templates. - Preserve the original script and
editable project.

## 9.4 Project data model

Use a versioned project schema. Example conceptual shape:

``` ts
type VideoProject = {
  id: string;
  workspaceId: string;
  type: "reaction" | "advertisement";
  schemaVersion: number;
  title: string;
  aspectRatio: "9:16" | "1:1" | "16:9";
  width: number;
  height: number;
  durationMs: number;
  sourceAssetId?: string;
  brandProfileId?: string;
  elements: Array<{
    id: string;
    type: "text" | "image" | "video" | "audio" | "shape";
    startMs: number;
    endMs: number;
    position: { x: number; y: number };
    size?: { width: number; height: number };
    rotation?: number;
    opacity?: number;
    content?: string;
    assetId?: string;
    style?: Record<string, unknown>;
  }>;
  createdAt: string;
  updatedAt: string;
};
```

This is a conceptual starting point. Adapt it to the existing type
system. Validate all client-submitted project data on the server.
Version migrations must be explicit so old projects remain editable.

## 9.5 Rendering consistency

The browser preview and Remotion export must use the same composition
logic and coordinate system. Do not build one visual implementation for
the preview and an unrelated one for the final render.

Use normalized canvas coordinates or a consistent pixel coordinate
system with explicit scaling. Ensure fonts and assets are available to
the render worker. Test safe areas, line wrapping, emoji, special
characters, long text, and different source aspect ratios.

------------------------------------------------------------------------

# 10. Voice and audio

The existing implementation calculates word timings but has an empty
audio file. That is not voice generation and must not be presented as
spoken narration.

Integrate a real text-to-speech provider if voice narration is part of
the product: - Provider abstraction so the vendor can be replaced. -
Voice catalog and supported languages. - User-selectable voice and
settings. - Audio generation job. - Secure audio storage. - Actual audio
duration and metadata. - Word/phrase timing from provider alignment if
available, or a suitable alignment process. - Caption synchronization to
actual generated speech. - Retry, error handling and usage metering. -
User consent and provider terms compliance.

If no TTS provider is configured, allow a silent/text-only reaction
video where appropriate, but clearly label it as such. Do not claim that
it contains spoken narration.

Music and sound effects must be licensed for the intended commercial and
platform uses.

------------------------------------------------------------------------

# 11. Rendering and export

## 11.1 Job workflow

1.  Authenticate the user through existing Clerk integration.
2.  Verify workspace membership and permission.
3.  Load project and validate ownership/access to all source assets.
4.  Validate export settings and usage limits.
5.  Reserve one export credit transactionally.
6.  Create render record and durable queue job.
7.  Return job ID immediately.
8.  Worker claims job with a lease/heartbeat.
9.  Resolve source assets and generate audio if required.
10. Render Remotion composition.
11. Upload output to object storage.
12. Verify output exists, size is plausible, and media metadata can be
    read.
13. Mark render complete and commit credit.
14. Make the output available in Campaigns.
15. On terminal failure, mark failed and release/refund reservation.

## 11.2 Worker requirements

-   Durable queue with retry policy.
-   Idempotent job handling.
-   Concurrency limits.
-   Heartbeats/leases.
-   Timeout and cancellation.
-   Temporary-file cleanup.
-   Memory/CPU monitoring.
-   Structured logs with render ID and workspace ID.
-   Dead-letter handling or visible failed-job state.
-   Safe worker shutdown and recovery.
-   Separate rendering capacity from web request capacity.

Use FFmpeg/FFprobe for media inspection and processing where
appropriate. Use Remotion for compositions. Do not assume a serverless
web function can run long or resource-heavy video renders reliably.

## 11.3 Export settings

Initial export presets should include: - Vertical 9:16, such as
1080×1920. - Square 1:1 if supported. - Landscape 16:9 if supported. -
Configurable frame rate and quality presets. - MP4 container with
broadly compatible H.264 video and AAC audio where supported.

Exact codecs, bitrates, maximum duration, and file-size limits must be
configurable and tested on the chosen worker infrastructure.

------------------------------------------------------------------------

# 12. Campaign library

Campaigns lists exports belonging to the current workspace.

Each campaign/video record should include: - Project reference. -
Render/export reference. - Title. - Thumbnail. - Storage key. - Duration
and dimensions. - Render status. - Created time. - Optional platform
publication references. - Optional tags/folder.

Users can: - Open/download an authorized export. - Reopen the editable
project. - Create another version. - Schedule a post. - Delete an
export/project according to clear retention rules.

Deleting a campaign must not accidentally delete a source library asset
used by other users. Separate user-owned outputs from shared catalog
assets.

------------------------------------------------------------------------

# 13. Social accounts, scheduling and approvals

## 13.1 Connections

Use official platform OAuth flows. Store tokens encrypted at rest.
Request only required scopes. Implement token refresh, expiration,
revocation and reconnect flows.

Never expose access or refresh tokens to the browser. Never log secrets.

## 13.2 Scheduling

A scheduled post should include: - Workspace ID. - Connected social
account ID. - Export/video ID. - Platform. - Caption and platform
options. - Scheduled timestamp stored in UTC. - Original timezone for
display/audit where useful. - Approval requirement/status. - Publishing
status. - Platform post ID/URL when available. - Last error and retry
metadata.

The calendar should display times in the user's chosen timezone and
handle daylight-saving transitions correctly.

Deleting a scheduled post should cancel it only if it has not already
been published. Published content requires a separate platform deletion
workflow, if supported; do not imply calendar deletion removes a live
post.

## 13.3 Approval workflow

States should be explicit, for example: - Draft. - Pending approval. -
Approved. - Rejected. - Scheduled. - Publishing. - Published. -
Failed. - Cancelled.

Approvals must be workspace-scoped and permission-checked. Email
approval links must be signed, single-use or safely replay-protected,
expire, and identify exactly one post/action. A link must not grant
general account access.

## 13.4 Publisher worker

The publisher must: - Select only due posts. - Confirm approval if
required. - Confirm account connection and token validity. - Confirm
media and caption meet platform constraints. - Acquire a lock/lease to
prevent duplicate publication. - Use platform idempotency facilities
where available. - Persist each attempt and platform response. - Retry
transient errors with backoff. - Avoid retrying permanent
policy/permission errors indefinitely. - Surface
reconnect/approval/action-required states.

Platform publishing capabilities and review requirements change. Verify
current official documentation before implementation and before
promising automatic publishing.

------------------------------------------------------------------------

# 14. Analytics

Analytics must represent actual data from posts this workspace published
or explicitly connected/imported under an approved workflow.

Store metric snapshots with: - Workspace ID. - Social account ID. - Post
ID. - Platform. - Metric name. - Metric value. - Collection timestamp. -
Platform response/reference. - Data freshness/status.

Metrics may include views, likes, shares, comments, and other metrics
only when the relevant platform exposes them for the account/content
type.

Do not: - Generate fake numbers. - Fill empty workspaces with sample
analytics. - Assume metrics exist for every platform or post. - Treat
missing metrics as zero without distinguishing
unavailable/not-yet-retrieved. - Combine incompatible metric definitions
without explaining them.

Display data freshness and unavailable states.

------------------------------------------------------------------------

# 15. Public website and templates

Public pages should be available without signing in: - Homepage. -
Reaction library landing page and public previews. - Templates. -
Tools. - Pricing. - Journal/blog. - Contact. - Privacy policy. - Terms
of service. - Cookie policy/consent information where applicable.

Templates should contain structured starter projects/scripts. A template
CTA can open Studio with its sample hook, body, CTA, style and optional
media already populated. Templates must not be confused with finished
user campaigns.

Public pages must be indexable only where intended. Private app routes,
workspace content, user exports and account pages must not leak into
search engines.

------------------------------------------------------------------------

# 16. Account, privacy and data controls

Use Clerk for sign-in/sign-up and existing session management.

Implement: - Workspace profile and brand settings. - Subscription and
payment management links. - Data export. - Account deletion
request/confirmation. - Workspace deletion policy. - Retention and
deletion of generated files. - Connected social account
disconnect/revocation. - Privacy, terms and cookie pages.

Data export should include the user's/workspace's relevant records and
metadata, with signed links for files where appropriate. Account
deletion must handle dependent records, storage objects, tokens and
provider connections. Keep only records that must legally or
operationally be retained, with a documented retention policy.

------------------------------------------------------------------------

# 17. Admin requirements

An authorized platform admin should be able to: - Ingest and edit
library assets. - Review license records and expiration. -
Publish/unpublish catalog clips. - Manage categories and tags. - Inspect
processing/render/publishing jobs. - Retry safe failed jobs. - Inspect
payment and entitlement status. - Inspect credit ledger and perform
audited adjustments. - View user/workspace support information subject
to access controls. - Disable disputed assets. - View system health and
provider configuration status.

Admin actions that change entitlements, balances, licenses or account
status must be audited.

------------------------------------------------------------------------

# 18. API and service boundaries

Follow existing API conventions. These are conceptual responsibilities,
not a mandate to create every endpoint with these exact names.

  -----------------------------------------------------------------------
  Domain                              Responsibilities
  ----------------------------------- -----------------------------------
  Library                             Catalog search, asset detail,
                                      preview authorization, favorites,
                                      collections

  Entitlements                        Library access and plan feature
                                      checks

  Brand                               URL analysis, profile read/update

  Scripts                             Generate, validate, save and
                                      retrieve scripts

  Projects                            Create, read, update, duplicate and
                                      delete editable projects

  Renders                             Create render, status, cancel,
                                      download authorization

  Campaigns                           List, retrieve, delete and organize
                                      exports

  Billing                             Checkout, subscription state,
                                      webhook processing

  Credits                             Balance, ledger, reserve, commit,
                                      release

  Social                              OAuth, account status, disconnect

  Scheduling                          Create/update/cancel scheduled
                                      posts

  Approvals                           Approve/reject

  Publishing                          Worker orchestration and status

  Analytics                           Metric sync and reporting

  Admin                               Catalog ingestion and operational
                                      management
  -----------------------------------------------------------------------

Validate all inputs server-side with the existing schema-validation
approach. Apply rate limits to expensive operations.

------------------------------------------------------------------------

# 19. Environment configuration

Inspect the existing `.env.example` first. Add only variables required
by implemented integrations, with safe placeholders and documentation.

Potential configuration groups: - Database connection. - Clerk
public/server keys and webhook secret as required by existing
integration. - Object storage account/bucket/access credentials. -
Queue/Redis or managed queue configuration. - AI provider key. - TTS
provider key. - Polar API/webhook configuration. - Social platform
client IDs/secrets and redirect URLs. - App base URL. -
Encryption/signing secrets. - Monitoring/telemetry DSN.

Never commit real secrets. Never print secrets in logs. Validate
required environment variables at startup or when a feature is invoked,
and expose a safe provider readiness status to administrators.

------------------------------------------------------------------------

# 20. Testing and acceptance criteria

A feature is not complete because its screen renders. Each user journey
must work end to end.

## 20.1 Library acceptance

-   Public catalog loads without authentication.
-   Search/filter/pagination work with thousands of records.
-   Preview uses preview media, not original files.
-   Locked users cannot obtain original asset URLs.
-   Successful verified purchase grants the correct entitlement exactly
    once.
-   Failed/refunded/charged-back payment updates entitlement according
    to policy.
-   User can open an entitled clip in Studio.
-   Unlicensed/disputed assets cannot be distributed.

## 20.2 Studio acceptance

-   User can create a reaction project from a catalog clip.
-   Text can be added, edited, styled, positioned, timed and deleted.
-   Preview and final export match.
-   Project autosaves and reopens.
-   Invalid asset references and unauthorized workspace access are
    rejected.
-   Export renders a playable MP4 with expected dimensions and audio
    behavior.
-   Failed rendering releases the reserved credit.
-   Retried or duplicated requests do not double-charge.

## 20.3 AI acceptance

-   URL fetch rejects private/internal targets and unsafe redirects.
-   Extracted brand fields are editable.
-   AI output is schema-validated.
-   Provider failure is visible and recoverable.
-   Template fallback is labeled accurately.
-   No fabricated claims or unsupported product facts are inserted into
    generated ads.

## 20.4 Social acceptance

-   User can connect/disconnect eligible accounts.
-   Tokens are not exposed to the browser.
-   Due but unapproved posts are not published.
-   Approved posts with valid accounts can be processed.
-   Duplicate workers do not publish the same post twice where platform
    behavior allows prevention.
-   Failures are recorded and surfaced.
-   Analytics only shows actual retrieved data.

## 20.5 Production acceptance

-   Type checking, linting, tests and production build pass.
-   Database migrations are tested and reversible or have a documented
    recovery strategy.
-   Critical workflows have monitoring and alerts.
-   No cross-workspace data access is possible.
-   No secrets are exposed.
-   Backup and restore procedures are documented.
-   Load tests cover catalog browsing and concurrent rendering.
-   A rollback/recovery plan exists.

------------------------------------------------------------------------

# 21. Recommended implementation milestones

Do not implement everything in one unreviewable change.

### Milestone 0 --- Existing codebase audit

Deliver: - Architecture inventory. - Feature matrix:
complete/incomplete/mock/missing/broken. - Database and route map. -
Provider readiness map. - Risks and migration plan.

No large refactor in this milestone.

### Milestone 1 --- Library data and ingestion

Deliver: - Catalog schema. - Asset/license records. - R2 or existing
object storage integration. - Admin ingestion and processing. -
Thumbnails and preview renditions. - Search/filter/pagination. -
Seed/import tooling for licensed assets.

### Milestone 2 --- Library checkout and entitlement

Deliver: - One-time checkout. - Verified webhook. - Idempotent
entitlement grants. - Secure preview/original access. - Purchase state
UI and tests.

### Milestone 3 --- Reaction Studio MVP

Deliver: - Create project from library clip. - Structured project
schema. - Text overlays and timing. - Preview composition. -
Autosave/reopen. - Undo/redo for core edits.

### Milestone 4 --- Rendering pipeline

Deliver: - Durable queue and worker. - Remotion render. - Object storage
upload. - Render status and retry. - Credit reservation/commit/refund. -
Verified MP4 output.

### Milestone 5 --- AI advertising workflow

Deliver: - Secure URL analysis. - Brand profile. - Script generation and
fallback. - TTS and caption synchronization. - Advertising composition.

### Milestone 6 --- Subscription and workspace workflows

Deliver: - Starter/Growth/Scale configuration. - Monthly credits. -
Billing webhooks. - Campaigns. - Workspace permissions. - Data
export/deletion.

### Milestone 7 --- Social publishing

Deliver: - OAuth integrations. - Scheduling. - Approval flow. -
Publisher workers. - Actual metrics sync.

### Milestone 8 --- Hardening and launch

Deliver: - Security review. - Load/performance testing. - Operational
dashboards. - Backup/restore. - Documentation and runbooks. - Production
launch checklist.

The order may be adjusted to reuse existing completed features, but
dependencies must be respected.

------------------------------------------------------------------------

# 22. Final instructions to the coding agent

-   Read this entire document before coding.
-   Read the companion production design document before designing
    infrastructure or UI.
-   Audit the existing repository before proposing changes.
-   Treat existing code as the source of truth for what currently
    exists; treat this document as the target behavior.
-   Do not create fake integrations, fake analytics, fake provider
    success, fake credentials, or sample customer data in production.
-   Do not implement social publishing with unofficial scraping or
    browser automation.
-   Do not expose original library files without server-side entitlement
    checks.
-   Do not grant access based only on a client redirect after checkout.
-   Do not make a lifetime purchase responsible for unlimited
    variable-cost services.
-   Do not render video inside ordinary short-lived web request
    handlers.
-   Do not consume a credit permanently for a failed render.
-   Do not assume all assets have commercial rights.
-   Do not remove working functionality without a migration plan.
-   Keep types, schemas, API contracts, UI and tests aligned.
-   Update documentation when behavior or architecture changes.
-   After every milestone, report files changed, migrations, environment
    variables, tests run, known limitations and the next milestone.
-   If a required external credential, provider approval or legal asset
    license is unavailable, implement the integration boundary and a
    clear unavailable state; do not pretend the feature is live.
