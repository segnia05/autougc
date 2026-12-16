# Master UI/UX Design Specification

## Reaction Video Library & Studio SaaS

**Document type:** Product UI/UX Design Specification\
**Design direction:** Premium Minimal Creative\
**Design reference:** User-provided minimalist editorial product website
image\
**Application:** Next.js SaaS\
**Primary objective:** Design a premium reaction-video discovery,
editing, and publishing experience.

------------------------------------------------------------------------

# 1. Product Design Vision

## 1.1 Product concept

The product is a reaction-video library and creative Studio.

Users should be able to:

1.  Discover reaction videos.
2.  Browse videos by emotion, category, and tags.
3.  Access videos through their membership.
4.  Open a reaction video in Studio.
5.  Add multiple text layers and captions.
6.  Customize typography, colors, positions, and animations.
7.  Preview their composition.
8.  Save editable projects.
9.  Export finished videos.
10. Download or publish videos to supported social platforms.

The interface must make this process intuitive, enjoyable, and
professional.

## 1.2 Design philosophy

Use the supplied visual reference as inspiration, not as a template to
reproduce.

The visual language should communicate:

-   Quality.
-   Simplicity.
-   Creativity.
-   Professionalism.
-   Trust.
-   Ease of use.

Avoid generic SaaS design patterns, excessive gradients, colorful
dashboard cards, decorative icons, unnecessary shadows, and crowded
interfaces.

The product's reaction videos should be the visual focus. Interface
decoration must never compete with the content.

## 1.3 Experience principles

-   **Clarity:** Users should immediately understand what they can do.
-   **Consistency:** Shared components, typography, spacing, and
    interactions should behave consistently.
-   **Content-first design:** Reaction videos should receive more visual
    attention than decorative UI.
-   **Progressive disclosure:** Show important controls first. Reveal
    advanced settings when needed.
-   **Feedback:** Every important action must communicate its result.
-   **Accessibility:** Controls must be keyboard accessible, readable,
    and usable without relying on color alone.
-   **Responsive design:** Every page must be deliberately designed for
    desktop, tablet, and mobile.

------------------------------------------------------------------------

# 2. Global Design System

## 2.1 Color palette

### Light interface

  Token            Value       Usage
  ---------------- ----------- --------------------------------------
  Background       `#FFFFFF`   Main page background
  Surface          `#F7F7F5`   Secondary sections
  Surface muted    `#F1F1EF`   Input and subtle surface backgrounds
  Border           `#E7E7E4`   Dividers and card borders
  Text primary     `#171717`   Main text
  Text secondary   `#737373`   Supporting text
  Text muted       `#A3A3A3`   Metadata and disabled information

### Accent colors

  Token           Value       Usage
  --------------- ----------- -------------------------------------
  Accent          `#6D5CE7`   Primary actions and selected states
  Accent hover    `#5B4ACB`   Hover state
  Accent subtle   `#F0EEFF`   Selected backgrounds

The violet accent must be used sparingly. It must not become a large
decorative background color.

### Semantic colors

  Purpose       Color
  ------------- -----------
  Success       `#16845B`
  Warning       `#B7791F`
  Error         `#C53B3B`
  Information   `#3974C6`

Semantic colors must always be accompanied by text or icons where
appropriate.

### Studio dark palette

  Token                   Value
  ----------------------- -----------
  Studio background       `#141414`
  Studio sidebar          `#1B1B1B`
  Studio panel            `#222222`
  Studio elevated         `#2B2B2B`
  Studio border           `#373737`
  Studio primary text     `#F5F5F5`
  Studio secondary text   `#A3A3A3`
  Studio muted text       `#777777`
  Studio accent           `#8A7BFF`

The dark Studio must remain visually related to the light application
through shared typography, spacing, and accent usage.

## 2.2 Typography

Primary font: **Inter**.\
Alternative: **Geist Sans**.

Typography rules:

-   Use medium and semibold weights for headings.
-   Use regular weight for paragraphs.
-   Avoid excessively bold headings.
-   Use consistent line heights.
-   Keep paragraphs at comfortable reading widths.
-   Use tabular numerals for prices, counters, and usage information.

Suggested scale:

  Usage                           Size
  ----------------- ------------------
  Homepage hero       64--80px desktop
  Page title                  36--48px
  Section heading             24--32px
  Card heading                16--20px
  Body                        14--16px
  Supporting text             12--14px
  Small metadata              11--12px

Mobile typography must scale down without making important headings
difficult to read.

## 2.3 Spacing

Use a consistent 4px spacing foundation.

-   4px: tiny inline gaps.
-   8px: compact controls.
-   12px: component spacing.
-   16px: standard spacing.
-   24px: grouped content.
-   32px: section spacing.
-   48px: large section spacing.
-   64--96px: major page sections.

Desktop content should have generous horizontal margins and a consistent
maximum content width.

## 2.4 Borders and radii

-   Small controls: 6--8px.
-   Standard cards: 10--12px.
-   Large panels: 14--16px.
-   Modal dialogs: 16px.
-   Pills: fully rounded only when appropriate.

Borders should be subtle. Avoid excessive drop shadows.

## 2.5 Buttons

Three primary button styles:

**Primary:** Solid accent background, clear text, used for the most
important action.\
**Secondary:** Neutral background or outlined surface.\
**Ghost:** No visible background until hover, used for secondary toolbar
and navigation actions.

Buttons must include:

-   Default state.
-   Hover state.
-   Pressed state.
-   Focus-visible state.
-   Disabled state.
-   Loading state.

Use clear labels such as "Open in Studio", "Save project", and "Export
video". Avoid vague labels such as "Continue" when a more descriptive
action is possible.

## 2.6 Icons

Use one consistent icon family, preferably Lucide.

Icons should be simple, recognizable, and consistently sized. Do not use
emojis as interface icons. Icon-only buttons require accessible labels
and tooltips where appropriate.

## 2.7 Motion

Use motion to communicate state changes.

  Interaction          Recommended duration
  ------------------ ----------------------
  Hover                          120--180ms
  Button press                   100--150ms
  Dropdown                       150--200ms
  Modal                          180--240ms
  Page transitions               180--250ms

Use restrained easing. Respect the user's reduced-motion preference.
Avoid constant floating animations, pulsing decorations, and unnecessary
animated backgrounds.

------------------------------------------------------------------------

# 3. Global Application Structure

## 3.1 Public navigation

Navigation items:

-   Logo.
-   Library.
-   How It Works.
-   Pricing.
-   Blog.
-   Sign In.
-   Get Started.

Desktop:

-   White or near-white background.
-   Thin bottom border.
-   Logo aligned left.
-   Navigation centered or grouped toward the right.
-   Authentication actions at the far right.
-   Sticky navigation where appropriate.

Mobile:

-   Logo on the left.
-   Menu control on the right.
-   Expandable navigation panel.
-   Prominent Get Started action.

## 3.2 Customer application navigation

Desktop sidebar:

**Main** - Overview. - Reaction Library. - Studio. - My Projects.

**Account** - Usage & Plan. - Connected Accounts. - Settings.

Sidebar requirements:

-   Consistent width.
-   Clear active state.
-   Collapsible behavior.
-   Accessible keyboard navigation.
-   Tooltips when collapsed.
-   Responsive mobile drawer.

The primary Create Video action should be easily discoverable.

## 3.3 Application top bar

Include:

-   Current page title or breadcrumb.
-   Weekly allowance indicator.
-   Notification control if notifications exist.
-   User profile menu.

Do not fill the top bar with unnecessary icons.

## 3.4 Authentication

Use Clerk for sign-in and sign-up. The visual treatment should match the
public website. Do not build a separate authentication system.

------------------------------------------------------------------------

# 4. Homepage --- `/`

## 4.1 Purpose

The homepage must communicate the product's value immediately and guide
visitors toward exploring the library or purchasing membership.

## 4.2 Navigation

Use the public navigation structure described above.

## 4.3 Hero section

Design:

-   Spacious editorial layout.
-   Large headline.
-   Short supporting paragraph.
-   Two clear calls to action.
-   Large visual composition featuring actual reaction-video content.

Suggested headline:

**"Every reaction has a story."**

Supporting text:

"Discover a library of expressive reaction videos. Make every clip your
own with a creative Studio built for effortless video editing."

Primary CTA: **Explore the Library**.\
Secondary CTA: **See How It Works**.

The hero should not use generic AI illustrations or unrelated stock
photography.

### Hero image requirements

Create a cinematic editorial composition using multiple reaction-video
frames.

Image characteristics:

-   Realistic human expressions.
-   Strong visual variety.
-   Carefully balanced composition.
-   Neutral or dark backgrounds where appropriate.
-   High-quality photography or video stills.
-   No embedded text.
-   No logos or watermarks.
-   No fake interface elements.

Prefer a composition made from actual approved reaction-video thumbnails
so the hero accurately represents the product.

## 4.4 Featured reactions section

Heading: **"Reactions worth sharing."**

Display a curated selection of reaction videos.

Each item includes:

-   Video thumbnail.
-   Reaction title.
-   Category.
-   Optional short description.
-   Preview interaction.

Use a balanced grid with generous gaps.

-   Desktop: 3--4 columns depending on card size.
-   Tablet: 2--3 columns.
-   Mobile: 2 columns where thumbnails remain usable, otherwise one
    column.

The images must be actual library assets, not unrelated stock images.

## 4.5 How it works section

Three steps:

1.  Find your reaction.
2.  Make it your own.
3.  Download or publish.

Each step uses a small visual demonstration. Use actual product
screenshots or short video demonstrations where possible.

## 4.6 Studio showcase

Show a realistic screenshot of the actual Studio.

Heading: **"Your reaction. Your creativity."**

Describe the editing experience:

-   Add text.
-   Customize captions.
-   Choose animations.
-   Preview your composition.

CTA: **Explore the Studio**.

Do not use a fictional editor screenshot that does not match the
implemented product.

## 4.7 Membership preview

Present the Lifetime and Monthly memberships. Use the approved product
pricing and entitlement rules. Link to the full Pricing page.

## 4.8 Final CTA

A large, simple section:

**"Ready to create something worth sharing?"**

CTA: **Explore the Library**.

## 4.9 Footer

Include:

-   Logo and short product description.
-   Product links.
-   Library links.
-   Pricing.
-   Blog.
-   Contact.
-   Privacy.
-   Terms.
-   Cookies.
-   Copyright.

------------------------------------------------------------------------

# 5. Pricing Page --- `/pricing`

## 5.1 Purpose

Explain membership options and remove confusion about library access and
usage allowances.

## 5.2 Page layout

1.  Page heading.
2.  Short explanation.
3.  Two primary membership cards.
4.  Feature comparison.
5.  Release pack explanation.
6.  Weekly allowance explanation.
7.  Frequently asked questions.
8.  Final CTA.

## 5.3 Lifetime membership

**Price: \$149.99 one-time.**

Benefits:

-   Permanent access to the original launch library of 3,000+ reaction
    videos.
-   50 weekly download/direct-publishing allowance.
-   Full Studio editing.
-   Optional individual release packs for \$30 each.

Explain that future release packs are not automatically included unless
explicitly stated by the plan.

## 5.4 Monthly membership

**Price: \$50 per month.**

Benefits:

-   Access to the available monthly membership library.
-   100 weekly download/direct-publishing allowance.
-   Full Studio editing.
-   Access to new reaction videos while the subscription remains active.

## 5.5 Release packs

Explain:

-   Each pack costs \$30 once.
-   A pack permanently unlocks all videos in that release batch.
-   Skipped packs remain locked until purchased.
-   A pack purchase does not increase the weekly allowance.
-   No automatic renewal.

## 5.6 Allowance explanation

Clearly state:

-   Downloads and direct social publishing use the same allowance.
-   Editing and previewing do not consume allowance.
-   Saving unfinished projects does not consume allowance.
-   Failed rendering or publishing must not permanently consume
    allowance.
-   Exporting and then publishing the same exact output must not
    double-count.

Do not display an invented weekly reset timezone or reset date.

## 5.7 Pricing interaction

-   Selecting a plan should take the user into the appropriate checkout
    flow.
-   Clearly indicate recurring versus one-time payments.
-   Show payment errors and success states.
-   Never imply that a purchase succeeded until the payment provider
    confirms it.

------------------------------------------------------------------------

# 6. Public Reaction Library --- `/library`

## 6.1 Purpose

Allow visitors to discover the available reaction-video collection.

## 6.2 Header

Title: **"Find the perfect reaction."**

Supporting text: "Explore expressive moments for every mood and
situation."

Include a prominent search field.

## 6.3 Category navigation

Use horizontal category chips or a compact category sidebar.

Initial suggested categories:

-   Funny & Comedy.
-   Surprise & Shock.
-   Confusion.
-   Anger & Frustration.
-   Sadness & Emotion.
-   Celebration.
-   Side-Eye & Judgment.
-   Thinking & Realization.
-   Animals.
-   Babies & Kids.
-   Celebrities & Public Figures.
-   Sports Reactions.
-   Romance.
-   Dramatic Reactions.

Categories must be managed by administrators, not permanently hardcoded
into the interface.

## 6.4 Search and filters

Search by:

-   Reaction name.
-   Emotion.
-   Category.
-   Tags.

Filters:

-   Category.
-   Emotion.
-   Recently added.
-   Popularity, if reliable usage data exists.
-   Release batch.
-   Membership availability.

Show active filters and provide a Clear All action.

## 6.5 Video cards

Every card includes:

-   Thumbnail.
-   Preview affordance.
-   Reaction name.
-   Category.
-   Optional tags.
-   Access status where necessary.

Card interactions:

-   Hover reveals a subtle preview affordance.
-   Clicking opens the reaction detail page.
-   Opening Studio is an explicit action.

Do not autoplay audio on hover.

## 6.6 Loading, empty, and error states

**Loading:** Skeleton cards matching final card dimensions.

**No results:** "Nothing found for this search." Provide a Clear Filters
action.

**Error:** "Unable to load the reaction library." Provide Retry.

The page must never appear empty simply because content is loading.

------------------------------------------------------------------------

# 7. Reaction Details --- `/library/[id]`

## 7.1 Layout

Use a two-column desktop layout.

Left:

-   Large video preview.
-   Preview controls.
-   Video metadata.

Right:

-   Reaction title.
-   Description.
-   Category and emotion.
-   Tags.
-   Release information.
-   Membership access information.
-   Open in Studio CTA.

Mobile:

-   Video preview first.
-   Metadata and actions below.
-   Sticky primary action only if it does not obscure content.

## 7.2 Locked content

When users do not have access:

-   Show a preview if permitted.
-   Explain why the content is locked.
-   Explain the relevant membership or release pack.
-   Provide the correct purchase or upgrade route.

Do not reveal original downloadable media URLs through the browser.

------------------------------------------------------------------------

# 8. Customer Dashboard --- `/dashboard`

## 8.1 Purpose

The dashboard should help users continue creating, understand their
allowance, and discover newly available reactions.

## 8.2 Page hierarchy

1.  Welcome heading.
2.  Main Create Video action.
3.  Usage and membership summary.
4.  Continue working.
5.  Recently added reactions.
6.  Recent activity.
7.  Connected accounts status.

## 8.3 Welcome area

Heading: **"Welcome back."**

Supporting text: "Your next reaction is ready to create."

Primary CTA: **Create a Video**.\
Secondary CTA: **Browse Library**.

## 8.4 Usage summary

Display:

-   Weekly allowance used.
-   Weekly allowance remaining.
-   Membership type.
-   Reset information only when the actual reset policy has been
    established.

Use a simple progress indicator.

Never imply that editing, saving, or previewing uses allowance.

## 8.5 Continue working

Display recent editable projects.

Each item:

-   Thumbnail.
-   Project name.
-   Last edited date.
-   Status.
-   Edit action.

Show a useful empty state for new users.

## 8.6 Recently added reactions

Display a curated selection of accessible new content. CTA: **Browse all
reactions**.

## 8.7 Recent activity

Display meaningful events:

-   Project saved.
-   Render completed.
-   Download completed.
-   Publishing completed.
-   Failed job requiring attention.

Do not invent analytics or display meaningless metrics.

------------------------------------------------------------------------

# 9. Studio --- `/studio`

## 9.1 Design priority

The Studio is the most important interface in the application.

It must feel like a professional creative application. Use a dedicated
dark interface. Avoid normal SaaS dashboard layouts inside the editor.

## 9.2 Studio architecture

The Studio contains:

1.  Top toolbar.
2.  Left tool panel.
3.  Central preview canvas.
4.  Right properties panel.
5.  Bottom editing timeline.

Desktop should display these areas simultaneously.

Tablet should support collapsible panels.

Mobile should use a simplified editing experience with a full-screen
preview and expandable controls.

## 9.3 Top toolbar

Left:

-   Back to projects.
-   Project title.

Center or right:

-   Save status.
-   Undo.
-   Redo.
-   Preview.

Far right:

-   Export.

The save state must distinguish:

-   Saving.
-   Saved.
-   Save failed.
-   Offline or connection issue.

## 9.4 Left tool panel

### Media

Show the selected reaction video and its basic information. Do not
permit users to replace the original with unauthorized media.

### Text

Allow users to add multiple text layers. Text layer creation should be
immediate and intuitive.

### Captions

Allow users to add and edit caption layers.

### Animations

Show available entrance, exit, and emphasis animation presets.

### Styles

Show typography and caption presets. Presets should be visual previews
rather than text-only lists.

## 9.5 Central preview canvas

The main preview should use the correct video aspect ratio. Default
format: **9:16**.

Features:

-   Play and pause.
-   Timeline scrubber.
-   Current time.
-   Duration.
-   Zoom.
-   Safe-area guides.
-   Selected-layer outlines.
-   Direct text positioning where supported.

Preview rendering must reflect the actual composition as closely as
technically possible.

## 9.6 Properties panel

When no layer is selected, show general project information.

When text is selected:

-   Text content.
-   Font family.
-   Font weight.
-   Font size.
-   Color.
-   Alignment.
-   Background.
-   Outline.
-   Shadow.
-   Opacity.
-   Position.
-   Rotation.
-   Start time.
-   End time.
-   Animation.

When captions are selected:

-   Caption content.
-   Typography.
-   Position.
-   Color.
-   Background.
-   Timing.
-   Animation.
-   Caption layout.

Controls must be grouped into understandable sections. Advanced settings
should be collapsible.

## 9.7 Timeline

The timeline must support:

-   Original video track.
-   Multiple text layers.
-   Caption layers.
-   Layer selection.
-   Start and end timing.
-   Dragging and resizing where supported.
-   Playhead.
-   Playback controls.
-   Zooming.

Each layer must have a clear label and visual representation. The
selected layer should be clearly highlighted. The timeline must remain
usable at different zoom levels.

## 9.8 Saving

Projects must preserve editable data.

Store structured layer information, timing, styles, and other editing
properties.

Do not overwrite the original library video.

Use clear autosave feedback.

## 9.9 Export

Before rendering, display:

-   Video preview.
-   Output format.
-   Resolution.
-   Estimated processing state where reliable.
-   Relevant usage allowance information.

Export states:

-   Ready.
-   Queued.
-   Rendering.
-   Completed.
-   Failed.

A failed rendering job must not permanently consume the weekly
allowance.

Do not allow the frontend to claim an export succeeded before the server
confirms completion.

------------------------------------------------------------------------

# 10. Projects --- `/projects`

## 10.1 Purpose

Replace the old Campaigns experience with a clear project management
area.

## 10.2 Page header

Title: **"My Projects"**

Supporting text: "Your drafts, exports, and published videos in one
place."

Primary CTA: **Create a Video**.

## 10.3 Filters

-   All.
-   Drafts.
-   Rendering.
-   Ready.
-   Published.
-   Failed.

## 10.4 Project cards

Display:

-   Thumbnail.
-   Project title.
-   Original reaction name.
-   Last edited.
-   Status.
-   Available actions.

Actions:

-   Edit.
-   Preview.
-   Download.
-   Publish.
-   Delete.

Only display actions that are valid for the current project state.

## 10.5 Empty states

No projects: "Your creative workspace starts here." CTA: Explore
Reactions.

No drafts: "Unfinished projects will appear here."

No published videos: "Your published videos will appear here."

------------------------------------------------------------------------

# 11. Settings --- `/settings`

Organize settings into clear sections.

## Account

-   Profile information.
-   Account preferences.

## Billing

-   Current membership.
-   Payment history.
-   Billing status.
-   Subscription management where applicable.

## Usage

-   Weekly allowance.
-   Usage history where available.
-   Reset policy information.

## Connections

-   TikTok connection.
-   Instagram connection.
-   Connection status.
-   Reauthorization.
-   Disconnect.

Only show publishing options supported by verified platform integrations
and the user's account eligibility.

## Preferences

-   Notifications.
-   Interface preferences.
-   Other supported settings.

------------------------------------------------------------------------

# 12. Administration

## 12.1 Admin overview --- `/admin`

Create a functional administration dashboard.

Show useful operational information:

-   Total library videos.
-   Draft videos.
-   Published videos.
-   Processing failures.
-   Release batches.
-   Upload activity.

Only show metrics backed by actual data.

## 12.2 Admin library --- `/admin/library`

The main content-management interface.

Features:

-   Upload video.
-   Upload preview.
-   Edit metadata.
-   Assign categories.
-   Assign emotions.
-   Add tags.
-   Assign release batch.
-   Save draft.
-   Publish.
-   Unpublish.
-   Search.
-   Filter.
-   Bulk actions.

## 12.3 Upload form

Fields:

-   Original video file.
-   Preview video file.
-   Title.
-   Description.
-   Category.
-   Emotion.
-   Tags.
-   Release batch.
-   Publishing status.

Show file validation and upload progress. Show processing failures with
actionable explanations.

## 12.4 Release management

Administrators must be able to:

-   Create a release batch.
-   Name the batch.
-   Add videos.
-   Review its content.
-   Set its availability.
-   Publish or unpublish it.

Release availability and entitlement must be controlled by backend
rules.

------------------------------------------------------------------------

# 13. Legal and Support Pages

## Privacy --- `/privacy`

Use a readable legal-document layout with:

-   Clear heading.
-   Last updated date.
-   Table of contents where useful.
-   Proper heading hierarchy.
-   Comfortable line length.

## Terms --- `/terms`

Use the same visual system.

## Cookies --- `/cookies`

Explain cookie usage and preferences accurately.

## Contact --- `/contact`

Include:

-   Clear contact heading.
-   Short supporting copy.
-   Contact form.
-   Submission feedback.
-   Relevant support information.

Do not invent support contact details.

## Blog --- `/blog`

Create an editorial content layout.

Blog index:

-   Featured article.
-   Article grid.
-   Categories where useful.
-   Search if there is sufficient content.

Blog detail:

-   Readable article width.
-   Featured image.
-   Title.
-   Publication information.
-   Table of contents where appropriate.
-   Related articles.

Avoid making the blog look like an unrelated news portal.

------------------------------------------------------------------------

# 14. Image and Media Art Direction

Imagery is central to this product. The reaction videos themselves are
the primary visual assets.

## 14.1 Asset hierarchy

Priority:

1.  Actual reaction-video thumbnails.
2.  Actual short reaction previews.
3.  Actual Studio screenshots.
4.  Custom editorial graphics.
5.  Supporting decorative assets only when necessary.

## 14.2 Reaction thumbnail requirements

Use actual approved reaction footage.

Each thumbnail should:

-   Clearly communicate the facial expression or action.
-   Have a consistent crop.
-   Be visually sharp.
-   Avoid unnecessary text.
-   Avoid watermarks.
-   Preserve the subject's natural appearance.
-   Be generated from the corresponding video rather than unrelated
    stock imagery.

Do not create misleading images of people and present them as actual
library content.

## 14.3 Recommended media formats

  Asset                     Recommended format
  ------------------------- ---------------------------------------------
  Video thumbnail           WebP or AVIF
  Preview video             Optimized MP4 or supported streaming format
  Product screenshots       WebP
  Logos                     SVG
  Icons                     SVG or icon library
  Editorial illustrations   SVG or WebP

Use responsive image sizes. Lazy-load content below the fold. Provide
useful alt text.

## 14.4 Homepage imagery

Use an editorial composition of reaction-video stills.

Suggested composition:

-   One dominant expressive reaction.
-   Two or three smaller complementary reactions.
-   Neutral backgrounds.
-   Natural lighting.
-   Consistent image treatment.
-   No unnecessary embedded words.

The image should communicate variety and personality.

## 14.5 Studio showcase imagery

Use actual screenshots from the implemented Studio.

Capture:

-   Full editor interface.
-   Text layer editing.
-   Caption editing.
-   Timeline.
-   Export flow.

Do not use invented screenshots as proof of functionality.

## 14.6 Empty-state illustrations

Use minimal custom SVG illustrations only when they materially improve
understanding.

Prefer typography and a useful CTA over large decorative empty-state
artwork.

## 14.7 Asset inventory

  Asset                            Initial quantity Placement
  ------------------------------ ------------------ ----------------------------
  Logo and variations                          3--4 Entire website
  Hero reaction composition                       1 Homepage
  Featured reaction thumbnails                8--12 Homepage
  Library thumbnails                  One per video Library
  Preview videos                      One per video Library and details
  Studio screenshots                           4--6 Homepage, onboarding, help
  Pricing illustrations                        0--2 Pricing
  Empty-state illustrations                    2--4 Dashboard and projects
  Social platform icons             Official assets Connections
  Blog featured images                  Per article Blog

These quantities are planning targets, not a requirement to fabricate
assets. Actual library footage should be used wherever the product is
representing real reaction content.

------------------------------------------------------------------------

# 15. Responsive Design

## Desktop

Desktop is the primary full-feature experience.

Requirements:

-   Full navigation.
-   Spacious content.
-   Multi-column video grids.
-   Full Studio panels.
-   Usable editing timeline.

## Tablet

Requirements:

-   Collapsible navigation.
-   Adaptive video grids.
-   Collapsible Studio panels.
-   Touch-friendly controls.
-   No horizontal page overflow.

## Mobile

Requirements:

-   Mobile navigation.
-   Single-column or carefully sized two-column content.
-   Touch-friendly buttons.
-   Optimized video previews.
-   Accessible forms.
-   Simplified Studio editing.
-   No tiny timeline controls.

The mobile Studio must be a deliberate experience, not merely the
desktop editor scaled down.

------------------------------------------------------------------------

# 16. Accessibility

Implement:

-   Keyboard navigation.
-   Visible focus states.
-   Accessible form labels.
-   Proper heading hierarchy.
-   Screen-reader labels.
-   Sufficient contrast.
-   Reduced-motion support.
-   Captions where appropriate.
-   Accessible modal behavior.
-   Error messages associated with their inputs.

Do not communicate status using color alone.

------------------------------------------------------------------------

# 17. Global Loading, Empty, Error, and Success States

Every data-driven page must be designed for all relevant states.

**Loading:** Skeletons matching actual content dimensions. No
unnecessary page jumps.

**Empty:** Explain why the section is empty and provide a useful next
action.

**Error:** Explain what failed. Provide retry where appropriate. Avoid
exposing technical server errors.

**Success:** Confirm the completed action and provide the next useful
action.

**Disabled:** Explain why the action is unavailable when necessary.

These states are part of the design, not optional implementation
details.

------------------------------------------------------------------------

# 18. Final Route Inventory

## Public

-   `/`
-   `/pricing`
-   `/library`
-   `/library/[id]`
-   `/blog`
-   `/contact`
-   `/privacy`
-   `/terms`
-   `/cookies`

## Authentication

-   `/sign-in`
-   `/sign-up`
-   `/sso-callback`

## Customer

-   `/dashboard`
-   `/studio`
-   `/projects`
-   `/settings`
-   `/settings/billing`
-   `/settings/connections`

## Administration

-   `/admin`
-   `/admin/library`

Legacy routes should redirect to the correct replacement where
appropriate. Unneeded old advertising-product routes must not remain as
broken or misleading pages.

------------------------------------------------------------------------

# 19. Implementation and Design Acceptance

The design is not complete when the pages merely look similar to a
reference.

Each route must be checked for:

1.  Correct layout.
2.  Correct typography.
3.  Correct spacing.
4.  Correct responsive behavior.
5.  Correct content hierarchy.
6.  Correct navigation.
7.  Correct interactions.
8.  Loading states.
9.  Empty states.
10. Error states.
11. Accessibility.
12. Functional integration with existing backend behavior.

The redesign must preserve working business logic, database behavior,
authorization, payment rules, storage behavior, and existing application
functionality unless a separate approved implementation change is
required.

The AI coding agent must inspect the existing codebase before modifying
it.

It must not invent backend capabilities simply to make a UI look
complete.

It must implement in approved phases, test each phase, document issues,
and stop for review before continuing.

------------------------------------------------------------------------

# 20. Design Success Criteria

The final product should feel:

-   Premium without being unnecessarily expensive-looking.
-   Minimal without feeling empty.
-   Creative without becoming visually chaotic.
-   Professional without feeling complicated.
-   Modern without relying on short-lived visual trends.

The user journey should be straightforward:

**Discover → Select → Customize → Preview → Save → Export → Publish.**

Every page and interaction must support this journey.

This document is the master visual and UX direction for the product.
More detailed page-level wireframes, component specifications, image
inventories, and implementation acceptance criteria should be created
from it before development begins.

------------------------------------------------------------------------

# 21. Recommended Next Design Deliverables

This master document establishes the shared visual direction. Before
implementation, expand it into the following page-level design
documents:

1.  **Public Website Design:** Exact section layouts, page wireframes,
    responsive behavior, image placements, and interactions for the
    homepage, pricing, public library, reaction details, blog, contact,
    and legal pages.
2.  **Customer Application Design:** Detailed dashboard, projects,
    settings, billing, and connections layouts, including all states.
3.  **Studio Design:** Detailed editor wireframes, every toolbar and
    panel, text and caption controls, timeline interactions, preview
    behavior, and export flow.
4.  **Admin Design:** Upload workflows, library management, release
    management, bulk actions, and processing states.
5.  **Asset Production Guide:** Image prompts where custom imagery is
    appropriate, asset dimensions, aspect ratios, formats, naming
    conventions, and placement map.
6.  **AI Agent Implementation Guide:** Codebase audit requirements,
    implementation phases, testing requirements, visual QA, and approval
    gates.

The coding agent should not begin a full redesign based only on
high-level descriptions. Each page-level specification should be
completed and approved before the corresponding implementation phase.
