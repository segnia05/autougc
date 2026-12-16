import { NextResponse } from "next/server";
import { updateAssetSchema, updateLibraryAsset } from "@/lib/library/adminCatalog";
import { requirePlatformAdmin } from "@/lib/library/requirePlatformAdmin";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const gate = await requirePlatformAdmin();
  if (gate.response) return gate.response;
  const { id } = await context.params;
  const parsed = updateAssetSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Check the clip details and try again." }, { status: 400 });
  }
  const result = await updateLibraryAsset(id, parsed.data);
  if ("error" in result && result.error) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json({ asset: result.asset });
}
