# 16 — Open decisions and assumptions

Confirmed rules are in document 05. Everything below is unresolved or is a recommendation.

## Open business decisions

1. Weekly reset timezone and the week start. Recommendation: `UTC`, Monday 00:00, stored on each ledger row. Do not hard-code a single local zone in queries.
2. Refund and chargeback policy for lifetime, monthly, and packs. The code can revoke access. It is not confirmed whether rendered files are deleted. Recommendation: revoke future access, keep renders the customer already paid to make, until legal says otherwise.
3. Whether one organization may hold Lifetime and Monthly together, and which allowance applies. Recommendation: if monthly is active, allowance is 100; otherwise lifetime is 50. Packs never add to the number.
4. Whether Monthly customers can buy a $30 pack. Confirmed text says Lifetime customers buy packs. Monthly customers receive new releases while subscribed. Recommendation: do not sell packs to monthly subscribers.
5. Whether a clip can belong to the launch library and a later pack. Recommendation: one pool per asset.
6. What happens to in-progress renders when a subscription expires mid-job. Recommendation: finish a job that was reserved while the subscription was active; do not start a new one after expiry.
7. Maximum clip length. The renderer rejects durations over 60 seconds. The business target of thousands of clips did not set a maximum length.
8. Retention of payment rows after account erasure.
9. Whether previews are public for locked clips. Recommendation: yes, two-second muted preview, matching the need to browse before purchase. VolumeReel shows free previews; that influenced the recommendation, not the price.

## Open technical decisions

1. Queue product. Recommendation: SQL claims first, separate Node worker, Redis only if needed.
2. TikTok transfer method: pull from a verified URL versus file upload. Depends on whether a stable public host exists. Unknown until DNS verification is done.
3. Instagram Login versus Facebook Page-linked professional accounts. Depends on the Meta app that gets approved.
4. Remotion remains the compositor. FFmpeg is for preview cuts. Not a request to remove Remotion.
5. Exact rate-limit numbers.

## Assumptions used in these documents

- Clerk user id remains the `User.id`.
- Organization is the billing subject, matching current Polar metadata.
- One finished MP4 is one allowance unit, shared by download and publish.
- Platform admin stays an environment allowlist for the first implementation phase.
- Analytics stays empty of platform numbers until a sync job exists.
- The single published test clip is not assumed to be part of the 3,000 launch library.

## Explicitly not decided by this audit

- No new price was chosen.
- No refund percentage was chosen.
- No claim was made that a live Polar charge or a live TikTok post succeeded.
