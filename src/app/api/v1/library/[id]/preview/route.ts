import { NextResponse } from "next/server";
import { prisma } from "@/db/client";
import { isPubliclyListable } from "@/lib/library/catalogPolicy";
import { libraryObjectKind } from "@/lib/library/publishPolicy";
import { libraryStorageStatus, presignLibraryRead } from "@/lib/storage/libraryObjects";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const asset = await prisma.reactionAsset.findUnique({
    where: { id },
    include: { license: true },
  });
  if (
    !asset?.license ||
    !isPubliclyListable({
      status: asset.status,
      commercialUse: asset.license.commercialUse,
      expiresAt: asset.license.expiresAt,
      now: new Date(),
    })
  ) {
    return NextResponse.json({ error: "Preview is not available." }, { status: 404 });
  }
  const previewKey = asset.previewKey && libraryObjectKind(asset.previewKey) === "preview" ? asset.previewKey : null;
  const key = previewKey || asset.originalKey;
  if (!key || libraryObjectKind(key) !== (previewKey ? "preview" : "original")) {
    return NextResponse.json({ error: "This clip has no video." }, { status: 404 });
  }
  const storage = libraryStorageStatus();
  if (!storage.configured) {
    return NextResponse.json({ error: "Video delivery is not configured." }, { status: 503 });
  }
  const url = await presignLibraryRead(key);
  if (!url) return NextResponse.json({ error: "Video delivery is not configured." }, { status: 503 });
  return NextResponse.json({ url, expiresInSeconds: 600 });
}
