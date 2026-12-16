/**
 * Token Manager
 * 
 * Handles OAuth token retrieval, decryption, and automatic refresh.
 * Ensures tokens are always valid before making API calls.
 */

import { prisma } from '@/lib/db/prisma';
import { decryptToken, encryptToken } from './crypto';
import { refreshOAuthToken, type SocialPlatform } from './oauth';
import type { SocialAccount } from '@prisma/client';

export interface RefreshedAccount {
  account: SocialAccount;
  accessToken: string; // Decrypted, fresh token
}

/**
 * Get platform-specific token refresh threshold
 * Returns threshold in minutes
 */
function getRefreshThreshold(platform: SocialPlatform): number {
  switch (platform) {
    case 'tiktok':
      return 60; // Refresh if expires within 1 hour (24-hour token)
    case 'instagram':
      return 7 * 24 * 60; // Refresh if expires within 7 days (60-day token)
    case 'youtube':
      return 60; // Refresh if expires within 1 hour
    default:
      return 60; // Default: 1 hour
  }
}

/**
 * Get a valid access token for a social account
 * Automatically refreshes if token expires within 1 hour
 * 
 * Returns null if:
 * - Account not found
 * - Account doesn't belong to organization
 * - Refresh fails (user must reconnect)
 */
export async function getValidAccessToken(
  accountId: string,
  organizationId: string
): Promise<RefreshedAccount | null> {
  // Fetch account
  const account = await prisma.socialAccount.findUnique({
    where: { id: accountId },
  });

  if (!account) {
    console.error(`[TokenManager] Account not found: ${accountId}`);
    return null;
  }

  // Verify ownership
  if (account.organizationId !== organizationId) {
    console.error(`[TokenManager] Account ${accountId} does not belong to org ${organizationId}`);
    return null;
  }

  // Check if account is active
  if (!account.isActive) {
    console.error(`[TokenManager] Account ${accountId} is inactive`);
    return null;
  }

  // Check token expiry with platform-specific threshold
  const now = new Date();
  const expiresAt = account.tokenExpiresAt;
  const thresholdMinutes = getRefreshThreshold(account.platform as SocialPlatform);
  const thresholdDate = new Date(now.getTime() + thresholdMinutes * 60 * 1000);

  // Token is still valid beyond threshold
  if (expiresAt && expiresAt > thresholdDate) {
    try {
      const accessToken = decryptToken(account.encryptedAccessToken);
      return {
        account,
        accessToken,
      };
    } catch (error) {
      console.error(`[TokenManager] Failed to decrypt token for account ${accountId}:`, error);
      return null;
    }
  }

  // Token expires soon or already expired - attempt refresh
  console.log(`[TokenManager] Token expires soon for account ${accountId} (${account.platform}), refreshing...`);
  
  if (!account.encryptedRefreshToken) {
    console.error(`[TokenManager] No refresh token available for account ${accountId}`);
    return null;
  }

  try {
    const refreshToken = decryptToken(account.encryptedRefreshToken);
    const refreshResult = await refreshOAuthToken(
      account.platform as SocialPlatform,
      refreshToken
    );

    if (!refreshResult) {
      console.error(`[TokenManager] Token refresh failed for account ${accountId}`);
      return null;
    }

    // Update account with new tokens
    const newExpiresAt = new Date(now.getTime() + refreshResult.expiresIn * 1000);
    const updatedAccount = await prisma.socialAccount.update({
      where: { id: accountId },
      data: {
        encryptedAccessToken: encryptToken(refreshResult.accessToken),
        encryptedRefreshToken: refreshResult.refreshToken
          ? encryptToken(refreshResult.refreshToken)
          : account.encryptedRefreshToken, // Keep old refresh token if not provided
        tokenExpiresAt: newExpiresAt,
        updatedAt: new Date(),
      },
    });

    console.log(`[TokenManager] Token refreshed successfully for account ${accountId}`);

    return {
      account: updatedAccount,
      accessToken: refreshResult.accessToken,
    };
  } catch (error) {
    console.error(`[TokenManager] Token refresh error for account ${accountId}:`, error);
    return null;
  }
}

/**
 * Check if a token needs refresh (expires within threshold)
 */
export function needsTokenRefresh(
  tokenExpiresAt: Date | null,
  thresholdMinutes: number = 60
): boolean {
  if (!tokenExpiresAt) {
    return true; // No expiry info, assume needs refresh
  }

  const now = new Date();
  const threshold = new Date(now.getTime() + thresholdMinutes * 60 * 1000);

  return tokenExpiresAt <= threshold;
}

/**
 * Invalidate a social account token (on user disconnect or refresh failure)
 * Marks account as inactive so it won't be used for publishing
 */
export async function invalidateAccount(
  accountId: string,
  organizationId: string
): Promise<boolean> {
  try {
    const account = await prisma.socialAccount.findUnique({
      where: { id: accountId },
    });

    if (!account || account.organizationId !== organizationId) {
      return false;
    }

    await prisma.socialAccount.update({
      where: { id: accountId },
      data: {
        isActive: false,
        updatedAt: new Date(),
      },
    });

    console.log(`[TokenManager] Account ${accountId} invalidated`);
    return true;
  } catch (error) {
    console.error(`[TokenManager] Failed to invalidate account ${accountId}:`, error);
    return false;
  }
}
