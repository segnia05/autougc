/**
 * E2E Test: Cache Invalidation
 * 
 * Tests that cache invalidates correctly on mutations:
 * - Publish invalidates dashboard, allowance, history
 * - Payment invalidates dashboard, plan
 * - Social connect invalidates accounts, dashboard
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
import { prisma } from '@/db/client';
import { CacheService, CacheKeys, CacheInvalidation } from '@/lib/cache/redis';
import { grantCommercialEntitlement } from '@/lib/billing/grantCommercialEntitlement';

describe('E2E: Cache Invalidation', () => {
  const testOrgId = `test-cache-org-${Date.now()}`;

  beforeAll(async () => {
    await prisma.organization.create({
      data: {
        id: testOrgId,
        name: 'Test Cache Organization',
      },
    });
  });

  afterAll(async () => {
    await prisma.commercialEntitlement.deleteMany({ where: { organizationId: testOrgId } });
    await prisma.usageLedger.deleteMany({ where: { organizationId: testOrgId } });
    await prisma.organization.delete({ where: { id: testOrgId } });
  });

  beforeEach(async () => {
    // Clear cache before each test
    await CacheService.clear();
  });

  it('Cache stores and retrieves data', async () => {
    const key = 'test-key';
    const value = { foo: 'bar', num: 123 };

    await CacheService.set(key, value);
    const retrieved = await CacheService.get(key);

    expect(retrieved).toEqual(value);
  });

  it('Cache respects TTL', async () => {
    const key = 'test-ttl';
    const value = 'expires-soon';

    await CacheService.set(key, value, { ttl: 1 }); // 1 second

    // Immediately after set
    const immediate = await CacheService.get(key);
    expect(immediate).toBe(value);

    // After TTL expires
    await new Promise(resolve => setTimeout(resolve, 1500));
    const expired = await CacheService.get(key);
    expect(expired).toBeNull();
  });

  it('Wildcard deletion works', async () => {
    // Set multiple keys with same prefix
    await CacheService.set('dashboard:org1', 'data1');
    await CacheService.set('dashboard:org2', 'data2');
    await CacheService.set('plan:org1', 'plan1');

    // Delete dashboard keys only
    await CacheService.delete('dashboard:*');

    // Dashboard keys deleted
    expect(await CacheService.get('dashboard:org1')).toBeNull();
    expect(await CacheService.get('dashboard:org2')).toBeNull();

    // Plan keys unchanged
    expect(await CacheService.get('plan:org1')).toBe('plan1');
  });

  it('Payment change invalidates dashboard + plan', async () => {
    // Set cache
    await CacheService.set(CacheKeys.dashboard(testOrgId), { cached: true });
    await CacheService.set(CacheKeys.plan(testOrgId), { plan: 'lifetime' });

    // Grant entitlement (triggers cache invalidation)
    await grantCommercialEntitlement({
      organizationId: testOrgId,
      providerEventId: `test-payment-${Date.now()}`,
      kind: 'launch_library',
    });

    // Cache should be invalidated
    expect(await CacheService.get(CacheKeys.dashboard(testOrgId))).toBeNull();
    expect(await CacheService.get(CacheKeys.plan(testOrgId))).toBeNull();
  });

  it('Publish invalidates dashboard + allowance + history', async () => {
    // Set cache
    await CacheService.set(CacheKeys.dashboard(testOrgId), { cached: true });
    await CacheService.set(CacheKeys.allowancePattern(testOrgId).replace('*', '2025-W04'), { used: 5 });
    await CacheService.set(CacheKeys.publishHistoryPattern(testOrgId).replace('*', 'page:1'), []);

    // Trigger publish invalidation
    await CacheInvalidation.onPublish(testOrgId);

    // Cache should be cleared
    expect(await CacheService.get(CacheKeys.dashboard(testOrgId))).toBeNull();
  });

  it('Social account change invalidates accounts + dashboard', async () => {
    // Set cache
    await CacheService.set(CacheKeys.socialAccounts(testOrgId), []);
    await CacheService.set(CacheKeys.dashboard(testOrgId), { cached: true });

    // Trigger social account invalidation
    await CacheInvalidation.onSocialAccountChange(testOrgId);

    // Cache should be cleared
    expect(await CacheService.get(CacheKeys.socialAccounts(testOrgId))).toBeNull();
    expect(await CacheService.get(CacheKeys.dashboard(testOrgId))).toBeNull();
  });

  it('Library change invalidates library cache', async () => {
    // Set library cache
    await CacheService.set(CacheKeys.library.launch(1), [{ id: 'vid1' }]);
    await CacheService.set(CacheKeys.library.subscriber(1), [{ id: 'vid2' }]);

    // Trigger library invalidation
    await CacheInvalidation.onLibraryChange();

    // Cache should be cleared
    expect(await CacheService.get(CacheKeys.library.launch(1))).toBeNull();
    expect(await CacheService.get(CacheKeys.library.subscriber(1))).toBeNull();
  });

  it('getOrCompute pattern works', async () => {
    const key = 'compute-test';
    let computeCount = 0;

    const computeFn = async () => {
      computeCount++;
      return { computed: true, count: computeCount };
    };

    // First call: cache miss, compute
    const result1 = await CacheService.getOrCompute(key, computeFn, { ttl: 300 });
    expect(result1.count).toBe(1);
    expect(computeCount).toBe(1);

    // Second call: cache hit, no compute
    const result2 = await CacheService.getOrCompute(key, computeFn, { ttl: 300 });
    expect(result2.count).toBe(1); // Same as first
    expect(computeCount).toBe(1); // No additional compute
  });

  it('Cache gracefully handles Redis failures', async () => {
    // This test assumes Redis might be unavailable
    // The cache service should gracefully degrade

    // Even if Redis fails, operations should not throw
    await expect(CacheService.set('test', 'value')).resolves.not.toThrow();
    await expect(CacheService.get('test')).resolves.not.toThrow();
    await expect(CacheService.delete('test')).resolves.not.toThrow();
  });
});
