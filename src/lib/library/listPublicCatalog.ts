import { prisma } from "@/db/client";
import { publicCatalogSelect, publicCatalogWhere, isFreshRelease, type CatalogPageQuery } from "@/lib/library/catalogPolicy";
import type { AssetPool } from "@/lib/billing/commercialRules";

export type PublicCatalogCard = {
  id: string;
  title: string;
  description: string;
  durationMs: number;
  aspectRatio: string;
  category: { slug: string; name: string } | null;
  creatorName: string;
  publishedAt: Date | null;
  fresh: boolean;
  pool: AssetPool;
  emotion: { slug: string; name: string } | null;
  tags: Array<{ slug: string; name: string }>;
  batchIds: string[];
  batchTitle: string | null;
  previewUrl: null;
};

export async function listPublicCatalog(query: CatalogPageQuery, now: Date) {
  const where = {
    ...publicCatalogWhere(now),
    ...(query.category ? { category: { slug: query.category } } : {}),
    ...(query.emotion ? { emotions: { some: { emotion: { slug: query.emotion } } } } : {}),
    ...(query.tag ? { tags: { some: { tag: { slug: query.tag } } } } : {}),
    ...(query.q
      ? {
          OR: [
            { title: { contains: query.q, mode: "insensitive" as const } },
            { description: { contains: query.q, mode: "insensitive" as const } },
            { creatorName: { contains: query.q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const rows = await prisma.reactionAsset.findMany({
    where,
    select: publicCatalogSelect(),
    orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
    take: query.limit + 1,
    ...(query.cursor ? { cursor: { id: query.cursor }, skip: 1 } : {}),
  });

  const page = rows.slice(0, query.limit);
  const next = rows.length > query.limit ? page[page.length - 1] : undefined;
  const items: PublicCatalogCard[] = page.map((row) => {
    const primary = row.emotions.find((item) => item.isPrimary) ?? row.emotions[0];
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      durationMs: row.durationMs,
      aspectRatio: row.aspectRatio,
      category: row.category,
      creatorName: row.creatorName,
      publishedAt: row.publishedAt,
      fresh: isFreshRelease(row.publishedAt, now),
      pool: row.pool,
      emotion: primary?.emotion ?? null,
      tags: row.tags.slice(0, 3).map((item) => item.tag),
      batchIds: row.batchLinks.map((link) => link.batchId),
      batchTitle: row.batchLinks[0]?.batch.title ?? null,
      previewUrl: null,
    };
  });

  return {
    items,
    nextCursor: next?.id ?? null,
  };
}
