/**
 * Validation Middleware
 * 
 * Helper functions to validate request bodies against Zod schemas.
 */

import { type NextRequest, NextResponse } from 'next/server';
import { type ZodSchema, type ZodError } from 'zod';

/**
 * Validation result
 */
export interface ValidationResult<T> {
  success: boolean;
  data?: T;
  errors?: Array<{
    path: string;
    message: string;
  }>;
}

/**
 * Validate request body against schema
 * 
 * @param req - Next.js request
 * @param schema - Zod schema
 * @returns Validation result
 */
export async function validateRequest<T>(
  req: NextRequest,
  schema: ZodSchema<T>
): Promise<ValidationResult<T>> {
  try {
    const body = await req.json();
    const data = schema.parse(body);

    return {
      success: true,
      data,
    };
  } catch (error) {
    if (isZodError(error)) {
      return {
        success: false,
        errors: error.issues.map((err) => ({
          path: err.path.map(String).join('.'),
          message: err.message,
        })),
      };
    }

    // JSON parse error or other
    return {
      success: false,
      errors: [
        {
          path: 'body',
          message: 'Invalid request body',
        },
      ],
    };
  }
}

/**
 * Validate query parameters against schema
 * 
 * @param req - Next.js request
 * @param schema - Zod schema
 * @returns Validation result
 */
export function validateQuery<T>(
  req: NextRequest,
  schema: ZodSchema<T>
): ValidationResult<T> {
  try {
    const params = Object.fromEntries(req.nextUrl.searchParams.entries());
    const data = schema.parse(params);

    return {
      success: true,
      data,
    };
  } catch (error) {
    if (isZodError(error)) {
      return {
        success: false,
        errors: error.issues.map((err) => ({
          path: err.path.map(String).join('.'),
          message: err.message,
        })),
      };
    }

    return {
      success: false,
      errors: [
        {
          path: 'query',
          message: 'Invalid query parameters',
        },
      ],
    };
  }
}

/**
 * Create validation error response
 */
export function validationErrorResponse(
  errors: Array<{ path: string; message: string }>
): NextResponse {
  return NextResponse.json(
    {
      error: 'Validation failed',
      message: 'Request validation failed',
      errors,
    },
    { status: 400 }
  );
}

/**
 * Middleware wrapper for validated routes
 * 
 * Usage:
 * ```ts
 * export async function POST(req: NextRequest) {
 *   return withValidation(req, createProjectSchema, async (data) => {
 *     // ... route logic with validated data
 *     return NextResponse.json({ success: true });
 *   });
 * }
 * ```
 */
export async function withValidation<T>(
  req: NextRequest,
  schema: ZodSchema<T>,
  handler: (data: T, req: NextRequest) => Promise<NextResponse>
): Promise<NextResponse> {
  const validation = await validateRequest(req, schema);

  if (!validation.success) {
    return validationErrorResponse(validation.errors!);
  }

  return handler(validation.data!, req);
}

/**
 * Middleware wrapper for validated query params
 */
export async function withQueryValidation<T>(
  req: NextRequest,
  schema: ZodSchema<T>,
  handler: (data: T, req: NextRequest) => Promise<NextResponse>
): Promise<NextResponse> {
  const validation = validateQuery(req, schema);

  if (!validation.success) {
    return validationErrorResponse(validation.errors!);
  }

  return handler(validation.data!, req);
}

/**
 * Type guard for Zod errors
 */
function isZodError(error: unknown): error is ZodError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'errors' in error &&
    Array.isArray((error as { errors: unknown }).errors)
  );
}

/**
 * Sanitize HTML to prevent XSS
 * Basic sanitization - for production, use DOMPurify or similar
 */
export function sanitizeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Sanitize user caption for social posts
 * Strips HTML, limits length, removes null bytes
 */
export function sanitizeCaption(caption: string, maxLength = 2200): string {
  return caption
    .replace(/\0/g, '') // Remove null bytes
    .replace(/<[^>]*>/g, '') // Strip HTML tags
    .trim()
    .slice(0, maxLength);
}

/**
 * Validate URL is HTTPS and not localhost
 */
export function isSecureUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname !== 'localhost' &&
      parsed.hostname !== '127.0.0.1'
    );
  } catch {
    return false;
  }
}
