-- Additive commercial domain. Does not drop or rewrite existing rows.
-- Existing reaction assets stay unclassified (pool NULL) until an admin assigns a pool.

ALTER TABLE "asset_categories" ADD COLUMN IF NOT EXISTS "sort_order" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "asset_categories" ADD COLUMN IF NOT EXISTS "active" BOOLEAN NOT NULL DEFAULT true;

CREATE TYPE "AssetPool" AS ENUM ('launch', 'subscriber', 'batch');
ALTER TABLE "reaction_assets" ADD COLUMN IF NOT EXISTS "pool" "AssetPool";
CREATE INDEX IF NOT EXISTS "reaction_assets_pool_status_published_at_idx"
  ON "reaction_assets" ("pool", "status", "published_at");

CREATE TABLE IF NOT EXISTS "emotions" (
  "id" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "emotions_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "emotions_slug_key" ON "emotions"("slug");

CREATE TABLE IF NOT EXISTS "reaction_asset_emotions" (
  "asset_id" TEXT NOT NULL,
  "emotion_id" TEXT NOT NULL,
  "is_primary" BOOLEAN NOT NULL DEFAULT false,
  CONSTRAINT "reaction_asset_emotions_pkey" PRIMARY KEY ("asset_id", "emotion_id")
);
CREATE INDEX IF NOT EXISTS "reaction_asset_emotions_emotion_id_idx" ON "reaction_asset_emotions"("emotion_id");
CREATE UNIQUE INDEX IF NOT EXISTS "reaction_asset_emotions_one_primary"
  ON "reaction_asset_emotions" ("asset_id") WHERE "is_primary" = true;

DO $$ BEGIN
  ALTER TABLE "reaction_asset_emotions"
    ADD CONSTRAINT "reaction_asset_emotions_asset_id_fkey"
    FOREIGN KEY ("asset_id") REFERENCES "reaction_assets"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE "reaction_asset_emotions"
    ADD CONSTRAINT "reaction_asset_emotions_emotion_id_fkey"
    FOREIGN KEY ("emotion_id") REFERENCES "emotions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TYPE "ReleaseBatchStatus" AS ENUM ('draft', 'published', 'closed');
CREATE TABLE IF NOT EXISTS "release_batches" (
  "id" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "status" "ReleaseBatchStatus" NOT NULL DEFAULT 'draft',
  "polar_product_id" TEXT,
  "published_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "release_batches_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "release_batches_slug_key" ON "release_batches"("slug");
CREATE UNIQUE INDEX IF NOT EXISTS "release_batches_polar_product_id_key" ON "release_batches"("polar_product_id");
CREATE INDEX IF NOT EXISTS "release_batches_status_published_at_idx" ON "release_batches"("status", "published_at");

CREATE TABLE IF NOT EXISTS "release_batch_assets" (
  "batch_id" TEXT NOT NULL,
  "asset_id" TEXT NOT NULL,
  CONSTRAINT "release_batch_assets_pkey" PRIMARY KEY ("batch_id", "asset_id")
);
CREATE INDEX IF NOT EXISTS "release_batch_assets_asset_id_idx" ON "release_batch_assets"("asset_id");
DO $$ BEGIN
  ALTER TABLE "release_batch_assets"
    ADD CONSTRAINT "release_batch_assets_batch_id_fkey"
    FOREIGN KEY ("batch_id") REFERENCES "release_batches"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE "release_batch_assets"
    ADD CONSTRAINT "release_batch_assets_asset_id_fkey"
    FOREIGN KEY ("asset_id") REFERENCES "reaction_assets"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TYPE "EntitlementKind" AS ENUM ('launch_library', 'subscription_library', 'content_pack');
CREATE TYPE "CommercialEntitlementStatus" AS ENUM ('active', 'expired', 'refunded');
CREATE TABLE IF NOT EXISTS "commercial_entitlements" (
  "id" TEXT NOT NULL,
  "organization_id" TEXT NOT NULL,
  "kind" "EntitlementKind" NOT NULL,
  "status" "CommercialEntitlementStatus" NOT NULL,
  "batch_id" TEXT,
  "provider" TEXT NOT NULL DEFAULT 'polar',
  "provider_event_id" TEXT NOT NULL,
  "period_ends_at" TIMESTAMP(3),
  "purchased_at" TIMESTAMP(3),
  "revoked_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "commercial_entitlements_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "commercial_entitlements_provider_event_id_key" ON "commercial_entitlements"("provider_event_id");
CREATE INDEX IF NOT EXISTS "commercial_entitlements_organization_id_kind_status_idx"
  ON "commercial_entitlements"("organization_id", "kind", "status");
CREATE UNIQUE INDEX IF NOT EXISTS "commercial_entitlements_one_launch"
  ON "commercial_entitlements" ("organization_id")
  WHERE "kind" = 'launch_library' AND "batch_id" IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS "commercial_entitlements_one_subscription"
  ON "commercial_entitlements" ("organization_id")
  WHERE "kind" = 'subscription_library' AND "batch_id" IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS "commercial_entitlements_one_pack"
  ON "commercial_entitlements" ("organization_id", "batch_id")
  WHERE "kind" = 'content_pack' AND "batch_id" IS NOT NULL;
DO $$ BEGIN
  ALTER TABLE "commercial_entitlements"
    ADD CONSTRAINT "commercial_entitlements_organization_id_fkey"
    FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE "commercial_entitlements"
    ADD CONSTRAINT "commercial_entitlements_batch_id_fkey"
    FOREIGN KEY ("batch_id") REFERENCES "release_batches"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TYPE "UsageReservationStatus" AS ENUM ('reserved', 'committed', 'released');
CREATE TABLE IF NOT EXISTS "usage_reservations" (
  "id" TEXT NOT NULL,
  "organization_id" TEXT NOT NULL,
  "video_id" TEXT NOT NULL,
  "week_key" TEXT NOT NULL,
  "timezone" TEXT NOT NULL DEFAULT 'UTC',
  "status" "UsageReservationStatus" NOT NULL,
  "reason" TEXT NOT NULL DEFAULT '',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "usage_reservations_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "usage_reservations_organization_id_video_id_key"
  ON "usage_reservations"("organization_id", "video_id");
CREATE INDEX IF NOT EXISTS "usage_reservations_organization_id_week_key_status_idx"
  ON "usage_reservations"("organization_id", "week_key", "status");
DO $$ BEGIN
  ALTER TABLE "usage_reservations"
    ADD CONSTRAINT "usage_reservations_organization_id_fkey"
    FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE "usage_reservations"
    ADD CONSTRAINT "usage_reservations_video_id_fkey"
    FOREIGN KEY ("video_id") REFERENCES "videos"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS "webhook_events" (
  "id" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "event_id" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "payload_hash" TEXT NOT NULL,
  "processed_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "webhook_events_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "webhook_events_provider_event_id_key" ON "webhook_events"("provider", "event_id");

CREATE TABLE IF NOT EXISTS "audit_events" (
  "id" TEXT NOT NULL,
  "organization_id" TEXT,
  "actor_user_id" TEXT,
  "action" TEXT NOT NULL,
  "target_type" TEXT NOT NULL,
  "target_id" TEXT NOT NULL,
  "metadata" JSONB,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "audit_events_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "audit_events_organization_id_created_at_idx" ON "audit_events"("organization_id", "created_at");
CREATE INDEX IF NOT EXISTS "audit_events_target_type_target_id_idx" ON "audit_events"("target_type", "target_id");
DO $$ BEGIN
  ALTER TABLE "audit_events"
    ADD CONSTRAINT "audit_events_organization_id_fkey"
    FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
