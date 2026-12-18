import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthContext } from "@/lib/auth/getAuthContext";
import { isPlatformAdmin } from "@/lib/auth/platformAdmin";
import { prisma } from "@/db/client";
import { recordAudit } from "@/lib/audit/recordAudit";

const GrantSchema = z.object({
  organizationId: z.string().min(1),
  kind: z.enum(["launch_library", "subscription_library", "content_pack"]),
  batchId: z.string().nullable().optional(),
  periodEndsAt: z.string().nullable().optional(),
});

/**
 * POST /api/v1/admin/entitlements/grant
 * Manually grant an entitlement to an organization
 * Platform admin only
 */
export async function POST(request: NextRequest) {
  try {
    const authContext = await getAuthContext(request);
    if (!authContext || !isPlatformAdmin(authContext.userId)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const parsed = GrantSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const { organizationId, kind, batchId, periodEndsAt } = parsed.data;

    // Validate batch if content_pack
    if (kind === "content_pack" && !batchId) {
      return NextResponse.json({ error: "batchId required for content_pack" }, { status: 400 });
    }

    if (kind === "content_pack" && batchId) {
      const batch = await prisma.releaseBatch.findUnique({ where: { id: batchId } });
      if (!batch) {
        return NextResponse.json({ error: "Batch not found" }, { status: 404 });
      }
    }

    // Check for existing active entitlement of same kind
    if (kind !== "content_pack") {
      const existing = await prisma.commercialEntitlement.findFirst({
        where: {
          organizationId,
          kind,
          status: "active",
        },
      });

      if (existing) {
        return NextResponse.json(
          { error: `Organization already has an active ${kind} entitlement` },
          { status: 409 }
        );
      }
    } else if (batchId) {
      // Check for duplicate pack
      const existing = await prisma.commercialEntitlement.findFirst({
        where: {
          organizationId,
          kind: "content_pack",
          batchId,
          status: "active",
        },
      });

      if (existing) {
        return NextResponse.json(
          { error: "Organization already has this content pack" },
          { status: 409 }
        );
      }
    }

    // Create entitlement
    const entitlement = await prisma.commercialEntitlement.create({
      data: {
        organizationId,
        kind,
        status: "active",
        provider: "admin_grant",
        providerEventId: `admin_${Date.now()}_${authContext.userId}`,
        batchId: batchId || null,
        periodEndsAt: periodEndsAt ? new Date(periodEndsAt) : null,
        purchasedAt: new Date(),
      },
    });

    // Audit log
    await recordAudit({
      organizationId,
      actorUserId: authContext.userId,
      action: "entitlement.admin_granted",
      targetType: "commercial_entitlement",
      targetId: entitlement.id,
      metadata: { kind, batchId: batchId ?? null, adminUserId: authContext.userId },
    });

    return NextResponse.json({
      success: true,
      entitlement: {
        id: entitlement.id,
        kind: entitlement.kind,
        status: entitlement.status,
      },
    });
  } catch (error) {
    console.error("Admin grant error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Grant failed" },
      { status: 500 }
    );
  }
}
