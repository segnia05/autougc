# Tikreels --- Complete UI/UX Plan

**Document purpose:** Detailed product and interface specification for
designing and implementing the Tikreels public website, customer
application, reaction library, Studio, projects, billing, settings, and
admin experience.

**Brand:** Tikreels\
**Tagline:** Find your reaction. Make it yours.\
**Brand voice:** Confident and professional\
**Logo direction:** Reaction Signal --- faithful vector recreation of
the approved concept\
**Visual direction:** Warm Editorial Creative for public pages; focused
dark workspace for Studio.

------------------------------------------------------------------------

# 1. Product and UX foundations

## 1.1 Product definition

Tikreels is a reaction-video library and creative Studio SaaS.

Users discover reaction videos, preview content, access videos through
membership or release-pack purchases, customize selected videos in
Studio using editable text overlays, save projects, render finished
outputs, download them, and use supported direct-publishing integrations
when those integrations are genuinely available.

This is not an AI ad-generation product. Do not design ad-script
generation, product URL ingestion, voice generation, campaign creation,
or group calling.

## 1.2 Primary user goals

1.  Understand what Tikreels offers.
2.  Find a reaction video that fits their content.
3.  Know whether the video is included or locked.
4.  Customize the video quickly and predictably.
5.  Save work and return later.
6.  Export a finished video without uncertainty about usage limits.
7.  Understand membership, release packs, and weekly allowance.
8.  Manage projects and connected accounts.

## 1.3 UX principles

-   Make the library the product's most tangible value.
-   Let users preview before committing to an edit.
-   Keep access restrictions clear before users enter Studio.
-   Make the Studio focused and predictable.
-   Keep source media immutable; edits are project instructions and
    rendered outputs.
-   Distinguish saving a project from rendering/exporting it.
-   Explain allowance at the point where it matters.
-   Never make a user guess whether an action costs allowance.
-   Keep billing and content-access language consistent.
-   Use honest states; never simulate a completed operation.
-   Prefer progressive disclosure over exposing every control at once.
-   Preserve work through autosave or explicit save confirmation.
-   Design mobile behavior intentionally rather than compressing desktop
    layouts.

------------------------------------------------------------------------

# 2. Brand and design system

## 2.1 Brand foundation

-   Name: Tikreels
-   Tagline: Find your reaction. Make it yours.
-   Positioning: reaction-video library and creative Studio.
-   Personality: confident, professional, trustworthy, capable,
    approachable.
-   Public appearance: warm, modern, editorial.
-   Studio appearance: dark, focused, professional.

## 2.2 Color tokens

### Public-facing palette

  Token                   Value       Intended use
  ----------------------- ----------- ------------------------------------
  `brand.primary`         `#B9573B`   Main actions, links, highlights
  `brand.primary-hover`   `#A64A32`   Hover/pressed state
  `surface.page`          `#F6F2EC`   Warm page background
  `surface.default`       `#FFFFFF`   Cards and primary surfaces
  `surface.subtle`        `#EDE5DB`   Secondary sections and muted cards
  `text.primary`          `#26221F`   Main text
  `text.secondary`        `#756B63`   Supporting text
  `border.default`        `#E4DBD1`   Dividers and outlines

### Studio palette

  Token                     Value       Intended use
  ------------------------- ----------- -------------------------------------
  `studio.background`       `#171615`   Main workspace
  `studio.panel`            `#211F1D`   Panels and toolbars
  `studio.elevated`         `#2B2825`   Popovers and elevated surfaces
  `studio.accent`           `#D57959`   Active controls and primary actions
  `studio.text.primary`     `#F5F0EA`   Main text
  `studio.text.secondary`   `#AAA098`   Supporting text
  `studio.border`           `#393430`   Panel and control boundaries
  `studio.timeline`         `#201E1C`   Timeline surface

### Semantic colors

-   Success: `#26845B`
-   Warning: `#C18A3A`
-   Error: `#C64D45`
-   Information: `#527DAA`

Semantic colors must not be used as decoration. Status must also be
communicated through text or iconography, not color alone.

## 2.3 Typography

-   DM Serif Display: selected marketing display headlines only.
-   Inter: all body copy, navigation, buttons, forms, dashboard, Studio,
    and data labels.
-   Logo wordmark: Inter SemiBold direction.

Recommended desktop type scale:

  Style     Size / line-height
  --------- --------------------
  Display   64px / 1.05
  H1        48px / 1.1
  H2        36px / 1.2
  H3        24px / 1.3
  H4        18px / 1.4
  Body      16px / 1.6
  Small     14px / 1.5
  Caption   12px / 1.4

Scale headings down on tablet and mobile. Do not use large display
typography inside dense Studio controls.

## 2.4 Layout and spacing

-   Main content max width: 1280px.
-   Wide marketing sections: up to 1440px.
-   Desktop page gutters: 64px.
-   Tablet gutters: 32px.
-   Mobile gutters: 20px.
-   Base spacing unit: 4px.
-   Marketing section vertical spacing: 96--120px.
-   Card radius: 12--16px.
-   Large panel radius: 20px.
-   Button radius: 8--10px.
-   Control radius: 6--8px.

Use consistent spacing tokens. Do not introduce arbitrary one-off values
without a clear need.

## 2.5 Logo usage

Use the approved Reaction Signal logo assets: - Horizontal primary logo
for website headers. - Standalone symbol for compact navigation and app
icon. - Light-background version on cream/white. - Dark-background
version on charcoal Studio surfaces. - Monochrome version where a
single-color treatment is required.

The production SVG should be treated as the source of truth. Preserve
geometry and clear space. Do not add arbitrary gradients, shadows,
rotations, or distortions.

## 2.6 Components

Create a shared component system for: - Buttons: primary, secondary,
tertiary/ghost, destructive. - Inputs: text, search, textarea, select,
checkbox, radio, switch. - Cards: standard, interactive, media, pricing,
project. - Badges: access, status, plan, processing state. - Dialogs and
confirmation modals. - Dropdown menus and tooltips. - Tabs and segmented
controls. - Toasts and inline alerts. - Skeleton loaders. - Empty
states. - Pagination or load-more controls. - Video preview/player
shell. - Usage allowance indicator. - Navigation and responsive menu.

Each interactive component must include hover, focus, active, disabled,
loading, and error states as appropriate.

------------------------------------------------------------------------

# 3. Information architecture and routes

## 3.1 Public routes

  -----------------------------------------------------------------------
  Route                               Purpose
  ----------------------------------- -----------------------------------
  `/`                                 Main marketing homepage

  `/pricing`                          Membership and release-pack
                                      explanation

  `/library`                          Public discovery entry and library
                                      preview

  `/library/[id]`                     Shareable reaction video detail, if
                                      content is intended to be public

  `/blog`                             Only if a real editorial program
                                      exists

  `/contact`                          Contact/support information

  `/privacy`                          Privacy policy

  `/terms`                            Terms of service

  `/cookies`                          Cookie information where required
  -----------------------------------------------------------------------

Public video detail pages must not expose protected source media or
private metadata. Decide which metadata is safe for indexing.

## 3.2 Authentication routes

  -----------------------------------------------------------------------
  Route                               Purpose
  ----------------------------------- -----------------------------------
  `/sign-in`                          Clerk sign-in

  `/sign-up`                          Clerk sign-up

  `/sso-callback`                     Only if required by the installed
                                      Clerk configuration
  -----------------------------------------------------------------------

Use Clerk for authentication. Do not implement a second custom
authentication system.

## 3.3 Customer application routes

  Route                     Purpose
  ------------------------- ---------------------------------------
  `/dashboard`              Customer overview and next actions
  `/library`                Authenticated full library
  `/studio`                 Studio entry or project/source editor
  `/projects`               Saved editable projects
  `/settings`               Account overview
  `/settings/billing`       Membership, purchases, billing
  `/settings/connections`   Supported connected social accounts

If public and authenticated library routes share `/library`, handle the
experience based on authentication and access without creating confusing
duplicate URLs.

## 3.4 Admin routes

  Route              Purpose
  ------------------ ------------------------------
  `/admin`           Admin overview
  `/admin/library`   Catalog and media management

Admin access must be enforced server-side. Hiding links is not
authorization.

## 3.5 Redirects and cleanup

Where legacy routes exist: - `/campaigns` → `/projects` -
`/settings/integrations` → `/settings/connections` - `/studio/reaction`
→ `/studio`

Remove obsolete ad-generation routes only after checking inbound links
and existing users. Use redirects where a semantic replacement exists;
otherwise return an appropriate not-found response.

------------------------------------------------------------------------

# 4. Global navigation and responsive shell

## 4.1 Public header

Desktop: - Left: Tikreels logo. - Center or right: Product/Library,
Pricing, optional genuine resources. - Right: Sign in and primary CTA
such as "Explore library" or "Get started".

Keep navigation concise. Do not add menu items that lead to empty or
unfinished pages.

Mobile: - Logo on the left. - Menu control on the right. - Expandable
accessible navigation. - Sign-in and primary CTA inside the menu or a
clear compact action.

Header behavior: - Remains readable over the page background. - Sticky
behavior only if it improves navigation. - Avoid oversized header
height. - Active state should be clear but restrained.

## 4.2 Authenticated application navigation

Recommended desktop shell: - Sidebar or compact top navigation for
Dashboard, Library, Projects, and Settings. - Main content region. -
Account menu. - Membership/allowance summary in an appropriate
persistent location.

Mobile: - Compact top bar. - Accessible menu or bottom navigation for
primary destinations. - Do not squeeze a full desktop sidebar into a
narrow screen.

## 4.3 Global feedback

Every asynchronous action should have: - Immediate acknowledgement. -
Progress or pending state where meaningful. - Success confirmation only
after server/provider confirmation. - Actionable failure state. - Retry
when retry is safe. - No duplicate submission on repeated clicks.

------------------------------------------------------------------------

# 5. Page-by-page UI/UX specification

# 5.1 Homepage --- `/`

## Goal

Explain Tikreels immediately, show the reaction-video experience,
demonstrate how Studio customization works, and move users toward the
library or membership decision.

## Section 1 --- Hero

-   Warm ivory background.
-   Header at top.
-   Two-column desktop layout.
-   Left: headline, supporting paragraph, primary and secondary actions.
-   Right: strong real product/library/Studio visual. Prefer an
    authentic product composition over generic stock photography.

Suggested H1: **Find your reaction. Make it yours.**

Supporting copy: "Discover reaction videos, customize them in Studio,
and prepare your next video for sharing."

Primary CTA: "Explore the library"\
Secondary CTA: "See how it works"

Do not claim AI automation or publishing support unless those features
are actually available.

Mobile: - Stack copy above media. - Keep primary CTA visible without
excessive scrolling. - Use a properly cropped product visual.

## Section 2 --- Product value points

Three concise value points: 1. Discover reaction videos. 2. Customize in
Studio. 3. Save and export your work.

Use small icons or restrained visual markers. Each item should link or
scroll to relevant detail.

## Section 3 --- Reaction library preview

-   Heading: "Find the right reaction."
-   Short explanation.
-   Show a curated selection of actual catalog thumbnails.
-   Show category labels only if categories exist.
-   CTA: "Explore the library".

Do not use fake placeholder videos as if they were real catalog entries.

## Section 4 --- Studio demonstration

-   Heading: "Make every reaction your own."
-   Show an actual Studio screenshot or working product demonstration.
-   Explain text overlays and customization that are implemented.
-   CTA: "Explore the Studio" or "Browse videos".

Avoid presenting controls or capabilities that do not exist yet.

## Section 5 --- How it works

Three or four steps: 1. Browse the library. 2. Choose a video. 3.
Customize in Studio. 4. Export or share through supported options.

Use a numbered layout with concise descriptions.

## Section 6 --- Membership preview

-   Introduce monthly and lifetime options.
-   Explain the distinction between membership access and release packs.
-   Show accurate prices and allowance.
-   CTA: "Compare plans".

Do not hide material limitations below the fold.

## Section 7 --- FAQ

Answer genuine high-value questions: - What is Tikreels? - How does the
reaction library work? - What does the Studio let me customize? - What
is included in monthly membership? - What does lifetime membership
include? - What are release packs? - How does weekly allowance work? -
Does saving a project consume allowance? - What happens when a monthly
membership ends? - What content rights are included?

Answers must match the actual terms and product behavior.

## Section 8 --- Final CTA and footer

-   Short confident closing message.
-   CTA to explore library or pricing.
-   Footer links to product, pricing, support, privacy, terms, and any
    real social channels.

## Homepage states and responsive QA

-   All CTA links resolve.
-   Product imagery has useful alt text.
-   No layout shift from media loading.
-   Mobile hero is readable and actions are accessible.
-   Page is crawlable and has one clear H1.

------------------------------------------------------------------------

# 5.2 Pricing --- `/pricing`

## Goal

Make the pricing model understandable, especially the difference between
lifetime access, monthly access, release packs, and weekly usage
allowance.

## Section 1 --- Header and intro

H1: "Choose how you access Tikreels."

Explain that customers can choose recurring access or a one-time
lifetime option.

## Section 2 --- Membership comparison

### Lifetime

-   \$149.99 one-time.
-   Permanent access to the original launch library of 3,000+ reaction
    videos, subject to the actual licensed catalog and entitlement
    definition.
-   50 weekly shared download/direct-publishing allowance.
-   Full Studio editing.
-   Optional \$30 individual release packs.

CTA: "Get lifetime access".

### Monthly

-   \$50/month.
-   Access to 1,500+ available videos, subject to catalog availability
    and active subscription.
-   100 weekly shared download/direct-publishing allowance.
-   Full Studio editing.
-   Access to new videos while the subscription is active.

CTA: "Get monthly access".

The two plans should be compared side by side on desktop and stacked on
mobile.

## Section 3 --- Release packs

Explain: - Each pack costs \$30 once. - Purchasing a pack permanently
unlocks all videos in that release batch. - Skipped packs remain
locked. - No automatic renewal. - Packs do not increase weekly
allowance.

Show release pack cards only when real packs and their contents exist.

## Section 4 --- Allowance explanation

Use a clear visual explanation: - Downloads and direct publishing share
the weekly allowance. - Browsing, previewing, editing, and saving
unfinished projects do not consume it. - Failed rendering or publishing
does not permanently consume allowance. - Exporting then publishing the
same exact output does not double-count, under the defined policy.

Do not show a reset countdown or a reset date/time until the owner
confirms the weekly reset boundary and timezone.

## Section 5 --- Comparison table

Suggested rows: - Price. - Payment type. - Library access. - New release
access. - Studio editing. - Weekly allowance. - Release pack
eligibility. - What happens when subscription ends.

Use precise, short labels and a mobile-friendly horizontally scrollable
comparison or stacked comparison cards.

## Section 6 --- FAQ and final CTA

Include billing, cancellation, lifetime definition, pack ownership,
access limitations, and usage questions.

## Pricing states

-   Loading current verified plan state.
-   Payment pending.
-   Payment success only after verified provider confirmation.
-   Payment failure.
-   Existing active membership.
-   Already purchased release pack.
-   Expired monthly membership.
-   Checkout unavailable.

Never grant entitlement based only on a client-side return URL.

------------------------------------------------------------------------

# 5.3 Library --- `/library`

## Goal

Make it fast and satisfying to find a usable reaction video while
clearly communicating access.

## Page header

H1: "Explore the reaction library."

Supporting text: "Browse reaction videos and find the right starting
point for your next creation."

## Search and filters

Top area: - Search input. - Category filter if catalog categories
exist. - Access filter: All, Included, Locked, Unlocked by pack, where
applicable. - Sort options based on real fields, such as newest or most
relevant. - Clear filters action.

Do not add filters for metadata that is not actually stored.

## Video grid

Each card should include: - Video thumbnail/poster. - Title or
descriptive name. - Category/tag if real. - Duration if available. -
Access badge. - Preview action. - Open/customize action.

Avoid excessive metadata. Make the video preview the dominant visual.

Desktop: - Responsive grid, typically 3--4 columns depending on width. -
Consistent thumbnail aspect ratio. - Clear card hover and focus
behavior.

Tablet: - 2--3 columns.

Mobile: - 1--2 columns depending on thumbnail readability and device
width. - Large touch targets. - Filters in a drawer or compact panel.

## Preview behavior

-   Open an accessible dialog or detail view.
-   Play/pause controls.
-   Show clear close action.
-   Do not autoplay with sound.
-   Prevent background page scroll where appropriate.
-   Make preview failure understandable.
-   Do not expose unrestricted original media URLs.

## Access behavior

For an included video: - Explain that it is included with the user's
current access. - Offer "Customize in Studio".

For a locked video: - Explain what access is needed. - Link to the
relevant pricing or release pack. - Do not let a locked user enter an
editing workflow that cannot be completed.

For an unlocked release-pack video: - Show that it is unlocked. - Allow
Studio entry subject to other entitlement rules.

## Empty, loading, and error states

Empty search: "No videos match your search. Try another term or clear
your filters."

No catalog content: "New reaction videos will appear here when
available."

Error: "Videos couldn't be loaded. Try again."

Loading: Use thumbnail-shaped skeletons, not generic spinners for the
entire page.

------------------------------------------------------------------------

# 5.4 Reaction video detail --- `/library/[id]`

Use this page if individual video pages are intentionally shareable and
safe for public indexing.

## Layout

-   Breadcrumb: Library / category / video.
-   Large video preview.
-   Title and verified metadata.
-   Access status.
-   Primary CTA.
-   Related videos if a genuine relationship exists.

## CTA behavior

-   Eligible customer: "Customize in Studio".
-   Locked customer: "View access options".
-   Visitor: "Sign in to continue" or browse pricing.

Do not reveal protected source files, private storage URLs, or
admin-only metadata.

## SEO

-   Unique title and description based on real metadata.
-   Canonical URL.
-   Open Graph image using an authorized poster.
-   Noindex if the page is private, thin, or not intended for public
    discovery.

------------------------------------------------------------------------

# 5.5 Sign-in and sign-up

Use Clerk's existing components and configuration.

Design requirements: - Match Tikreels palette and typography. - Keep the
form focused. - Include logo and concise context. - Ensure redirect
behavior is safe and validated. - Handle loading, provider error, and
session states.

Do not build custom credential storage or duplicate Clerk functionality.

------------------------------------------------------------------------

# 5.6 Dashboard --- `/dashboard`

## Goal

Give returning users a useful starting point and direct access to their
active work.

## Section 1 --- Welcome

-   Greeting based on the signed-in account where appropriate.
-   Concise next action.
-   Primary CTA: "Explore library".
-   Secondary CTA: "Continue editing" if a recent project exists.

## Section 2 --- Membership and allowance summary

Show: - Current membership type. - Membership status. - Weekly allowance
used/remaining based on verified ledger data. - Clear explanation that
downloads and direct publishing share the allowance. - Reset details
only when the reset policy is finalized.

Do not invent usage data or display stale counters as current.

## Section 3 --- Recent projects

-   Project thumbnail/preview.
-   Project title.
-   Last updated.
-   Status.
-   Open action.

Empty state: "Your projects will appear here. Choose a reaction video to
start creating."

## Section 4 --- Quick actions

-   Explore library.
-   Open projects.
-   Manage membership.
-   Connect an account, only if a real supported integration exists.

Avoid dashboard charts or metrics that do not help the user's next task.

------------------------------------------------------------------------

# 5.7 Studio --- `/studio`

## Goal

Provide a focused environment for editing text overlays on a selected
reaction video and preparing an export.

The Studio is the most interaction-dense part of Tikreels and deserves a
dedicated design and testing cycle.

## Desktop workspace structure

Recommended layout:

1.  Top toolbar.
2.  Left panel: layers and available editing objects.
3.  Center: video preview/canvas.
4.  Right panel: selected layer properties.
5.  Bottom: timeline or timing controls if timing is supported.

Use resizable panels only if they improve real workflows. Avoid
overloading the first release with advanced controls.

### Top toolbar

Include: - Back to library/projects. - Project title, editable if
supported. - Save status. - Undo. - Redo. - Preview/playback control if
not already on canvas. - Export action.

Save status examples: - "Saving..." - "Saved" - "Changes not saved" -
"Unable to save --- retry"

Never show "Saved" before persistence is confirmed.

### Left panel --- layers

-   "Add text" action.
-   Layer list.
-   Select layer.
-   Rename layer if supported.
-   Reorder.
-   Duplicate.
-   Delete.
-   Visibility toggle if implemented.

Each layer row should show a short text preview and selection state.

Empty state: "Add text to start customizing this video."

### Center --- preview canvas

-   Show the selected reaction video.
-   Preserve intended output aspect ratio.
-   Display overlay text in its actual position and scale.
-   Provide safe-area guides if useful.
-   Show selection bounds for the active text layer.
-   Keep controls outside the output composition.
-   Provide play/pause and scrub controls where supported.

The source video must remain unchanged. The canvas is a preview of
source plus project overlays.

### Right panel --- properties

For a selected text layer: - Text content. - Font family from the
implemented set. - Font size. - Weight. - Color. - Alignment. -
Position. - Size/scale. - Outline or shadow only if supported by the
renderer. - Timing controls if supported. - Animation controls only if
implemented and rendered consistently.

Use clear labels and sensible defaults. Avoid exposing renderer-specific
technical options to ordinary users.

### Timeline

If timing is included: - Video track. - Text layer tracks. - Layer
start/end handles. - Current playhead. - Zoom/scroll behavior. - Clear
snapping and selection behavior. - Keyboard support for essential
operations where practical.

If timing is not in the first implementation, do not show a fake
timeline. Use a simpler layer list and preview.

### Studio interaction requirements

-   Add multiple text layers.
-   Edit each independently.
-   Move and resize layers.
-   Reorder layers.
-   Duplicate and delete layers.
-   Undo and redo supported operations.
-   Save project document.
-   Reopen and continue editing.
-   Preview final composition.
-   Start render.
-   Track render status.
-   Download completed output.

The editor must persist structured project data, not only a flattened
preview.

## Export flow

Clicking Export should open a clear export panel/dialog.

Show: - Output format and resolution only where supported. - Any actual
cost/allowance implication. - Destination: download or supported direct
publish. - Final confirmation.

Explain allowance before starting the operation. Saving a project does
not consume allowance.

After confirmation: - Show queued/processing state. - Allow the user to
leave the page if job tracking supports it. - Display verified
completion. - Provide download only after output storage is confirmed. -
On failure, explain retry behavior and ensure allowance reservation is
released according to policy.

## Studio mobile behavior

Do not force the desktop multi-panel layout into a phone viewport.

Recommended mobile structure: - Preview canvas at top. - Compact
toolbar. - Bottom sheet or tabbed panels for Layers and Properties. -
Contextual editing controls. - Large touch targets. - Sticky save/export
controls only if they do not obstruct editing. - Timeline becomes
horizontally scrollable or simplified.

Mobile must support the core workflow: select source, add text, edit,
save, and export where the underlying render workflow supports it.

## Studio states

-   Source loading.
-   Source unavailable.
-   Project loading.
-   Unsaved changes.
-   Saving.
-   Saved.
-   Save failed.
-   Render queued.
-   Render processing.
-   Render completed.
-   Render failed.
-   Entitlement lost or expired.
-   Allowance exhausted.
-   Network disconnected/reconnected.

Every state needs a clear explanation and an appropriate next action.

------------------------------------------------------------------------

# 5.8 Projects --- `/projects`

## Goal

Help users find, continue, and manage their saved creative work.

## Layout

-   H1: "Your projects".
-   Search if users can have many projects.
-   Sort by last updated or created date.
-   Optional status filter.
-   Project grid/list toggle only if both layouts add value.

Project card: - Thumbnail. - Project name. - Source video title. - Last
updated. - Project status. - Open action. - More menu: duplicate/delete
if implemented.

Empty state: "Your projects will appear here after you save your first
creation."

Delete: - Confirmation dialog. - Explain whether rendered exports are
also deleted or retained. - Never silently delete related files unless
the retention policy says so.

------------------------------------------------------------------------

# 5.9 Settings overview --- `/settings`

Provide a clean settings navigation with: - Account information from
Clerk. - Billing and membership. - Connected accounts. -
Privacy/security actions where implemented.

Do not duplicate Clerk profile management unnecessarily.

------------------------------------------------------------------------

# 5.10 Billing --- `/settings/billing`

## Sections

1.  Current membership.
2.  Membership benefits.
3.  Weekly allowance summary.
4.  Purchased release packs.
5.  Billing portal/manage subscription action.
6.  Transaction or purchase history if available from verified provider
    data.

Show: - Monthly or lifetime. - Current status. - Price. -
Renewal/expiration information where applicable. - Included library
access. - Weekly allowance. - Pack ownership.

Be precise about what happens after monthly membership ends. Do not
imply that monthly-access videos remain available after expiry unless
policy says so.

## Billing states

-   Active.
-   Payment pending.
-   Payment failed.
-   Past due, if provider supports it.
-   Canceled but active until period end, if applicable.
-   Expired.
-   Lifetime.
-   Checkout unavailable.

Use provider-confirmed state only.

------------------------------------------------------------------------

# 5.11 Connected accounts --- `/settings/connections`

Only show integrations that have actually been implemented and approved
for the required use case.

For each supported provider: - Provider name and icon. - Connected/not
connected state. - Account identity if permitted. - Connect action. -
Reconnect action if token expires. - Disconnect action with
confirmation. - Permission explanation.

Do not advertise direct publishing merely because an OAuth login or
account connection exists. Connection and publishing capability are
different.

------------------------------------------------------------------------

# 5.12 Admin --- `/admin`

## Overview

Keep the admin interface operational and restrained.

Potential information: - Catalog asset counts. - Media processing
status. - Recent asset failures. - Pending review items. - Storage or
job health only if actual telemetry exists.

Do not fabricate metrics.

## Library management --- `/admin/library`

Functions, subject to existing implementation: - Add/register asset. -
Edit metadata. - Assign category/tags. - Assign release pack. - Set
access classification. - Attach poster/preview. - Check media processing
state. - Archive/unpublish asset. - Record license/rights metadata.

Use explicit confirmation for destructive operations. Protect all
operations with server-side admin authorization.

------------------------------------------------------------------------

# 6. Cross-product interaction specifications

## 6.1 Search

-   Debounce network requests appropriately.
-   Preserve search term when opening/closing filters where useful.
-   Provide clear button.
-   Support keyboard submission.
-   Display no-results state.
-   Avoid firing requests for every keystroke if it creates unnecessary
    load.

## 6.2 Dialogs and drawers

-   Focus moves into the dialog on open.
-   Escape closes non-destructive dialogs.
-   Focus returns to trigger on close.
-   Background interaction is prevented when appropriate.
-   Destructive confirmation clearly identifies the object and
    consequence.

## 6.3 Toasts and alerts

Use toasts for brief confirmations. Use inline alerts for persistent or
action-required problems.

Examples: - "Project saved." - "Connection expired. Reconnect to
continue." - "Your export is processing." - "Your export couldn't be
completed. Your allowance reservation has been released." Only show the
latter if the backend confirms it.

## 6.4 Loading

Use skeletons shaped like the content being loaded. Avoid full-page
spinners when the page shell can render immediately.

## 6.5 Motion

-   Short, purposeful transitions.
-   No excessive parallax or decorative animation.
-   Respect reduced-motion preference.
-   Never delay a core interaction for an animation.

------------------------------------------------------------------------

# 7. Content and copy rules

## Brand voice

Confident and professional: - Clear. - Direct. - Benefit-led. -
Accurate. - Calm. - Respectful of user time.

Avoid: - Overuse of exclamation marks. - Excessive emojis. - Unsupported
superlatives. - "Go viral" guarantees. - Claims about AI if not part of
the actual feature. - Fake urgency, fabricated testimonials, user
counts, or results.

## Approved messaging foundation

Tagline: **Find your reaction. Make it yours.**

Positioning: "Tikreels is a reaction-video platform that helps creators
discover reaction content, customize videos in Studio, and prepare them
for sharing."

Example UI language: - "Explore the reaction library." - "Customize in
Studio." - "Your projects." - "Your export is processing." - "Choose the
access that fits your workflow."

Use "reaction library", "Studio", "project", "export", "download",
"release pack", "weekly allowance", and "membership" consistently.

------------------------------------------------------------------------

# 8. Accessibility requirements

-   Semantic page landmarks and heading order.
-   One clear H1 per page.
-   Keyboard access to all interactive controls.
-   Visible focus indicator.
-   Proper labels and descriptions for fields.
-   Accessible modal and drawer behavior.
-   Sufficient contrast for text and controls.
-   Status conveyed through text/icon as well as color.
-   Useful alt text for meaningful images.
-   Captions or transcripts where required for video content.
-   Reduced-motion support.
-   Touch targets appropriate for mobile.
-   Do not rely on hover as the only way to reveal actions.

------------------------------------------------------------------------

# 9. SEO and public-page requirements

Public routes: - Unique title and meta description. - Canonical URL. -
Open Graph and social metadata. - Crawlable internal links. - Semantic
heading hierarchy. - Descriptive image alt text. - XML sitemap. -
Correct robots directives. - Structured data only when it accurately
reflects visible content.

Private routes: - Dashboard, projects, Studio, billing, settings, and
admin pages should not be indexed. - Do not expose user content in
public sitemaps. - Avoid leaking protected metadata through
server-rendered HTML or API responses.

Library detail pages should be indexed only if they contain useful,
authorized, unique content and are intended to be public.

------------------------------------------------------------------------

# 10. Performance and media UX

-   Use responsive image sizes and modern formats.
-   Lazy-load below-the-fold media.
-   Load thumbnails before full video where possible.
-   Avoid loading every video source on initial page load.
-   Use poster images and explicit dimensions to reduce layout shift.
-   Use streaming/range delivery where supported by the media
    infrastructure.
-   Ensure signed media URLs expire appropriately.
-   Avoid sending original source media to clients when a preview
    rendition is sufficient.
-   Monitor media startup time, render completion, and job failure rates
    using actual telemetry.

------------------------------------------------------------------------

# 11. Responsive behavior matrix

  -----------------------------------------------------------------------
  Area              Desktop           Tablet            Mobile
  ----------------- ----------------- ----------------- -----------------
  Public header     Full navigation   Condensed         Menu

  Homepage hero     Two columns       Balanced          Single column
                                      stack/split       

  Library           3--4 columns      2--3 columns      1--2 columns

  Pricing           Side-by-side      Stacked or        Stacked
                                      compact           

  Dashboard         Sidebar + content Compact           Mobile navigation
                                      navigation        

  Studio            Multi-panel       Reduced panels    Preview + bottom
                    workspace                           sheets

  Projects          Multi-column grid 2 columns         1 column or
                                                        compact 2

  Settings          Sidebar + content Compact sidebar   Stacked
                                                        navigation
  -----------------------------------------------------------------------

Test at minimum: - Small mobile width. - Typical mobile width. - Tablet
portrait and landscape. - Laptop. - Wide desktop.

Do not define breakpoints solely by device names; verify actual content
behavior.

------------------------------------------------------------------------

# 12. UX analytics and product measurement

Instrument only events that are genuinely useful and
privacy-appropriate.

Potential events: - Public CTA clicked. - Library search submitted. -
Filter applied. - Preview started. - Video detail opened. - Studio
opened. - Text layer added. - Project saved. - Export requested. -
Export completed/failed. - Download completed. - Publishing
attempt/completed/failed. - Checkout started/completed/failed. - Release
pack purchased.

Do not send sensitive content, private overlay text, access tokens,
signed URLs, or unnecessary personal data to analytics.

Useful product measures: - Library-to-Studio conversion. -
Preview-to-Studio conversion. - Project save completion. - Render
success rate. - Median render duration. - Export failure rate. -
Allowance reservation/commit/release accuracy. - Checkout conversion. -
Membership cancellation/expiration. - Support incidents related to
access or allowance.

Use real data only. Do not put fabricated figures in marketing UI.

------------------------------------------------------------------------

# 13. Implementation and QA sequence

Implement in controlled phases. Do not attempt every page and feature in
one large unverified change.

## Phase 0 --- Existing codebase audit

-   Inspect existing route structure and app shell.
-   Inspect current design tokens and component library.
-   Inspect authentication, billing, database, and storage integrations.
-   Identify existing features and technical debt.
-   Capture baseline lint, typecheck, test, and build status.

Acceptance: - Architecture map and gap analysis exist. - Existing
working functionality is identified. - No broad refactor has started
without a plan.

## Phase 1 --- Design system

-   Implement public palette and dark Studio palette.
-   Load typography.
-   Build shared controls and layout primitives.
-   Implement responsive navigation shells.
-   Verify contrast, keyboard states, and component behavior.

Acceptance: - Tokens centralized. - Reusable components implemented. -
Public and Studio sample screens use the system consistently.

## Phase 2 --- Public pages

Suggested order: 1. Homepage. 2. Pricing. 3. Public library entry. 4.
Contact/legal shells using approved legal content.

Acceptance: - All routes render. - CTA links work. - SEO metadata is
correct. - Mobile layout passes review. - No unsupported claims.

## Phase 3 --- Catalog and access experience

-   Library grid.
-   Search and filters.
-   Preview dialog.
-   Locked/included/unlocked states.
-   Server-side entitlement enforcement.

Acceptance: - Real catalog data is displayed. - Protected assets remain
protected. - Search and filters work. - All relevant states are handled.

## Phase 4 --- Dashboard and projects

-   Dashboard summary.
-   Recent projects.
-   Projects listing.
-   Open, duplicate, delete where implemented.
-   Ownership checks.

Acceptance: - User sees only their own projects. - Project state
persists. - Empty and error states work.

## Phase 5 --- Studio

-   Workspace shell.
-   Preview canvas.
-   Layer list.
-   Text properties.
-   Structured project document.
-   Save and reopen.
-   Undo/redo where supported.
-   Responsive compact editing.

Acceptance: - User can add multiple text layers, customize them, save,
reopen, and continue editing. - Preview matches persisted project
state. - No destructive source-video changes.

## Phase 6 --- Rendering

-   Render request.
-   Job status.
-   Output storage.
-   Retry/failure handling.
-   Verified download.

Acceptance: - Real playable output produced. - Completion is not shown
before storage verification. - Failed jobs recover safely.

## Phase 7 --- Billing and allowance UX

-   Membership page.
-   Release-pack ownership.
-   Usage ledger display.
-   Checkout and webhook verification.
-   Allowance explanation at export/publish points.

Acceptance: - UI reflects verified backend state. - No duplicate usage
charge. - Failed operations release reservation. - Reset timing is not
fabricated.

## Phase 8 --- Supported connections and publishing

-   Only verified providers.
-   Connection states.
-   Permission explanation.
-   Publishing validation and job tracking.

Acceptance: - Real supported provider flow tested. - Provider
confirmation required for success. - Unsupported paths are not
advertised.

## Phase 9 --- Admin and production polish

-   Admin catalog management.
-   Accessibility review.
-   Performance review.
-   SEO validation.
-   Security checks.
-   Cross-browser and responsive regression.
-   Error monitoring and operational documentation.

Acceptance: - All critical user flows pass. - No unresolved critical
security issues. - Production release checklist is approved.

------------------------------------------------------------------------

# 14. Definition of UX completion

A page is not complete because its screenshot looks polished.

A page is complete when: - It solves its stated user goal. - Content is
accurate. - Every visible control has a real behavior. - Loading, empty,
success, disabled, and error states are considered. - Data is correct
and authorized. - Keyboard and mobile behavior are usable. - Layout is
responsive. - Performance is acceptable. - SEO behavior is appropriate
for public/private status. - Tests and manual verification are
documented.

------------------------------------------------------------------------

# 15. Decisions that must not be invented

The following remain subject to explicit product-owner confirmation or
technical verification:

1.  Weekly allowance reset day, time, and timezone.
2.  Exact licensing rights and permitted uses for each reaction video.
3.  Exact catalog contents and whether all advertised counts are
    currently available.
4.  Social platforms and specific direct-publishing permissions that can
    be supported.
5.  Exact rendering formats, resolution, duration limits, and processing
    constraints.
6.  Whether mobile Studio supports the complete editing feature set in
    the first release.
7.  Retention/deletion behavior for projects and exported media.
8.  Final legal terms and privacy wording.

Do not fabricate these decisions in UI copy, code, or marketing.

------------------------------------------------------------------------

# 16. Final design direction

Tikreels should feel like a premium creator product with a clear
distinction between discovery and creation:

-   Public website: warm ivory, sand, terracotta, editorial typography,
    strong product imagery.
-   Library: visual-first, searchable, organized, access-transparent.
-   Studio: dark charcoal, precise controls, focused preview, clear
    layer editing.
-   Dashboard: practical and calm, centered on projects and next
    actions.
-   Billing: transparent and easy to compare.
-   Admin: functional and secure, not consumer-marketing styled.

The product should be visually distinctive because of its real
reaction-video content and disciplined brand system---not because it
uses excessive decoration.
