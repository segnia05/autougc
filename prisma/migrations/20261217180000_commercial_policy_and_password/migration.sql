-- Records the commercial decisions and removes the unused password column.
-- Additive except for the explicit password_hash drop. Does not rebuild existing tables.

ALTER TABLE "users" DROP COLUMN IF EXISTS "password_hash";

ALTER TABLE "subscriptions" ALTER COLUMN "credits_monthly_allowance" SET DEFAULT 0;
ALTER TABLE "subscriptions" ALTER COLUMN "credits_remaining" SET DEFAULT 0;

CREATE TABLE IF NOT EXISTS "commercial_policy" (
  "id" TEXT NOT NULL,
  "week_timezone" TEXT NOT NULL,
  "week_starts_on" TEXT NOT NULL,
  "week_starts_at" TEXT NOT NULL,
  "refund_behavior" TEXT NOT NULL,
  "decided_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "commercial_policy_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "commercial_policy_decision_check" CHECK (
    "week_timezone" = 'UTC'
    AND "week_starts_on" = 'monday'
    AND "week_starts_at" = '00:00'
    AND "refund_behavior" = 'revoke_future_access_keep_completed_renders'
  )
);

INSERT INTO "commercial_policy" (
  "id", "week_timezone", "week_starts_on", "week_starts_at", "refund_behavior"
) VALUES (
  'active', 'UTC', 'monday', '00:00', 'revoke_future_access_keep_completed_renders'
) ON CONFLICT ("id") DO NOTHING;

UPDATE "reaction_assets"
SET "status" = 'unpublished', "updated_at" = CURRENT_TIMESTAMP
WHERE "id" = 'b5d0df41-756f-482d-9a57-bb896622baa7'
  AND "title" = 'Test clip'
  AND "status" = 'published'
  AND "pool" IS NULL;

INSERT INTO "audit_events" ("id", "action", "target_type", "target_id", "metadata")
SELECT
  '6c1a0b2e-7d4f-4a1e-9c3b-8e5f0a1b2c3d',
  'asset.unpublished',
  'reaction_asset',
  'b5d0df41-756f-482d-9a57-bb896622baa7',
  '{"reason":"The published test clip is not part of the catalog."}'::jsonb
WHERE EXISTS (
  SELECT 1 FROM "reaction_assets"
  WHERE "id" = 'b5d0df41-756f-482d-9a57-bb896622baa7'
    AND "status" = 'unpublished'
)
ON CONFLICT ("id") DO NOTHING;
