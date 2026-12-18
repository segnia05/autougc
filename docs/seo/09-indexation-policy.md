# Indexation policy

Host: `https://autougc.ai`, unless `NEXT_PUBLIC_APP_URL` is a real https host. Localhost and the example placeholder do not become the canonical host.

## Index

A URL is eligible for the sitemap only when all of these are true:

- It returns 200.
- It has a self canonical.
- It does not send `noindex`.
- It is not a filter, search, or duplicate of another URL.
- For `/library` and `/library/{id}`, the clip is published, commercial use is allowed, and the license is not expired.

## Noindex

Sign-in, sign-up, the legacy blog, templates, tools, brands, and retention pages. The library list and clip pages while nothing is published. A missing clip is a 404, not a soft 200.

## Do not index

Studio, dashboard, projects, settings, campaigns, admin, and API responses. Session checks are the access control.

## International

English only. No hreflang and no country pages. There is no translated content, local price, or local support team to justify them.

## What this policy does not do

It does not submit the sitemap. It does not prove any URL is indexed.
