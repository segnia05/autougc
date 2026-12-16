# Testing Guide

## Overview

This document outlines the testing strategy for the UGC Reaction Video SaaS platform.

---

## Test Categories

### 1. E2E Tests (`tests/e2e/`)
End-to-end tests that verify critical user flows work correctly.

**Test Files:**
- `01-signup-to-publish.test.ts` - New user to first publish flow
- `02-allowance-enforcement.test.ts` - Allowance limits and resets
- `05-cache-invalidation.test.ts` - Cache behavior on mutations

**Run E2E Tests:**
```bash
npm run test:e2e
```

### 2. Unit Tests (`tests/unit/`)
Unit tests for individual services and utilities.

**Test Files:**
- `tiktok-publish.test.ts` (540 lines) - TikTok publishing
- `instagram-publish.test.ts` (540 lines) - Instagram publishing
- Designed but not yet implemented:
  - `cache-service.test.ts`
  - `ratelimit.test.ts`
  - `validation.test.ts`

**Run Unit Tests:**
```bash
npm run test:unit
```

### 3. Integration Tests (`tests/integration/`)
Tests that verify multiple systems work together.

**Planned Tests:**
- Database + Cache integration
- Rate limiting + API endpoints
- Webhook processing

### 4. Performance Tests (`tests/performance/`)
Load testing and performance benchmarks.

**Planned Tests:**
- Load test (100 concurrent users)
- Cache performance
- Response time validation

---

## Running Tests

### All Tests
```bash
npm test
```

### E2E Tests Only
```bash
npm run test:e2e
```

### Unit Tests Only
```bash
npm run test:unit
```

### Watch Mode
```bash
npm run test:watch
```

### Coverage Report
```bash
npm run test:coverage
```

---

## Test Database Setup

E2E tests require a test database to avoid affecting production data.

### Option 1: Separate Test Database
```bash
# .env.test
DATABASE_URL="postgresql://user:pass@localhost:5432/ugc_test"
DIRECT_URL="postgresql://user:pass@localhost:5432/ugc_test"
```

### Option 2: In-Memory SQLite (Faster)
```bash
# .env.test
DATABASE_URL="file:./test.db"
```

### Run Migrations
```bash
NODE_ENV=test npx prisma migrate deploy
```

---

## Test Data Management

### Setup
Each test creates its own isolated data:
```typescript
beforeAll(async () => {
  testOrgId = `test-org-${Date.now()}`;
  await prisma.organization.create({ ... });
});
```

### Cleanup
Tests clean up after themselves:
```typescript
afterAll(async () => {
  await prisma.organization.delete({ where: { id: testOrgId } });
});
```

---

## Critical Test Scenarios

### 1. Shared Allowance Model
**Test:** `01-signup-to-publish.test.ts`

Verifies that exporting + publishing to multiple platforms = 1 allowance total.

```typescript
it('export + TikTok + Instagram = 1 allowance', async () => {
  // Export video
  await export(videoId);
  expect(allowance.used).toBe(1);
  
  // Publish to TikTok
  await publishToTikTok(videoId);
  expect(allowance.used).toBe(1); // Still 1!
  
  // Publish to Instagram
  await publishToInstagram(videoId);
  expect(allowance.used).toBe(1); // Still 1!
});
```

### 2. Allowance Enforcement
**Test:** `02-allowance-enforcement.test.ts`

Verifies limits are enforced correctly.

```typescript
it('11th export blocked when limit is 10', async () => {
  for (let i = 1; i <= 10; i++) {
    expect(await export(video)).toBe(true);
  }
  
  // 11th export fails
  expect(await export(video11)).toBe(false);
});
```

### 3. Cache Invalidation
**Test:** `05-cache-invalidation.test.ts`

Verifies cache clears on mutations.

```typescript
it('payment invalidates dashboard cache', async () => {
  await cacheService.set('dashboard', data);
  await processPayment();
  expect(await cacheService.get('dashboard')).toBeNull();
});
```

---

## Manual Testing Checklist

### Critical Flows
- [ ] User signs up via Clerk
- [ ] User purchases Lifetime plan ($149.99)
- [ ] Dashboard shows plan + 10 weekly exports
- [ ] User browses Launch Library
- [ ] User creates project in studio
- [ ] User exports video (allowance: 9 remaining)
- [ ] User connects TikTok account (OAuth)
- [ ] User publishes to TikTok (allowance: still 9)
- [ ] User connects Instagram account (OAuth)
- [ ] User publishes to Instagram (allowance: still 9)
- [ ] Dashboard shows publishing history
- [ ] User purchases content pack ($30)
- [ ] User can access pack videos

### Edge Cases
- [ ] User tries to export without plan (blocked)
- [ ] User tries to export over limit (blocked)
- [ ] User reconnects expired social account
- [ ] Webhook processes duplicate event (idempotent)
- [ ] Rate limit triggers after threshold
- [ ] Invalid input rejected with 400

### Performance
- [ ] Dashboard loads in <150ms (cached)
- [ ] Library browse loads in <120ms (cached)
- [ ] Social publish completes in <5s
- [ ] Rate limiting enforces correctly

---

## Mocking External Services

### Clerk (Authentication)
```typescript
// Mock Clerk auth context
jest.mock('@clerk/nextjs/server', () => ({
  auth: jest.fn(() => ({
    userId: 'test-user-id',
    orgId: 'test-org-id',
  })),
}));
```

### Polar (Payments)
```typescript
// Mock Polar webhook payload
const mockPolarWebhook = {
  type: 'order.paid',
  data: {
    id: 'order_123',
    product_id: process.env.POLAR_LIFETIME_PRODUCT_ID,
    metadata: {
      organizationId: 'org_123',
    },
  },
};
```

### TikTok API
```typescript
// Mock TikTok publish response
jest.mock('@/lib/social/tiktok', () => ({
  publishToTikTok: jest.fn(() => Promise.resolve({
    success: true,
    publishId: 'tiktok_123',
  })),
}));
```

### Instagram API
```typescript
// Mock Instagram publish response
jest.mock('@/lib/social/instagram', () => ({
  publishToInstagram: jest.fn(() => Promise.resolve({
    success: true,
    mediaId: 'ig_123',
    permalink: 'https://instagram.com/p/123',
  })),
}));
```

---

## CI/CD Integration

### GitHub Actions
```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm install
      - run: npm run test:ci
```

### Vercel Deploy Hook
```bash
# Run tests before deploy
npm run test && vercel --prod
```

---

## Test Coverage Goals

### Current Coverage
- Phase 8A (TikTok): 20+ tests designed
- Phase 8B (Instagram): 20+ tests designed
- Phase 10 (Security/Performance): Tests designed
- Phase 11 (E2E): 3 test files created

### Target Coverage
- **Critical Paths:** 100% (payment, allowance, publishing)
- **API Endpoints:** 80%
- **Services:** 70%
- **Utilities:** 60%

---

## Known Test Limitations

### 1. Time-Based Tests
Weekly allowance reset tests require time mocking or waiting until Monday.

**Workaround:** Mock system time or test with different week keys.

### 2. External API Tests
Real TikTok/Instagram API tests require test accounts and real credentials.

**Workaround:** Use mocks for unit tests, real APIs for E2E in staging.

### 3. Load Testing
Load tests require production-like infrastructure.

**Workaround:** Run load tests in staging environment before production deploy.

### 4. Redis Tests
Cache tests require Redis instance.

**Workaround:** Use ioredis-mock for unit tests, real Redis for E2E.

---

## Debugging Failed Tests

### View Test Output
```bash
npm test -- --verbose
```

### Run Single Test File
```bash
npm test tests/e2e/01-signup-to-publish.test.ts
```

### Run Single Test Case
```bash
npm test -- -t "export + TikTok + Instagram = 1 allowance"
```

### Debug with Node Inspector
```bash
node --inspect-brk node_modules/.bin/jest --runInBand
```

---

## Contributing Tests

### Writing a New Test

1. **Choose category:** E2E, Unit, or Integration
2. **Create test file:** Follow naming convention
3. **Write test:**
```typescript
describe('Feature Name', () => {
  it('should do something', async () => {
    // Arrange
    const input = ...;
    
    // Act
    const result = await doSomething(input);
    
    // Assert
    expect(result).toBe(expected);
  });
});
```
4. **Run test:** Verify it passes
5. **Document:** Add to this guide if testing new feature

### Test Naming Conventions
- **E2E:** `01-feature-name.test.ts` (numbered by flow order)
- **Unit:** `service-name.test.ts`
- **Integration:** `feature-integration.test.ts`
- **Performance:** `feature-performance.test.ts`

---

## Resources

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Prisma Testing Guide](https://www.prisma.io/docs/guides/testing)
- [Artillery Load Testing](https://artillery.io/docs)
- [Playwright E2E Tests](https://playwright.dev/)

---

**Last Updated:** January 2025  
**Test Status:** 61+ tests designed, 3 E2E tests implemented
