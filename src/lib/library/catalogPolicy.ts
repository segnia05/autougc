export const PUBLIC_CATALOG_PAGE_SIZE = 24;
export const PUBLIC_CATALOG_MAX_PAGE_SIZE = 48;

export type CatalogPageQuery = {
  limit: number;
  cursor: string | null;
  q: string;
  category: string | null;
  emotion: string | null;
  tag: string | null;
};

export function parseCatalogPage(search: URLSearchParams): CatalogPageQuery {
  const raw = Number(search.get("limit") ?? PUBLIC_CATALOG_PAGE_SIZE);
  const limit = Number.isFinite(raw)
    ? Math.min(PUBLIC_CATALOG_MAX_PAGE_SIZE, Math.max(1, Math.floor(raw)))
    : PUBLIC_CATALOG_PAGE_SIZE;
  const cursor = search.get("cursor");
  const q = (search.get("q") ?? "").trim().slice(0, 80);
  const category = (search.get("category") ?? "").trim().slice(0, 60);
  const emotion = (search.get("emotion") ?? "").trim().slice(0, 60);
  const tag = (search.get("tag") ?? "").trim().slice(0, 60);
  const slug = (value: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
  return {
    limit,
    cursor: cursor && cursor.length > 0 && cursor.length <= 80 ? cursor : null,
    q,
    category: slug(category) ? category : null,
    emotion: slug(emotion) ? emotion : null,
    tag: slug(tag) ? tag : null,
  };
}

export const NEW_RELEASE_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

export function isFreshRelease(publishedAt: Date | null, now: Date): boolean {
  if (!publishedAt) return false;
  const age = now.getTime() - publishedAt.getTime();
  return age >= 0 && age <= NEW_RELEASE_WINDOW_MS;
}

export function isPubliclyListable(input: {
  status: string;
  commercialUse: boolean;
  expiresAt: Date | null;
  now: Date;
}): boolean {
  if (input.status !== "published") return false;
  if (!input.commercialUse) return false;
  if (input.expiresAt && input.expiresAt.getTime() <= input.now.getTime()) return false;
  return true;
}

export function publicCatalogWhere(now: Date) {
  return {
    status: "published" as const,
    license: {
      is: {
        commercialUse: true,
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      },
    },
  };
}

const PUBLIC_CARD_FIELDS = [
  "id",
  "title",
  "description",
  "durationMs",
  "aspectRatio",
  "category",
] as const;

export function publicCatalogSelect() {
  return {
    id: true,
    title: true,
    description: true,
    durationMs: true,
    aspectRatio: true,
    creatorName: true,
    publishedAt: true,
    category: { select: { slug: true, name: true } },
    pool: true,
    tags: { select: { tag: { select: { slug: true, name: true } } } },
    emotions: { select: { isPrimary: true, emotion: { select: { slug: true, name: true } } } },
    batchLinks: {
      where: { batch: { status: "published" as const } },
      select: { batchId: true, batch: { select: { title: true, slug: true } } },
    },
  };
}

export function publicCardOmitsStorageKeys(): boolean {
  const hidden = ["originalKey", "previewKey", "posterKey", "evidenceKey"];
  return hidden.every((field) => !PUBLIC_CARD_FIELDS.includes(field as (typeof PUBLIC_CARD_FIELDS)[number]));
}
