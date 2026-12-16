# 05 — Pricing and entitlements

## Confirmed prices

| Product | Amount | Billing | What it unlocks | Weekly allowance |
|---|---:|---|---|---:|
| Lifetime | $149.99 | Once | Original launch library, permanently | 50 |
| Monthly | $50 | Every month | Subscriber library, including new releases while active | 100 |
| Content pack | $30 | Once per batch | That batch, permanently, for a Lifetime customer | Unchanged |

Do not code Starter $49, Growth $89, or Scale $199 as the target catalog. Those numbers exist in `planCatalog.ts` and the current pricing page. They are legacy.

Polar product ids for the three new products are **not in the repository**. They must be created in Polar and stored as environment variables. Until those ids exist, checkout must fail closed.

## Entitlement records

Keep payment facts separate from access facts.

Recommended records (not all exist):

- `payment_transactions`: provider, provider event id (unique), product code (`lifetime`, `monthly`, `pack`), amount, currency, organization, user, raw event id.
- `entitlements`: organization, kind (`launch_library`, `subscription_library`, `content_pack`), status (`active`, `expired`, `refunded`), pack/batch id when kind is pack, current period end for subscriptions.
- Existing `library_entitlements` is a single scope (`reaction_library` by default) with status `active` or `refunded`. It cannot represent three products. Extend or replace it in a migration. Do not grant a second row for the same provider event.

## Who can open an asset

Evaluate in order:

1. Platform admin: allow.
2. Asset not published, or license disallows commercial use, or license expired: deny everyone except admin.
3. Asset pool `launch` and organization has active `launch_library`: allow.
4. Asset pool `subscriber` or asset is in a published batch, and organization has active `subscription_library` whose period has not ended: allow.
5. Asset is in a batch and organization has active `content_pack` for that batch: allow.
6. Otherwise deny with a locked state, not a 500.

A refunded lifetime entitlement loses launch access. **Refund policy itself is not confirmed.** Do not invent whether a refund also claws back rendered files. Record the decision in document 16. The current code keeps `refunded` sticky, which is a safe default for access.

## Subscription lifecycle

- Access follows Polar's subscription status and current period end.
- Cancel at period end: access remains until period end if the provider still reports the subscription as active or trialing through that date.
- Failed renewal: access ends when the provider says the subscription is no longer active. Do not add unpaid days.
- Lifetime is not canceled by a monthly subscription job. A customer may hold lifetime and also have bought packs. Whether they can also hold monthly is an open decision. Recommendation: allow both; weekly allowance becomes the greater of the two active plans (100 if monthly is active, else 50). Label this as a recommendation, not a confirmed rule.

## Weekly allowance

| Plan active | Allowance |
|---|---:|
| Lifetime only | 50 |
| Monthly active | 100 |
| Pack purchase | no change |

Actions that do **not** consume: browse, preview, open Studio, edit, save, failed render, failed publish, replay of a webhook, download of an output whose allowance was already committed, publish of an output whose allowance was already committed.

Actions that consume **one** unit for a given rendered output:

- The first success among: stored MP4, or platform acceptance of that same MP4.

### Ledger states

`usage_reservations`:

- `reserved` when work is accepted and a free unit exists, or when the output is already committed (then reservation amount is 0 and reason is `already_committed`).
- `committed` when the file is stored or the platform accepts.
- `released` when render or publish fails, or the user cancels before work starts.

Unique key: `(organization_id, rendered_output_id, action_family)` where `action_family` is `finished_output`. Export and publish share that family.

Week id: a string such as `2026-W50` plus a timezone id. The timezone is an open decision. Recommendation: one organization setting defaulting to `UTC`, week starting Monday 00:00 in that zone, stored on each ledger row so a later timezone change does not rewrite history.

Counter: count committed rows in the current week. Reservation of a new output checks `committed + reserved < allowance` inside a transaction.

## What the app does today

`deductCredit` removes one monthly credit when an export is queued and `releaseRenderCredit` returns it on failure. Publishing does not deduct a second credit. That accidentally matches "do not charge twice" only because publish is free. It does **not** enforce 50 or 100 per week, and it does not charge a publish that happens without an export credit. Replace this path; do not leave both systems writing the same balance.

## Checkout return

`/library?checkout=return` and any pricing return may show a pending message. Entitlement changes only in the webhook handler after signature verification.
