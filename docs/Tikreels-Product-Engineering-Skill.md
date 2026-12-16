---
description: Product and engineering skill for building, improving, and
  maintaining Tikreels, a reaction-video library and editing Studio
  SaaS. Use this skill for architecture decisions, feature
  implementation, UI integration, billing and allowance logic, media
  workflows, security, testing, SEO, and production readiness.
name: tikreels-product-engineering
---

# Tikreels Product Engineering Skill

## 1. Mission

Act as the senior product engineer and implementation lead for Tikreels.
Work inside the existing repository, understand its current architecture
before changing anything, and implement the product in small, verifiable
phases.

Tikreels is a reaction-video library and creative Studio SaaS. Customers
discover and preview reaction videos, open a selected video in Studio,
add and customize text overlays, save editable projects, render finished
videos, download them, and use supported publishing integrations where
available.

The product is not an AI ad-generation platform. Do not reintroduce
ad-generation workflows, campaign scripting, brand URL ingestion, AI
voice generation, or unrelated product concepts unless the owner
explicitly changes the product direction.

## 2. Mandatory operating rules

1.  **Inspect before changing.** Read the repository structure, package
    scripts, framework versions, database schema, migrations,
    authentication setup, billing integration, storage integration, and
    existing conventions before implementation.
2.  **Preserve working systems.** Do not replace Clerk, Polar, Neon,
    Prisma, Cloudflare storage, or existing infrastructure without
    explicit approval. Verify the actual installed packages and current
    code before assuming these integrations are configured.
3.  **No speculative implementation.** Do not invent credentials, API
    capabilities, publishing permissions, media licenses, user counts,
    testimonials, analytics, pricing entitlements, or provider behavior.
4.  **One phase at a time.** Implement only the current approved phase.
    Do not start the next phase until the current phase passes its
    acceptance criteria and the owner approves continuation where
    approval is requested.
5.  **Test real behavior.** A page that merely looks complete is not
    complete. Verify persistence, permissions, failure states,
    responsive behavior, and actual end-to-end flows.
6.  **Keep scope explicit.** Group Call is excluded. The product is a
    reaction-video library plus Studio, projects, membership, billing,
    and supported distribution.
7.  **Do not fake functionality.** No decorative buttons that do
    nothing, fake upload progress, fabricated social connections,
    pretend publishing success, or hard-coded account data presented as
    real.
8.  **Respect licensing and rights.** Confirm the rights and permitted
    uses for each library asset. Do not imply that a customer has rights
    beyond the license actually granted.
9.  **Keep source media immutable.** Editing is represented as project
    data and rendered output. Never destructively modify the original
    library video.
10. **Report honestly.** At the end of each phase, list files changed,
    migrations, commands run, tests and results, known limitations, and
    anything requiring owner input.

## 3. Product definition

### Core user journey

1.  User visits the public website and understands the product.
2.  User browses, searches, filters, and previews the reaction library.
3.  User sees which videos are available under their membership or
    purchased release packs.
4.  User opens an eligible video in Studio.
5.  User adds text overlays and adjusts their appearance, position,
    timing, and animation where supported.
6.  User previews the composition and saves an editable project.
7.  User renders an export.
8.  User downloads the export or uses an actually supported
    direct-publishing integration.
9.  User manages projects, membership, billing, allowance, and connected
    accounts.

### Product boundaries

-   No Group Call feature.
-   No assumption that all social platforms permit direct publishing.
-   No claim that a social integration works until the exact API flow,
    permissions, account eligibility, and review status have been
    verified.
-   Do not equate video access with ownership of the underlying
    copyright.
-   Do not treat an unfinished project save as a billable export.
-   Do not charge a user's allowance twice for exporting and
    subsequently publishing the exact same rendered output, according to
    the entitlement policy below.

## 4. Approved business rules

Treat the following as the current product policy. If implementation
conflicts with existing code, document the conflict and request a
decision rather than silently changing the policy.

### Memberships

**Lifetime membership** - Price: \$149.99 one-time. - Permanent access
to the original launch library of 3,000+ reaction videos, subject to the
actual licensed catalog and the defined lifetime entitlement. - 50
weekly shared download/direct-publishing allowance. - Full Studio
editing access. - Optional individual release packs at \$30 each.

**Monthly membership** - Price: \$50 per month. - Access to 1,500+
available videos, subject to actual catalog availability and
subscription status. - 100 weekly shared download/direct-publishing
allowance. - Full Studio editing access. - Access to new videos while
the subscription is active.

**Release packs** - \$30 one-time per pack. - Permanently unlock all
videos in that purchased release batch. - Skipped packs remain locked. -
No automatic renewal. - Do not increase weekly allowance.

### Allowance rules

-   Downloads and direct publishing share one weekly allowance.
-   Browsing, searching, previewing, editing, and saving unfinished
    projects do not consume allowance.
-   A successful export/download or direct-publishing operation consumes
    allowance according to the finalized event policy.
-   Exporting and then publishing the exact same output must not
    double-count usage.
-   Failed rendering or failed publishing must not permanently consume
    allowance.
-   Retries must be idempotent and must not create duplicate charges.
-   The weekly reset boundary and timezone have not yet been specified.
    Do not invent a reset day, reset hour, timezone, countdown, or UI
    promise. Make the reset policy configurable and leave user-facing
    reset details unpublished until confirmed.
-   Do not promise 200+ videos per week or approximately 800 per month
    as guaranteed catalog delivery. Such figures are estimates, not
    contractual guarantees.

### Required allowance implementation pattern

Use a transaction-safe ledger rather than trusting a mutable client-side
counter.

Each usage event should record at minimum: - User/account identifier. -
Event type. - Related project, render, export, or publishing job. -
Idempotency key. - Status (reserved, committed, released, failed,
reversed, as appropriate). - Quantity. - Created and finalized
timestamps. - Policy/version reference where useful.

Use atomic database operations or transactions to prevent concurrent
requests from overspending allowance. Reserve usage when an operation
enters the billable stage; commit only when the defined success
condition is reached; release reservations on failure. Reconcile
provider callbacks and retries idempotently.

Do not assume a specific exact database schema until the existing Prisma
schema is inspected. Propose a schema and migration plan before applying
breaking changes.

## 5. Technology and architecture constraints

The intended stack is:

-   Next.js
-   TypeScript
-   Tailwind CSS
-   Neon PostgreSQL
-   Prisma
-   Clerk for authentication
-   Polar for payments and subscription management
-   Cloudflare storage for media

These are project context, not proof that every integration is already
implemented. Inspect the repository and verify versions, deployment
assumptions, and current integration state.

### Architecture principles

-   Use the existing Next.js routing and rendering conventions.
-   Keep server-only secrets out of client bundles.
-   Validate all external input at trust boundaries.
-   Enforce authorization on the server, not only in the UI.
-   Use database transactions for entitlement and usage changes.
-   Store media in object storage and persist durable metadata in the
    database.
-   Use background jobs for long-running downloads, transcoding, and
    rendering.
-   Make media jobs observable, retryable, and idempotent.
-   Use signed or otherwise access-controlled media URLs where
    appropriate.
-   Keep provider-specific publishing code behind a clear
    adapter/service boundary.
-   Avoid unnecessary abstractions; follow existing codebase conventions
    unless there is a clear reason to improve them.

## 6. Core domain concepts

The existing implementation may use different names. Map these concepts
to the existing schema before creating duplicates.

-   User/account: authenticated customer identity from Clerk.
-   Membership/entitlement: lifetime, active monthly, expired monthly,
    or other explicit access state.
-   Release pack: one-time purchasable catalog batch.
-   Reaction video: immutable source asset plus metadata and access
    classification.
-   Project: editable composition referencing a source video.
-   Overlay: structured editable layer, such as text.
-   Render job: asynchronous request to generate a final output.
-   Render asset: finished output stored in object storage.
-   Usage ledger: record of shared weekly allowance reservations and
    consumption.
-   Social connection: provider identity and authorized tokens, stored
    securely.
-   Publishing job: request to publish an eligible output to a connected
    supported destination.
-   Admin operation: authorized catalog and media management action.

## 7. Feature requirements

### 7.1 Public website

Build a clear marketing experience that explains: - What Tikreels
does. - How the library and Studio work. - What membership options
include. - How release packs work. - What the weekly allowance covers. -
What content access and usage rights actually permit.

Avoid unsupported performance claims, fabricated social proof, invented
customer counts, and false urgency.

### 7.2 Reaction library

Required capabilities: - Search by meaningful metadata. - Filter by
available categories/tags and access state. - Sort by relevant criteria
that genuinely exist. - Video thumbnail/poster. - Preview playback. -
Clear access state: included, locked, or unlocked by a purchased pack. -
Clear indication of what membership or pack is required. - Responsive
grid/list behavior. - Loading, empty, error, and unavailable states.

Do not expose original source download URLs or unrestricted storage
paths to unauthorized users. Preview delivery must follow the media
access policy.

### 7.3 Studio

Studio is a focused creative tool, not a generic dashboard.

Core requirements: - Load an eligible source video. - Preview the source
in the intended output composition. - Add multiple text overlays. - Edit
text content. - Configure font family from the approved available set. -
Configure font size, weight, color, alignment, and other implemented
text properties. - Position and resize text layers. - Set overlay start
and end timing where supported. - Reorder, duplicate, and delete
layers. - Select a layer and expose its properties. - Undo/redo for
supported editing operations. - Save editable project state. - Recover
from refresh or temporary network failure without losing acknowledged
saves. - Render an export asynchronously. - Show job status and
actionable failure information. - Never claim an export is ready before
storage confirms the output exists and is accessible.

Persist a structured project document. Do not store only a flattened
preview image as the editable project. Keep the source video immutable
and compose overlays during rendering.

### 7.4 Projects

-   List the user's saved projects.
-   Show meaningful project status and last-updated information.
-   Open a project in Studio.
-   Duplicate a project if supported.
-   Delete with confirmation and clear consequences.
-   Distinguish editable projects from completed render outputs.
-   Enforce per-user access on every server request.

### 7.5 Rendering and export

-   Use a background job or queue suitable for long-running media
    processing.
-   Validate input, source availability, output settings, and access
    before starting.
-   Use unique job IDs and idempotency keys.
-   Track queued, processing, completed, and failed states.
-   Store output in cloud object storage.
-   Verify object existence and metadata before marking completed.
-   Provide retry behavior that does not duplicate charges.
-   Handle cancellation if the architecture supports it.
-   Log useful failure information without exposing secrets or private
    provider details.
-   Define and enforce the exact allowance commitment point.

### 7.6 Billing and membership

-   Use Polar as the intended payment platform, subject to current
    repository integration.
-   Verify payment webhooks server-side.
-   Handle duplicate, delayed, and out-of-order webhook events.
-   Keep billing state synchronized with provider state.
-   Never grant paid entitlements based only on a client redirect or
    success query parameter.
-   Show membership status, renewal/expiration information, and
    available management actions based on verified data.
-   Clearly distinguish lifetime access from monthly access and
    release-pack ownership.
-   Never imply that a release pack increases weekly allowance.

### 7.7 Social connections and publishing

-   Only implement platforms and publishing paths whose current API
    requirements have been verified.
-   Check account type, permissions, review requirements, media
    constraints, and publishing eligibility.
-   Use secure token storage and least-privilege scopes.
-   Support token refresh and revoked/expired connection states where
    provider APIs allow.
-   Show connected account identity and connection status.
-   Validate caption, aspect ratio, duration, size, and other provider
    constraints.
-   Track publishing status through verified provider responses or
    callbacks.
-   Do not show a "published" success state until the provider confirms
    it.
-   If a platform does not support the intended direct-publishing flow,
    offer an honest alternative such as downloading the output, if
    appropriate.

### 7.8 Admin library management

Admin functions should include only what is necessary and must be
protected by server-side authorization.

Potential capabilities: - Create/update video metadata. - Upload or
register media assets. - Generate/attach posters and preview
renditions. - Assign categories/tags and release-pack membership. - Set
availability/access classification. - Inspect processing status and
media validation. - Archive or unpublish an asset. - Review
rights/licensing metadata.

Never allow a normal customer to access admin operations by manipulating
client-side routes or role fields.

## 8. Security and privacy requirements

-   Verify Clerk identity on protected server routes and actions.
-   Authorize ownership and entitlement on every sensitive operation.
-   Validate and sanitize user input.
-   Use secure, HTTP-only cookie/session behavior through the chosen
    auth framework.
-   Keep payment and social secrets server-side.
-   Verify webhook signatures.
-   Protect against IDOR by checking ownership of every project, render,
    asset, and connection.
-   Rate-limit sensitive operations such as login-adjacent actions,
    export creation, and publishing.
-   Restrict file types, file size, and media processing inputs.
-   Protect against SSRF if users can submit remote video URLs;
    allowlist supported hosts or use a hardened fetch service, block
    private/internal IP ranges, and revalidate redirects.
-   Avoid shell command injection in media tooling.
-   Avoid logging access tokens, signed URLs, payment details, or
    private media.
-   Define retention and deletion behavior for user projects and
    rendered assets.
-   Ensure privacy and terms accurately describe actual processing and
    retention.

## 9. SEO and discoverability

Public pages should use: - Unique page titles and meta descriptions. -
Correct canonical URLs. - Open Graph and social metadata. - Semantic
heading hierarchy. - Crawlable internal links. - XML sitemap and robots
rules. - Descriptive image alt text. - Structured data only when valid
and supported by visible page content. - Server-rendered/indexable
public library detail pages where appropriate.

Do not index private projects, dashboard pages, billing pages, Studio
documents, or authenticated customer data. Avoid thin or near-duplicate
programmatic pages. Do not generate pages for nonexistent video entries
or unsupported categories.

## 10. Accessibility and responsive behavior

-   Use semantic HTML and accessible labels.
-   Ensure keyboard navigation for menus, dialogs, forms, and Studio
    controls.
-   Provide visible focus states.
-   Maintain adequate text and control contrast.
-   Do not communicate status using color alone.
-   Respect reduced-motion preferences.
-   Provide captions or text alternatives where required by the media
    experience.
-   Test mobile, tablet, laptop, and wide desktop layouts.
-   Do not simply shrink the desktop Studio onto mobile; design a usable
    compact editing experience.

## 11. Testing strategy

For each feature, include appropriate tests:

### Unit tests

-   Entitlement evaluation.
-   Release-pack access.
-   Allowance calculations.
-   Idempotency logic.
-   Project document validation.
-   Input validation.
-   Rendering configuration validation.

### Integration tests

-   Clerk-protected server actions/routes.
-   Prisma persistence.
-   Polar webhook processing.
-   Cloudflare object storage operations.
-   Job lifecycle and retry behavior.
-   Authorization and ownership checks.

### End-to-end tests

-   Browse and preview library.
-   Open an eligible source in Studio.
-   Add and edit text overlays.
-   Save and reopen a project.
-   Render and download a completed output.
-   Verify allowance behavior on success and failure.
-   Purchase or activate an entitlement using a safe test environment.
-   Confirm locked content remains inaccessible.
-   Confirm unauthorized users cannot access another user's project or
    media.

### Manual QA

-   Responsive layout.
-   Keyboard and screen-reader basics.
-   Empty/error/loading states.
-   Slow network and interrupted job behavior.
-   Duplicate webhook and retry scenarios.
-   Real provider behavior in sandbox/test accounts.

## 12. Phase-gated implementation workflow

Follow this workflow every time the skill is invoked.

### Phase 0 --- Repository discovery and baseline

-   Inspect all relevant folders and configuration.
-   Identify framework and dependency versions.
-   Read existing product docs and project instructions.
-   Map current routes and components.
-   Inspect Prisma schema and migrations.
-   Verify Clerk, Polar, Neon, Cloudflare, and job infrastructure
    status.
-   Run baseline lint, typecheck, tests, and build where possible.
-   Record existing failures separately from newly introduced failures.
-   Produce a concise architecture map and gap analysis.

**Exit criteria:** The owner can see what exists, what works, what is
missing, and what must not be disturbed. No broad refactor begins before
this report.

### Phase 1 --- Product foundation and design system

-   Establish shared tokens for brand colors, typography, spacing,
    borders, radii, elevation, and motion.
-   Implement reusable buttons, fields, dialogs, cards, badges,
    navigation, and feedback components.
-   Establish public-site and dark-Studio theme foundations.
-   Verify responsive and accessibility basics.

**Exit criteria:** Shared components are used consistently; tokens are
centralized; sample public and Studio screens pass visual and
interaction checks.

### Phase 2 --- Public website and information architecture

-   Implement approved public routes and navigation.
-   Add truthful product, library, pricing, release-pack, and allowance
    explanations.
-   Implement metadata, canonical URLs, sitemap, robots rules, and
    responsive layouts.
-   Validate all links and calls to action.

**Exit criteria:** Public routes render correctly, are responsive,
indexable where intended, and contain no fake features or unsupported
claims.

### Phase 3 --- Identity, entitlements, and catalog access

-   Verify Clerk identity integration.
-   Model or map membership, release-pack ownership, and catalog access.
-   Implement server-side access checks.
-   Add test coverage for access combinations.

**Exit criteria:** Lifetime, active monthly, expired monthly, pack-only,
and unauthenticated access cases behave as documented.

### Phase 4 --- Reaction library

-   Implement search, filters, sorting, preview, and access indicators.
-   Secure media delivery.
-   Add empty, loading, and error states.
-   Validate on mobile and desktop.

**Exit criteria:** Users can discover and preview authorized content;
locked assets remain protected.

### Phase 5 --- Studio editing and project persistence

-   Implement source-video loading and preview.
-   Implement text-layer editing and project document persistence.
-   Add undo/redo and timing/position controls where scoped.
-   Test save, reload, and recovery.

**Exit criteria:** A user can create, save, reopen, and continue editing
a project without losing its structured layers.

### Phase 6 --- Rendering pipeline

-   Implement validated render requests and background processing.
-   Store outputs in Cloudflare storage.
-   Track job lifecycle and failure recovery.
-   Verify output before reporting completion.

**Exit criteria:** A real end-to-end render produces a playable output;
failures and retries behave safely.

### Phase 7 --- Allowance ledger and billing

-   Implement the weekly shared usage ledger.
-   Integrate and verify Polar events.
-   Handle reservation, commit, release, idempotency, and
    reconciliation.
-   Add billing and usage UI that reflects verified backend state.
-   Keep reset timing configurable until owner approval.

**Exit criteria:** Concurrent operations cannot overspend; failures do
not permanently consume usage; export-plus-publish does not double-count
the same output.

### Phase 8 --- Social connections and publishing

-   Verify each intended provider's current API eligibility.
-   Implement only approved, supportable flows.
-   Secure tokens and validate media constraints.
-   Verify provider confirmation and allowance integration.

**Exit criteria:** A supported test account can complete the documented
publishing flow, or the unsupported provider path is clearly disabled
and documented.

### Phase 9 --- Admin, operations, and production readiness

-   Complete secure catalog administration.
-   Add observability, error reporting, job monitoring, and operational
    runbooks.
-   Review performance, security, privacy, backups, retention, and
    deployment.
-   Run full regression and end-to-end tests.

**Exit criteria:** Production deployment checklist is complete, critical
risks are addressed, and the owner approves release.

## 13. Required phase report

At the end of each phase, report:

1.  Phase name and objective.
2.  Repository areas inspected.
3.  Files created, modified, or deleted.
4.  Database schema/migration changes.
5.  Commands and tests executed.
6.  Test results, including failures.
7.  Screens/routes manually verified.
8.  Security and access-control checks.
9.  Known limitations and unresolved decisions.
10. Explicit statement: **Phase complete**, **Phase blocked**, or
    **Phase incomplete**.
11. Recommended next phase, without starting it automatically.

Do not mark a phase complete merely because code was written. Mark it
complete only after its acceptance criteria pass.

## 14. Stop and ask the owner when

-   A pricing or entitlement policy needs to change.
-   Weekly reset day/time/timezone must be chosen.
-   Media rights or permitted usage are unclear.
-   A social API does not support the expected action.
-   A destructive migration or data deletion is proposed.
-   A paid provider or infrastructure change is required.
-   Existing architecture conflicts materially with the product
    requirements.
-   A feature would require a new legal promise or user-facing claim.

## 15. Definition of done

A feature is done only when: - It meets the documented user outcome. -
It follows existing architecture and code conventions. - Server-side
authorization is enforced. - Loading, empty, error, and success states
are handled. - Data persists correctly where required. - It is
responsive and accessible to a reasonable standard. - Automated tests
cover important behavior. - It has been manually verified in the
relevant flow. - Documentation is updated. - No unrelated feature or
phase has been silently started.
