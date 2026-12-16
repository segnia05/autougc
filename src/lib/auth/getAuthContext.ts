import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/db/client";
import { cacheManager } from "@/lib/cache/cacheManager";
import { BILLING_PLANS } from "@/lib/billing/planCatalog";

export interface AuthContext {
  userId: string;
  orgId: string;
  role: "owner" | "admin" | "editor" | "viewer";
  email: string;
  fullName: string;
  planTier: "free" | "starter" | "growth" | "scale";
  creditsRemaining: number;
  creditsMonthlyAllowance: number;
}

export class TenantAccessError extends Error {
  readonly status: 403;

  constructor(message = "You are not a member of this organization.") {
    super(message);
    this.name = "TenantAccessError";
    this.status = 403;
  }
}

/**
 * Resolves the Clerk session into tenant records.
 * Identity comes only from Clerk. Request headers are ignored so a caller cannot
 * choose their user id.
 * The optional request argument remains so existing route signatures stay stable.
 */
export async function getAuthContext(request?: Request): Promise<AuthContext | null> {
  void request;
  let userId: string | null = null;
  let orgId: string | null = null;

  try {
    const authObj = await auth();
    userId = authObj.userId;
    orgId = authObj.orgId ?? null;
  } catch {
    return null;
  }

  if (!userId) {
    return null;
  }

  const cacheKey = `auth_ctx:${userId}:${orgId || "personal"}`;

  return cacheManager.getOrSet(
    cacheKey,
    () => resolveAuthContextFromDb(userId as string, orgId),
    30,
    [userId, orgId || `org_${userId.replace(/^user_/, "")}`]
  );
}

async function resolveAuthContextFromDb(
  userId: string,
  orgId: string | null
): Promise<AuthContext | null> {
  try {
    let dbUser = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        memberships: {
          include: {
            organization: {
              include: {
                subscription: true,
              },
            },
          },
        },
      },
    });

    if (!dbUser) {
      let email = `creator_${userId.slice(-6)}@autougc.com`;
      let fullName = "AutoUGC Creator";
      let avatarUrl: string | undefined;

      try {
        const clerkUser = await currentUser();
        if (clerkUser) {
          email = clerkUser.emailAddresses[0]?.emailAddress || email;
          fullName = [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || fullName;
          avatarUrl = clerkUser.imageUrl || undefined;
        }
      } catch {
        // Clerk profile lookup is optional; the session user id is already verified.
      }

      dbUser = await prisma.user.upsert({
        where: { id: userId },
        update: { fullName, avatarUrl },
        create: {
          id: userId,
          email,
          fullName,
          avatarUrl,
        },
        include: {
          memberships: {
            include: {
              organization: {
                include: { subscription: true },
              },
            },
          },
        },
      });
    }

    const freeCredits = BILLING_PLANS.free.monthlyCredits;
    let resolvedOrgId = orgId;
    let userRole: AuthContext["role"] = "owner";
    let orgSubscription: {
      planTier: string;
      creditsRemaining: number;
      creditsMonthlyAllowance: number;
    } | null = null;

    if (resolvedOrgId) {
      const existingOrg = await prisma.organization.findUnique({
        where: { id: resolvedOrgId },
        include: { subscription: true },
      });

      if (!existingOrg) {
        const createdOrg = await prisma.organization.create({
          data: {
            id: resolvedOrgId,
            name: `${dbUser.fullName || "Team"}'s Organization`,
            slug: `org-${resolvedOrgId.toLowerCase().replace(/[^a-z0-9]/g, "").slice(-12)}`,
            billingEmail: dbUser.email,
            subscription: {
              create: {
                stripeCustomerId: `cus_${resolvedOrgId.slice(-12)}_${Date.now().toString(36)}`,
                planTier: "free",
                status: "active",
                creditsMonthlyAllowance: freeCredits,
                creditsRemaining: freeCredits,
                currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
              },
            },
            members: {
              create: {
                userId: dbUser.id,
                role: "owner",
              },
            },
          },
          include: { subscription: true },
        });
        orgSubscription = createdOrg.subscription;
      } else {
        const membership = await prisma.organizationMember.findUnique({
          where: {
            organizationId_userId: {
              organizationId: resolvedOrgId,
              userId: dbUser.id,
            },
          },
        });
        if (!membership) {
          throw new TenantAccessError();
        }
        userRole = membership.role;
        orgSubscription = existingOrg.subscription;
      }
    } else {
      const existingMembership = dbUser.memberships[0];
      if (existingMembership) {
        resolvedOrgId = existingMembership.organizationId;
        userRole = existingMembership.role;
        orgSubscription = existingMembership.organization.subscription;
      } else {
        const personalOrgId = `org_${userId.replace(/^user_/, "")}`;
        const createdOrg = await prisma.organization.create({
          data: {
            id: personalOrgId,
            name: `${dbUser.fullName || "Personal"}'s Workspace`,
            slug: `workspace-${userId.toLowerCase().replace(/[^a-z0-9]/g, "").slice(-8)}-${Date.now().toString(36)}`,
            billingEmail: dbUser.email,
            subscription: {
              create: {
                stripeCustomerId: `cus_${userId.slice(-12)}_${Date.now().toString(36)}`,
                planTier: "free",
                status: "active",
                creditsMonthlyAllowance: freeCredits,
                creditsRemaining: freeCredits,
                currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
              },
            },
            members: {
              create: {
                userId: dbUser.id,
                role: "owner",
              },
            },
          },
          include: { subscription: true },
        });
        resolvedOrgId = createdOrg.id;
        orgSubscription = createdOrg.subscription;
      }
    }

    if (!resolvedOrgId) {
      return null;
    }

    if (!orgSubscription) {
      orgSubscription = await prisma.subscription.upsert({
        where: { organizationId: resolvedOrgId },
        update: {},
        create: {
          organizationId: resolvedOrgId,
          stripeCustomerId: `cus_${resolvedOrgId.slice(-12)}_${Date.now().toString(36)}`,
          planTier: "free",
          status: "active",
          creditsMonthlyAllowance: freeCredits,
          creditsRemaining: freeCredits,
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      });
    }

    const planTier = (orgSubscription.planTier || "free") as AuthContext["planTier"];

    return {
      userId: dbUser.id,
      orgId: resolvedOrgId,
      role: userRole,
      email: dbUser.email,
      fullName: dbUser.fullName || "AutoUGC Creator",
      planTier,
      creditsRemaining: orgSubscription.creditsRemaining,
      creditsMonthlyAllowance: orgSubscription.creditsMonthlyAllowance,
    };
  } catch (error) {
    if (error instanceof TenantAccessError) {
      throw error;
    }
    console.error("Failed to resolve auth context from the database");
    return null;
  }
}
