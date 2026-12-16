# 09 — Social publishing

Platforms in scope: TikTok and Instagram. YouTube is out of scope. The current `dispatchToYouTube` returns a failure and must stay that way until a separate approval.

## Research (public docs, December 2026)

### TikTok

Official Content Posting API, media transfer guide updated 26 November 2026:

- `source: PULL_FROM_URL` makes TikTok download `video_url`.
- The URL must be HTTPS and must not redirect.
- The developer must verify the domain or URL prefix in the TikTok app. Otherwise the API returns `url_ownership_unverified` (HTTP 403).
- The URL must stay available until TikTok finishes the download, which times out after one hour.
- Inbox upload can also use `FILE_UPLOAD` with a local file and `upload_url`.
- A `publish_id` means TikTok accepted the task. It is not, by itself, a public `https://www.tiktok.com/...` video URL. The current code no longer invents that URL. Keep that rule.
- Unaudited versus audited client behavior (for example private-only posts) was **not** re-verified in this pass. Treat privacy level as configurable and do not promise a public post until the app review status is known.

### Instagram

Official content publishing docs:

- Create a container on `POST /{ig-user-id}/media` with `media_type=REELS` and `video_url`.
- The file must be on a public server. Meta fetches it.
- Then `POST /{ig-user-id}/media_publish` with `creation_id`.
- Container creation does not mean the video finished processing. Publishing before processing completes fails.
- A returned media id is the success id. Do not build `https://www.instagram.com/reel/{id}` unless that URL form is confirmed for that id. The current code no longer invents it.

Account type (professional Instagram account linked to a Facebook Page, or the newer Instagram Login) is an implementation detail that must match the app Meta approves. It is not confirmed in this repository.

## What the app does now

- Connect: `/api/v1/social/connect/[platform]` redirects to the provider when client id and secret exist. Otherwise it returns the user to Studio or the dashboard with `social=unavailable`.
- OAuth state is HMAC-signed, expires in 10 minutes, and stores a relative return path.
- Callback encrypts tokens and upserts `social_accounts`. Mock codes are rejected.
- Typing a handle cannot create an account. `POST /api/v1/social/accounts` returns 400.
- Schedule requires a completed video, a public HTTPS URL that is not localhost, a connected account, and configured credentials. YouTube is rejected. Past times beyond one minute are rejected.
- `processScheduledPostsOnce` claims `pending` rows that are due and approved (or approval not required). Studio schedules with `requireApproval: false`.
- The cron entry is `POST /api/v1/campaigns/dispatch-due` with `x-cron-secret`. It does not run by itself inside the web app unless something calls it.

## Target lifecycle

States: `draft`, `scheduled`, `publishing`, `published`, `failed`, `canceled`.

Map onto `ScheduledPost.publishStatus` where possible (`pending`, `processing`, `published`, `failed`, `held`). Do not add a parallel status that the UI ignores.

1. Create the row only after the output exists.
2. Reserve allowance or mark `already_committed` (document 05).
3. Worker claims the row.
4. Refresh the access token if expiry is within five minutes. If refresh fails, mark failed with "reconnect" and release a still-uncommitted reservation.
5. Call the platform. Persist the raw id and a redacted error.
6. On success, commit allowance if still reserved, set `published`, store `platformPostId`. Set `postUrl` only if the platform payload includes an URL field.
7. On failure, release reservation if this attempt was the consumer and the platform did not accept the upload. Retries of an accepted upload must send the same idempotency key and must not create a second post. TikTok's idempotency behavior was not fully verified; store `publish_id` and do not call init again for that job.

## Token rules

Encrypt at rest with the existing AES-GCM helper. Never select token columns in client JSON. Disconnect sets `isActive` false. Erasure overwrites stored tokens and does not call the platform revoke API today. Recommendation: call the provider revoke endpoint when it is documented, and record whether revoke succeeded. Until then, the UI must say the token was removed in this app only.

## Allowance interaction

Publish of a render that already committed a weekly unit does not commit another. Publish without a prior download commits on platform acceptance. Canceling a schedule before the worker claims it releases a reservation that is still `reserved`.

## Not in scope

YouTube, unofficial scrapers, browser automation, and posting on behalf of an account that did not complete OAuth.
