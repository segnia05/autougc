/**
 * Homepage - Tikreels
 * 
 * Editorial landing page with warm paper aesthetic
 * Following complete design system specification
 */

import Link from "next/link";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { FeatureCards } from "@/components/home/FeatureCards";
import { HowItWorks } from "@/components/home/HowItWorks";
import { LibraryPreview } from "@/components/home/LibraryPreview";
import { PricingTeaser } from "@/components/home/PricingTeaser";
import { FinalCTA } from "@/components/home/FinalCTA";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-paper">
      <PublicHeader />
      
      <main>
        {/* Hero Section with Gradient Shell */}
        <section className="px-4 md:px-6 lg:px-8 pt-12 pb-section">
          <div className="max-w-container mx-auto">
            {/* Gradient Shell Container */}
            <div 
              className="relative rounded-hero p-[1.5px] overflow-hidden"
              style={{
                background: 'linear-gradient(135deg, #F2C98B 0%, #F6F2EC 50%, #BFDDB4 100%)',
              }}
            >
              <div className="bg-raised rounded-hero px-6 md:px-12 lg:px-20 py-16 md:py-24">
                {/* Eyebrow Pill */}
                <div className="flex justify-center mb-8">
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-paper rounded-pill border border-hairline">
                    <svg className="w-4 h-4 text-terracotta" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                    </svg>
                    <span className="text-body-sm text-body uppercase tracking-wider font-medium">
                      Join 3,000+ creators making reaction videos
                    </span>
                  </div>
                </div>

                {/* Two-line Headline */}
                <div className="text-center space-y-2 mb-8">
                  <h1 className="font-serif text-[42px] sm:text-[56px] md:text-h1 lg:text-display leading-[0.94] tracking-[-0.025em] text-ink">
                    Find your reaction.
                  </h1>
                  <h1 className="font-serif text-[42px] sm:text-[56px] md:text-h1 lg:text-display leading-[0.94] tracking-[-0.025em] text-terracotta italic">
                    Make it yours.
                  </h1>
                </div>

                {/* Sub-paragraph */}
                <p className="text-center text-body text-body max-w-prose mx-auto mb-12">
                  Thousands of professionally shot reaction clips, ready for your words. Add text overlays in the Studio and export vertical videos built for TikTok, Reels and Shorts.
                </p>

                {/* Hero Carousel - 7 tiles in U-shape */}
                <HeroCarousel />

                {/* CTA with Dashed Ring */}
                <div className="flex flex-col items-center gap-3 mt-12">
                  <div className="relative">
                    {/* Dashed Circle Border */}
                    <svg className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 -z-10" viewBox="0 0 160 160">
                      <circle
                        cx="80"
                        cy="80"
                        r="70"
                        fill="none"
                        stroke="#E4694F"
                        strokeWidth="1.5"
                        strokeDasharray="4 4"
                        opacity="0.6"
                      />
                    </svg>
                    
                    {/* CTA Button */}
                    <Link
                      href="/library"
                      className="inline-flex items-center gap-2 px-8 py-3 bg-coral text-white rounded-pill text-body font-medium hover:bg-opacity-90 transition-all duration-state ease-smooth hover:-translate-y-1"
                    >
                      Get started
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </Link>
                  </div>
                  
                  {/* Handwritten Note */}
                  <p className="font-handwritten text-[18px] text-muted">
                    it's free to browse
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works - 3 Steps */}
        <HowItWorks />

        {/* Feature Cards - 4 Cards */}
        <FeatureCards />

        {/* Library Preview - 6 Tiles */}
        <LibraryPreview />

        {/* Pricing Teaser - 2 Plans */}
        <PricingTeaser />

        {/* Final CTA */}
        <FinalCTA />
      </main>
      
      <PublicFooter />
    </div>
  );
}
