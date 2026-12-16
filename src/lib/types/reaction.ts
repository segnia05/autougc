/**
 * Reaction Video Types
 * 
 * Type definitions for reaction videos from storage/database
 */

export interface ReactionVideo {
  id: string;
  
  // Video metadata
  videoUrl: string;
  thumbnailUrl: string;
  duration: number; // in seconds
  aspectRatio: "9:16" | "16:9" | "1:1"; // vertical, horizontal, square
  
  // Content classification
  emotion: EmotionType;
  description: string;
  tags: string[];
  
  // Quality & technical
  resolution: {
    width: number;
    height: number;
  };
  fileSize: number; // in bytes
  format: "mp4" | "webm" | "mov";
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  
  // Usage tracking
  usageCount?: number;
  featured?: boolean;
  
  // Admin/moderation
  status: "active" | "processing" | "archived";
  moderationStatus?: "pending" | "approved" | "rejected";
}

export type EmotionType =
  | "SHOCK"
  | "AWE"
  | "JOY"
  | "CONFUSION"
  | "EXCITEMENT"
  | "SURPRISE"
  | "TRIUMPH"
  | "INTRIGUE"
  | "DISAPPOINTMENT"
  | "SKEPTICAL"
  | "AGREEMENT"
  | "DISAGREEMENT"
  | "THINKING"
  | "REALIZATION";

export interface ReactionCardData {
  id: string;
  thumbnailUrl: string;
  emotion: EmotionType;
  description: string;
  videoUrl?: string;
}

// Helper to convert full video data to card data
export function toReactionCard(video: ReactionVideo): ReactionCardData {
  return {
    id: video.id,
    thumbnailUrl: video.thumbnailUrl,
    emotion: video.emotion,
    description: video.description,
    videoUrl: video.videoUrl,
  };
}
