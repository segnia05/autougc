import { NextResponse } from "next/server";
import { prisma } from "@/db/client";
import { createAssetSchema, createLibraryAsset } from "@/lib/library/adminCatalog";
import { requirePlatformAdmin } from "@/lib/library/requirePlatformAdmin";

export async function GET() {
  const gate = await requirePlatformAdmin();
  if (gate.response) return gate.response;
  const assets = await prisma.reactionAsset.findMany({
    orderBy: { updatedAt: "desc" },
    take: 50,
    include: {
      category: { select: { slug: true, name: true } },
      license: true,
      tags: { include: { tag: { select: { slug: true } } } },
      batchLinks: { select: { batchId: true, batch: { select: { title: true } } } },
    },
  });
  return NextResponse.json({
    assets: assets.map((asset) => ({
      ...asset,
      tags: asset.tags.map((row) => row.tag.slug),
    })),
  });
}

export async function POST(request: Request) {
  const gate = await requirePlatformAdmin();
  if (gate.response) return gate.response;
  const parsed = createAssetSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Check the clip details and try again." }, { status: 400 });
  }
  try {
    const asset = await createLibraryAsset(parsed.data);
    return NextResponse.json({ asset }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "The clip was not created.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
