-- License detail, library purchase records, and editable video projects.
-- This does not insert clips.

ALTER TABLE "reaction_assets" ADD COLUMN "frame_rate" INTEGER;
ALTER TABLE "reaction_assets" ADD COLUMN "file_size_bytes" INTEGER;
ALTER TABLE "reaction_assets" ADD COLUMN "mime_type" TEXT;

ALTER TABLE "asset_licenses" ADD COLUMN "rights_holder" TEXT NOT NULL DEFAULT '';
ALTER TABLE "asset_licenses" ADD COLUMN "agreement_ref" TEXT NOT NULL DEFAULT '';
ALTER TABLE "asset_licenses" ADD COLUMN "derivative_use" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "asset_licenses" ADD COLUMN "download_allowed" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "asset_licenses" ADD COLUMN "redistribution_allowed" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "asset_licenses" ADD COLUMN "attribution" TEXT NOT NULL DEFAULT '';

CREATE TABLE "library_entitlements" (
    "id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "provider" TEXT NOT NULL DEFAULT 'polar',
    "provider_order_id" TEXT NOT NULL,
    "scope" TEXT NOT NULL,
    "purchased_at" TIMESTAMP(3),
    "revoked_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "library_entitlements_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "library_entitlements_provider_order_id_key" ON "library_entitlements"("provider_order_id");
CREATE INDEX "library_entitlements_organization_id_status_idx" ON "library_entitlements"("organization_id", "status");

ALTER TABLE "library_entitlements"
ADD CONSTRAINT "library_entitlements_organization_id_fkey"
FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "video_projects" (
    "id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "created_by_id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "schema_version" INTEGER NOT NULL DEFAULT 1,
    "title" TEXT NOT NULL,
    "aspect_ratio" TEXT NOT NULL DEFAULT '9:16',
    "width" INTEGER NOT NULL DEFAULT 1080,
    "height" INTEGER NOT NULL DEFAULT 1920,
    "duration_ms" INTEGER NOT NULL DEFAULT 0,
    "source_asset_id" TEXT,
    "document" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "video_projects_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "video_projects_organization_id_updated_at_idx" ON "video_projects"("organization_id", "updated_at");

ALTER TABLE "video_projects"
ADD CONSTRAINT "video_projects_organization_id_fkey"
FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "video_projects"
ADD CONSTRAINT "video_projects_created_by_id_fkey"
FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "video_projects"
ADD CONSTRAINT "video_projects_source_asset_id_fkey"
FOREIGN KEY ("source_asset_id") REFERENCES "reaction_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;
