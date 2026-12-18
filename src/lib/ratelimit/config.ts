/**
 * Rate Limiting Configuration
 * 
 * Defines rate limit tiers for different endpoint categories.
 * Uses @upstash/ratelimit with Vercel KV (Redis).
 */

import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

/**
 * Redis client for rate limiting
 * Falls back to memory store if KV env vars not set (dev mode)
 */
const redis = process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN
  ? new Redis({
      url: process.env.KV_REST_API_URL,
      token: process.env.KV_REST_API_TOKEN,
    })
  : undefined;

/**
 * Rate limit tiers
 */
export const rateLimits = {
  /**
   * Tier 1: Auth & Sensitive (Strict)
   * High-value targets for abuse
   */
  auth: redis
    ? new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(5, '1 m'), // 5 req/min
        analytics: true,
        prefix: 'ratelimit:auth',
      })
    : null,

  /**
   * Tier 1: Social Publishing (Strict)
   * Limited by external API quotas + allowance system
   */
  socialPublish: redis
    ? new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(10, '1 h'), // 10 req/hour
        analytics: true,
        prefix: 'ratelimit:social:publish',
      })
    : null,

  /**
   * Tier 2: Mutations (Moderate)
   * State-changing operations
   */
  mutations: redis
    ? new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(60, '1 h'), // 60 req/hour
        analytics: true,
        prefix: 'ratelimit:mutations',
      })
    : null,

  /**
   * Tier 2: Rendering (Moderate)
   * CPU-intensive operations
   */
  render: redis
    ? new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(30, '1 h'), // 30 req/hour
        analytics: true,
        prefix: 'ratelimit:render',
      })
    : null,

  /**
   * Tier 3: Reads (Lenient)
   * Read operations, cacheable
   */
  reads: redis
    ? new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(300, '1 h'), // 300 req/hour
        analytics: true,
        prefix: 'ratelimit:reads',
      })
    : null,

  /**
   * Tier 3: Library Access (Lenient)
   * High-frequency browsing
   */
  library: redis
    ? new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(600, '1 h'), // 600 req/hour
        analytics: true,
        prefix: 'ratelimit:library',
      })
    : null,

  /**
   * Tier 4: Webhooks (IP-based, Strict)
   * External callbacks, potential abuse vector
   */
  webhooks: redis
    ? new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(100, '1 m'), // 100 req/min per IP
        analytics: true,
        prefix: 'ratelimit:webhooks',
      })
    : null,

  /**
   * Tier 4: OAuth Callbacks (IP-based, Moderate)
   * User-initiated flows
   */
  oauthCallback: redis
    ? new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(50, '1 m'), // 50 req/min per IP
        analytics: true,
        prefix: 'ratelimit:oauth',
      })
    : null,
};

/**
 * Rate limit tier type
 */
export type RateLimitTier = keyof typeof rateLimits;

/**
 * Check if rate limiting is enabled (Redis configured)
 */
export const isRateLimitingEnabled = !!redis;

/**
 * Get identifier for rate limiting
 * Prefers user ID, falls back to IP address
 */
export function getRateLimitIdentifier(
  userId: string | null | undefined,
  ip: string | null | undefined
): string {
  if (userId) {
    return `user:${userId}`;
  }
  if (ip) {
    return `ip:${ip}`;
  }
  return 'anonymous';
}

/**
 * Get client IP from request headers
 * Checks forwarded headers first (Vercel, Cloudflare, etc.)
 */
export function getClientIp(headers: Headers): string | null {
  // Check Vercel forwarded IP
  const forwardedFor = headers.get('x-forwarded-for');
  if (forwardedFor) {
    const first = forwardedFor.split(',')[0];
    return first ? first.trim() : null;
  }

  // Check real IP header
  const realIp = headers.get('x-real-ip');
  if (realIp) {
    return realIp;
  }

  // Check Cloudflare connecting IP
  const cfConnectingIp = headers.get('cf-connecting-ip');
  if (cfConnectingIp) {
    return cfConnectingIp;
  }

  return null;
}
