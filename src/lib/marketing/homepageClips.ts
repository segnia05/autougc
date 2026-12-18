import { prisma } from "@/db/client";
import { publicCatalogWhere } from "@/lib/library/catalogPolicy";
import { presignLibraryRead } from "@/lib/storage/libraryObjects";

export type HomepageClip = {
  id: string;
  title: string;
  emotion: string | null;
  videoUrl: string | null;
  posterUrl: string | null;
};

export async function listHomepageClips(limit: number, now: Date): Promise<HomepageClip[]> {
  const rows = await prisma.reactionAsset.findMany({
    where: publicCatalogWhere(now),
    orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
    take: limit,
    select: {
      id: true,
      title: true,
      originalKey: true,
      previewKey: true,
      posterKey: true,
      emotions: { select: { isPrimary: true, emotion: { select: { name: true } } } },
    },
  });

  return Promise.all(rows.map(async (row) => {
    const videoKey = row.previewKey || row.originalKey;
    const primary = row.emotions.find((item) => item.isPrimary) ?? row.emotions[0];
    return {
      id: row.id,
      title: row.title,
      emotion: primary?.emotion.name ?? null,
      videoUrl: videoKey ? await presignLibraryRead(videoKey, 30 * 60) : null,
      posterUrl: row.posterKey ? await presignLibraryRead(row.posterKey, 30 * 60) : null,
    };
  }));
}
