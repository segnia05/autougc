-- Shared reaction catalog. File bytes are not stored in Postgres.

CREATE TABLE "asset_categories" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "asset_categories_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "asset_categories_slug_key" ON "asset_categories"("slug");

CREATE TABLE "asset_tags" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    CONSTRAINT "asset_tags_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "asset_tags_slug_key" ON "asset_tags"("slug");

CREATE TABLE "reaction_assets" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'draft',
    "category_id" TEXT,
    "duration_ms" INTEGER NOT NULL DEFAULT 0,
    "width" INTEGER NOT NULL DEFAULT 0,
    "height" INTEGER NOT NULL DEFAULT 0,
    "aspect_ratio" TEXT NOT NULL DEFAULT '9:16',
    "poster_key" TEXT,
    "preview_key" TEXT,
    "original_key" TEXT,
    "published_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "reaction_assets_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "reaction_assets_status_published_at_idx" ON "reaction_assets"("status", "published_at");
CREATE INDEX "reaction_assets_category_id_status_idx" ON "reaction_assets"("category_id", "status");

ALTER TABLE "reaction_assets"
ADD CONSTRAINT "reaction_assets_category_id_fkey"
FOREIGN KEY ("category_id") REFERENCES "asset_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "reaction_asset_tags" (
    "asset_id" TEXT NOT NULL,
    "tag_id" TEXT NOT NULL,
    CONSTRAINT "reaction_asset_tags_pkey" PRIMARY KEY ("asset_id", "tag_id")
);

ALTER TABLE "reaction_asset_tags"
ADD CONSTRAINT "reaction_asset_tags_asset_id_fkey"
FOREIGN KEY ("asset_id") REFERENCES "reaction_assets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "reaction_asset_tags"
ADD CONSTRAINT "reaction_asset_tags_tag_id_fkey"
FOREIGN KEY ("tag_id") REFERENCES "asset_tags"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "asset_licenses" (
    "id" TEXT NOT NULL,
    "asset_id" TEXT NOT NULL,
    "source_type" TEXT NOT NULL,
    "commercial_use" BOOLEAN NOT NULL DEFAULT false,
    "paid_ad_use" BOOLEAN NOT NULL DEFAULT false,
    "evidence_key" TEXT,
    "expires_at" TIMESTAMP(3),
    "notes" TEXT NOT NULL DEFAULT '',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "asset_licenses_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "asset_licenses_asset_id_key" ON "asset_licenses"("asset_id");

ALTER TABLE "asset_licenses"
ADD CONSTRAINT "asset_licenses_asset_id_fkey"
FOREIGN KEY ("asset_id") REFERENCES "reaction_assets"("id") ON DELETE CASCADE ON UPDATE CASCADE;
