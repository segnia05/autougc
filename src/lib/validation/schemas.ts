/**
 * Input Validation Schemas
 * 
 * Zod schemas for validating API request bodies.
 * Prevents injection attacks, validates business rules, ensures data integrity.
 */

import { z } from 'zod';

/**
 * Common validation patterns
 */
const uuidSchema = z.string().uuid('Invalid UUID format');
const urlSchema = z.string().url('Invalid URL format');
const httpsUrlSchema = z
  .string()
  .url('Invalid URL format')
  .startsWith('https://', 'URL must use HTTPS');

/**
 * Project creation schema
 */
export const createProjectSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(100, 'Title must be 100 characters or less')
    .trim(),
  videoId: uuidSchema,
  emotionId: uuidSchema,
  layers: z
    .array(
      z.object({
        type: z.enum(['reaction', 'content', 'webcam'], {
          errorMap: () => ({ message: 'Invalid layer type' }),
        }),
        position: z.object({
          x: z.number().min(0).max(1920),
          y: z.number().min(0).max(1080),
        }),
        size: z.object({
          width: z.number().min(1).max(1920),
          height: z.number().min(1).max(1080),
        }),
        zIndex: z.number().int().min(0).max(100).optional(),
        opacity: z.number().min(0).max(1).optional(),
        rotation: z.number().min(-360).max(360).optional(),
      })
    )
    .max(10, 'Maximum 10 layers allowed'),
});

/**
 * Project update schema
 */
export const updateProjectSchema = z.object({
  title: z.string().min(1).max(100).trim().optional(),
  layers: z
    .array(
      z.object({
        type: z.enum(['reaction', 'content', 'webcam']),
        position: z.object({
          x: z.number().min(0).max(1920),
          y: z.number().min(0).max(1080),
        }),
        size: z.object({
          width: z.number().min(1).max(1920),
          height: z.number().min(1).max(1080),
        }),
        zIndex: z.number().int().min(0).max(100).optional(),
        opacity: z.number().min(0).max(1).optional(),
        rotation: z.number().min(-360).max(360).optional(),
      })
    )
    .max(10)
    .optional(),
});

/**
 * Social publish schema
 */
export const socialPublishSchema = z
  .object({
    platform: z.enum(['tiktok', 'instagram'], {
      errorMap: () => ({ message: 'Platform must be tiktok or instagram' }),
    }),
    videoId: uuidSchema,
    caption: z
      .string()
      .max(2200, 'Caption must be 2200 characters or less')
      .trim(),
    videoUrl: httpsUrlSchema,
    coverTimestamp: z.number().min(0).optional(),

    // TikTok-specific fields
    privacyLevel: z
      .enum(['PUBLIC_TO_EVERYONE', 'MUTUAL_FOLLOW_FRIENDS', 'SELF_ONLY'])
      .optional(),
    disableComment: z.boolean().optional(),
    disableDuet: z.boolean().optional(),
    disableStitch: z.boolean().optional(),
    videoDisclosure: z.boolean().optional(),
    brandContentToggle: z.boolean().optional(),
    brandOrganicToggle: z.boolean().optional(),

    // Instagram-specific fields
    igUserId: z.string().optional(),
    locationId: z.string().optional(),
    shareToFeed: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    // Validate platform-specific required fields
    if (data.platform === 'instagram' && !data.igUserId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'igUserId is required for Instagram',
        path: ['igUserId'],
      });
    }
  });

/**
 * Render request schema
 */
export const renderRequestSchema = z.object({
  projectId: uuidSchema,
  format: z.enum(['mp4', 'webm'], {
    errorMap: () => ({ message: 'Format must be mp4 or webm' }),
  }),
  quality: z.enum(['low', 'medium', 'high', 'ultra'], {
    errorMap: () => ({ message: 'Invalid quality setting' }),
  }),
  resolution: z.enum(['720p', '1080p', '1440p', '4k']).optional(),
  fps: z.number().int().min(24).max(60).optional(),
});

/**
 * Library unlock schema (content pack purchase)
 */
export const unlockLibrarySchema = z.object({
  packId: uuidSchema,
  paymentIntentId: z.string().optional(), // For payment verification
});

/**
 * Admin video upload schema
 */
export const adminVideoUploadSchema = z.object({
  title: z.string().min(1).max(100).trim(),
  libraryType: z.enum(['launch', 'subscriber', 'pack']),
  packId: uuidSchema.optional(),
  emotionId: uuidSchema,
  tags: z.array(z.string().max(50)).max(10).optional(),
  isActive: z.boolean().optional(),
});

/**
 * Admin content pack creation schema
 */
export const adminPackCreateSchema = z.object({
  name: z.string().min(1).max(100).trim(),
  description: z.string().max(500).trim().optional(),
  priceInCents: z.number().int().min(100).max(100000), // $1 - $1000
  currency: z.enum(['usd', 'eur', 'gbp']).default('usd'),
  isActive: z.boolean().default(true),
});

/**
 * Webhook signature verification (not validation, but related)
 */
export const polarWebhookSchema = z.object({
  type: z.string(),
  data: z.record(z.unknown()),
});

/**
 * User profile update schema
 */
export const updateProfileSchema = z.object({
  name: z.string().min(1).max(100).trim().optional(),
  email: z.string().email('Invalid email format').optional(),
  avatar: urlSchema.optional(),
});

/**
 * Organization update schema
 */
export const updateOrganizationSchema = z.object({
  name: z.string().min(1).max(100).trim().optional(),
  slug: z
    .string()
    .min(3)
    .max(50)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens')
    .optional(),
});

/**
 * File upload schema (multipart form data)
 */
export const fileUploadSchema = z.object({
  file: z
    .instanceof(File)
    .refine((f) => f.size <= 500 * 1024 * 1024, 'File must be 500MB or less')
    .refine(
      (f) =>
        ['video/mp4', 'video/quicktime', 'video/x-msvideo'].includes(f.type),
      'File must be MP4, MOV, or AVI'
    ),
  title: z.string().min(1).max(100).trim().optional(),
});

/**
 * Pagination schema
 */
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

/**
 * Search query schema
 */
export const searchQuerySchema = z.object({
  query: z.string().min(1).max(200).trim(),
  filters: z
    .object({
      libraryType: z.enum(['launch', 'subscriber', 'pack']).optional(),
      emotionIds: z.array(uuidSchema).optional(),
      tags: z.array(z.string()).optional(),
    })
    .optional(),
  ...paginationSchema.shape,
});

/**
 * Type exports for use in route handlers
 */
export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type SocialPublishInput = z.infer<typeof socialPublishSchema>;
export type RenderRequestInput = z.infer<typeof renderRequestSchema>;
export type UnlockLibraryInput = z.infer<typeof unlockLibrarySchema>;
export type AdminVideoUploadInput = z.infer<typeof adminVideoUploadSchema>;
export type AdminPackCreateInput = z.infer<typeof adminPackCreateSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type UpdateOrganizationInput = z.infer<typeof updateOrganizationSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
export type SearchQueryInput = z.infer<typeof searchQuerySchema>;
