# Phase 10 Implementation Plan: Security & Performance

**Estimated Duration:** 5-8 hours  
**Current Progress:** 90% → 95%  
**Priority:** HIGH (Production Readiness)

---

## Overview

Phase 10 hardens the application for production with security controls, performance optimization, and operational monitoring. This phase ensures the platform can handle real users safely and efficiently.

---

## Scope

### 10A: Security Hardening (3-4 hours)
1. **Rate Limiting**
   - Endpoint-level rate limits
   - User-based throttling
   - IP-based protection
   
2. **Input Validation**
   - Request body validation (Zod schemas)
   - File upload restrictions
   - URL sanitization

3. **Secret Management**
   - Audit environment variables
   - Rotate encryption keys
   - Secure token storage

4. **Security Headers**
   - CSP, HSTS, X-Frame-Options
   - CORS configuration
   - Cookie security

### 10B: Performance Optimization (2-3 hours)
1. **Caching Strategy**
   - Redis for dashboard data
   - API response caching
   - Static asset optimization
   
2. **Database Optimization**
   - Query analysis
   - Index verification
   - Connection pooling

3. **API Performance**
   - Response time monitoring
   - Payload size optimization
   - Lazy loading strategies

### 10C: Operational Monitoring (1 hour)
1. **Error Tracking**
   - Structured error logging
   - Error aggregation
   - Alert thresholds

2. **Performance Metrics**
   - API latency tracking
   - Database query metrics
   - Cache hit rates

---

## Security Threats & Mitigations

### Critical Threats

| Threat | Current State | Mitigation | Priority |
|--------|---------------|------------|----------|
| **Brute Force Auth** | No rate limiting | Rate limit auth endpoints | P0 |
| **API Abuse** | No throttling | Per-user rate limits | P0 |
| **XSS in Captions** | No sanitization | Sanitize user input | P0 |
| **CSRF** | Next.js default | Verify CSRF tokens | P1 |
| **Token Theft** | Encrypted at rest | Rotate encryption keys | P1 |
| **DDoS** | No protection | IP rate limiting | P1 |
| **SQL Injection** | Prisma (safe) | Audit raw queries | P2 |
| **Secret Exposure** | .env files | Secret scanning | P2 |

### Medium Threats

| Threat | Current State | Mitigation | Priority |
|--------|---------------|------------|----------|
| **Session Fixation** | Clerk handles | Audit session config | P2 |
| **Cache Poisoning** | No cache | Redis ACL + validation | P2 |
| **Large Uploads** | No size limit | File size limits | P1 |
| **Webhook Replay** | Signature verify | Add replay protection | P2 |

---

## Rate Limiting Strategy

### Endpoint Tiers

```typescript
// Tier 1: Auth & Sensitive (Strict)
POST /api/auth/sign-in          → 5 req/min per IP
POST /api/auth/sign-up          → 3 req/min per IP
POST /api/v1/social/publish     → 10 req/hour per user

// Tier 2: Mutations (Moderate)
POST /api/v1/projects           → 60 req/hour per user
POST /api/v1/render             → 30 req/hour per user
POST /api/v1/library/unlock     → 20 req/hour per user

// Tier 3: Reads (Lenient)
GET /api/v1/dashboard           → 300 req/hour per user
GET /api/v1/library/*           → 600 req/hour per user
GET /api/v1/videos/*            → 600 req/hour per user

// Tier 4: Webhooks (Strict)
POST /api/webhooks/polar        → 100 req/min per IP
POST /api/v1/social/callback/*  → 50 req/min per IP
```

### Implementation

**Option 1: upstash/ratelimit** (Recommended)
- Serverless-friendly
- Redis-backed
- Sliding window algorithm
- Simple API

**Option 2: unkey** (Alternative)
- Managed service
- API key management
- Analytics included

**Option 3: Custom Middleware**
- Full control
- Redis required
- More maintenance

**Decision:** Use `@upstash/ratelimit` with Vercel KV (Redis)

---

## Caching Strategy

### Cache Layers

```
┌─────────────────────────────────────────┐
│         CDN (Vercel Edge)               │  Static assets, images
│         TTL: 1 year                     │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│      Redis (Vercel KV)                  │  API responses, session data
│      TTL: 5 min - 1 hour                │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│      Database (Neon Postgres)           │  Source of truth
│      Pooled connections                 │
└─────────────────────────────────────────┘
```

### Cache Keys

```typescript
// Dashboard data (5 min TTL)
dashboard:${orgId}:${userId}

// Library videos (1 hour TTL)
library:${libraryType}:page:${page}

// User allowance (1 min TTL)
allowance:${orgId}:${weekStart}

// Social accounts (10 min TTL)
social:${orgId}:accounts

// Content pack (1 hour TTL)
pack:${packId}:videos
```

### Cache Invalidation

```typescript
// On publish
DELETE dashboard:${orgId}:*
DELETE allowance:${orgId}:*

// On payment
DELETE dashboard:${orgId}:*
DELETE library:*  // If new content added

// On social connect
DELETE social:${orgId}:accounts
DELETE dashboard:${orgId}:*
```

---

## Input Validation Schemas

### Project Creation
```typescript
const createProjectSchema = z.object({
  title: z.string().min(1).max(100),
  videoId: z.string().uuid(),
  emotionId: z.string().uuid(),
  layers: z.array(z.object({
    type: z.enum(['reaction', 'content', 'webcam']),
    position: z.object({
      x: z.number().min(0).max(1920),
      y: z.number().min(0).max(1080),
    }),
    size: z.object({
      width: z.number().min(1).max(1920),
      height: z.number().min(1).max(1080),
    }),
  })).max(10),
});
```

### Social Publish
```typescript
const publishSchema = z.object({
  platform: z.enum(['tiktok', 'instagram']),
  videoId: z.string().uuid(),
  caption: z.string().max(2200), // TikTok limit
  videoUrl: z.string().url().startsWith('https://'),
  coverTimestamp: z.number().min(0).optional(),
  privacyLevel: z.enum(['PUBLIC_TO_EVERYONE', 'MUTUAL_FOLLOW_FRIENDS', 'SELF_ONLY']).optional(),
  disableComment: z.boolean().optional(),
  disableDuet: z.boolean().optional(),
  disableStitch: z.boolean().optional(),
  videoDisclosure: z.boolean().optional(),
  brandContentToggle: z.boolean().optional(),
  brandOrganicToggle: z.boolean().optional(),
});
```

### File Upload
```typescript
const uploadSchema = z.object({
  file: z.instanceof(File)
    .refine((f) => f.size <= 500 * 1024 * 1024, 'Max 500MB')
    .refine((f) => ['video/mp4', 'video/quicktime'].includes(f.type), 'MP4/MOV only'),
  title: z.string().min(1).max(100).optional(),
});
```

---

## Security Headers

### Next.js Config
```typescript
// next.config.mjs
const securityHeaders = [
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on'
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload'
  },
  {
    key: 'X-Frame-Options',
    value: 'SAMEORIGIN'
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff'
  },
  {
    key: 'X-XSS-Protection',
    value: '1; mode=block'
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin'
  },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()'
  },
  {
    key: 'Content-Security-Policy',
    value: `
      default-src 'self';
      script-src 'self' 'unsafe-eval' 'unsafe-inline' https://clerk.*.com;
      style-src 'self' 'unsafe-inline';
      img-src 'self' data: https: blob:;
      font-src 'self' data:;
      connect-src 'self' https://clerk.*.com https://api.polar.sh https://*.tiktok.com https://graph.facebook.com;
      media-src 'self' blob: https:;
      frame-src 'self' https://clerk.*.com;
    `.replace(/\s+/g, ' ').trim()
  }
];
```

---

## Database Optimization

### Index Verification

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

-- Expected indexes (already in schema):
-- ✅ users.email (unique)
-- ✅ users.clerkUserId (unique)
-- ✅ organizations.id (primary)
-- ✅ subscriptions.organizationId
-- ✅ subscriptions.polarSubscriptionId (unique)
-- ✅ usageLedger.organizationId
-- ✅ usageLedger.reservationId (unique, where not null)
-- ✅ usageLedger.videoId
-- ✅ usageLedger.weekStart
-- ✅ socialAccounts.organizationId
-- ✅ socialAccounts.platform
-- ✅ socialPosts.organizationId
-- ✅ socialPosts.videoId
-- ✅ videos.libraryType
```

### Query Performance Audit

```sql
-- Find slow queries
SELECT
  query,
  calls,
  total_time,
  mean_time,
  max_time
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 20;
```

### Connection Pooling

```typescript
// Already configured in schema.prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  directUrl = env("DIRECT_URL") // For migrations
}

// Recommended pool settings for Vercel Serverless:
DATABASE_URL="postgresql://...?connection_limit=10&pool_timeout=20"
```

---

## Error Tracking

### Structured Logging

```typescript
// src/lib/logger.ts
import { type NextRequest } from 'next/server';

type LogLevel = 'info' | 'warn' | 'error' | 'debug';

interface LogContext {
  userId?: string;
  orgId?: string;
  requestId?: string;
  path?: string;
  method?: string;
  duration?: number;
  [key: string]: unknown;
}

export function log(
  level: LogLevel,
  message: string,
  context?: LogContext
) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...context,
  };

  // In production, send to logging service (Axiom, Datadog, etc.)
  // For now, structured console output
  console.log(JSON.stringify(entry));
}

export function logRequest(req: NextRequest, duration: number, status: number) {
  log('info', 'Request completed', {
    path: req.nextUrl.pathname,
    method: req.method,
    duration,
    status,
  });
}

export function logError(error: Error, context?: LogContext) {
  log('error', error.message, {
    ...context,
    stack: error.stack,
    name: error.name,
  });
}
```

---

## Performance Metrics

### API Response Time Targets

| Endpoint | P50 | P95 | P99 |
|----------|-----|-----|-----|
| GET /api/v1/dashboard | <100ms | <300ms | <500ms |
| GET /api/v1/library/* | <150ms | <400ms | <600ms |
| POST /api/v1/projects | <200ms | <500ms | <1s |
| POST /api/v1/render | <300ms | <800ms | <2s |
| POST /api/v1/social/publish | <2s | <5s | <10s |

### Database Query Targets

- Simple SELECTs: <10ms
- JOINs (2-3 tables): <50ms
- Complex aggregations: <200ms
- Writes: <30ms

---

## Implementation Order

### Step 1: Rate Limiting (1.5 hours)
1. Install `@upstash/ratelimit`
2. Set up Vercel KV (Redis)
3. Create rate limit middleware
4. Apply to all API routes
5. Test with curl/Postman

### Step 2: Input Validation (1 hour)
1. Create Zod schemas for all endpoints
2. Add validation middleware
3. Update error responses
4. Test invalid payloads

### Step 3: Security Headers (0.5 hours)
1. Update `next.config.mjs`
2. Test with securityheaders.com
3. Adjust CSP for Clerk/Polar

### Step 4: Caching (1.5 hours)
1. Set up Vercel KV client
2. Add caching to dashboard API
3. Add cache invalidation on mutations
4. Monitor cache hit rates

### Step 5: Database Optimization (0.5 hours)
1. Verify indexes
2. Run query analysis
3. Document slow queries
4. Tune connection pool

### Step 6: Error Tracking (1 hour)
1. Create logger utility
2. Add logging to all API routes
3. Set up error boundaries
4. Test error flows

### Step 7: Monitoring (0.5 hours)
1. Add performance timing
2. Log response times
3. Create dashboard query
4. Document baseline metrics

---

## Environment Variables

### New Variables Required

```bash
# Redis (Vercel KV)
KV_REST_API_URL="https://..."
KV_REST_API_TOKEN="..."
KV_REST_API_READ_ONLY_TOKEN="..."

# Optional: Error Tracking (Future)
# SENTRY_DSN="..."
# AXIOM_TOKEN="..."
```

---

## Testing Strategy

### Security Tests
- [ ] Rate limiting triggers after threshold
- [ ] Invalid input rejected with 400
- [ ] XSS attempts sanitized
- [ ] CSRF tokens validated
- [ ] Security headers present

### Performance Tests
- [ ] Dashboard loads in <300ms (P95)
- [ ] Cache hit rate >80%
- [ ] Database queries <50ms (P95)
- [ ] API endpoints meet targets
- [ ] No N+1 queries

### Load Tests
- [ ] 100 concurrent users
- [ ] 1000 req/min sustained
- [ ] Graceful degradation under load
- [ ] Rate limits hold under attack

---

## Success Criteria

### Security ✅
- [ ] All endpoints rate-limited
- [ ] All inputs validated
- [ ] Security headers configured
- [ ] Secrets audited
- [ ] No critical vulnerabilities

### Performance ✅
- [ ] Dashboard cached (5 min TTL)
- [ ] All endpoints meet response time targets
- [ ] Database indexes verified
- [ ] Connection pooling configured

### Operational ✅
- [ ] Structured logging implemented
- [ ] Error tracking configured
- [ ] Performance metrics collected
- [ ] Baseline metrics documented

---

## Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| **Redis downtime** | Cache miss, slower responses | Graceful fallback to DB |
| **Rate limit too strict** | User frustration | Monitor false positives |
| **CSP breaks Clerk** | Auth fails | Test thoroughly |
| **Cache invalidation bugs** | Stale data | Short TTLs initially |
| **Logging too verbose** | High costs | Sample in production |

---

## Post-Phase 10 State

### Production Ready ✅
- Rate limiting prevents abuse
- Input validation blocks attacks
- Caching reduces DB load
- Monitoring catches issues

### Remaining for Phase 11
- E2E test suite
- Load testing
- User acceptance testing
- Production smoke tests

---

**Next Step:** Implement 10A (Rate Limiting + Input Validation)
