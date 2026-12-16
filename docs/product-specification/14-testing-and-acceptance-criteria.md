# 14 — Testing and acceptance criteria

Tests below are the gate for the implementation phase. Existing tests cover library policy, reaction frame counts, preview scale math, OAuth mock rejection, and "mock tokens do not publish". They do not cover weekly allowances or pack entitlements, because those features do not exist.

## Unit

- Entitlement decision table: launch, subscriber active, subscriber expired, pack owned, pack not owned, admin, archived, expired license. One assertion per row.
- Refunded entitlement stays refunded when a paid event is replayed.
- Allowance: export commits one; publish of that video id does not commit a second; failed render releases; second new render commits another; week boundary excludes the previous week.
- Project document v1 still parses. v2 captions reject `endMs <= startMs`.
- Preview fit: 360×640 frame against 720×1280 composition scales by 0.5. This test exists.
- TikTok result without `publish_id` is failure and has no `postUrl`. This test exists.
- Schedule URL rejects `http://localhost` and accepts `https://` on a public host.

## Integration

- Webhook fixture with a valid signature grants one lifetime row. Second delivery does not add a row.
- Webhook without a signature grants nothing.
- Export route returns 202 and does not wait for Remotion (mock the queue).
- Worker failure calls release once.
- Library list for an org without entitlement marks launch assets locked and does not include keys.
- Cross-organization GET of a project returns 404.
- Non-admin POST to admin upload returns 403.

## End to end (staging)

- Sign in, open an entitled clip, type text, reload, text remains.
- Export a short fixture clip, download the MP4, confirm `ftyp`.
- Publish is not marked published when the platform stub returns no id.
- Pricing return URL does not flip entitlement if no webhook was sent.

Do not use production Polar or a real TikTok account in CI.

## Security

- Response snapshots of `GET /library` and `GET /social/accounts` do not contain `originalKey`, `encryptedAccessToken`, or `access_token`.
- OAuth return path `https://evil.example` is stored as `/studio` or rejected. The current test expects `/studio`.

## Performance

- List 24 assets from a seed of at least 1,000 rows without selecting unused columns. Query time target is an open decision. Recommendation: under 200 ms on Neon for the indexed list, measured once, not a guess presented as a result.
- No test in this audit measured that number.

## What not to claim

Do not mark a test passed in documentation unless it was run. This file lists tests to write or tests already in the repo. The audit did not re-run the full `npm test` script.
