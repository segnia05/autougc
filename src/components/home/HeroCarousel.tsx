/**
 * Hero Carousel Component
 * 
 * 7 portrait clip tiles in a U-shaped arc
 * Heights: 312→286→260→246→260→286→312
 */

"use client";

import Link from "next/link";
import { useState } from "react";

const HERO_CLIPS = [
  {
    id: "1",
    thumbnailUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=600&fit=crop",
    emotion: "SHOCK",
    description: "Wait, what?",
    height: 312,
  },
  {
    id: "2",
    thumbnailUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=600&fit=crop",
    emotion: "AWE",
    description: "Quietly impressed",
    height: 286,
  },
  {
    id: "3",
    thumbnailUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=600&fit=crop",
    emotion: "JOY",
    description: "Pure celebration",
    height: 260,
  },
  {
    id: "4",
    thumbnailUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=600&fit=crop",
    emotion: "CONFUSION",
    description: "Hold on a second",
    height: 246,
  },
  {
    id: "5",
    thumbnailUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=600&fit=crop",
    emotion: "EXCITEMENT",
    description: "Okay, that's big",
    height: 260,
  },
  {
    id: "6",
    thumbnailUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=600&fit=crop",
    emotion: "SURPRISE",
    description: "No way!",
    height: 286,
  },
  {
    id: "7",
    thumbnailUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=600&fit=crop",
    emotion: "TRIUMPH",
    description: "Exactly right",
    height: 312,
  },
];

export function HeroCarousel() {
  return (
    <div className="flex items-end justify-center gap-3 overflow-x-auto px-1 pb-2 md:overflow-visible">
      {HERO_CLIPS.map((clip, index) => (
        <ClipTile key={clip.id} clip={clip} index={index} />
      ))}
    </div>
  );
}

function ClipTile({ 
  clip, 
  index 
}: { 
  clip: typeof HERO_CLIPS[0]; 
  index: number;
}) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className="relative group cursor-pointer transition-all duration-enter ease-smooth hover:-translate-y-2"
      style={{
        height: `${clip.height}px`,
        flex: "1 1 0%",
        minWidth: "132px",
        maxWidth: "168px",
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link href="/library" className="relative block h-full w-full overflow-hidden rounded-card shadow-soft transition-shadow group-hover:shadow-lift">
        {/* Thumbnail */}
        <img
          src={clip.thumbnailUrl}
          alt={clip.description}
          className="w-full h-full object-cover transition-transform duration-image ease-smooth group-hover:scale-105"
          loading="lazy"
        />
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
        
        {/* Content */}
        <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
          <div className="text-[10px] font-semibold tracking-wider uppercase mb-1.5 opacity-80">
            {clip.emotion}
          </div>
          <div className="text-[14px] leading-tight font-normal">
            {clip.description}
          </div>
        </div>

        {/* Hover Play Icon */}
        <div 
          className={`absolute inset-0 flex items-center justify-center bg-black/20 transition-opacity duration-state ${
            isHovered ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div className="w-12 h-12 rounded-full bg-[#171A1E]/95 flex items-center justify-center backdrop-blur-sm transform transition-transform duration-state group-hover:scale-110">
            <svg className="w-5 h-5 text-ink ml-0.5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>
      </Link>
    </div>
  );
}
