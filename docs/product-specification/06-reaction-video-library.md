# 06 — Reaction video library

## Purpose

Thousands of clips must be searchable without shipping video bytes in the list API.

## Customer behavior

- Grid of cards. Each card shows title, duration, aspect ratio, primary category, emotion, up to a few tags, and a poster or the first frame of the preview.
- Search matches title and description only (current public search behavior). Do not search storage keys.
- Filters: category, emotion, tag. Combine with AND across filter types and OR within tags if multiple tags are selected. Recommendation: document the boolean in the API. Confirmed need is that filters exist; the boolean is a recommendation (`category = X AND emotion = Y AND tag IN (...)`).
- Pagination: cursor, limit max 48. Default 24.
- Locked card: visible metadata and preview, primary action is the purchase that would unlock it (Lifetime, Monthly, or the specific pack). Do not start a render.
- Available card: "Edit in Studio".

## Media

- Catalog list: metadata and a short-lived poster or preview URL. Never `originalKey`, `previewKey`, or `posterKey`.
- Preview playback: a two-second, muted rendition when the spec's admin workflow is built. **Today** `GET /api/v1/library/:id/preview` signs `originalKey` for a published, licensed, unexpired asset. That is heavier than a two-second preview and must be replaced for scale, but it is the current secure path.
- Original download of the untouched library file stays behind entitlement and `downloadAllowed`. Generated platform clips in the current license helper set `downloadAllowed` false. Customer downloads are of **their render**, not the library master.

## Asset pools

Add a pool (name is a recommendation): `launch`, `subscriber`, or `batch`.

- `launch`: Lifetime.
- `subscriber`: active Monthly, including the standing catalog described as 1,500+.
- `batch`: tied to one release batch. Active Monthly can see published batches (new releases). Lifetime sees a batch only with a pack entitlement.

An asset in draft or archived is hidden from the public list. Archiving does not delete `VideoProject` rows. Those projects show "This clip is no longer available" and cannot render.

## Categories

`asset_categories` exists: id, slug, name. It has no `sortOrder` or `active` flag. Add those rather than hard-coding the suggested names.

Suggested names (admin may change them): Funny & Comedy, Surprise & Shock, Confusion, Anger & Frustration, Sadness & Emotion, Celebration, Side-Eye & Judgment, Thinking & Realization, Animals, Babies & Kids, Celebrities & Public Figures, Sports Reactions, Romance, Dramatic Reactions.

Emotions are not a table today. Add `emotions` (slug, name, active, sort) and `reaction_asset_emotions` many-to-many, or a single primary emotion plus extra emotions. Recommendation: one primary emotion for the card, extra emotions optional. Tags remain `asset_tags` many-to-many, which already exists.

## Queries

Index `(pool, status, published_at)` and `(category_id, status)`. Do not `SELECT` the original object. Count queries for "3,000+" marketing copy must be a cached count or `COUNT(*)` with the same where clause, not a load of every row into Node.

## Entitlement indicator

The list may be public. Locked versus available is per organization, so the list for a signed-in user must be computed on the server for that organization. Do not cache a shared "unlocked" flag across users.

## Current gap

One known published test clip. No emotion. No pool. No batch. Preview route serves the full original.
