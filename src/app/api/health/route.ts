/**
 * Health Check Endpoint
 * 
 * GET /api/health
 * 
 * Returns the health status of critical services:
 * - Database (Postgres)
 * - Cache (Redis)
 * - Environment
 * 
 * Used for:
 * - Production smoke tests
 * - Deployment verification
 * - Monitoring/alerting
 */

import { NextResponse } from 'next/server';
import { prisma } from '@/db/client';
import { Redis } from '@upstash/redis';

/**
 * Check if database is accessible
 */
async function checkDatabase(): Promise<{
  healthy: boolean;
  latency?: number;
  error?: string;
}> {
  const start = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1 as health_check`;
    const latency = Date.now() - start;
    return { healthy: true, latency };
  } catch (error) {
    return {
      healthy: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Check if Redis is accessible
 */
async function checkRedis(): Promise<{
  healthy: boolean;
  latency?: number;
  error?: string;
}> {
  const start = Date.now();
  
  // Redis is optional (graceful degradation)
  if (!process.env.KV_REST_API_URL || !process.env.KV_REST_API_TOKEN) {
    return { healthy: true, error: 'Redis not configured (optional)' };
  }

  try {
    const redis = new Redis({
      url: process.env.KV_REST_API_URL,
      token: process.env.KV_REST_API_TOKEN,
    });
    
    await redis.ping();
    const latency = Date.now() - start;
    return { healthy: true, latency };
  } catch (error) {
    return {
      healthy: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Check environment configuration
 */
function checkEnvironment(): {
  healthy: boolean;
  missing?: string[];
} {
  const required = [
    'DATABASE_URL',
    'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY',
    'CLERK_SECRET_KEY',
    'POLAR_ACCESS_TOKEN',
    'ENCRYPTION_SECRET',
  ];

  const missing = required.filter((key) => !process.env[key]);

  return {
    healthy: missing.length === 0,
    ...(missing.length > 0 && { missing }),
  };
}

/**
 * Health check handler
 */
export async function GET() {
  const timestamp = new Date().toISOString();
  const startTime = Date.now();

  // Run health checks in parallel
  const [database, redis, environment] = await Promise.all([
    checkDatabase(),
    checkRedis(),
    checkEnvironment(),
  ]);

  const totalLatency = Date.now() - startTime;

  // Overall health: all critical systems must be healthy
  // Redis is optional (rate limiting and caching gracefully degrade)
  const isHealthy = database.healthy && environment.healthy;

  const response = {
    status: isHealthy ? 'healthy' : 'unhealthy',
    timestamp,
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    version: process.env.npm_package_version || 'unknown',
    checks: {
      database,
      redis,
      environment,
    },
    latency: {
      total: totalLatency,
      database: database.latency,
      redis: redis.latency,
    },
  };

  // Return 503 Service Unavailable if unhealthy
  const status = isHealthy ? 200 : 503;

  return NextResponse.json(response, {
    status,
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'Content-Type': 'application/json',
    },
  });
}
