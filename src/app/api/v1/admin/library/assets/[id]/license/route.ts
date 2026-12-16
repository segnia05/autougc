import { NextResponse } from "next/server";
import { licenseSchema, saveLibraryLicense } from "@/lib/library/adminCatalog";
import { requirePlatformAdmin } from "@/lib/library/requirePlatformAdmin";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const gate = await requirePlatformAdmin();
  if (gate.response) return gate.response;
  const { id } = await context.params;
  const parsed = licenseSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "The license record is incomplete." }, { status: 400 });
  }
  const license = await saveLibraryLicense(id, parsed.data);
  return NextResponse.json({ license });
}
