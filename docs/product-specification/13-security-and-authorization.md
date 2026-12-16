# 13 — Security and authorization

## Identity

Clerk establishes the user. Server handlers call `getAuthContext` or `requireTenant`. They do not trust `x-user-id` or a client-sent organization id. Organization id comes from membership.

Platform admin is a server-side allowlist. It is not a checkbox in the browser.

## Authorization matrix

| Action | Anonymous | Member | Org admin/owner | Platform admin |
|---|---|---|---|---|
| View published card and preview | Yes | Yes | Yes | Yes |
| Open Studio on an entitled asset | No | If entitled and role can edit | Yes if entitled | Yes |
| Save project | No | Editor in that org | Yes | Yes |
| Read another org's project | No | No | No | No |
| Export / publish | No | If entitled, editor, allowance | Yes if same | Yes |
| Connect social account | No | Editor | Yes | Yes |
| Download data file | No | No | Yes | Only their org, not all orgs |
| Erase workspace | No | No | Owner only | No, unless they are that owner |
| Upload catalog | No | No | No | Yes |
| Change entitlements | No | No | No | Audited only |

Viewers, if the role remains, cannot export. The schedule route already checks editor.

## Threats

| Threat | Control |
|---|---|
| IDOR on project, video, or post id | `organizationId` matches session on every query. |
| Catalog key leak | List DTOs omit keys. Tests should fail if `originalKey` appears. |
| Checkout redirect grants access | Webhook only. Return page is informational. |
| Webhook forgery or replay | Signature verification and unique event id. Refund status does not revert to active on replay. |
| Quota double spend | Transaction plus unique reservation per output. |
| Token theft | Encrypt at rest. Never send tokens to the client. Redact URLs in logs. |
| Malicious upload | MP4 content type, size cap, admin-only, no customer catalog upload. |
| SSRF via "paste my URL" in Studio | Existing overlay scrape must stay on http(s) public pages and must not call link-local addresses. Re-check the scraper before expanding it. |
| OAuth CSRF | Signed state, 10 minute expiry, return path must start with `/` and must not be a full URL. This exists. |
| Cron abuse | `CRON_SECRET` compared in constant time. Browser sessions cannot call dispatch. |
| Privilege via platform admin env | Only server env. Document who can edit it. |

## Media

Presigned URLs are short. Masters are private. A public publish URL is a deliberate copy or a verified CDN path, not the master key.

## Uploads

Admin PUT is presigned to a key the server chose. The client does not choose the bucket or a path outside `library-originals/`.

## Rate limits

Not consistently applied. Recommendation: limit checkout session creation, export creation, and OAuth start per organization. Exact numbers are an open decision. A starting point: 10 export creates per hour per org, separate from the weekly allowance.

## Audit

Webhook processing, entitlement changes, archive, and erasure should append an audit row: actor, action, target id, time. Erasure already returns a certificate id. Persist that id. Today the certificate is only in the HTTP response.

## Secrets

Do not commit `.env.local`. Docs name variables and do not repeat values. Polar, R2, and Clerk secrets stay in the host environment.
