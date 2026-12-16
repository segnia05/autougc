# Environment variables

Do not put real secret values in this file or in git.

## Already used by the app

See `.env.example` for the full template. The groups that matter for the current product are the database (`DATABASE_URL`, `DIRECT_URL`), Clerk keys, `ENCRYPTION_SECRET`, `CRON_SECRET`, and `POLAR_WEBHOOK_SECRET`.

## Library and admin

| Name | Purpose |
| --- | --- |
| `PLATFORM_ADMIN_CLERK_USER_IDS` | Comma-separated Clerk user ids allowed to create and publish catalog clips. Empty means nobody is a platform admin. |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET` | Private object storage for originals, previews, and posters. `AWS_S3_BUCKET` and the AWS key names are accepted as aliases. |
| `R2_ENDPOINT` | Optional. Defaults to the Cloudflare R2 endpoint for `R2_ACCOUNT_ID`. |
| `POLAR_ACCESS_TOKEN` | Polar API token for checkout. |
| `POLAR_LIBRARY_PRODUCT_ID` | The one-time library product. It must be different from the monthly plan products. |
| `POLAR_PRODUCT_STARTER_ID`, `POLAR_PRODUCT_GROWTH_ID`, `POLAR_PRODUCT_SCALE_ID` | Monthly plan products. A library order must not use these ids. |
| `LIBRARY_ENTITLEMENT_SCOPE` | Label stored on each library purchase. Default is `reaction_library`. This does not set a price. |

The bucket needs CORS that allows the site origin to `PUT` objects if uploads are made from the browser.

## Not configured yet

There is no text-to-speech provider variable. Selecting a voice in the older ad studio does not create spoken audio.
