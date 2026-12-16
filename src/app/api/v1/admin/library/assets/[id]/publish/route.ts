import { NextResponse } from "next/server";
import { z } from "zod";
import { archiveLibraryAsset, publishLibraryAsset, unpublishLibraryAsset } from "@/lib/library/adminCatalog";
import { requirePlatformAdmin } from "@/lib/library/requirePlatformAdmin";

const bodySchema = z.object({
  action: z.enum(["publish", "unpublish", "archive"]),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const gate = await requirePlatformAdmin();
  if (gate.response) return gate.response;
  const { id } = await context.params;
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Choose publish or unpublish." }, { status: 400 });
  }
  if (parsed.data.action === "archive") {
    const asset = await archiveLibraryAsset(id);
    return NextResponse.json({ asset });
  }
  if (parsed.data.action === "unpublish") {
    const asset = await unpublishLibraryAsset(id);
    return NextResponse.json({ asset });
  }
  const result = await publishLibraryAsset(id);
  if ("error" in result && result.error) {
    return NextResponse.json(
      { error: result.error, blockers: "blockers" in result ? result.blockers : undefined },
      { status: result.status },
    );
  }
  return NextResponse.json({ asset: result.asset });
}
