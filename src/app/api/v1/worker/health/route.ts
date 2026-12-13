import { NextResponse } from "next/server";
import { prisma } from "@/db/client";

/**
 * Worker Health Check Endpoint
 * 
 * Returns metrics about the render worker's health and queue status.
 * Used for monitoring and alerting.
 */
export async function GET() {
  try {
    // Check if worker is processing jobs by looking for recent updates
    const recentJob = await prisma.renderJob.findFirst({
      where: {
        updatedAt: {
          gte: new Date(Date.now() - 5 * 60 * 1000) // Last 5 minutes
        }
      },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        status: true,
        updatedAt: true
      }
    });

    // Count jobs in each status
    const queueDepth = await prisma.renderJob.count({
      where: { status: "queued" }
    });

    const renderingCount = await prisma.renderJob.count({
      where: { status: "rendering" }
    });

    const completedLast24h = await prisma.renderJob.count({
      where: {
        status: "completed",
        updatedAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
        }
      }
    });

    const failedLast24h = await prisma.renderJob.count({
      where: {
        status: "failed",
        updatedAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
        }
      }
    });

    // Calculate health status
    const isHealthy = queueDepth < 50 && renderingCount < 10; // Thresholds for healthy state
    const isStale = recentJob ? Date.now() - recentJob.updatedAt.getTime() > 10 * 60 * 1000 : true; // No activity in 10 min

    return NextResponse.json({
      healthy: isHealthy && !isStale,
      worker: "in-process", // Will be "separate-process" in future
      lastJobUpdate: recentJob?.updatedAt,
      lastJobStatus: recentJob?.status,
      queue: {
        depth: queueDepth,
        rendering: renderingCount
      },
      metrics24h: {
        completed: completedLast24h,
        failed: failedLast24h,
        successRate: completedLast24h + failedLast24h > 0
          ? ((completedLast24h / (completedLast24h + failedLast24h)) * 100).toFixed(1) + "%"
          : "N/A"
      },
      alerts: [
        queueDepth > 50 ? "High queue depth" : null,
        isStale ? "No recent job activity" : null,
        failedLast24h / (completedLast24h + failedLast24h || 1) > 0.1 ? "High failure rate" : null
      ].filter(Boolean)
    });
  } catch (error) {
    return NextResponse.json({
      healthy: false,
      error: "Health check failed",
      details: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 });
  }
}
