-- Additive only. Do not run prisma migrate deploy.
-- Creates the render job table the export worker already writes, then guards catalog writes.

CREATE TABLE IF NOT EXISTS "render_jobs" (
  "id" TEXT NOT NULL,
  "organization_id" TEXT NOT NULL,
  "video_id" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'queued',
  "payload" JSONB NOT NULL,
  "error_message" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "render_jobs_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "render_jobs_video_id_key" ON "render_jobs"("video_id");
CREATE INDEX IF NOT EXISTS "render_jobs_status_created_at_idx" ON "render_jobs"("status", "created_at");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM reaction_assets
    WHERE status NOT IN ('draft', 'published', 'unpublished', 'archived', 'disputed')
  ) AND NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'reaction_assets_status_check'
  ) THEN
    ALTER TABLE reaction_assets
      ADD CONSTRAINT reaction_assets_status_check
      CHECK (status IN ('draft', 'published', 'unpublished', 'archived', 'disputed'));
  END IF;
END $$;

CREATE OR REPLACE FUNCTION enforce_one_asset_pool()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  asset_pool text;
BEGIN
  IF TG_TABLE_NAME = 'release_batch_assets' THEN
    SELECT pool::text INTO asset_pool FROM reaction_assets WHERE id = NEW.asset_id;
    IF asset_pool IS DISTINCT FROM 'batch' THEN
      RAISE EXCEPTION 'Only a batch-pool clip can belong to a release batch';
    END IF;
    IF EXISTS (
      SELECT 1 FROM release_batch_assets
      WHERE asset_id = NEW.asset_id AND batch_id IS DISTINCT FROM NEW.batch_id
    ) THEN
      RAISE EXCEPTION 'A clip can belong to only one release batch';
    END IF;
    RETURN NEW;
  END IF;

  IF TG_TABLE_NAME = 'reaction_assets' AND NEW.pool IS DISTINCT FROM 'batch' THEN
    IF EXISTS (SELECT 1 FROM release_batch_assets WHERE asset_id = NEW.id) THEN
      RAISE EXCEPTION 'Remove the clip from its release batch before changing the pool';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS reaction_assets_one_pool ON reaction_assets;
CREATE TRIGGER reaction_assets_one_pool
  BEFORE UPDATE OF pool ON reaction_assets
  FOR EACH ROW
  EXECUTE FUNCTION enforce_one_asset_pool();

DROP TRIGGER IF EXISTS release_batch_assets_one_pool ON release_batch_assets;
CREATE TRIGGER release_batch_assets_one_pool
  BEFORE INSERT OR UPDATE ON release_batch_assets
  FOR EACH ROW
  EXECUTE FUNCTION enforce_one_asset_pool();
