import { GetObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import fs from "fs";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { LibraryObjectKind } from "@/lib/library/publishPolicy";

export function libraryStorageStatus(): { configured: boolean; missing: string[] } {
  const missing: string[] = [];
  if (!process.env.R2_BUCKET && !process.env.AWS_S3_BUCKET) missing.push("R2_BUCKET");
  if (!process.env.R2_ACCESS_KEY_ID && !process.env.AWS_ACCESS_KEY_ID) missing.push("R2_ACCESS_KEY_ID");
  if (!process.env.R2_SECRET_ACCESS_KEY && !process.env.AWS_SECRET_ACCESS_KEY) {
    missing.push("R2_SECRET_ACCESS_KEY");
  }
  return { configured: missing.length === 0, missing };
}

function clientAndBucket() {
  const status = libraryStorageStatus();
  if (!status.configured) return null;
  const bucket = process.env.R2_BUCKET || process.env.AWS_S3_BUCKET || "";
  const accountId = process.env.R2_ACCOUNT_ID;
  const endpoint =
    process.env.R2_ENDPOINT ||
    (accountId ? `https://${accountId}.r2.cloudflarestorage.com` : undefined);
  const client = new S3Client({
    region: process.env.AWS_REGION || "auto",
    endpoint,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID || process.env.AWS_ACCESS_KEY_ID || "",
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || process.env.AWS_SECRET_ACCESS_KEY || "",
    },
  });
  return { client, bucket };
}

const CONTENT_TYPES: Record<LibraryObjectKind, string[]> = {
  poster: ["image/jpeg", "image/png", "image/webp"],
  preview: ["video/mp4"],
  original: ["video/mp4"],
};

const MAX_BYTES: Record<LibraryObjectKind, number> = {
  poster: 5 * 1024 * 1024,
  preview: 30 * 1024 * 1024,
  original: 500 * 1024 * 1024,
};

export function assertLibraryUpload(kind: LibraryObjectKind, contentType: string, byteLength: number): string | null {
  if (!CONTENT_TYPES[kind].includes(contentType)) return "This file type is not allowed for that slot.";
  if (!Number.isFinite(byteLength) || byteLength <= 0 || byteLength > MAX_BYTES[kind]) {
    return "The file is empty or larger than the allowed size.";
  }
  return null;
}

export async function libraryObjectExists(key: string): Promise<boolean> {
  const storage = clientAndBucket();
  if (!storage) return false;
  try {
    await storage.client.send(new HeadObjectCommand({ Bucket: storage.bucket, Key: key }));
    return true;
  } catch {
    return false;
  }
}

export async function presignLibraryUpload(input: {
  key: string;
  contentType: string;
}): Promise<string | null> {
  const storage = clientAndBucket();
  if (!storage) return null;
  const command = new PutObjectCommand({
    Bucket: storage.bucket,
    Key: input.key,
    ContentType: input.contentType,
  });
  return getSignedUrl(storage.client, command, { expiresIn: 15 * 60 });
}

export async function downloadLibraryObject(key: string, destination: string): Promise<void> {
  const storage = clientAndBucket();
  if (!storage) throw new Error("Object storage is not configured.");
  const result = await storage.client.send(new GetObjectCommand({ Bucket: storage.bucket, Key: key }));
  if (!result.Body) throw new Error("The original clip could not be read.");
  if (result.Body instanceof Readable) {
    await pipeline(result.Body, fs.createWriteStream(destination));
    return;
  }
  const bytes = await result.Body.transformToByteArray();
  await fs.promises.writeFile(destination, bytes);
}

export async function presignLibraryRead(key: string, expiresIn = 10 * 60): Promise<string | null> {
  const storage = clientAndBucket();
  if (!storage) return null;
  const command = new GetObjectCommand({ Bucket: storage.bucket, Key: key });
  return getSignedUrl(storage.client, command, { expiresIn });
}
