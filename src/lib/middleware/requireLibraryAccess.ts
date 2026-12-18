/**
 * Library Access Authorization Middleware
 * 
 * Enforces the approved commercial model for reaction library access.
 * Checks if organization has active Lifetime or Monthly plan.
 * 
 * This is the gatekeeper for all library operations.
 */

import { NextResponse } from 'next/server';
import { AuthContext } from '@/lib/auth/getAuthContext';
import { EntitlementService } from '@/lib/services/EntitlementService';
import { isPlatformAdmin } from '@/lib/auth/platformAdmin';
import { forbiddenResponse } from '@/lib/auth/requireTenant';

export interface LibraryAccessContext extends AuthContext {
  hasLibraryAccess: boolean;
  isLifetime: boolean;
  isMonthlyActive: boolean;
  weeklyLimit: number;
  allowedPools: string[];
}

/**
 * Check if organization has any library access
 * Returns enhanced auth context or error response
 */
export async function requireLibraryAccess(
  authContext: AuthContext
): Promise<LibraryAccessContext | NextResponse> {
  const entitlementCheck = await EntitlementService.getEntitlementCheck(
    authContext.orgId
  );

  if (!isPlatformAdmin(authContext.userId) && !entitlementCheck.hasAccess) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'NO_LIBRARY_ACCESS',
          message:
            entitlementCheck.reason ||
            'No active plan. Purchase Lifetime ($149.99) or Monthly ($50) to access the reaction library.',
        },
      },
      { status: 403 }
    );
  }

  return {
    ...authContext,
    hasLibraryAccess: true,
    isLifetime: entitlementCheck.isLifetime,
    isMonthlyActive: entitlementCheck.isMonthlyActive,
    weeklyLimit: entitlementCheck.weeklyLimit,
    allowedPools: entitlementCheck.allowedPools,
  };
}

/**
 * Check if organization can access a specific asset
 */
export async function requireAssetAccess(
  authContext: AuthContext,
  assetId: string
  ): Promise<true | NextResponse> {
  const accessCheck = await EntitlementService.checkAssetAccess(
    authContext.orgId,
    assetId
  );

  if (!isPlatformAdmin(authContext.userId) && !accessCheck.hasAccess) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'ASSET_ACCESS_DENIED',
          message:
            accessCheck.reason ||
            'You do not have access to this reaction video.',
        },
      },
      { status: 403 }
    );
  }

  return true;
}

/**
 * Check if organization has remaining weekly allowance
 */
export async function requireWeeklyAllowance(
  authContext: AuthContext,
  timezone: string = 'UTC'
): Promise<true | NextResponse> {
  const allowanceInfo = await EntitlementService.getWeeklyAllowance(
    authContext.orgId,
    timezone
  );

  if (allowanceInfo.remaining <= 0) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'WEEKLY_ALLOWANCE_EXHAUSTED',
          message: `Weekly allowance exhausted (${allowanceInfo.used}/${allowanceInfo.limit}). Resets on ${allowanceInfo.resetDate.toLocaleString()}.`,
          details: {
            used: allowanceInfo.used,
            limit: allowanceInfo.limit,
            remaining: 0,
            resetDate: allowanceInfo.resetDate.toISOString(),
            weekKey: allowanceInfo.weekKey,
          },
        },
      },
      { status: 429 }
    );
  }

  return true;
}

/**
 * Type guard to check if middleware returned an error response
 */
export function isLibraryAccessContext(
  value: LibraryAccessContext | NextResponse
): value is LibraryAccessContext {
  return !(value instanceof NextResponse);
}
