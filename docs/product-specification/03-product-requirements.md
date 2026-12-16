# 03 — Product requirements

Each requirement is for the **approved** product. "Exists today" means the current code already does it. Acceptance criteria are testable.

## FR-1 Library browse

Purpose: a customer finds a clip without downloading the catalog.

Behavior: paginated list of cards (title, duration, aspect, category, emotion, tags, locked or available). Search by title and description. Filter by category, emotion, and tag. The list response contains no storage keys and no full MP4.

Authorization: published clips are visible according to entitlement rules in `05` and `06`. Anonymous users may see locked cards and previews. They may not open Studio.

Edge cases: empty catalog, expired license, archived asset, cursor past the end.

Acceptance: a request with `limit=24` returns at most 24 items and a cursor. A response body does not contain `originalKey`. An archived asset is absent.

Exists today: pagination, category filter, signed preview of the original file, license gate. Emotions and locked-versus-available badges for two catalogs do not exist.

## FR-2 Open in Studio

Purpose: the selected source loads into an editable project.

Behavior: create or reopen one `VideoProject` per workspace and source asset. Load a playable preview. Do not copy or alter the original object.

Authorization: Lifetime can open launch-library assets. Monthly can open assets marked available to subscribers while the subscription is active. A pack owner can open assets in that batch. Admin bypass remains for platform admins only.

Acceptance: a second open of the same asset returns the same project id. Another workspace cannot read the project.

Exists today: create-or-reopen and admin bypass. Catalog split does not exist, so entitlement is a single library flag.

## FR-3 Studio edit

Purpose: overlay the customer's words on the reaction.

Behavior: multiple text layers; font, size, weight, color, alignment, italic, background, shadow; position; resize; start and end; text animation; captions with timing and style; preview; save and reopen.

Authorization: project owner or same-organization editor. Viewers cannot save.

Acceptance: two layers with different times both appear in preview only inside their ranges, and the exported MP4 matches positions within a 2% frame tolerance.

Exists today: one layer, style and drag, save, scaled preview. No resize handle, no animation, no caption track in the UI.

## FR-4 Render and download

Purpose: produce an MP4 of source plus overlays.

Behavior: enqueue a job, poll status, store the file, return a short-lived download URL. Allowance is reserved at job start and committed when the file is stored, unless this output was already committed for the same user action family (see FR-6). Failure releases the reservation once.

Authorization: organization member with edit rights and remaining allowance, or an already-paid output being downloaded again.

Acceptance: a failed render leaves the weekly counter unchanged. The HTTP handler returns before Remotion finishes.

Exists today: credit deduct and refund, Remotion render, status poll. The worker runs in the web process. The unit is a monthly credit, not a weekly allowance.

## FR-5 Publish

Purpose: send a finished output to TikTok or Instagram through official APIs.

Behavior: customer picks a connected account and a time, or publishes immediately. The job records platform post id only when the platform returns one. Failure stores a redacted error and releases the allowance if this publish was the consuming action and it failed before the platform accepted the video.

Authorization: connected account belongs to the organization. Tokens never go to the browser.

Acceptance: a response without `publish_id` or Instagram media id does not mark the post published and does not store a guessed URL.

Exists today: schedule record and publisher functions with that success rule. Live publish is unverified. YouTube returns not available.

## FR-6 One allowance for one output

Purpose: export then publish of the same file is one weekly use.

Behavior: the first successful consume (stored render **or** accepted publish of that render) commits one unit. The other action on the same `rendered_output_id` does not commit a second unit. Two different renders are two units. Retry of a failed publish does not commit twice.

Acceptance: ledger for one video id shows a single committed row after export and a later successful publish.

Does not exist.

## FR-7 Admin ingest

Purpose: the operator adds clips.

Behavior: upload original, store or generate a two-second preview, set category, emotion, tags, title, description, launch-library or batch membership, draft or publish. Archive hides the asset without deleting customer projects that already reference it.

Authorization: platform admin only.

Acceptance: a draft is absent from the public list. Publishing without a license record and a positive duration fails.

Exists today: upload original, auto license, publish checks, categories and tags. No emotion, no batch, no preview file, no bulk upload.

## FR-8 Payments

Purpose: Polar is the only provider that grants access.

Behavior: three products at the confirmed prices. Webhooks are signature-checked and idempotent. The browser return URL does not grant entitlement.

Acceptance: replaying the same paid event does not create a second entitlement. A refund event does not get overwritten by a later replay of the paid event.

Exists today: signature check, library-versus-subscription classification, refund sticks. Prices and pack products do not match the approved model.

## FR-9 Account

Purpose: the customer can see plan, packs, allowance, projects, exports, accounts, and publish history, and can download or delete workspace data.

Exists today: plan and credits on Home, exports list, settings download and erasure, connected accounts. Packs and weekly allowance are absent. Erasure does not delete objects in R2.
