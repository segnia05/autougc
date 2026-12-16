import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/db/client";
import { requirePlatformAdmin } from "@/lib/library/requirePlatformAdmin";
import { assertLibraryUpload, libraryStorageStatus, presignLibraryUpload } from "@/lib/storage/libraryObjects";

const uploadSchema = z.object({
  kind: z.enum(["poster", "preview", "original"]),
  contentType: z.string().min(1).max(80),
  byteLength: z.number().int().positive(),
});

function fileExtension(kind: "poster" | "preview" | "original", contentType: string): string | null {
  if (kind === "poster" && contentType === "image/jpeg") return "jpg";
  if (kind === "poster" && contentType === "image/png") return "png";
  if (kind === "poster" && contentType === "image/webp") return "webp";
  if ((kind === "preview" || kind === "original") && contentType === "video/mp4") return "mp4";
  return null;
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const gate = await requirePlatformAdmin();
  if (gate.response) return gate.response;
  const { id } = await context.params;
  const asset = await prisma.reactionAsset.findUnique({ where: { id }, select: { id: true } });
  if (!asset) return NextResponse.json({ error: "Clip not found." }, { status: 404 });

  const parsed = uploadSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Upload details are invalid." }, { status: 400 });
  }
  const problem = assertLibraryUpload(parsed.data.kind, parsed.data.contentType, parsed.data.byteLength);
  if (problem) return NextResponse.json({ error: problem }, { status: 400 });

  const storage = libraryStorageStatus();
  if (!storage.configured) {
    return NextResponse.json(
      { error: "Object storage is not configured.", missing: storage.missing },
      { status: 503 },
    );
  }

  const extension = fileExtension(parsed.data.kind, parsed.data.contentType);
  if (!extension) {
    return NextResponse.json({ error: "This file type is not allowed for that slot." }, { status: 400 });
  }
  const folder = parsed.data.kind === "poster" ? "library-posters" : parsed.data.kind === "preview" ? "library-previews" : "library-originals";
  const key = `${folder}/${id}/${crypto.randomBytes(8).toString("hex")}.${extension}`;
  const uploadUrl = await presignLibraryUpload({ key, contentType: parsed.data.contentType });
  if (!uploadUrl) {
    return NextResponse.json({ error: "Object storage is not configured." }, { status: 503 });
  }

  const field = parsed.data.kind === "poster" ? "posterKey" : parsed.data.kind === "preview" ? "previewKey" : "originalKey";
  await prisma.reactionAsset.update({ where: { id }, data: { [field]: key } });
  return NextResponse.json({ key, uploadUrl, expiresInSeconds: 900 });
}
