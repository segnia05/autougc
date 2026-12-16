/**
 * POST /api/v1/studio/export
 * 
 * Export a studio project to MP4
 * 
 * This demonstrates the complete authorization flow:
 * 1. Require authentication (Clerk)
 * 2. Require tenant membership
 * 3. Require library access (Lifetime or Monthly plan)
 * 4. Check asset access for source video
 * 5. Reserve weekly allowance
 * 6. Create render job
 * 7. Commit allowance on success, release on failure
 */

import { NextResponse } from 'next/server';
import {
  requireTenant,
  isTenantContext,
  requireLibraryAccess,
  isLibraryAccessContext,
  requireAssetAccess,
  requireWeeklyAllowance,
} from '@/lib/middleware';
import { UsageLedgerService } from '@/lib/services/UsageLedgerService';
import { prisma } from '@/lib/db/prisma';

export async function POST(request: Request) {
  // Step 1: Require authentication
  const authResult = await requireTenant(request);
  if (!isTenantContext(authResult)) {
    return authResult; // Return 401 or 403 error
  }
  const auth = authResult;

  // Step 2: Require library access (Lifetime or Monthly)
  const libraryResult = await requireLibraryAccess(auth);
  if (!isLibraryAccessContext(libraryResult)) {
    return libraryResult; // Return 403 with plan requirement
  }

  // Step 3: Parse request body
  const body = await request.json();
  const { projectId, sourceAssetId } = body;

  if (!projectId || !sourceAssetId) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INVALID_REQUEST',
          message: 'projectId and sourceAssetId are required',
        },
      },
      { status: 400 }
    );
  }

  // Step 4: Verify project ownership
  const project = await prisma.videoProject.findUnique({
    where: {
      id: projectId,
      organizationId: auth.orgId, // Enforce ownership
    },
  });

  if (!project) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'PROJECT_NOT_FOUND',
          message: 'Project not found or access denied',
        },
      },
      { status: 404 }
    );
  }

  // Step 5: Check asset access
  const assetAccessResult = await requireAssetAccess(auth, sourceAssetId);
  if (assetAccessResult !== true) {
    return assetAccessResult; // Return 403 with reason
  }

  // Step 6: Check weekly allowance
  const allowanceResult = await requireWeeklyAllowance(auth, 'UTC');
  if (allowanceResult !== true) {
    return allowanceResult; // Return 429 with allowance info
  }

  // Step 7: Reserve allowance
  const videoId = `video-${Date.now()}`; // Replace with actual video ID creation
  const reservationResult = await UsageLedgerService.reserveAllowance(
    auth.orgId,
    videoId,
    'export',
    'UTC'
  );

  if (!reservationResult.success) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'ALLOWANCE_RESERVATION_FAILED',
          message: reservationResult.error || 'Failed to reserve allowance',
        },
      },
      { status: 400 }
    );
  }

  // Step 8: Create video and render job (simplified - actual implementation would be more complex)
  try {
    const video = await prisma.video.create({
      data: {
        organizationId: auth.orgId,
        projectId: project.id as any, // Type compatibility
        scriptId: 'placeholder', // Adjust based on your schema
        renderStatus: 'queued',
      },
    });

    // Create render job
    await prisma.renderJob.create({
      data: {
        id: `job-${video.id}`,
        organizationId: auth.orgId,
        videoId: video.id,
        status: 'queued',
        payload: {
          projectId,
          sourceAssetId,
        },
      },
    });

    // Commit the reservation (would happen after successful render in real implementation)
    // For now, we commit immediately to demonstrate the flow
    await UsageLedgerService.commitReservation(reservationResult.reservationId!);

    return NextResponse.json({
      success: true,
      data: {
        videoId: video.id,
        renderJobId: `job-${video.id}`,
        status: 'queued',
        reservationId: reservationResult.reservationId,
        remaining: reservationResult.remaining,
      },
    });
  } catch (error) {
    // On failure, release the reservation
    if (reservationResult.reservationId) {
      await UsageLedgerService.releaseReservation(
        reservationResult.reservationId
      );
    }

    console.error('[studio/export] Failed:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'EXPORT_FAILED',
          message: 'Failed to create export job',
        },
      },
      { status: 500 }
    );
  }
}
