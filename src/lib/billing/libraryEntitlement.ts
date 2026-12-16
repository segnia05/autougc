import { Prisma } from "@prisma/client";
import { isPlatformAdmin } from "@/lib/auth/platformAdmin";
import { prisma } from "@/db/client";
import { commercialProfile } from "@/lib/billing/commercialLedger";
import {
  libraryEntitlementScope,
  nextLibraryEntitlementStatus,
  type LibraryPaymentEvent,
} from "@/lib/billing/libraryPurchase";

export async function applyLibraryPayment(input: {
  organizationId: string;
  providerOrderId: string;
  event: LibraryPaymentEvent;
}) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.libraryEntitlement.findUnique({
      where: { providerOrderId: input.providerOrderId },
    });
    if (existing && existing.organizationId !== input.organizationId) {
      throw new Error("Library payment workspace mismatch.");
    }

    const status = nextLibraryEntitlementStatus(
      existing ? (existing.status === "refunded" ? "refunded" : "active") : null,
      input.event,
    );
    const now = new Date();

    if (!existing) {
      try {
        return await tx.libraryEntitlement.create({
          data: {
            organizationId: input.organizationId,
            status,
            provider: "polar",
            providerOrderId: input.providerOrderId,
            scope: libraryEntitlementScope(),
            purchasedAt: input.event === "paid" ? now : null,
            revokedAt: status === "refunded" ? now : null,
          },
        });
      } catch (error) {
        if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== "P2002") {
          throw error;
        }
        const raced = await tx.libraryEntitlement.findUnique({
          where: { providerOrderId: input.providerOrderId },
        });
        if (!raced || raced.organizationId !== input.organizationId) {
          throw error;
        }
        return raced;
      }
    }

    if (existing.status === status) return existing;
    return tx.libraryEntitlement.update({
      where: { id: existing.id },
      data: {
        status,
        revokedAt: status === "refunded" ? now : existing.revokedAt,
      },
    });
  });
}

export async function workspaceHasLibraryAccess(organizationId: string): Promise<boolean> {
  const row = await prisma.libraryEntitlement.findFirst({
    where: { organizationId, status: "active" },
    select: { id: true },
  });
  return Boolean(row);
}

export async function workspaceCanEditLibrary(organizationId: string, userId: string): Promise<boolean> {
  if (isPlatformAdmin(userId)) return true;
  if (await workspaceHasLibraryAccess(organizationId)) return true;
  const profile = await commercialProfile(organizationId);
  return profile.launch || profile.monthlyActive;
}
