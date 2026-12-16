/**
 * Rate Limiting Middleware
 * 
 * Apply rate limits to API routes based on tier.
 */

import { type NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import {
  rateLimits,
  type RateLimitTier,
  getRateLimitIdentifier,
  getClientIp,
  isRateLimitingEnabled,
} from './config';

/**
 * Rate limit result
 */
interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
  identifier: string;
}

/**
 * Apply rate limit to request
 * 
 * @param req - Next.js request
 * @param tier - Rate limit tier to apply
 * @param useIpOnly - Use IP address only (for webhooks/callbacks)
 * @returns Rate limit result
 */
export async function checkRateLimit(
  req: NextRequest,
  tier: RateLimitTier,
  useIpOnly = false
): Promise<RateLimitResult> {
  const ratelimiter = rateLimits[tier];

  // If rate limiting not enabled (dev mode), allow all requests
  if (!isRateLimitingEnabled || !ratelimiter) {
    return {
      success: true,
      limit: 999999,
      remaining: 999999,
      reset: Date.now() + 60000,
      identifier: 'disabled',
    };
  }

  // Get identifier (user ID or IP)
  let identifier: string;
  if (useIpOnly) {
    const ip = getClientIp(req.headers);
    identifier = getRateLimitIdentifier(null, ip);
  } else {
    const { userId } = await auth();
    const ip = getClientIp(req.headers);
    identifier = getRateLimitIdentifier(userId, ip);
  }

  // Check rate limit
  const result = await ratelimiter.limit(identifier);

  return {
    success: result.success,
    limit: result.limit,
    remaining: result.remaining,
    reset: result.reset,
    identifier,
  };
}

/**
 * Create rate limit response
 * Returns 429 Too Many Requests with retry headers
 */
export function rateLimitResponse(result: RateLimitResult): NextResponse {
  const retryAfter = Math.ceil((result.reset - Date.now()) / 1000);

  return NextResponse.json(
    {
      error: 'Rate limit exceeded',
      message: 'Too many requests. Please try again later.',
      limit: result.limit,
      remaining: result.remaining,
      reset: result.reset,
      retryAfter,
    },
    {
      status: 429,
      headers: {
        'X-RateLimit-Limit': result.limit.toString(),
        'X-RateLimit-Remaining': result.remaining.toString(),
        'X-RateLimit-Reset': result.reset.toString(),
        'Retry-After': retryAfter.toString(),
      },
    }
  );
}

/**
 * Middleware wrapper for rate-limited routes
 * 
 * Usage:
 * ```ts
 * export async function GET(req: NextRequest) {
 *   const rateLimitResult = await checkRateLimit(req, 'reads');
 *   if (!rateLimitResult.success) {
 *     return rateLimitResponse(rateLimitResult);
 *   }
 *   // ... route logic
 * }
 * ```
 */
export async function withRateLimit(
  req: NextRequest,
  tier: RateLimitTier,
  handler: (req: NextRequest) => Promise<NextResponse>,
  useIpOnly = false
): Promise<NextResponse> {
  const result = await checkRateLimit(req, tier, useIpOnly);

  if (!result.success) {
    return rateLimitResponse(result);
  }

  // Add rate limit headers to successful response
  const response = await handler(req);
  response.headers.set('X-RateLimit-Limit', result.limit.toString());
  response.headers.set('X-RateLimit-Remaining', result.remaining.toString());
  response.headers.set('X-RateLimit-Reset', result.reset.toString());

  return response;
}

/**
 * Log rate limit violation
 */
export function logRateLimitViolation(
  identifier: string,
  tier: RateLimitTier,
  path: string
): void {
  console.warn('[RateLimit]', {
    timestamp: new Date().toISOString(),
    event: 'rate_limit_exceeded',
    identifier,
    tier,
    path,
  });
}
