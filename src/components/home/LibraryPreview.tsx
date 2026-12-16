/**
 * Library Preview Component
 * 
 * 6-tile library preview with category chips
 */

import Link from "next/link";

const CATEGORIES = [
  "Surprise",
  "Delight",
  "Confusion",
  "Celebration",
  "Skeptical",
  "Agreement",
];

const PREVIEW_CLIPS = [
  {
    id: "1",
    thumbnailUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=600&fit=crop",
    emotion: "SHOCK",
    duration: "2.4s",
  },
  {
    id: "2",
    thumbnailUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=600&fit=crop",
    emotion: "AWE",
    duration: "3.1s",
  },
  {
    id: "3",
    thumbnailUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=600&fit=crop",
    emotion: "JOY",
    duration: "2.8s",
  },
  {
    id: "4",
    thumbnailUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=600&fit=crop",
    emotion: "CONFUSION",
    duration: "4.2s",
  },
  {
    id: "5",
    thumbnailUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=600&fit=crop",
    emotion: "EXCITEMENT",
    duration: "3.6s",
  },
  {
    id: "6",
    thumbnailUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=600&fit=crop",
    emotion: "SURPRISE",
    duration: "2.9s",
  },
];

export function LibraryPreview() {
  return (
    <section className="px-4 md:px-6 lg:px-8 py-section bg-paper">
      <div className="max-w-container mx-auto">
        {/* Section Header */}
        <div className="mb-12 flex items-end justify-between">
          <div>
            <div className="text-terracotta uppercase tracking-wider text-caption font-semibold mb-4">
              INSIDE THE LIBRARY
            </div>
            <h2 className="font-serif text-h2 leading-[0.94] tracking-[-0.025em] text-ink">
              Every emotion you'll ever<br />need, already filmed.
            </h2>
          </div>
          <Link
            href="/library"
            className="hidden md:inline-flex items-center gap-2 text-body-sm text-terracotta font-medium hover:text-ink transition-colors duration-state"
          >
            Browse all clips
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>

        {/* Category Chips */}
        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              className="px-4 py-2 bg-raised border border-hairline rounded-pill text-body-sm text-body hover:border-terracotta hover:text-ink transition-all duration-state"
            >
              {category}
            </button>
          ))}
        </div>

        {/* Clip Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
          {PREVIEW_CLIPS.map((clip) => (
            <div
              key={clip.id}
              className="relative aspect-[9/16] rounded-card overflow-hidden shadow-soft hover:shadow-lift transition-all duration-enter ease-smooth hover:-translate-y-1 cursor-pointer group"
            >
              <img
                src={clip.thumbnailUrl}
                alt={clip.emotion}
                className="w-full h-full object-cover transition-transform duration-image ease-smooth group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <div className="text-[10px] text-white/80 uppercase tracking-wider font-semibold mb-1">
                  {clip.emotion}
                </div>
                <div className="text-[12px] text-white font-medium">
                  {clip.duration}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Mobile CTA */}
        <div className="mt-8 text-center md:hidden">
          <Link
            href="/library"
            className="inline-flex items-center gap-2 text-body-sm text-terracotta font-medium"
          >
            Browse all clips
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
