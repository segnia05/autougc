# Phase 11 Implementation Plan: E2E Verification

**Estimated Duration:** 4-6 hours  
**Current Progress:** 95% → 100%  
**Priority:** CRITICAL (Production Readiness)

---

## Overview

Phase 11 is the final phase before production launch. This phase verifies that all systems work together correctly through end-to-end testing, performance validation, and production readiness checks.

**Goal:** Confirm the entire platform works as a cohesive system and is ready for real users.

---

## Scope

### 11A: End-to-End Test Suite (2-3 hours)
1. **Critical User Flows**
   - Signup → Dashboard → Library → Studio → Export → Publish
   - Payment → Feature unlock → Usage
   - Social connection → Publishing
   
2. **Integration Tests**
   - Database transactions
   - Cache invalidation
   - Webhook processing
   - OAuth flows

3. **API Contract Tests**
   - Request/response validation
   - Error handling
   - Rate limiting behavior

### 11B: Performance Testing (1-2 hours)
1. **Load Testing**
   - 100 concurrent users
   - 1000 requests/minute
   - Sustained load for 5 minutes

2. **Response Time Validation**
   - Measure P50, P95, P99
   - Verify cache hit rates
   - Database query counts

3. **Cache Performance**
   - Cache hit rate >80%
   - Response time improvement 5x

### 11C: Production Readiness (1 hour)
1. **Deployment Checklist**
   - Environment variables
   - Database migrations
   - Redis configuration
   - Security headers

2. **Smoke Tests**
   - Health checks
   - Critical endpoints
   - Database connectivity
   - Redis connectivity

3. **Rollback Plan**
   - Database rollback
   - Redis flush
   - Code rollback

### 11D: Documentation (1 hour)
1. **API Documentation**
   - Endpoint reference
   - Authentication
   - Rate limits

2. **Setup Guide**
   - Local development
   - Environment setup
   - Database setup

3. **Known Issues**
   - Limitations
   - Workarounds
   - Future work

---

## Critical User Flows

### Flow 1: New User to First Publish
```
1. User signs up (Clerk)
2. User lands on dashboard (no plan)
3. User purchases Lifetime plan (Polar)
4. Webhook grants entitlement
5. Dashboard shows plan + allowance
6. User browses library
7. User creates project in studio
8. User exports video
9. Allowance decrements (1 used)
10. User connects TikTok
11. User publishes to TikTok
12. Allowance stays at 1 (shared allowance)
13. Dashboard shows publishing history
```

**Success Criteria:**
- [ ] User can complete flow end-to-end
- [ ] No errors or broken states
- [ ] Allowance behaves correctly (shared)
- [ ] Cache invalidates correctly

### Flow 2: Monthly Subscriber
```
1. User purchases Monthly plan
2. User gets 10 weekly exports
3. User exports 10 videos in one week
4. 11th export is blocked (no allowance)
5. Week resets on Monday
6. User can export again
```

**Success Criteria:**
- [ ] Allowance enforced correctly
- [ ] Weekly reset works
- [ ] User sees clear error messages

### Flow 3: Social Publishing
```
1. User connects TikTok account (OAuth)
2. OAuth callback saves encrypted tokens
3. User exports video
4. User publishes to TikTok
5. TikTok API receives video
6. ScheduledPost record created
7. Cache invalidated (dashboard, allowance, history)
8. Dashboard shows updated data
```

**Success Criteria:**
- [ ] OAuth flow completes
- [ ] Tokens encrypted correctly
- [ ] Publishing succeeds
- [ ] Cache invalidates

### Flow 4: Content Pack Purchase
```
1. User purchases "Gaming Reactions" pack ($30)
2. Polar webhook processes
3. CommercialEntitlement granted
4. LibraryAccess created
5. User can browse pack videos
6. Cache invalidated (dashboard, library)
```

**Success Criteria:**
- [ ] Payment webhook processes
- [ ] Entitlement granted
- [ ] User can access pack
- [ ] Cache invalidates

---

## Test Implementation Strategy

### Option 1: Manual Testing (Faster)
- Test critical flows manually
- Document results in checklist
- Verify with real Clerk/Polar/TikTok accounts
- **Pros:** Fast, real-world validation
- **Cons:** Not repeatable, manual effort

### Option 2: Automated E2E Tests (Thorough)
- Playwright or Cypress tests
- Mock external APIs (Clerk, Polar, TikTok)
- Run in CI/CD pipeline
- **Pros:** Repeatable, automated
- **Cons:** Time-consuming to set up

### Option 3: Hybrid Approach (Recommended)
- Automated API tests (Jest + Supertest)
- Manual UI testing for critical flows
- Document test results
- **Pros:** Balance of speed and coverage
- **Cons:** Some manual effort

**Decision:** Use Hybrid Approach (Option 3)

---

## E2E Test Structure

### Test File Organization
```
tests/
  e2e/
    01-signup-to-publish.test.ts       # Critical flow 1
    02-allowance-enforcement.test.ts   # Allowance rules
    03-social-publishing.test.ts       # TikTok + Instagram
    04-content-pack-purchase.test.ts   # Payment flow
    05-cache-invalidation.test.ts      # Cache behavior
    06-rate-limiting.test.ts           # Rate limit enforcement
  performance/
    load-test.ts                       # Load testing
    cache-performance.test.ts          # Cache hit rates
  smoke/
    health-check.test.ts               # Production health
```

---

## Load Testing Plan

### Tool: Artillery or k6

**Load Test Scenarios:**

```yaml
# artillery-load-test.yml
config:
  target: "http://localhost:3000"
  phases:
    - duration: 60
      arrivalRate: 10  # 10 users/sec = 600 users/min
      name: "Warm up"
    - duration: 180
      arrivalRate: 20  # 20 users/sec = 1200 users/min
      name: "Sustained load"
    - duration: 60
      arrivalRate: 50  # 50 users/sec = 3000 users/min
      name: "Spike test"

scenarios:
  - name: "Dashboard access"
    weight: 50
    flow:
      - get:
          url: "/api/v1/dashboard"
          headers:
            Authorization: "Bearer {{ token }}"
  
  - name: "Library browse"
    weight: 30
    flow:
      - get:
          url: "/api/v1/library/launch?page=1"
  
  - name: "Publish video"
    weight: 20
    flow:
      - post:
          url: "/api/v1/social/publish"
          json:
            platform: "tiktok"
            videoId: "{{ videoId }}"
            caption: "Test post"
            videoUrl: "https://..."
```

**Performance Targets:**
- P95 response time: <500ms
- Error rate: <1%
- Throughput: >1000 req/min
- Cache hit rate: >80%

---

## Production Readiness Checklist

### Environment Variables ✅
- [x] All required env vars documented (.env.example)
- [ ] Production values set (not committed)
- [ ] Secrets rotated from development
- [ ] Vercel environment variables configured

### Database ✅
- [x] Schema up-to-date (Prisma migrations)
- [x] Indexes verified
- [x] Connection pooling configured
- [ ] Backups configured
- [ ] Point-in-time recovery enabled

### Redis (Vercel KV) ⏳
- [ ] Production Redis instance provisioned
- [ ] Connection credentials configured
- [ ] Memory limits set
- [ ] Eviction policy (LRU) confirmed

### Security ✅
- [x] Rate limiting enabled
- [x] Input validation on all endpoints
- [x] Security headers configured
- [x] HTTPS enforced
- [x] OAuth tokens encrypted
- [ ] Webhook signature verification tested

### Monitoring ⏳
- [ ] Error tracking (Sentry or similar)
- [ ] Performance monitoring (Vercel Analytics)
- [ ] Log aggregation (Axiom or similar)
- [ ] Alerting configured

### Payment Processing ✅
- [x] Polar webhook handler
- [x] Idempotency checks
- [x] Webhook signature verification
- [ ] Test payment in production mode
- [ ] Refund handling verified

### Social Publishing ✅
- [x] TikTok OAuth + publishing
- [x] Instagram OAuth + publishing
- [x] Token encryption
- [x] Token refresh logic
- [ ] Rate limit coordination with platform limits

### Deployment ⏳
- [ ] Vercel production deployment
- [ ] Domain configured
- [ ] SSL certificate
- [ ] DNS records
- [ ] Zero-downtime deployment strategy

---

## Smoke Tests

### Health Check Endpoint
```typescript
// src/app/api/health/route.ts

export async function GET() {
  const checks = {
    timestamp: new Date().toISOString(),
    database: await checkDatabase(),
    redis: await checkRedis(),
    environment: process.env.NODE_ENV,
  };

  const allHealthy = checks.database && checks.redis;

  return NextResponse.json(checks, {
    status: allHealthy ? 200 : 503,
  });
}

async function checkDatabase() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
}

async function checkRedis() {
  try {
    if (!redis) return false;
    await redis.ping();
    return true;
  } catch {
    return false;
  }
}
```

### Critical Endpoint Tests
```typescript
// tests/smoke/critical-endpoints.test.ts

describe('Critical endpoints', () => {
  it('GET /api/v1/dashboard returns 401 without auth');
  it('GET /api/v1/dashboard returns 200 with auth');
  it('POST /api/v1/social/publish rate-limited');
  it('POST /api/webhooks/polar/route validates signature');
});
```

---

## Rollback Plan

### Database Rollback
```bash
# Rollback last migration
npx prisma migrate resolve --rolled-back <migration_name>

# Rollback to specific version
npx prisma migrate resolve --applied-at <timestamp>
```

### Redis Rollback
```bash
# Flush all cache (force fresh data)
redis-cli --url $KV_REST_API_URL FLUSHALL

# Delete specific pattern
redis-cli --url $KV_REST_API_URL --scan --pattern "cache:*" | xargs redis-cli DEL
```

### Code Rollback
```bash
# Vercel rollback to previous deployment
vercel rollback

# Git rollback
git revert HEAD
git push origin main
```

### Emergency Stop
```bash
# Disable rate limiting (allow all traffic)
# Set KV_REST_API_URL="" in Vercel dashboard

# Disable caching (direct DB access)
# No action needed - graceful degradation built-in

# Disable webhooks (stop processing)
# Remove POLAR_WEBHOOK_SECRET
```

---

## Known Issues & Limitations

### Current Limitations
1. **TikTok Privacy Level**
   - Unaudited apps: SELF_ONLY only
   - Requires TikTok app review for public posts

2. **Instagram Requirements**
   - Business Account mandatory
   - Must be linked to Facebook Page
   - Personal accounts not supported

3. **Publishing History**
   - Limited to last 50 posts
   - No pagination yet

4. **Cache Stampede**
   - No distributed locking
   - Multiple concurrent requests may hit DB on cache expiry

5. **File Size Limits**
   - 500MB max upload
   - No chunked upload yet

### Future Improvements
1. **Webhook Replay Protection**
   - Add timestamp-based replay detection

2. **Library Endpoint Caching**
   - Cache library browse results

3. **Pagination for Publishing History**
   - Cursor-based pagination

4. **Distributed Locks**
   - Prevent cache stampede with Redis locks

5. **Chunked Uploads**
   - Support larger files (>500MB)

---

## Documentation Deliverables

### 1. API Documentation
**File:** `API.md`

```markdown
# API Reference

## Authentication
All API endpoints require Clerk authentication via Bearer token.

## Rate Limits
- Auth endpoints: 5 req/min per IP
- Social publish: 10 req/hour per user
- Dashboard: 300 req/hour per user
- Library: 600 req/hour per user

## Endpoints

### GET /api/v1/dashboard
Returns all dashboard data in one request.

**Response:**
{
  "plan": { ... },
  "allowance": { ... },
  "library": { ... },
  "socialAccounts": [ ... ],
  "publishingHistory": [ ... ]
}

### POST /api/v1/social/publish
Publish video to TikTok or Instagram.

**Request:**
{
  "platform": "tiktok" | "instagram",
  "videoId": "uuid",
  "caption": "string",
  "videoUrl": "https://...",
  ...
}

**Response:**
{
  "success": true,
  "scheduledPostId": "uuid",
  "platformPostId": "...",
  "allowance": { ... }
}
```

### 2. Setup Guide
**File:** `SETUP.md`

```markdown
# Setup Guide

## Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Redis (Vercel KV or local)
- Clerk account
- Polar account
- TikTok Developer account
- Instagram/Facebook Developer account

## Environment Setup
1. Copy .env.example to .env
2. Fill in all required values
3. Run `npx prisma migrate dev`
4. Run `npm run dev`

## Local Development
...
```

### 3. Deployment Guide
**File:** `DEPLOYMENT.md`

```markdown
# Deployment Guide

## Vercel Deployment
1. Connect GitHub repository
2. Configure environment variables
3. Deploy to production
4. Verify health checks

## Post-Deployment
1. Run smoke tests
2. Monitor error rates
3. Check cache hit rates
4. Verify webhook processing
```

---

## Testing Timeline

### Day 1: E2E Tests (3 hours)
- Write critical flow tests
- Run tests locally
- Document results

### Day 2: Performance Tests (2 hours)
- Set up load testing
- Run load tests
- Analyze results

### Day 3: Production Readiness (1 hour)
- Complete deployment checklist
- Write documentation
- Final smoke tests

**Total:** 6 hours over 3 sessions

---

## Success Criteria

### Must Have ✅
- [ ] All critical flows work end-to-end
- [ ] Rate limiting enforces correctly
- [ ] Cache invalidation works on mutations
- [ ] Allowance enforcement works (shared model)
- [ ] Payment webhooks process correctly
- [ ] Social publishing succeeds
- [ ] Health checks pass
- [ ] Documentation complete

### Should Have 🎯
- [ ] Load test passes (100 concurrent users)
- [ ] P95 response time <500ms
- [ ] Cache hit rate >80%
- [ ] Error rate <1%
- [ ] Automated E2E tests written

### Nice to Have 🌟
- [ ] CI/CD pipeline configured
- [ ] Automated deployment
- [ ] Monitoring dashboards
- [ ] Error tracking integrated

---

## Post-Phase 11 State

### Production Ready ✅
- All features implemented
- All systems tested
- Documentation complete
- Deployment ready

### Launch Checklist
1. [ ] Deploy to Vercel production
2. [ ] Configure custom domain
3. [ ] Enable Clerk production mode
4. [ ] Enable Polar production mode
5. [ ] Test with real payment
6. [ ] Invite beta users
7. [ ] Monitor for issues
8. [ ] Collect feedback

---

**Next Step:** Create E2E test suite structure
