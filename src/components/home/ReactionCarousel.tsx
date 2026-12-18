/**
 * Reaction Carousel Component
 * 
 * Horizontal scrolling carousel of reaction video cards
 * Positioned half-overlapping the hero section
 */

"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import type { ReactionCardData } from "@/lib/types/reaction";

// Default reactions for development/preview
const DEFAULT_REACTIONS: ReactionCardData[] = [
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

interface ReactionCarouselProps {
  reactions?: ReactionCardData[];
}

export function ReactionCarousel({ reactions }: ReactionCarouselProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  
  // Default reactions if none provided (for preview/development)
  const displayReactions = reactions || DEFAULT_REACTIONS;

  // Check scroll position to show/hide arrows
  const checkScrollPosition = () => {
    if (!scrollContainerRef.current) return;
    
    const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
    setCanScrollLeft(scrollLeft > 0);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  };

  useEffect(() => {
    checkScrollPosition();
    const container = scrollContainerRef.current;
    if (container) {
      container.addEventListener("scroll", checkScrollPosition);
      return () => container.removeEventListener("scroll", checkScrollPosition);
    }
  }, []);

  const scroll = (direction: "left" | "right") => {
    if (!scrollContainerRef.current) return;
    
    const scrollAmount = 400;
    const newScrollLeft = direction === "left" 
      ? scrollContainerRef.current.scrollLeft - scrollAmount
      : scrollContainerRef.current.scrollLeft + scrollAmount;
    
    scrollContainerRef.current.scrollTo({
      left: newScrollLeft,
      behavior: "smooth",
    });
  };

  return (
    <section className="relative -mt-32 mb-20">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        {/* Carousel Container */}
        <div className="relative">
          {/* Left Scroll Arrow */}
          {canScrollLeft && (
            <button
              onClick={() => scroll("left")}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-12 h-12 bg-[#171A1E] rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50 transition-colors"
              aria-label="Scroll left"
            >
              <svg className="w-6 h-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}

          {/* Cards Container */}
          <div
            ref={scrollContainerRef}
            className="flex gap-4 overflow-x-auto scrollbar-hide scroll-smooth pb-4"
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            {/* Add padding to first and last items for edge spacing */}
            <div className="flex-shrink-0 w-4" />
            
            {displayReactions.map((reaction) => (
              <ReactionCardItem key={reaction.id} reaction={reaction} />
            ))}
            
            <div className="flex-shrink-0 w-4" />
          </div>

          {/* Right Scroll Arrow */}
          {canScrollRight && (
            <button
              onClick={() => scroll("right")}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-12 h-12 bg-[#171A1E] rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50 transition-colors"
              aria-label="Scroll right"
            >
              <svg className="w-6 h-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          )}
        </div>

        {/* CTA Section */}
        <div className="flex flex-col items-center gap-3 mt-12">
          <Link
            href="/library"
            className="relative px-8 py-3 bg-[#E07856] text-white rounded-full text-[15px] font-normal hover:bg-[#D56A47] transition-colors shadow-md"
            style={{
              boxShadow: "0 0 0 2px #fff, 0 0 0 4px #E07856, 0 0 0 4px #E07856",
              outline: "2px dashed #E07856",
              outlineOffset: "6px",
            }}
          >
            Get started
            <svg className="inline-block w-4 h-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </Link>
          
          <p className="text-gray-600 text-[15px] italic font-light">
            it's free to browse
          </p>
        </div>
      </div>

      {/* Hide scrollbar globally for this component */}
      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </section>
  );
}

function ReactionCardItem({ reaction }: { reaction: ReactionCardData }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className="flex-shrink-0 w-[280px] group cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative h-[380px] rounded-[20px] overflow-hidden transition-all duration-300 group-hover:scale-[1.02] shadow-md group-hover:shadow-xl">
        {/* Thumbnail Image */}
        <img
          src={reaction.thumbnailUrl}
          alt={reaction.description}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
        
        {/* Content Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
          <div className="text-[11px] font-semibold tracking-wider uppercase mb-2 opacity-80 text-gray-300">
            {reaction.emotion}
          </div>
          <div className="text-[18px] font-normal leading-snug">
            {reaction.description}
          </div>
        </div>

        {/* Hover Play Icon */}
        <div className={`absolute inset-0 flex items-center justify-center bg-black/20 transition-opacity duration-200 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
          <div className="w-16 h-16 rounded-full bg-[#171A1E]/95 flex items-center justify-center backdrop-blur-sm transform transition-transform duration-200 group-hover:scale-110">
            <svg className="w-7 h-7 text-black ml-1" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
