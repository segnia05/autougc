# 15 — Phased implementation roadmap

Order is by dependency. Do not start a later phase by changing prices in the UI while the ledger still charges monthly credits.

## Phase A — Commercial model

Depends on: nothing else in this list.

Work: Polar products for $149.99 lifetime, $50 monthly, and a pattern for $30 pack products. Entitlement table or extended `library_entitlements`. Webhook idempotency. Pricing page shows only these offers. Checkout return does not grant access. Legacy Starter/Growth/Scale checkout is removed or hidden so a customer cannot buy the wrong product.

Done when: tests in document 14 for webhook replay and refund stick pass, and the pricing page has no $49/$89/$199 offer.

## Phase B — Catalog pools and batches

Depends on: Phase A entitlement kinds.

Work: `pool`, emotions, batch tables, library filters, locked card states, admin fields for pool and batch. Migrate the existing published clip into `launch` or leave it unpublished until classified. That classification is an open decision if the clip is only a test file.

Done when: a lifetime entitlement sees launch clips and not an unpurchased batch; an active monthly entitlement sees subscriber clips and published batches; an expired monthly entitlement does not.

## Phase C — Weekly allowance

Depends on: Phase A, because the allowance number comes from the plan.

Work: reservation table, transaction on export and publish, stop using `deductCredit` for reaction exports. Keep `deductCredit` only if some non-reaction path still needs it, and do not call both.

Done when: export plus publish of one video commits one unit; a failed render commits zero; the 51st lifetime action in a week is rejected.

## Phase D — Previews and worker

Depends on: Phase C if renders spend allowance. Can start the worker earlier behind a flag, but do not settle quota in two places.

Work: preview job, poster, customer player uses preview, Remotion worker process, stale `rendering` jobs can be retried or failed after a timeout.

Done when: the Next.js export request returns 202 without rendering, and a restarted web process does not kill the worker.

## Phase E — Studio depth

Depends on: project document and Remotion composition. Can proceed in parallel with B and C if it does not change billing.

Work: multiple layers in the UI, timing, resize, animations, captions, schema version 2, preview/export parity.

Done when: a fixture with two timed layers matches a rendered frame check.

## Phase F — Publishing

Depends on: Phase C and a public verified media URL from Phase D.

Work: token refresh, TikTok pull or file upload, Instagram container then publish, status polling, no fake URLs, cron remains secret-protected.

Done when: a stub platform acceptance stores the id and a stub rejection releases the allowance. A production post is a separate operations task, not a code-complete claim.

## Phase G — Admin operations and metrics

Depends on: B and F.

Work: batch UI, inventory, job failure list, metric sync only when a platform insights API is approved. Until then Analytics stays "Not retrieved".

## Not in this roadmap

VolumeReel API, hook library, YouTube, group calls, and a new authentication system.
