import { prisma } from "@/db/client";
import { Prisma } from "@prisma/client";
import { createHash } from "node:crypto";
import { recordAudit } from "@/lib/audit/recordAudit";
import { CacheInvalidation } from "@/lib/cache/redis";

export async function grantCommercialEntitlement(input: {
  organizationId: string;
  providerEventId: string;
  kind: "launch_library" | "subscription_library" | "content_pack";
  batchId?: string | null;
  periodEndsAt?: Date | null;
  refunded?: boolean;
}) {
  async function audited(row: { id: string } | null, action: string) {
    if (row) {
      await recordAudit({
        organizationId: input.organizationId,
        action,
        targetType: "commercial_entitlement",
        targetId: row.id,
        metadata: { kind: input.kind, providerEventId: input.providerEventId },
      });
      
      // Invalidate cache on entitlement changes
      await CacheInvalidation.onPaymentChange(input.organizationId);
    }
    return row;
  }
  const existing = await prisma.commercialEntitlement.findUnique({
    where: { providerEventId: input.providerEventId },
  });
  if (existing) {
    if (input.refunded && existing.status !== "refunded") {
      return audited(await prisma.commercialEntitlement.update({
        where: { id: existing.id },
        data: { status: "refunded", revokedAt: new Date() },
      }), "entitlement.refunded");
    }
    return existing;
  }
  if (input.refunded) return null;
  if (input.kind !== "content_pack") {
    const current = await prisma.commercialEntitlement.findFirst({
      where: { organizationId: input.organizationId, kind: input.kind },
      orderBy: { purchasedAt: "desc" },
    });
    if (current) {
      return audited(await prisma.commercialEntitlement.update({
        where: { id: current.id },
        data: {
          status: "active",
          providerEventId: input.providerEventId,
          periodEndsAt: input.periodEndsAt ?? current.periodEndsAt,
          revokedAt: null,
          purchasedAt: new Date(),
        },
      }), "entitlement.renewed");
    }
  } else if (input.batchId) {
    const current = await prisma.commercialEntitlement.findFirst({
      where: { organizationId: input.organizationId, kind: "content_pack", batchId: input.batchId },
    });
    if (current) return current;
  }
  return audited(await prisma.commercialEntitlement.create({
    data: {
      organizationId: input.organizationId,
      kind: input.kind,
      status: "active",
      batchId: input.batchId ?? null,
      provider: "polar",
      providerEventId: input.providerEventId,
      periodEndsAt: input.periodEndsAt ?? null,
      purchasedAt: new Date(),
    },
  }), "entitlement.granted");
}

export async function rememberWebhook(provider: string, eventId: string, type: string, rawBody: string) {
  const payloadHash = createHash("sha256").update(rawBody).digest("hex");
  try {
    await prisma.webhookEvent.create({ data: { provider, eventId, type, payloadHash } });
    return true;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return false;
    throw error;
  }
}
