import { NextResponse } from "next/server";
import { parseCatalogPage } from "@/lib/library/catalogPolicy";
import { listPublicCatalog } from "@/lib/library/listPublicCatalog";
import { getAuthContext } from "@/lib/auth/getAuthContext";
import { isPlatformAdmin } from "@/lib/auth/platformAdmin";
import { EntitlementService } from "@/lib/services/EntitlementService";
import { AssetPool } from "@prisma/client";

function lockLabel(pool: AssetPool | null | undefined, available: boolean): string | null {
  if (available) return null;
  if (pool === AssetPool.launch) return "Lifetime ($149.99) unlocks this";
  if (pool === AssetPool.subscriber) return "Monthly ($50) unlocks this";
  if (pool === AssetPool.batch) return "Content Pack ($30) unlocks this";
  return "Not available yet";
}

/**
 * GET /api/v1/library
 * 
 * List reaction videos with entitlement filtering.
 * Uses EntitlementService to determine which assets are available.
 * 
 * Query params:
 * - limit: Number of items (default 24)
 * - cursor: Pagination cursor
 * - category: Filter by category slug
 * - emotion: Filter by emotion slug  
 * - search: Search title/description
 */
export async function GET(request: Request) {
  const query = parseCatalogPage(new URL(request.url).searchParams);
  
  try {
    const page = await listPublicCatalog(query, new Date());
    const authContext = await getAuthContext(request).catch(() => null);
    
    // Get entitlement info for filtering
    let entitlementCheck = null;
    let isAdmin = false;
    
    if (authContext) {
      entitlementCheck = await EntitlementService.getEntitlementCheck(
        authContext.orgId
      );
      isAdmin = isPlatformAdmin(authContext.userId);
    }
    
    return NextResponse.json({
      items: page.items.map((item) => {
        // Admin bypass - sees everything
        if (isAdmin) {
          return {
            id: item.id,
            title: item.title,
            description: item.description,
            durationMs: item.durationMs,
            aspectRatio: item.aspectRatio,
            category: item.category?.name ?? null,
            creatorName: item.creatorName,
            fresh: item.fresh,
            emotion: item.emotion,
            tags: item.tags,
            available: true,
            lockLabel: null,
            pool: item.pool,
          };
        }
        
        // Determine availability based on entitlements
        let available = false;
        
        if (entitlementCheck) {
          switch (item.pool) {
            case AssetPool.launch:
              available = entitlementCheck.isLifetime || entitlementCheck.hasLegacy;
              break;
              
            case AssetPool.subscriber:
              available = entitlementCheck.isMonthlyActive;
              break;
              
            case AssetPool.batch:
              // Check if batch is owned via pack purchase
              available = item.batchIds.some((batchId) =>
                entitlementCheck!.purchasedBatchIds.includes(batchId)
              );
              // OR if monthly subscriber (auto-access to published batches)
              if (!available && entitlementCheck.isMonthlyActive) {
                available = true; // Published batches accessible to active subscribers
              }
              break;
            default:
              available = item.pool == null && entitlementCheck.hasLegacy;
              break;
          }
        }
        
        return {
          id: item.id,
          title: item.title,
          description: item.description,
          durationMs: item.durationMs,
          aspectRatio: item.aspectRatio,
          category: item.category?.name ?? null,
          creatorName: item.creatorName,
          fresh: item.fresh,
          emotion: item.emotion,
          tags: item.tags,
          available,
          lockLabel: lockLabel(item.pool, available),
          pool: item.pool,
        };
      }),
      nextCursor: page.nextCursor,
      previewDelivery: "unavailable",
      // Include entitlement info in response
      entitlement: entitlementCheck
        ? {
            hasAccess: entitlementCheck.hasAccess,
            isLifetime: entitlementCheck.isLifetime,
            isMonthlyActive: entitlementCheck.isMonthlyActive,
            weeklyLimit: entitlementCheck.weeklyLimit,
            allowedPools: entitlementCheck.allowedPools,
          }
        : null,
    });
  } catch (error) {
    console.error(
      "[library] catalog query failed",
      error instanceof Error ? error.message : "unknown",
    );
    return NextResponse.json(
      { error: "The reaction library is unavailable.", items: [], nextCursor: null },
      { status: 503 },
    );
  }
}
