/**
 * Reaction Service
 * 
 * Service layer for fetching reaction videos
 * Ready for database/storage integration
 */

import { ReactionVideo, ReactionCardData, EmotionType } from "@/lib/types/reaction";

// Mock data - Replace with actual database/API calls
const MOCK_REACTIONS: ReactionCardData[] = [
  {
    id: "reaction-1",
    thumbnailUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=600&fit=crop",
    emotion: "SHOCK",
    description: "Wait, what?",
  },
  {
    id: "reaction-2",
    thumbnailUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=600&fit=crop",
    emotion: "AWE",
    description: "Quietly impressed",
  },
  {
    id: "reaction-3",
    thumbnailUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=600&fit=crop",
    emotion: "JOY",
    description: "Pure celebration",
  },
  {
    id: "reaction-4",
    thumbnailUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=600&fit=crop",
    emotion: "CONFUSION",
    description: "Hold on a second",
  },
  {
    id: "reaction-5",
    thumbnailUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=600&fit=crop",
    emotion: "EXCITEMENT",
    description: "Okay, that's big",
  },
  {
    id: "reaction-6",
    thumbnailUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=600&fit=crop",
    emotion: "SURPRISE",
    description: "No way!",
  },
  {
    id: "reaction-7",
    thumbnailUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=600&fit=crop",
    emotion: "TRIUMPH",
    description: "Exactly right",
  },
  {
    id: "reaction-8",
    thumbnailUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=600&fit=crop",
    emotion: "INTRIGUE",
    description: "Tell me more",
  },
];

export interface FetchReactionsOptions {
  limit?: number;
  offset?: number;
  emotion?: EmotionType;
  featured?: boolean;
  tags?: string[];
}

/**
 * Fetch reaction videos for display
 * 
 * TODO: Replace with actual database query
 * - Connect to Prisma/database
 * - Add proper filtering
 * - Implement pagination
 * - Add caching strategy
 */
export async function fetchReactions(
  options: FetchReactionsOptions = {}
): Promise<ReactionCardData[]> {
  const { limit = 20, offset = 0, emotion, featured } = options;

  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 100));

  // Filter mock data
  let filtered = [...MOCK_REACTIONS];

  if (emotion) {
    filtered = filtered.filter((r) => r.emotion === emotion);
  }

  // Paginate
  const paginated = filtered.slice(offset, offset + limit);

  return paginated;
}

/**
 * Fetch a single reaction video by ID
 * 
 * TODO: Replace with actual database query
 */
export async function fetchReactionById(id: string): Promise<ReactionCardData | null> {
  await new Promise((resolve) => setTimeout(resolve, 50));
  
  const reaction = MOCK_REACTIONS.find((r) => r.id === id);
  return reaction || null;
}

/**
 * Fetch featured reactions for homepage
 */
export async function fetchFeaturedReactions(limit: number = 8): Promise<ReactionCardData[]> {
  return fetchReactions({ limit, featured: true });
}

/**
 * Search reactions by query
 * 
 * TODO: Implement full-text search
 */
export async function searchReactions(query: string): Promise<ReactionCardData[]> {
  await new Promise((resolve) => setTimeout(resolve, 100));
  
  const lowerQuery = query.toLowerCase();
  return MOCK_REACTIONS.filter(
    (r) =>
      r.description.toLowerCase().includes(lowerQuery) ||
      r.emotion.toLowerCase().includes(lowerQuery)
  );
}
