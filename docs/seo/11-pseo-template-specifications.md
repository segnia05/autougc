# Programmatic template decision

Date: 2026-12-18. No new template was published.

## Gate

Emotion pages, category pages, and “reaction videos for {niche}” pages fail the quality gate. Search results for a reaction library exist, but Tikreels does not have a published set of distinct clips for each emotion or niche. A page without its own clips would repeat the homepage. The old `/templates/{slug}` pages stay `noindex` and out of the sitemap.

## The only data-driven URL

`/library/{id}`

- Source: `reaction_assets` rows that pass `publicCatalogWhere`.
- Unique fields: title, description, creator name, duration, category, pool, published time.
- Missing data: the route returns 404.
- Index: yes, while the row stays publicly listable. The sitemap adds and drops URLs from that query.
- Schema: breadcrumb only. No `VideoObject`, because playback uses an expiring signed URL and is not on the anonymous page.
- Links: the public library list links to each clip. Each clip links back to the library, pricing, and sign-in.
- Removal: unpublishing the clip removes it from the list and the sitemap, and the URL 404s.

`/library` is the hub for that template. It is indexable only when the query returns at least one row.

## Not approved

Free-clip pages, AI-generator pages, Duet/Stitch tutorials, facecam-recorder pages, and competitor comparison pages.
