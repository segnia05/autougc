import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth/getAuthContext";
import { workspaceHasLibraryAccess } from "@/lib/billing/libraryEntitlement";
import { prisma } from "@/db/client";
import { isPubliclyListable } from "@/lib/library/catalogPolicy";
import { libraryObjectKind } from "@/lib/library/publishPolicy";
import { libraryStorageStatus, presignLibraryRead } from "@/lib/storage/libraryObjects";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const authContext = await getAuthContext();
  if (!authContext) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const allowed = await workspaceHasLibraryAccess(authContext.orgId);
  if (!allowed) {
    return NextResponse.json({ error: "This workspace does not have library access." }, { status: 403 });
  }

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
    return NextResponse.json({ error: "Original file is not available." }, { status: 404 });
  }
  if (!asset.license.downloadAllowed) {
    return NextResponse.json({ error: "This license does not allow original download." }, { status: 403 });
  }
  if (libraryObjectKind(asset.originalKey ?? "") !== "original" || !asset.originalKey) {
    return NextResponse.json({ error: "Original file is not available." }, { status: 404 });
  }
  const storage = libraryStorageStatus();
  if (!storage.configured) {
    return NextResponse.json({ error: "Object storage is not configured." }, { status: 503 });
  }
  const url = await presignLibraryRead(asset.originalKey);
  if (!url) return NextResponse.json({ error: "Object storage is not configured." }, { status: 503 });
  return NextResponse.json({ url, expiresInSeconds: 600 });
}
