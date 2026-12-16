import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/db/client";
import { hasRole, isTenantContext, requireTenant, forbiddenResponse } from "@/lib/auth/requireTenant";

export async function GET(request: NextRequest) {
  try {
    const authContext = await requireTenant(request);
    if (!isTenantContext(authContext)) {
      return authContext;
    }
    const orgId = authContext.orgId;

    try {
      const accounts = await prisma.socialAccount.findMany({
        where: {
          organizationId: orgId,
          isActive: true,
        },
        select: {
          id: true,
          platform: true,
          accountHandle: true,
          accountNickname: true,
          isBurner: true,
          dailyPostLimit: true,
          createdAt: true,
        },
        orderBy: { createdAt: "asc" },
      });

      return NextResponse.json({ success: true, accounts });
    } catch (dbErr) {
      console.error("Connected accounts could not be loaded", dbErr);
      return NextResponse.json(
        { success: false, error: "Connected accounts could not be loaded." },
        { status: 500 },
      );
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch accounts";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const authContext = await requireTenant(request);
    if (!isTenantContext(authContext)) {
      return authContext;
    }
    if (!hasRole(authContext, "editor")) {
      return forbiddenResponse("Viewers cannot connect social accounts.");
    }

    return NextResponse.json(
      {
        success: false,
        error: "Accounts are connected through the platform sign-in, not by typing a handle.",
      },
      { status: 400 },
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create account";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const authContext = await requireTenant(request);
    if (!isTenantContext(authContext)) {
      return authContext;
    }
    if (!hasRole(authContext, "editor")) {
      return forbiddenResponse("Viewers cannot disconnect social accounts.");
    }
    const orgId = authContext.orgId;

    const { searchParams } = new URL(request.url);
    const accountId = searchParams.get("accountId") || searchParams.get("id");

    if (!accountId) {
      return NextResponse.json({ success: false, error: "accountId is required" }, { status: 400 });
    }

    const account = await prisma.socialAccount.findFirst({
      where: { id: accountId, organizationId: orgId },
    });

    if (!account) {
      return NextResponse.json({ success: false, error: "Account not found or access denied" }, { status: 404 });
    }

    // Soft-disconnect to preserve historical analytics and audit logs
    await prisma.socialAccount.update({
      where: { id: accountId },
      data: { isActive: false },
    });

    return NextResponse.json({ success: true, disconnectedAccountId: accountId });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to disconnect account";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
