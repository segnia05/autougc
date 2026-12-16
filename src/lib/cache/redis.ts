/**
 * Redis Cache Service
 * 
 * Provides caching for API responses using Vercel KV (Redis).
 * Gracefully degrades to no-cache if Redis unavailable (dev mode).
 */

import { Redis } from '@upstash/redis';

/**
 * Cache options
 */
export interface CacheOptions {
  ttl?: number; // Time to live in seconds
  namespace?: string; // Optional namespace prefix
}

/**
 * Redis client (same as rate limiting)
 * Falls back to null if KV env vars not set
 */
const redis =
  process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN
    ? new Redis({
        url: process.env.KV_REST_API_URL,
        token: process.env.KV_REST_API_TOKEN,
      })
    : null;

/**
 * Check if caching is enabled
 */
export const isCacheEnabled = !!redis;

/**
 * Default namespace for cache keys
 */
const DEFAULT_NAMESPACE = 'cache';

/**
 * Build namespaced cache key
 */
function buildKey(key: string, namespace?: string): string {
  const ns = namespace || DEFAULT_NAMESPACE;
  return `${ns}:${key}`;
}

/**
 * Cache Service
 */
export class CacheService {
  /**
   * Get value from cache
   * Returns null if not found, expired, or caching disabled
   */
  static async get<T>(key: string, namespace?: string): Promise<T | null> {
    if (!redis) {
      return null;
    }

    try {
      const fullKey = buildKey(key, namespace);
      const value = await redis.get<T>(fullKey);
      
      if (value !== null) {
        console.log(`[Cache] HIT: ${fullKey}`);
      } else {
        console.log(`[Cache] MISS: ${fullKey}`);
      }
      
      return value;
    } catch (error) {
      console.error('[Cache] Get error:', error);
      return null; // Graceful degradation
    }
  }

  /**
   * Set value in cache with TTL
   * No-op if caching disabled
   */
  static async set<T>(
    key: string,
    value: T,
    options?: CacheOptions
  ): Promise<void> {
    if (!redis) {
      return;
    }

    try {
      const fullKey = buildKey(key, options?.namespace);
      const ttl = options?.ttl || 300; // Default 5 minutes

      await redis.setex(fullKey, ttl, value);
      console.log(`[Cache] SET: ${fullKey} (TTL: ${ttl}s)`);
    } catch (error) {
      console.error('[Cache] Set error:', error);
      // Don't throw - caching is non-critical
    }
  }

  /**
   * Delete key(s) from cache
   * Supports wildcard patterns (e.g., "dashboard:*")
   * Returns number of keys deleted
   */
  static async delete(
    pattern: string,
    namespace?: string
  ): Promise<number> {
    if (!redis) {
      return 0;
    }

    try {
      const fullPattern = buildKey(pattern, namespace);
      
      // If pattern contains wildcard, scan and delete
      if (fullPattern.includes('*')) {
        const keys: string[] = [];
        let cursor = 0;

        do {
          const result = await redis.scan(cursor, {
            match: fullPattern,
            count: 100,
          });
          cursor = result[0];
          keys.push(...result[1]);
        } while (cursor !== 0);

        if (keys.length > 0) {
          await redis.del(...keys);
          console.log(`[Cache] DELETE: ${fullPattern} (${keys.length} keys)`);
          return keys.length;
        }

        return 0;
      }

      // Single key delete
      const deleted = await redis.del(fullPattern);
      console.log(`[Cache] DELETE: ${fullPattern}`);
      return deleted;
    } catch (error) {
      console.error('[Cache] Delete error:', error);
      return 0;
    }
  }

  /**
   * Check if key exists in cache
   */
  static async exists(key: string, namespace?: string): Promise<boolean> {
    if (!redis) {
      return false;
    }

    try {
      const fullKey = buildKey(key, namespace);
      const exists = await redis.exists(fullKey);
      return exists === 1;
    } catch (error) {
      console.error('[Cache] Exists error:', error);
      return false;
    }
  }

  /**
   * Get or compute value
   * If cache miss, calls computeFn and stores result
   * 
   * This is the most convenient method for most use cases.
   */
  static async getOrCompute<T>(
    key: string,
    computeFn: () => Promise<T>,
    options?: CacheOptions
  ): Promise<T> {
    // Try cache first
    const cached = await this.get<T>(key, options?.namespace);
    if (cached !== null) {
      return cached;
    }

    // Cache miss - compute value
    const value = await computeFn();

    // Store in cache (don't await - fire and forget)
    this.set(key, value, options).catch((err) => {
      console.error('[Cache] Background set error:', err);
    });

    return value;
  }

  /**
   * Invalidate multiple keys by pattern
   * Convenience method for cache invalidation
   */
  static async invalidate(...patterns: string[]): Promise<void> {
    if (!redis) {
      return;
    }

    const promises = patterns.map((pattern) => this.delete(pattern));
    await Promise.all(promises);
  }

  /**
   * Clear entire cache namespace
   * USE WITH CAUTION - clears all cached data
   */
  static async clear(namespace?: string): Promise<number> {
    return this.delete('*', namespace);
  }

  /**
   * Get cache statistics (for monitoring)
   */
  static async stats(): Promise<{
    enabled: boolean;
    keysCount?: number;
    memoryUsage?: string;
  }> {
    if (!redis) {
      return { enabled: false };
    }

    try {
      const info = await redis.info('stats');
      // Parse Redis INFO output for key count and memory usage
      // This is a simplified version - full parsing would be more complex
      
      return {
        enabled: true,
        keysCount: undefined, // Would need to parse from INFO
        memoryUsage: undefined,
      };
    } catch (error) {
      console.error('[Cache] Stats error:', error);
      return { enabled: true };
    }
  }
}

/**
 * Cache key generators
 * Centralized cache key definitions for consistency
 */
export const CacheKeys = {
  /**
   * Dashboard data for organization
   */
  dashboard: (orgId: string) => `dashboard:${orgId}`,

  /**
   * Weekly allowance for organization
   */
  allowance: (orgId: string, weekStart: string) =>
    `allowance:${orgId}:${weekStart}`,

  /**
   * All allowance keys for organization (for invalidation)
   */
  allowancePattern: (orgId: string) => `allowance:${orgId}:*`,

  /**
   * Plan/subscription data for organization
   */
  plan: (orgId: string) => `plan:${orgId}`,

  /**
   * Social accounts for organization
   */
  socialAccounts: (orgId: string) => `social:accounts:${orgId}`,

  /**
   * Library catalog pages
   */
  library: {
    launch: (page: number) => `library:launch:page:${page}`,
    subscriber: (page: number) => `library:subscriber:page:${page}`,
    pack: (packId: string, page: number) =>
      `library:pack:${packId}:page:${page}`,
    packPattern: (packId: string) => `library:pack:${packId}:*`,
    allPattern: () => `library:*`,
  },

  /**
   * Individual video metadata
   */
  video: (videoId: string) => `video:${videoId}`,

  /**
   * Publishing history for organization
   */
  publishHistory: (orgId: string, page: number) =>
    `publish:${orgId}:page:${page}`,
  publishHistoryPattern: (orgId: string) => `publish:${orgId}:*`,
};

/**
 * Cache TTL constants (in seconds)
 */
export const CacheTTL = {
  dashboard: 300, // 5 minutes
  allowance: 60, // 1 minute (frequently changes)
  plan: 900, // 15 minutes
  socialAccounts: 600, // 10 minutes
  library: 3600, // 1 hour (rarely changes)
  video: 3600, // 1 hour
  publishHistory: 300, // 5 minutes
};

/**
 * Cache invalidation helpers
 * Common invalidation patterns for mutations
 */
export const CacheInvalidation = {
  /**
   * Invalidate on payment/subscription change
   */
  async onPaymentChange(orgId: string): Promise<void> {
    await CacheService.invalidate(
      CacheKeys.dashboard(orgId),
      CacheKeys.plan(orgId)
    );
  },

  /**
   * Invalidate on publish or export
   */
  async onPublish(orgId: string): Promise<void> {
    await CacheService.invalidate(
      CacheKeys.dashboard(orgId),
      CacheKeys.allowancePattern(orgId),
      CacheKeys.publishHistoryPattern(orgId)
    );
  },

  /**
   * Invalidate on social account connect/disconnect
   */
  async onSocialAccountChange(orgId: string): Promise<void> {
    await CacheService.invalidate(
      CacheKeys.socialAccounts(orgId),
      CacheKeys.dashboard(orgId)
    );
  },

  /**
   * Invalidate on library video added/updated
   */
  async onLibraryChange(libraryType?: string, packId?: string): Promise<void> {
    if (packId) {
      await CacheService.delete(CacheKeys.library.packPattern(packId));
    } else if (libraryType) {
      await CacheService.delete(`library:${libraryType}:*`);
    } else {
      await CacheService.delete(CacheKeys.library.allPattern());
    }
  },

  /**
   * Invalidate on render complete
   */
  async onRenderComplete(videoId: string, orgId: string): Promise<void> {
    await CacheService.invalidate(
      CacheKeys.video(videoId),
      CacheKeys.dashboard(orgId)
    );
  },
};
