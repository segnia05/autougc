# 10 — Admin and content operations

## Who is an admin

`PLATFORM_ADMIN_CLERK_USER_IDS` lists Clerk user ids. `workspaceCanEditLibrary` lets those users open and export without a purchase. There is no `admin` flag on `OrganizationMember` for platform staff. Organization roles are owner, admin, and editor for the customer workspace. Do not confuse them.

Recommendation: keep the allowlist for the first release. A database staff role is optional and not required by the business rules.

## Upload workflow that exists

`/admin/library` and `POST /api/v1/admin/library/assets`:

- Create a draft asset.
- Upload one original MP4 through a presigned PUT.
- A license record is attached in code (commercial use, derivative use, no public redistribution of the master, no original download).
- Publish checks license, duration, dimensions, and original key.
- Customers do not upload catalog clips.

Missing from this workflow: two-second preview, poster generation, emotion, launch versus batch, bulk upload, scheduled publish, duplicate detection.

## Target workflow

1. Create draft with title, description, category, primary emotion, tags, and pool (`launch`, `subscriber`, or `batch` plus batch id).
2. Upload master. Reject non-MP4 and files over the existing 500 MB cap unless operations raises it.
3. Enqueue preview job: two-second muted preview and a poster. Draft cannot publish until preview status is `ready` or an admin explicitly overrides. Recommendation: no override in v1, so a missing preview blocks publish.
4. Save. Publish sets `publishedAt` and status `published`.
5. Edit metadata without re-uploading the master.
6. Archive sets status `archived`. Public list excludes it. Existing projects remain but cannot render.

## Release batches

New table `release_batches`: id, slug (`2026-12`), title, status (`draft`, `published`, `closed`), publishedAt, polar product id for the $30 pack.

Join `release_batch_assets`: batch id, asset id, unique pair.

Rules:

- A batch must be published before customers see it.
- Lifetime pack checkout uses that batch's Polar product id.
- Webhook stores entitlement `(organization, batch id)`.
- Duplicate purchase of the same batch is a no-op on the webhook and a disabled button in the UI.
- Active monthly access includes published batches. That coupling is the recommendation in document 04 so monthly customers see new releases without buying packs.

## Bulk operations

Not implemented. Recommendation for v1: multi-file upload that creates one draft per file, then a metadata grid to set category and emotion before publish. Duplicate detection: same byte size and duration plus a hash of the first 1 MB, flagged for the admin, not auto-deleted.

Scheduled publication: a `publishAt` timestamp processed by the same worker host as renders. If the worker is down, the asset stays draft. Do not publish from a client clock.

## Operations views

Admin can list, filter, and open:

- Assets and inventory counts by pool and status.
- Batches and pack purchases (organization id, not full payment card data).
- Render jobs and failures.
- Publish jobs and redacted errors.
- Weekly usage rows.

Do not show encrypted tokens or full webhook secrets. Payment rows show amount, product, status, and provider id.

## Users and plans

Admin can see organization, plan, entitlement status, and allowance used this week. Changing a balance is an audited action. There is no audited admin credit adjustment UI today. Do not add silent edits.

## Safety

Archive is reversible. Delete of a master object is a separate confirmed action and must fail if a project still references the asset. Customer renders are not deleted when an asset is archived.
