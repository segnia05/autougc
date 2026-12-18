/**
 * Final CTA Component
 * 
 * Dark closing CTA section
 */

import Link from "next/link";

export function FinalCTA() {
  return (
    <section className="px-4 md:px-6 lg:px-8 py-section-md">
      <div className="max-w-container mx-auto">
        <div 
          className="rounded-hero px-8 md:px-16 lg:px-24 py-16 md:py-20 text-center"
          style={{
            background: 'linear-gradient(135deg, #2B2725 0%, #1C1A18 100%)',
          }}
        >
          <h2 className="font-serif text-[42px] md:text-h1 leading-[0.94] tracking-[-0.025em] text-white mb-4">
            Your next reaction is already in<br />the library.
          </h2>
          <p className="text-body text-white/70 max-w-xl mx-auto mb-8">
            Browse without an account. Sign up when you're ready to add your own words.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-2 px-8 py-3 bg-[#171A1E] text-ink rounded-pill text-body font-medium hover:bg-opacity-90 transition-all duration-state ease-smooth"
            >
              Create your account
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>
            <Link
              href="/library"
              className="inline-flex items-center gap-2 px-8 py-3 bg-transparent text-white border border-white/30 rounded-pill text-body font-medium hover:border-white/50 transition-all duration-state ease-smooth"
            >
              Browse the library
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
