# Production readiness report

This build is not ready to take customer traffic or customer payments. The reasons are security and data integrity, plus a deploy path that does not match the code. Details are in `SECURITY_AUDIT.md` and `KNOWN_BUGS_AND_TECHNICAL_DEBT.md`.

## Deployment artifacts

| Artifact | What it claims | What the code does |
| --- | --- | --- |
| `Dockerfile` | Multi-stage build, `npm run build`, copy `.next/standalone`, user `nextjs` uid 1001, healthcheck on `/api/health?probe=liveness` | `next.config.ts` does not set `output: "standalone"`. The runner stage copy is expected to fail or to copy an empty path until that option exists. Not confirmed by running Docker. |
| `docker-compose.yml` | App, Postgres 16, Redis 7, Prometheus | App code does not read `REDIS_URL`. Compose bakes a database password into the file. |
| `k8s/deployment.yaml` | 3 replicas, read-only root, 512Mi request, 1Gi limit, liveness and readiness on `/api/health` | Readiness treats a failed database as HTTP 200. Read-only root conflicts with `public/renders` and `public/uploads`. Image is `ghcr.io/your-org/autougc:latest`, while the workflow pushes `ghcr.io/${{ github.repository }}`. |
| `.github/workflows/deploy.yml` | Build on version tags, push to GHCR, staging then canary | Staging and canary steps are `echo` commands. They do not call `kubectl` except the failure job, which runs `scripts/rollback.sh`. |
| `scripts/rollback.sh` | `kubectl rollout undo` | Real kubectl if someone runs it with a configured cluster. Then it curls `http://localhost:3000/api/v1/devops/rollback` with the default bearer if `DEVOPS_ROLLBACK_API_KEY` is unset. |
| `k8s/secrets.template.yaml` | Placeholder keys | Placeholders, not a secret store. Do not fill this file and commit it. |

No Vercel project file was found. The product can run as a Node server. It is not configured as a reviewed Vercel project in this tree.

## Environment

`.env.example` lists names. `validateEnvironment` does not run at startup. Missing webhook secrets change behavior toward accepting unsigned JSON instead of refusing to boot. That is the opposite of a production fail-closed setup.

CI `test` job sets `DATABASE_URL` to a localhost Postgres URL and does not provide a service. `SKIP_ENV_VALIDATION` is set and is not read by `validateEnvironment` in the portion of `envConfig.ts` that was read. The flag does not skip Zod unless some caller checks it. No caller was found in the grep of `src`.

## Database release

There are no committed migrations. A production release has no reviewed SQL diff and no rollback for schema. `DIRECT_URL` is required by the Prisma datasource block for migrate operations. `db push` against production would be an unreviewed schema sync. Do not run it as a deploy step until migrations exist and have been applied on a copy.

Neon is the intended host in comments and `.env.example`. Branching, PITR, and backups are Neon product features only if the project is actually on Neon and the plan includes them. `backupManager.ts` does not call Neon. It returns a JSON manifest with a default `recordsCount` of 1000. That is not a backup.

Compose Postgres has a Docker volume. That is a local data disk, not an off-site backup.

## Migrations and downtime

Not applicable until a migration history exists. The publisher and web process share the schema. A breaking change to `scheduled_posts` or `subscriptions` stops render and publish together.

## Configuration drift that will ship the wrong product

- Credit amounts: schema default 3, provisioned subscriptions 0, `TIER_CREDIT_ALLOWANCES.scale` 150, `BILLING_PLANS.scale` 180.
- Prices: `stripe.ts` 49, 89, and 199 dollars. Example price ids are named 20, 55, and 139. Polar prices come from the provider API when configured.
- Default payment provider is Polar. Stripe webhooks still mutate the same row.
- Domain `autougc.ai` in metadata and `autougc.com` in approval links.

## Monitoring

| Signal | Reality |
| --- | --- |
| Liveness | Implemented. Returns 200 if the process accepts HTTP. |
| Readiness | Implemented and wrong when the database is down (HTTP 200). |
| Prometheus | `/api/metrics` is an in-memory text format. Middleware records status 200 for every request before the handler. Dashboards built on that status label are false. Multi-replica scrape shows N partial series. |
| Sentry | Custom envelope client, not `@sentry/nextjs`. Works only if `SENTRY_DSN` is set and the hand-rolled POST matches the current API. Not verified against Sentry. |
| PostHog | Custom capture client plus a local provider. |
| Datadog | Custom client. |
| Logs | `logger.ts` prints structured JSON when `NODE_ENV=production` or `STRUCTURED_LOGS=true`. No log drain is configured in the repo. |
| Alerts | `k8s/prometheus-alerts.yaml` exists. It was not reviewed rule by rule. Alerts on the current metrics would fire on process-local counters. |

There is no uptime check outside the cluster, no paging integration, and no on-call runbook that matches the real failure modes (unsigned webhooks, lost render jobs).

## Backups and recovery

| Failure | Recovery today |
| --- | --- |
| Bad deploy | `rollback.sh` if kubectl is configured. The GitHub job does not show cluster credentials. |
| Bad schema | No down migration. |
| Database loss | Depends on the host. Not encoded in this repo. |
| Lost mp4 files | Local disk only, unless someone wires `uploadMediaBuffer` into the render path. They are not wired. |
| Bad credit grant | No admin reversal tool. A ledger row can be inserted by hand. |
| Secret leak in git history | Compose password and default API keys are in the tree. Rotate anything that was copied into a real environment. |

RPO and RTO numbers in `backupManager.ts` (`< 1 minute`, `< 15 minutes`) are comments, not measured results.

## Release checklist before any customer

1. Close the P0 items in `SECURITY_AUDIT.md`.
2. Remove GET seeders and the shared onboarding user id.
3. One payment provider, one credit table, signed webhooks, fail closed.
4. Prisma migrations applied on a staging database that was restored from a copy, not on production first.
5. `output: "standalone"` or a Dockerfile that matches `next start`.
6. Render output in object storage, and a worker that is not the request thread.
7. Readiness 503 on database failure.
8. Secrets only in a secret manager. Startup refuses defaults.
9. `tsc` and `eslint` clean on Node 20, which is what CI uses.
10. A browser pass of sign-up, onboarding, render failure, and checkout against the real provider’s test mode.

Until those are true, the honest environment for this repository is local development, not production.
