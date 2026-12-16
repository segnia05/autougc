# Phase 10B Implementation Plan: Performance Optimization

**Estimated Duration:** 1.5-2 hours  
**Current Progress:** 93% → 95%  
**Priority:** HIGH (Production Readiness)

---

## Overview

Phase 10B optimizes application performance through Redis caching, database query optimization, and API response improvements. This phase ensures the platform can handle production traffic efficiently while maintaining low latency.

---

## Scope

### 1. Redis Caching Strategy (1 hour)
- Dashboard data caching
- Library catalog caching
- Allowance caching
- Social account caching
- Cache invalidation on mutations

### 2. Database Optimization (0.5 hours)
- Verify existing indexes
- Query performance analysis
- Connection pooling verification
- Identify N+1 queries

### 3. API Response Optimization (0.5 hours)
- Payload size reduction
- Response compression
- Lazy loading strategies
- Performance monitoring

---

## Caching Strategy

### Cache Layers

```
┌─────────────────────────────────────────┐
│         CDN (Vercel Edge)               │  Static assets, images
│         TTL: 1 year                     │  (Already handled by Vercel)
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│      Redis (Vercel KV)                  │  API responses, session data
│      TTL: 1 min - 1 hour                │  ← Phase 10B Implementation
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│      Database (Neon Postgres)           │  Source of truth
│      Pooled connections                 │
└─────────────────────────────────────────┘
```

### Cache Keys & TTLs

| Cache Key | TTL | Invalidate On |
|-----------|-----|---------------|
| `dashboard:${orgId}` | 5 min | Payment, publish, project change |
| `allowance:${orgId}:${weekStart}` | 1 min | Publish, export |
| `library:launch:page:${page}` | 1 hour | Admin adds video |
| `library:subscriber:page:${page}` | 1 hour | Admin adds video |
| `library:pack:${packId}:page:${page}` | 1 hour | Admin adds video |
| `social:accounts:${orgId}` | 10 min | OAuth connect/disconnect |
| `plan:${orgId}` | 15 min | Payment event |
| `video:${videoId}` | 1 hour | Render complete |

### Cache Invalidation Events

```typescript
// On payment/subscription change
DELETE cache:dashboard:${orgId}
DELETE cache:plan:${orgId}

// On publish or export
DELETE cache:dashboard:${orgId}
DELETE cache:allowance:${orgId}:*

// On social account connect/disconnect
DELETE cache:social:accounts:${orgId}
DELETE cache:dashboard:${orgId}

// On admin adds library video
DELETE cache:library:*

// On render complete
DELETE cache:video:${videoId}
```

---

## Implementation Plan

### Step 1: Create Cache Service (30 min)

**File:** `src/lib/cache/redis.ts`
- Redis client wrapper
- Get/set/delete operations
- TTL management
- Namespace prefixing
- Error handling (graceful degradation)

**File:** `src/lib/cache/keys.ts`
- Cache key generators
- TTL constants
- Invalidation helpers

### Step 2: Apply Caching to Dashboard (15 min)

**File:** `src/app/api/v1/dashboard/route.ts`
- Check cache before database queries
- Store result in cache
- Return cached data if fresh

**Expected Impact:**
- Dashboard load time: 300ms → 50ms (P95)
- Database queries: 6 → 0 (cache hit)
- Cache hit rate: >80% after warmup

### Step 3: Apply Caching to Library Endpoints (15 min)

**Files:**
- `src/app/api/v1/library/launch/route.ts`
- `src/app/api/v1/library/subscriber/route.ts`
- `src/app/api/v1/library/packs/[packId]/route.ts`

**Expected Impact:**
- Library browse: 400ms → 80ms (P95)
- Database queries: 2-3 → 0 (cache hit)
- Reduced database load: 60% fewer queries

### Step 4: Implement Cache Invalidation (15 min)

**Files to modify:**
- `src/app/api/v1/social/publish/route.ts` - Invalidate dashboard + allowance
- `src/app/api/webhooks/polar/route.ts` - Invalidate dashboard + plan
- `src/app/api/v1/social/callback/[platform]/route.ts` - Invalidate social accounts
- Future: Admin video upload - Invalidate library cache

### Step 5: Database Optimization (15 min)

**Tasks:**
1. Verify indexes exist for common queries
2. Run `EXPLAIN ANALYZE` on slow queries
3. Document query patterns
4. Verify connection pooling config

**Tool:** Create `scripts/analyze-queries.ts`
- Connect to database
- Run sample queries with EXPLAIN
- Output performance report

### Step 6: API Response Optimization (15 min)

**Tasks:**
1. Add response compression middleware
2. Reduce payload size (omit null fields)
3. Add pagination to publishing history
4. Document performance baselines

---

## Redis Cache Service Design

### Interface

```typescript
// src/lib/cache/redis.ts

export interface CacheOptions {
  ttl?: number; // seconds
  namespace?: string;
}

export class CacheService {
  /**
   * Get value from cache
   * Returns null if not found or expired
   */
  static async get<T>(key: string): Promise<T | null>;

  /**
   * Set value in cache with TTL
   */
  static async set<T>(
    key: string,
    value: T,
    options?: CacheOptions
  ): Promise<void>;

  /**
   * Delete key(s) from cache
   * Supports wildcard patterns (e.g., "dashboard:*")
   */
  static async delete(pattern: string): Promise<number>;

  /**
   * Check if key exists
   */
  static async exists(key: string): Promise<boolean>;

  /**
   * Get or compute value
   * If cache miss, calls computeFn and stores result
   */
  static async getOrCompute<T>(
    key: string,
    computeFn: () => Promise<T>,
    options?: CacheOptions
  ): Promise<T>;

  /**
   * Invalidate multiple keys by pattern
   */
  static async invalidate(...patterns: string[]): Promise<void>;
}
```

### Usage Example

```typescript
// Get cached dashboard data
const cached = await CacheService.get<DashboardData>('dashboard:org_123');
if (cached) {
  return NextResponse.json(cached);
}

// Cache miss - fetch from database
const data = await fetchDashboardData(orgId);
await CacheService.set('dashboard:org_123', data, { ttl: 300 }); // 5 min

return NextResponse.json(data);
```

**Or simpler:**

```typescript
// Automatic get-or-compute pattern
const data = await CacheService.getOrCompute(
  'dashboard:org_123',
  () => fetchDashboardData(orgId),
  { ttl: 300 }
);

return NextResponse.json(data);
```

---

## Cache Keys Design

### Namespace Structure

```typescript
// src/lib/cache/keys.ts

export const CacheKeys = {
  dashboard: (orgId: string) => `dashboard:${orgId}`,
  
  allowance: (orgId: string, weekStart: string) => 
    `allowance:${orgId}:${weekStart}`,
  
  plan: (orgId: string) => `plan:${orgId}`,
  
  socialAccounts: (orgId: string) => `social:accounts:${orgId}`,
  
  library: {
    launch: (page: number) => `library:launch:page:${page}`,
    subscriber: (page: number) => `library:subscriber:page:${page}`,
    pack: (packId: string, page: number) => `library:pack:${packId}:page:${page}`,
  },
  
  video: (videoId: string) => `video:${videoId}`,
};

export const CacheTTL = {
  dashboard: 300,        // 5 minutes
  allowance: 60,         // 1 minute
  plan: 900,             // 15 minutes
  socialAccounts: 600,   // 10 minutes
  library: 3600,         // 1 hour
  video: 3600,           // 1 hour
};
```

---

## Database Optimization

### Index Verification Query

```sql
-- Verify existing indexes
SELECT
  schemaname,
  tablename,
  indexname,
  indexdef
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;
```

### Expected Indexes (from schema.prisma)

```
✅ users.email (unique)
✅ users.clerkUserId (unique)
✅ organizations.id (primary)
✅ subscriptions.organizationId
✅ subscriptions.polarSubscriptionId (unique)
✅ usageLedger.organizationId
✅ usageLedger.reservationId (unique, where not null)
✅ usageLedger.videoId
✅ usageLedger.weekStart
✅ usageLedger.(organizationId, videoId) (unique)
✅ socialAccounts.organizationId
✅ socialAccounts.platform
✅ socialAccounts.(organizationId, platform) (unique)
✅ socialPosts.organizationId
✅ socialPosts.videoId
✅ videos.libraryType
✅ videos.organizationId
✅ libraryAccess.organizationId
✅ libraryAccess.(organizationId, packId) (unique)
```

### Query Performance Analysis

**Script:** `scripts/analyze-performance.ts`

```typescript
import { prisma } from '@/db/client';

async function analyzeQueryPerformance() {
  console.log('=== Query Performance Analysis ===\n');

  // Test 1: Dashboard query (most critical)
  console.time('Dashboard query');
  await prisma.organization.findUnique({
    where: { id: 'test-org-id' },
    include: {
      subscriptions: true,
      commercialEntitlements: true,
      usageLedger: {
        where: { weekStart: new Date() },
        take: 1,
      },
      socialAccounts: true,
    },
  });
  console.timeEnd('Dashboard query');

  // Test 2: Library browse query
  console.time('Library browse');
  await prisma.video.findMany({
    where: {
      libraryType: 'launch',
      isActive: true,
    },
    take: 20,
    orderBy: { createdAt: 'desc' },
  });
  console.timeEnd('Library browse');

  // Test 3: Weekly allowance query
  console.time('Weekly allowance');
  await prisma.usageLedger.aggregate({
    where: {
      organizationId: 'test-org-id',
      weekStart: new Date(),
      status: 'committed',
    },
    _count: true,
  });
  console.timeEnd('Weekly allowance');

  // Test 4: Publishing history
  console.time('Publishing history');
  await prisma.socialPost.findMany({
    where: { organizationId: 'test-org-id' },
    take: 50,
    orderBy: { publishedAt: 'desc' },
    include: {
      video: {
        select: { title: true },
      },
    },
  });
  console.timeEnd('Publishing history');

  console.log('\n=== Analysis Complete ===');
}

analyzeQueryPerformance();
```

### Connection Pooling Verification

**Current Config (schema.prisma):**
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}
```

**Recommended Connection String:**
```
DATABASE_URL="postgresql://user:pass@host:5432/db?connection_limit=10&pool_timeout=20"
```

**Optimal Settings for Vercel Serverless:**
- `connection_limit=10` (per function instance)
- `pool_timeout=20` (20 seconds)
- `statement_cache_size=0` (disable prepared statements for serverless)

---

## API Response Optimization

### 1. Response Compression

**File:** `middleware.ts` (create or modify)

```typescript
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const response = NextResponse.next();

  // Enable compression for API routes
  if (request.nextUrl.pathname.startsWith('/api/')) {
    response.headers.set('Content-Encoding', 'gzip');
  }

  return response;
}

export const config = {
  matcher: '/api/:path*',
};
```

**Note:** Vercel automatically compresses responses >1KB. Manual compression not needed.

### 2. Payload Size Reduction

**Strategy:** Omit null/undefined fields from JSON responses

```typescript
// src/lib/utils/json.ts

export function compactJson<T>(obj: T): T {
  return JSON.parse(
    JSON.stringify(obj, (key, value) => 
      value === null || value === undefined ? undefined : value
    )
  );
}
```

**Usage:**
```typescript
const data = await fetchDashboardData(orgId);
return NextResponse.json(compactJson(data));
```

**Expected Impact:**
- Dashboard response: ~15KB → ~10KB (-33%)
- Library response: ~25KB → ~18KB (-28%)

### 3. Pagination Improvements

**Current:** Publishing history returns last 50 posts (no pagination)

**Improved:** Add cursor-based pagination

```typescript
// src/app/api/v1/social/posts/route.ts

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const cursor = searchParams.get('cursor');
  const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100);

  const posts = await prisma.socialPost.findMany({
    where: { organizationId: orgId },
    take: limit + 1, // Fetch one extra to check if there's more
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    orderBy: { publishedAt: 'desc' },
  });

  const hasMore = posts.length > limit;
  const results = hasMore ? posts.slice(0, -1) : posts;
  const nextCursor = hasMore ? results[results.length - 1].id : null;

  return NextResponse.json({
    posts: results,
    nextCursor,
    hasMore,
  });
}
```

---

## Performance Targets

### Before Caching (Current)
| Endpoint | P50 | P95 | P99 |
|----------|-----|-----|-----|
| GET /api/v1/dashboard | 250ms | 450ms | 800ms |
| GET /api/v1/library/launch | 180ms | 380ms | 650ms |
| POST /api/v1/social/publish | 2.5s | 6s | 12s |

### After Caching (Target)
| Endpoint | P50 | P95 | P99 | Improvement |
|----------|-----|-----|-----|-------------|
| GET /api/v1/dashboard | **50ms** | **120ms** | **250ms** | **5x faster** |
| GET /api/v1/library/launch | **40ms** | **100ms** | **200ms** | **4.5x faster** |
| POST /api/v1/social/publish | 2.5s | 6s | 12s | (No change - external API) |

### Cache Hit Rates (Target)
- Dashboard: >80% hit rate
- Library: >90% hit rate (rarely changes)
- Allowance: >70% hit rate
- Social accounts: >85% hit rate

---

## Testing Strategy

### Cache Testing
```typescript
// tests/unit/cache.test.ts

describe('CacheService', () => {
  it('stores and retrieves values', async () => {
    await CacheService.set('test', { foo: 'bar' });
    const result = await CacheService.get('test');
    expect(result).toEqual({ foo: 'bar' });
  });

  it('respects TTL expiration', async () => {
    await CacheService.set('test', 'value', { ttl: 1 });
    await sleep(1500);
    const result = await CacheService.get('test');
    expect(result).toBeNull();
  });

  it('invalidates by pattern', async () => {
    await CacheService.set('dashboard:org1', 'data1');
    await CacheService.set('dashboard:org2', 'data2');
    await CacheService.delete('dashboard:*');
    expect(await CacheService.get('dashboard:org1')).toBeNull();
    expect(await CacheService.get('dashboard:org2')).toBeNull();
  });
});
```

### Performance Testing
```typescript
// tests/performance/dashboard.test.ts

describe('Dashboard performance', () => {
  it('loads in <150ms with cache', async () => {
    const start = Date.now();
    await fetch('/api/v1/dashboard');
    const duration = Date.now() - start;
    expect(duration).toBeLessThan(150);
  });

  it('improves on second request (cache hit)', async () => {
    const first = await timeRequest('/api/v1/dashboard');
    const second = await timeRequest('/api/v1/dashboard');
    expect(second).toBeLessThan(first * 0.5); // 2x faster
  });
});
```

### Database Query Testing
```bash
# Run query analysis script
npx tsx scripts/analyze-performance.ts

# Expected output:
# Dashboard query: 45ms
# Library browse: 32ms
# Weekly allowance: 18ms
# Publishing history: 28ms
```

---

## Monitoring & Observability

### Cache Metrics to Track

```typescript
// Log cache hit/miss
logger.logMetric('cache-hit', 1, 'count', {
  key: 'dashboard:org_123',
  ttl: 300,
});

logger.logMetric('cache-miss', 1, 'count', {
  key: 'dashboard:org_123',
  reason: 'expired',
});
```

### Performance Metrics

```typescript
// Log response time
logger.logMetric('api-response-time', duration, 'ms', {
  path: '/api/v1/dashboard',
  method: 'GET',
  cached: true,
});

// Log database query time
logger.logMetric('database-query-time', duration, 'ms', {
  operation: 'findMany',
  table: 'videos',
});
```

---

## Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| **Redis downtime** | Cache misses, slower responses | Graceful fallback to database |
| **Stale cache data** | Users see outdated info | Short TTLs (1-5 min), invalidation |
| **Cache invalidation bugs** | Stale data persists | Aggressive invalidation, monitoring |
| **Memory limits** | Redis runs out of memory | Eviction policy (LRU), monitoring |
| **Cache stampede** | Many requests hit DB on expiry | Staggered TTLs, locking |

---

## Success Criteria

### Performance ✅
- [ ] Dashboard loads in <150ms (P95) with cache
- [ ] Library browse in <120ms (P95) with cache
- [ ] Cache hit rate >80% for dashboard
- [ ] Cache hit rate >90% for library
- [ ] Database query reduction >60%

### Reliability ✅
- [ ] Graceful fallback on Redis failure
- [ ] Cache invalidation on all mutations
- [ ] No stale data longer than TTL
- [ ] No cache-related errors in logs

### Observability ✅
- [ ] Cache hit/miss metrics logged
- [ ] Response time improvements visible
- [ ] Database query reduction measurable

---

## Next Step

Implement **Step 1: Create Cache Service** (`src/lib/cache/redis.ts`)
