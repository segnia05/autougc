import { NextResponse } from "next/server";
import { prisma } from "@/db/client";
import { requirePlatformAdmin } from "@/lib/library/requirePlatformAdmin";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const gate = await requirePlatformAdmin();
  if (gate.response) return gate.response;
  const { id } = await context.params;
  const batch = await prisma.releaseBatch.update({
    where: { id },
    data: { status: "published", publishedAt: new Date() },
  }).catch(() => null);
  if (!batch) return NextResponse.json({ error: "Release batch not found." }, { status: 404 });
  return NextResponse.json({ batch });
}
