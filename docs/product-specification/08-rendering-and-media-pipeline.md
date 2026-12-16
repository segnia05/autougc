# 08 — Rendering and media pipeline

## Current pipeline

1. Admin uploads an MP4 through a presigned PUT to R2 under the original key. Limits in code: original up to 500 MB, content type video/mp4.
2. Publish requires a license row, duration, width, height, and an original key. Poster and preview keys are not required.
3. Customer preview signs the original for about 10 minutes.
4. Export creates Project, Script, Video, and RenderJob, deducts one monthly credit, and calls `kickRenderQueue`.
5. The queue runs inside the Next.js process, claims the job, downloads the object to a temp file, serves it on localhost to Remotion, renders `ReactionOverlay`, checks `ftyp` and size at least 1024 bytes, uploads the MP4, then marks the video complete.
6. Failure releases the credit once (`render_failed_refund`).

Remotion bundle can be cached on disk between CLI processes. A 10 second 720×1280 clip is long enough that the first bundle dominates time. The owner confirmed an export completed.

## Why this is not enough

The Next.js handler must return as soon as the job is queued. Today `kickRenderQueue` is in-process. A restart leaves `rendering` set, and the export route refuses a second job while one is `queued` or `rendering` for that project. A separate worker is required before catalog scale.

FFmpeg as the only renderer would have to reimplement text layout that Remotion already shares with the preview. Recommendation: keep Remotion for overlay compositing. Use FFmpeg only where it is already implied: two-second preview generation and faststart/MP4 checks. Do not replace Remotion until preview and export diverge.

## Target flow

1. `POST /projects/:id/export` validates entitlement, allowance, and document in a transaction.
2. Insert `render_jobs` status `queued` and a usage reservation.
3. Respond `202` with `jobId`.
4. A worker process, not the request, claims with `UPDATE ... WHERE status = queued`.
5. Worker downloads the master from R2 to local disk (this already fixed a hang).
6. Render, verify MP4, upload to `renders/{videoId}.mp4` in a private bucket.
7. Commit the reservation if this output has not already been committed. Store `videoUrl` only after upload.
8. On failure, set `failed`, store a redacted error, release the reservation once.

Progress: states `queued`, `rendering`, `completed`, `failed`. Percent complete is optional. Do not invent a percent the worker does not report.

## Preview rendition

Admin publish, or a follow-up job, writes a two-second muted MP4 and a poster. Customer players use those. Masters stay for the render worker only.

Generation method is a recommendation: FFmpeg `-t 2 -an` from the master. If FFmpeg is not installed on the worker, the job fails and the asset stays in draft. Do not mark preview-ready without a file.

## Delivery

- List APIs: no keys.
- Playback and download: presigned GET, 10 minutes or shorter.
- TikTok and Instagram cannot use a private presign if their puller is outside our account. Publishing needs a public HTTPS URL on a verified domain, or a direct file upload. See document 09. Do not mark an export "publishable" when its URL is localhost or an unverified host.

## Retention

Rendered files: no confirmed retention period. Recommendation: keep the object while the video row exists; erasure today does not delete R2 objects, and the settings copy says so. A cleanup job should be explicit and logged.

Masters: retain while the asset is published or referenced by a project. Archiving does not delete the object immediately. Recommendation: delete the master only after archive and after no project references it, as a manual admin action.

## Cleanup of temp files

The worker already deletes the local source file in a `finally` path. Keep that. Payload JSON for the renderer is a temp file because Windows command lines truncate long signed URLs.

## Credit settlement today versus target

Today: monthly credit. Target: weekly reservation in document 05. One implementation phase must switch callers of `deductCredit` for reaction exports so both systems cannot charge the same render.
