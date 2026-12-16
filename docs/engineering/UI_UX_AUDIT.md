# UI and UX audit

Reviewed from component source and `globals.css`. The app was not clicked in a browser. States are described from the code paths, not from screenshots.

## Design system

Tokens in `src/app/globals.css`:

| Token | Value | Use |
| --- | --- | --- |
| Canvas | `#FAF8F5` | Page background |
| Surface | `#FFFFFF` | Cards |
| Border | `#EFECE6`, `#E5E0D8` | Dividers |
| Brand | `#D95D39` | Accent, selection, studio badge |
| Action | `#18181B` | Primary buttons |
| Text | `#18181B`, `#52525B`, `#8E8B85` | Primary, secondary, muted |
| Fonts | Newsreader, Plus Jakarta Sans, Inter, Geist Mono | Serif, display, body, mono |

Tailwind 4 is imported in CSS. `@theme inline` maps the variables. Primitives exist: `Button`, `Input`, `Card`, `Badge`, `Modal`. Many screens still use one-off class strings (`rounded-2xl`, `text-xs`, terracotta borders) instead of those primitives. The sidebar, pricing page, and studio do not share one button component consistently. That is visible in the sidebar’s local `Link` classes versus `components/ui/Button.tsx`.

Spacing is mostly Tailwind’s scale. The product shell is a fixed `w-64` sidebar plus a main column (`AppSidebar`). There is no documented mobile drawer in the sidebar file. A 256px sidebar on a 390px screen will crush the canvas unless a parent hides it. `AppShell` was not fully read. Treat mobile navigation as unverified and likely incomplete.

## Information architecture

Signed-in navigation (`AppSidebar`):

Home (`/dashboard`), Campaigns, Studio, Brand, Analytics, Contact Us.

Not in the sidebar: settings integrations, radar (redirects to contact), pricing, onboarding, templates.

Marketing navigation is a separate `Navbar`. The product and the marketing site do not share one nav component.

`/radar` immediately redirects to `/contact`. A user who is sent to radar never sees competitor data. `competitorRadarService.ts` is unused by that page.

The credit badge defaults to `credits = 50`, `maxCredits = 250`, `percentageUsed = 20` when the parent does not pass real ledger values. `AppSidebar` calls it with those defaults. The badge can show 50 credits while the database has 0. That is a trust defect on every shell that uses the sidebar without overriding props.

## Primary screens

| Screen | Purpose in code | Gap |
| --- | --- | --- |
| Home | Marketing plus plan fetch and brand extractor | Client rendered. Loading and error for plans depend on the page’s own state. Not click-tested. |
| Pricing | Lists plans from the API and posts checkout | If the provider is unconfigured, checkout returns 400 with missing env names. The UI must show that. The handler returns those names to the client, which is also a minor information leak. |
| Onboarding | Two steps, scrape, complete | Empty and error states exist only if the page implemented them. The fetch calls are present. |
| Dashboard | Loads accounts, schedule, workspace. Calendar, approval queue, concierge | Data may be seeded fakes. Delete on the calendar calls a missing DELETE route. |
| Campaigns | Loads videos, accounts, workspace | Same seeding risk via videos and accounts GET. |
| Studio | Script, preview, render, schedule, edit post | Polls render status. No shared toast system was found. Paywall is `UpgradePaywallModal`. |
| Brand | Loads and patches workspace | The editable brand record. |
| Analytics | Renders totals from the analytics API | Totals can be written by the API on first view. |
| Blog | Filterable cards in memory | Cards are not articles. Authors are hard-coded in the component. |
| Templates and tools | Niche and utility landing pages | Detail pages are the strongest UI in the marketing set. |
| Legal | Privacy, terms, cookies, retention | Cookie banner components exist. Whether every layout mounts the banner was not confirmed. Root layout does not import `CookieConsentBanner`. Pages that forget it will not show it. |

## Forms and feedback

Inputs use a mix of native controls and `components/ui/Input`. Validation is mostly server Zod. Client-side, onboarding checks required brand and URL only on the server. A failed scrape returns JSON; the modal must surface `error.message`. That wiring was not executed.

There is no global toast or optimistic mutation library. Each page keeps `useState` flags. A failed `fetch` that forgets to set an error flag fails silently. Several pages were not audited line by line for that.

Render success depends on polling. If the job vanishes, the UI needs a timeout. The poll loop in `studio/page.tsx` was not read to its end. Assume it needs a bounded retry before calling the flow done.

## Loading, empty, and error

- Root `error.tsx` and `global-error.tsx` exist.
- No `loading.tsx` files were found. Client pages are responsible for their own skeletons.
- Empty product data is often hidden by API seeding, so the UI may never show a true empty dashboard. After seeding is removed, every list needs an empty state. Those states are not designed yet.
- Analytics empty response exists only when no organization can be resolved. The zeroed JSON is a real empty payload. The page’s rendering of it was not opened.

## Accessibility

Positive, from code:

- Skip link in the root layout.
- `lang="en"`.
- Lucide icons are decorative unless given labels. Links in the sidebar include text, which is the right pattern.
- Cookie and legal pages exist, which is necessary for a consent UI but not sufficient.

Not verified:

- Focus traps in `Modal`.
- Keyboard access on the calendar.
- Contrast of `#8E8B85` on `#FAF8F5` for small metadata. Likely tight for WCAG AA at `text-xs`. Not measured with a contrast tool.
- Form labels associated with inputs on onboarding and contact.
- Remotion player keyboard controls.
- `aria-live` for render progress.

`tests/accessibilityAudit.test.ts` is a script in the repo. It was not run. Its existence is not a WCAG audit.

## Conversion flow

Intended path: marketing scrape, sign up, onboarding, studio render, paywall, checkout.

Breaks:

- Paywall copy and plan prices disagree (`stripe.ts` 49 / 89 / 199, `.env.example` price ids named 20 / 55 / 139, scale credits 180 versus 150).
- Mock checkout can skip payment and land on the dashboard.
- Studio watermark depends on `planTier === "free"`, while new orgs are created at free with 0 credits, so the user hits the paywall before a watermarked export unless a grant happens.
- Contact is a primary nav item inside the product, next to Studio. That pulls people out of the creation loop.

## Onboarding

Two client steps. Middleware will not leave onboarding until a cookie is set. If the complete request succeeds and the cookie write fails, the user is stuck. If the cookie is set and the request fails, the user enters an empty app and GET endpoints may fabricate data. The cookie is not proof of a project.

## Consistency problems

- Two headers: marketing `Navbar` and product `TopHeaderBar`.
- Two session stories: Clerk UI and unused HMAC cookie.
- Demo metrics presented with the same components as real posts. The UI has no “sample data” label in the API response that was read.
- Blog bylines name people who are not established as real staff in this repository. Do not treat those names as verified identities.
- Hard-coded “4:15 PM EST” and “Peak Reach” strings appear in seed data and approval HTML. The product looks scheduled even when the user did not choose that time.

## Do not redesign during the fix

The ivory and terracotta system is coherent. The next UI work should be empty and error states, a real credit badge, removal of silent demo data, and a mobile nav, using the existing tokens.
