# 07 — Studio editor specification

## Outcome

The source MP4 is immutable. The project stores instructions. Preview and the Remotion (or successor) render read the same document.

## Current document (schema version 1)

`src/lib/library/projectDocument.ts`:

- `schemaVersion: 1`
- `elements`: max 20
- Each element: `id`, `type: "text"`, `startMs`, `endMs`, `position {x, y}` in 0–1 as the **center** of the text, `content` max 280 characters
- Style: `fontSize` 12–200, `color` `#rrggbb`, `align` left|center|right, `weight` regular|semibold|bold, optional `fontFamily` sans|serif|mono|display, `italic`, `background` or null, `shadow`, `shadowColor`

`ReactionPreview` scales font size by the fitted player width over composition width so the phone frame matches export. Composition id is `ReactionOverlay`. Default `showText` is true for export and false for the player, with an HTML overlay for dragging.

The UI in `ReactionWorkspace` writes a single element from 0 to `durationMs`. Customers cannot yet add a second layer, resize, animate, or edit caption cues.

## Target document

Bump to `schemaVersion: 2` only when new fields are required. Version 1 documents must still load.

Add, as an extension, not a second store:

- `elements[].size`: optional `{ width, height }` in 0–1 of the frame, for resize. If absent, size is intrinsic to the text.
- `elements[].animation`: optional enum. Recommendation, not a confirmed list: `none`, `fade`, `pop`, `slide_up`. Unknown values are rejected by Zod.
- `captions`: array of cues `{ id, startMs, endMs, text, style }`. Caption style is the same text style plus position. Cues must not be required for a project that only has text layers.
- Layer order: array order is paint order, last on top.

Fonts stay the four families already mapped to system fonts so the browser preview and Remotion match. Do not introduce a paid font without hosting the file in both places.

## Editing behavior

- Add layer, select layer, delete layer, duplicate layer.
- Drag moves the center. Clamp so the center stays inside 0.06–0.94, matching the current drag clamp, unless resize requires a different clamp. Recommendation: keep the clamp.
- Resize handles write `size`.
- A time ruler sets `startMs` and `endMs`. `endMs > startMs`. Both are inside `0..durationMs`.
- Undo and redo for layer edits are in the spec's milestone text. They are **not** in the current Studio. Recommendation: a client history stack of documents, capped at 50, persisted only on save.
- Autosave the document with the existing debounced PATCH. Export waits until the latest document is stored (already implemented for drag).

## Preview

- Player shows the preview rendition when it exists, otherwise the signed original (current behavior).
- Overlay text uses the same CSS helper as the composition (`reactionTextCss`) times the fit scale.
- Captions and animations in preview must use the same clock as Remotion (`frame / fps`).
- Changing a layer updates the preview without a render.

## Persistence

`PATCH /api/v1/projects/:id` validates with Zod and checks organization. Invalid documents return 400 and do not write. Reopening loads the saved JSON.

Switching source asset refits `endMs` to the new duration. That behavior exists. It must not point the project at an asset the organization cannot access.

## Output

- Container: MP4, H.264.
- Frame size: the asset's width and height. The known real file is 720×1280. Do not force 1080×1920 if the master is 720×1280.
- Frame rate: 30, already used by `reactionFrameCount`.
- Duration: asset duration, max 60 seconds in current `reactionFrameCount`. Longer clips are rejected. If the library will hold clips over 60 seconds, that limit is an open decision.
- Audio: the source audio is present unless a later decision mutes it. Current reaction export sets `silent: true` on the composition props and does not add TTS. Do not add a voice track.

## Failure

- No entitlement: 403, project not created.
- Save conflict: last write wins is the current behavior. Recommendation: optional `updatedAt` check returning 409. Not required by the business rules.
- Preview URL expired: client refetches the preview route. Do not cache the signed URL for more than its lifetime.
