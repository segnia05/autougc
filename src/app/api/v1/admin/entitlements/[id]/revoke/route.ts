import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth/getAuthContext";
import { isPlatformAdmin } from "@/lib/auth/platformAdmin";
import { prisma } from "@/db/client";
import { recordAudit } from "@/lib/audit/recordAudit";

/**
 * POST /api/v1/admin/entitlements/:id/revoke
 * Revoke an entitlement (mark as refunded)
 * Platform admin only
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authContext = await getAuthContext(request);
    if (!authContext || !isPlatformAdmin(authContext.userId)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;

    // Find entitlement
    const entitlement = await prisma.commercialEntitlement.findUnique({
      where: { id },
    });

    if (!entitlement) {
      return NextResponse.json({ error: "Entitlement not found" }, { status: 404 });
    }

    if (entitlement.status !== "active") {
      return NextResponse.json(
        { error: "Only active entitlements can be revoked" },
        { status: 400 }
      );
    }

    // Revoke entitlement
    const updated = await prisma.commercialEntitlement.update({
      where: { id },
      data: {
        status: "refunded",
        revokedAt: new Date(),
      },
    });

    // Audit log
    await recordAudit({
      organizationId: entitlement.organizationId,
      actorUserId: authContext.userId,
      action: "entitlement.admin_revoked",
      targetType: "commercial_entitlement",
      targetId: id,
      metadata: {
        kind: entitlement.kind,
        batchId: entitlement.batchId,
        adminUserId: authContext.userId,
      },
    });

    return NextResponse.json({
      success: true,
      entitlement: {
        id: updated.id,
        status: updated.status,
        revokedAt: updated.revokedAt?.toISOString(),
      },
    });
  } catch (error) {
    console.error("Admin revoke error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Revoke failed" },
      { status: 500 }
    );
  }
}
