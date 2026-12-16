# 04 — User journeys

Actors: anonymous visitor, Lifetime customer, Monthly subscriber, Lifetime customer buying a pack, platform admin. Prices and limits are the approved ones, not the prices in the current UI.

## J-1 Lifetime purchase

1. Visitor opens `/pricing` and chooses Lifetime at $149.99.
2. If signed out, Clerk sign-in returns them to pricing. Checkout starts only after Polar returns a URL.
3. Polar hosts payment. The browser may return to the app. That return shows "payment is processing" and does **not** unlock the library.
4. A verified `paid` webhook creates one lifetime entitlement for the launch library and a weekly allowance of 50. The provider event id is unique.
5. The customer can open launch-library clips. New release batches stay locked.

Failure: webhook delayed. Library stays locked and the page says access appears after Polar confirms payment. Duplicate webhook does not create a second entitlement.

## J-2 Monthly subscription

1. Customer chooses Monthly at $50.
2. Verified webhook activates a subscription entitlement: available subscriber catalog, new releases while active, 100 per week.
3. While Polar says the subscription is active through a period end, access continues after a cancel request until that period ends.
4. When the entitlement expires, subscriber-only assets lock. Lifetime assets are unaffected because this customer does not have lifetime. Projects already saved remain visible but cannot render subscriber-only sources until access returns.

Unknown: the exact Polar event names for cancel-at-period-end. The implementation must map provider status, not invent a grace period.

## J-3 Content pack

1. A Lifetime customer opens a locked batch and pays $30 once.
2. Webhook records a pack entitlement for that batch id only.
3. Every asset in the batch unlocks permanently.
4. Weekly allowance stays 50.
5. A Monthly subscriber is not offered this pack unless a later decision says otherwise. **Current confirmed rule:** packs are for Lifetime customers.

Failure: they already own the batch. Checkout is refused or the webhook no-ops.

## J-4 Studio

1. Customer opens an entitled clip.
2. Studio loads the preview and any saved project.
3. They add text layers and captions, preview, and save. Allowance is unchanged.
4. They render. The system reserves one weekly unit if this output has not already been committed.
5. On success they can download. Publishing that same output does not reserve a second unit.
6. They may publish without a prior download. That publish is the consuming action. A later download of the same output is free.

## J-5 Download only

Same as render, then download URL. No social account required. Failed render releases the reservation.

## J-6 Publish

1. From a finished output, customer picks TikTok or Instagram and a connected account.
2. If the output was already committed, no new reservation.
3. If it was not, reserve one unit, then call the platform.
4. Platform acceptance commits the reservation and stores the platform id.
5. Platform rejection or local validation failure releases the reservation and shows the error.

Immediate publish and scheduled publish use the same ledger. A schedule that is canceled before the worker starts releases an uncommitted reservation.

## J-7 Admin weekly release

1. Admin creates a release batch (for example "2026-12").
2. Admin uploads clips into that batch as drafts, with preview, category, emotion, and tags.
3. Admin publishes the batch.
4. Active monthly subscribers see the new clips. Lifetime customers do not, until they buy that pack.
5. Assets also flagged as launch library remain available to Lifetime customers. A clip should not be both "new pack only" and "included in the original lifetime library" unless an open decision says a clip can carry both flags. Recommendation: a clip has one commercial pool: `launch`, `subscriber`, or `batch`. Subscriber pool is what active monthly plans see, including new releases. Launch pool is the original lifetime set. Batch pool is pack-gated for lifetime customers and also visible to active monthly subscribers when the batch is the current or a past release that monthly access includes.

That last sentence is a **recommendation** for how "monthly subscribers see new videos" and "lifetime must buy the pack" can both be true. It is not implemented.

## J-8 Allowance exhausted

Render or publish returns a specific error and does not start work. Preview and save still work.
