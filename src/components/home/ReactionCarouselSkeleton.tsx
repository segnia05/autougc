/**
 * Reaction Carousel Skeleton
 * 
 * Loading state for the reaction carousel
 */

export function ReactionCarouselSkeleton() {
  return (
    <section className="relative -mt-32 mb-20">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        {/* Carousel Container */}
        <div className="relative">
          {/* Cards Container */}
          <div className="flex gap-4 overflow-hidden pb-4">
            <div className="flex-shrink-0 w-4" />
            
            {/* Skeleton Cards */}
            {[...Array(8)].map((_, i) => (
              <div key={i} className="flex-shrink-0 w-[280px]">
                <div className="h-[380px] rounded-[20px] bg-gray-200 animate-pulse" />
              </div>
            ))}
            
            <div className="flex-shrink-0 w-4" />
          </div>
        </div>

        {/* CTA Section Skeleton */}
        <div className="flex flex-col items-center gap-3 mt-12">
          <div className="w-40 h-12 bg-gray-200 rounded-full animate-pulse" />
          <div className="w-32 h-5 bg-gray-100 rounded animate-pulse" />
        </div>
      </div>
    </section>
  );
}
