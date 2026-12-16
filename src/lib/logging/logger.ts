/**
 * Structured Logging
 * 
 * Provides structured JSON logging for production observability.
 * In production, logs can be sent to Axiom, Datadog, or similar services.
 */

import { type NextRequest } from 'next/server';

/**
 * Log levels
 */
export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'fatal';

/**
 * Log context (additional metadata)
 */
export interface LogContext {
  userId?: string;
  orgId?: string;
  requestId?: string;
  path?: string;
  method?: string;
  duration?: number;
  statusCode?: number;
  error?: Error | string;
  [key: string]: unknown;
}

/**
 * Log entry structure
 */
interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  environment: string;
  service: string;
  context?: LogContext;
}

/**
 * Service name for log identification
 */
const SERVICE_NAME = 'ugc-reaction-saas';

/**
 * Environment (development, staging, production)
 */
const ENVIRONMENT = process.env.NODE_ENV || 'development';

/**
 * Whether to log to console in development
 */
const LOG_TO_CONSOLE = process.env.LOG_TO_CONSOLE !== 'false';

/**
 * Minimum log level
 */
const MIN_LOG_LEVEL: LogLevel =
  (process.env.LOG_LEVEL as LogLevel) || 'info';

/**
 * Log level priorities
 */
const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
  fatal: 4,
};

/**
 * Check if log level should be logged
 */
function shouldLog(level: LogLevel): boolean {
  return LOG_LEVELS[level] >= LOG_LEVELS[MIN_LOG_LEVEL];
}

/**
 * Format log entry
 */
function formatLogEntry(
  level: LogLevel,
  message: string,
  context?: LogContext
): LogEntry {
  const entry: LogEntry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    environment: ENVIRONMENT,
    service: SERVICE_NAME,
  };

  if (context) {
    // Extract error details if present
    if (context.error) {
      const error = context.error;
      if (error instanceof Error) {
        entry.context = {
          ...context,
          error: {
            name: error.name,
            message: error.message,
            stack: error.stack,
          },
        };
      } else {
        entry.context = context;
      }
    } else {
      entry.context = context;
    }
  }

  return entry;
}

/**
 * Send log to logging service
 * 
 * In production, integrate with Axiom, Datadog, etc.
 * For now, logs to console in structured JSON format.
 */
function sendLog(entry: LogEntry): void {
  if (!shouldLog(entry.level)) {
    return;
  }

  if (LOG_TO_CONSOLE) {
    // Pretty print in development
    if (ENVIRONMENT === 'development') {
      const color =
        entry.level === 'error' || entry.level === 'fatal'
          ? '\x1b[31m' // Red
          : entry.level === 'warn'
            ? '\x1b[33m' // Yellow
            : entry.level === 'info'
              ? '\x1b[36m' // Cyan
              : '\x1b[90m'; // Gray
      const reset = '\x1b[0m';

      console.log(
        `${color}[${entry.level.toUpperCase()}]${reset} ${entry.message}`,
        entry.context || ''
      );
    } else {
      // Structured JSON in production
      console.log(JSON.stringify(entry));
    }
  }

  // TODO: Send to external logging service in production
  // if (ENVIRONMENT === 'production') {
  //   await sendToAxiom(entry);
  // }
}

/**
 * Log functions
 */
export function debug(message: string, context?: LogContext): void {
  sendLog(formatLogEntry('debug', message, context));
}

export function info(message: string, context?: LogContext): void {
  sendLog(formatLogEntry('info', message, context));
}

export function warn(message: string, context?: LogContext): void {
  sendLog(formatLogEntry('warn', message, context));
}

export function error(message: string, context?: LogContext): void {
  sendLog(formatLogEntry('error', message, context));
}

export function fatal(message: string, context?: LogContext): void {
  sendLog(formatLogEntry('fatal', message, context));
}

/**
 * Log HTTP request
 */
export function logRequest(
  req: NextRequest,
  duration: number,
  statusCode: number,
  userId?: string,
  orgId?: string
): void {
  info('HTTP request completed', {
    path: req.nextUrl.pathname,
    method: req.method,
    duration,
    statusCode,
    userId,
    orgId,
    userAgent: req.headers.get('user-agent') || undefined,
  });
}

/**
 * Log API error
 */
export function logError(
  errorObj: Error,
  context?: LogContext
): void {
  error(errorObj.message, {
    ...context,
    error: errorObj,
  });
}

/**
 * Log performance metric
 */
export function logMetric(
  metric: string,
  value: number,
  unit: 'ms' | 'bytes' | 'count',
  context?: LogContext
): void {
  info(`Performance metric: ${metric}`, {
    ...context,
    metric: {
      name: metric,
      value,
      unit,
    },
  });
}

/**
 * Log security event
 */
export function logSecurityEvent(
  event: string,
  severity: 'low' | 'medium' | 'high' | 'critical',
  context?: LogContext
): void {
  const level = severity === 'critical' || severity === 'high' ? 'error' : 'warn';
  sendLog(
    formatLogEntry(level, `Security event: ${event}`, {
      ...context,
      security: {
        event,
        severity,
      },
    })
  );
}

/**
 * Log rate limit violation
 */
export function logRateLimitViolation(
  identifier: string,
  tier: string,
  path: string
): void {
  logSecurityEvent('Rate limit exceeded', 'medium', {
    identifier,
    tier,
    path,
  });
}

/**
 * Log authentication failure
 */
export function logAuthFailure(
  reason: string,
  context?: LogContext
): void {
  logSecurityEvent('Authentication failed', 'high', {
    ...context,
    reason,
  });
}

/**
 * Log authorization failure
 */
export function logAuthzFailure(
  userId: string,
  resource: string,
  action: string,
  context?: LogContext
): void {
  logSecurityEvent('Authorization denied', 'medium', {
    ...context,
    userId,
    resource,
    action,
  });
}

/**
 * Request timing decorator
 * 
 * Usage:
 * ```ts
 * const result = await withTiming('database-query', async () => {
 *   return await prisma.user.findMany();
 * });
 * ```
 */
export async function withTiming<T>(
  operation: string,
  fn: () => Promise<T>,
  context?: LogContext
): Promise<T> {
  const start = Date.now();
  try {
    const result = await fn();
    const duration = Date.now() - start;
    
    if (duration > 1000) {
      warn(`Slow operation: ${operation}`, {
        ...context,
        duration,
      });
    } else {
      debug(`Operation completed: ${operation}`, {
        ...context,
        duration,
      });
    }
    
    return result;
  } catch (err) {
    const duration = Date.now() - start;
    logError(err as Error, {
      ...context,
      operation,
      duration,
    });
    throw err;
  }
}

/**
 * Default export
 */
export const logger = {
  debug,
  info,
  warn,
  error,
  fatal,
  logRequest,
  logError,
  logMetric,
  logSecurityEvent,
  logRateLimitViolation,
  logAuthFailure,
  logAuthzFailure,
  withTiming,
};
