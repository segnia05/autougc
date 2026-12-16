# Reaction Service Architecture

## Overview
This service layer provides a scalable architecture for managing reaction videos. Currently uses mock data, but is designed for seamless database integration.

## Current Implementation
- Mock data for development and preview
- Type-safe interfaces
- Async patterns ready for database queries
- Filtering and pagination structure in place

## Future Database Integration

### Step 1: Set up Prisma Schema
```prisma
// prisma/schema.prisma
model ReactionVideo {
  id              String   @id @default(cuid())
  videoUrl        String
  thumbnailUrl    String
  duration        Int
  aspectRatio     String
  emotion         String
  description     String
  tags            String[]
  resolution      Json
  fileSize        Int
  format          String
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  usageCount      Int      @default(0)
  featured        Boolean  @default(false)
  status          String   @default("active")
  
  @@index([emotion])
  @@index([featured])
  @@index([status])
}
```

### Step 2: Update Service Functions
Replace mock data with Prisma queries:

```typescript
// src/lib/services/reactionService.ts
import { prisma } from "@/lib/db/prisma";

export async function fetchReactions(options: FetchReactionsOptions = {}) {
  const { limit = 20, offset = 0, emotion, featured } = options;

  const reactions = await prisma.reactionVideo.findMany({
    where: {
      status: "active",
      ...(emotion && { emotion }),
      ...(featured !== undefined && { featured }),
    },
    take: limit,
    skip: offset,
    orderBy: {
      createdAt: "desc",
    },
  });

  return reactions.map(toReactionCard);
}
```

### Step 3: Storage Integration (AWS S3 / Cloudflare R2)
```typescript
// src/lib/storage/videoStorage.ts
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

export async function uploadReactionVideo(
  file: File,
  metadata: VideoMetadata
): Promise<string> {
  const s3 = new S3Client({ region: process.env.AWS_REGION });
  
  const key = `reactions/${Date.now()}-${file.name}`;
  
  await s3.send(new PutObjectCommand({
    Bucket: process.env.S3_BUCKET,
    Key: key,
    Body: file,
    ContentType: file.type,
  }));
  
  return `https://${process.env.CDN_DOMAIN}/${key}`;
}
```

### Step 4: Caching Strategy
```typescript
// Add Redis caching for frequently accessed reactions
import { redis } from "@/lib/cache/redis";

export async function fetchFeaturedReactions(limit: number = 8) {
  const cacheKey = `featured-reactions:${limit}`;
  
  // Try cache first
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);
  
  // Fetch from database
  const reactions = await fetchReactions({ limit, featured: true });
  
  // Cache for 5 minutes
  await redis.setex(cacheKey, 300, JSON.stringify(reactions));
  
  return reactions;
}
```

## API Endpoints Structure

### GET /api/reactions
- Fetch paginated reactions
- Filter by emotion, tags, featured
- Returns: `{ reactions: ReactionCardData[], total: number }`

### GET /api/reactions/:id
- Fetch single reaction details
- Returns: `ReactionVideo`

### POST /api/reactions (Admin only)
- Upload new reaction video
- Body: FormData with video file + metadata
- Returns: `{ id: string, videoUrl: string }`

### PATCH /api/reactions/:id (Admin only)
- Update reaction metadata
- Body: Partial<ReactionVideo>
- Returns: `ReactionVideo`

## Migration Checklist
- [ ] Set up Prisma schema
- [ ] Run migrations: `npx prisma migrate dev`
- [ ] Configure S3/R2 storage
- [ ] Update service functions with Prisma queries
- [ ] Add Redis caching
- [ ] Create admin upload interface
- [ ] Add video processing queue (thumbnail generation, transcoding)
- [ ] Implement CDN distribution
- [ ] Add analytics tracking
- [ ] Set up monitoring/logging

## Performance Considerations
- Use CDN for video delivery (CloudFront, Cloudflare)
- Generate multiple video qualities (360p, 720p, 1080p)
- Lazy load videos with Intersection Observer
- Preload thumbnails only
- Implement infinite scroll pagination
- Cache featured reactions aggressively

## Security
- Validate video file types and sizes
- Scan uploads for malicious content
- Use signed URLs for S3 access
- Rate limit API endpoints
- Implement proper RBAC for admin operations
