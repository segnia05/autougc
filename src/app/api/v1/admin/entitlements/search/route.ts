import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth/getAuthContext";
import { isPlatformAdmin } from "@/lib/auth/platformAdmin";
import { EntitlementService } from "@/lib/services/EntitlementService";
import { prisma } from "@/db/client";

/**
 * GET /api/v1/admin/entitlements/search
 * Search for an organization's entitlements and status
 * Platform admin only
 */
export async function GET(request: NextRequest) {
  try {
    const authContext = await getAuthContext(request);
    if (!authContext || !isPlatformAdmin(authContext.userId)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const organizationId = searchParams.get("organizationId");

    if (!organizationId) {
      return NextResponse.json({ error: "organizationId required" }, { status: 400 });
    }

    // Get entitlement check
    const entitlementCheck = await EntitlementService.getEntitlementCheck(organizationId);

    // Get all entitlements for this org
    const entitlements = await prisma.commercialEntitlement.findMany({
      where: { organizationId },
      include: {
        batch: {
          select: { title: true },
        },
      },
      orderBy: { purchasedAt: "desc" },
    });

    const weekly = await EntitlementService.getWeeklyAllowance(organizationId);
    return NextResponse.json({
      organizationId,
      entitlements: entitlements.map((ent) => ({
        id: ent.id,
        organizationId: ent.organizationId,
        kind: ent.kind,
        status: ent.status,
        provider: ent.provider,
        providerEventId: ent.providerEventId,
        batchId: ent.batchId,
        batchTitle: ent.batch?.title || null,
        periodEndsAt: ent.periodEndsAt?.toISOString() || null,
        purchasedAt: ent.purchasedAt?.toISOString() ?? null,
        revokedAt: ent.revokedAt?.toISOString() || null,
      })),
      weeklyAllowance: weekly.limit,
      weeklyUsed: weekly.used,
      weeklyRemaining: weekly.remaining,
      hasAccess: entitlementCheck.hasAccess,
      hasLifetime: entitlementCheck.isLifetime,
      hasMonthly: entitlementCheck.isMonthlyActive,
    });
  } catch (error) {
    console.error("Admin entitlement search error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Search failed" },
      { status: 500 }
    );
  }
}
