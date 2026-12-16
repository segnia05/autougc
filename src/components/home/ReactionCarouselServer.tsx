/**
 * Reaction Carousel Server Component
 * 
 * Server-side wrapper for fetching reaction data
 * This demonstrates the pattern for future database integration
 */

import { Suspense } from "react";
import { fetchFeaturedReactions } from "@/lib/services/reactionService";
import { ReactionCarousel } from "./ReactionCarousel";
import { ReactionCarouselSkeleton } from "./ReactionCarouselSkeleton";

async function ReactionCarouselData() {
  // Fetch reactions from service layer
  // In production, this will query your database/storage
  const reactions = await fetchFeaturedReactions(8);

  return <ReactionCarousel reactions={reactions} />;
}

export function ReactionCarouselServer() {
  return (
    <Suspense fallback={<ReactionCarouselSkeleton />}>
      <ReactionCarouselData />
    </Suspense>
  );
}
