# Changelog

## 2026-12-05

- Reaction Studio preview and export share the ReactionOverlay composition. Export is silent, queued, and checked for an MP4 header before it is marked ready. A failed export returns the credit once.
- A finished render status is not reported as complete unless the stored file URL exists.

- Added a private reaction catalog admin at `/admin/library`. Draft clips stay unpublished until a license, measurements, and poster, preview, and original files are present.
- Separated a one-time Polar library purchase from monthly subscription credits. A checkout return does not grant access. A refund does not become active again if the paid event is replayed.
- Added workspace video projects and a reaction Studio page that saves text layers.
- Public library pages list only published, commercially licensed, unexpired clips. They do not show sample videos.
