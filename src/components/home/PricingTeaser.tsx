/**
 * Pricing Teaser Component
 * 
 * 2-plan pricing cards (Lifetime and Monthly)
 */

import Link from "next/link";

export function PricingTeaser() {
  return (
    <section className="px-4 md:px-6 lg:px-8 py-section bg-raised">
      <div className="max-w-container mx-auto">
        {/* Section Header */}
        <div className="mb-16 flex items-end justify-between">
          <div>
            <h2 className="font-serif text-h2 leading-[0.94] tracking-[-0.025em] text-ink mb-4">
              Two plans. One clear<br />weekly allowance.
            </h2>
          </div>
          <Link
            href="/pricing"
            className="hidden md:inline-flex items-center gap-2 text-body-sm text-terracotta font-medium hover:text-ink transition-colors duration-state"
          >
            Compare everything
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 gap-6 md:gap-8">
          {/* Lifetime Plan */}
          <div className="bg-paper rounded-card p-8 border border-hairline shadow-soft">
            <div className="text-caption text-muted uppercase tracking-wider font-semibold mb-4">
              LIFETIME
            </div>
            <div className="mb-6">
              <div className="flex items-baseline gap-2 mb-2">
                <span className="font-serif text-[48px] leading-none text-ink">$149.99</span>
                <span className="text-body-sm text-muted">one-time</span>
              </div>
              <p className="text-body-sm text-body">
                Pay once. Post forever.
              </p>
            </div>
            
            <ul className="space-y-3 mb-8">
              <li className="flex items-start gap-3 text-body-sm text-body">
                <svg className="w-5 h-5 text-terracotta flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                3,000+ launch library clips
              </li>
              <li className="flex items-start gap-3 text-body-sm text-body">
                <svg className="w-5 h-5 text-terracotta flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                50 exports or publishes weekly
              </li>
              <li className="flex items-start gap-3 text-body-sm text-body">
                <svg className="w-5 h-5 text-terracotta flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Unlimited Studio projects
              </li>
              <li className="flex items-start gap-3 text-body-sm text-body">
                <svg className="w-5 h-5 text-terracotta flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Optional $30 release packs
              </li>
            </ul>

            <Link
              href="/pricing"
              className="w-full inline-flex items-center justify-center px-6 py-3 bg-ink text-white rounded-pill text-body font-medium hover:bg-opacity-90 transition-all duration-state"
            >
              Choose Lifetime
            </Link>
          </div>

          {/* Monthly Plan */}
          <div className="bg-ink rounded-card p-8 border border-ink shadow-soft relative">
            {/* Most Popular Badge */}
            <div className="absolute top-6 right-6">
              <span className="inline-block px-3 py-1 bg-coral text-white rounded-pill text-[11px] font-semibold uppercase tracking-wider">
                Most Popular
              </span>
            </div>

            <div className="text-caption text-white/60 uppercase tracking-wider font-semibold mb-4">
              MONTHLY
            </div>
            <div className="mb-6">
              <div className="flex items-baseline gap-2 mb-2">
                <span className="font-serif text-[48px] leading-none text-white">$50</span>
                <span className="text-body-sm text-white/60">per month</span>
              </div>
              <p className="text-body-sm text-white/80">
                The highest allowance we offer.
              </p>
            </div>
            
            <ul className="space-y-3 mb-8">
              <li className="flex items-start gap-3 text-body-sm text-white/90">
                <svg className="w-5 h-5 text-coral flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                1,500+ rotating clips, newest first
              </li>
              <li className="flex items-start gap-3 text-body-sm text-white/90">
                <svg className="w-5 h-5 text-coral flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                100 exports or publishes weekly
              </li>
              <li className="flex items-start gap-3 text-body-sm text-white/90">
                <svg className="w-5 h-5 text-coral flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Unlimited Studio projects
              </li>
              <li className="flex items-start gap-3 text-body-sm text-white/90">
                <svg className="w-5 h-5 text-coral flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Cancel anytime
              </li>
            </ul>

            <Link
              href="/pricing"
              className="w-full inline-flex items-center justify-center px-6 py-3 bg-[#171A1E] text-ink rounded-pill text-body font-medium hover:bg-opacity-90 transition-all duration-state"
            >
              Choose Monthly
            </Link>
          </div>
        </div>

        {/* Mobile Compare Link */}
        <div className="mt-8 text-center md:hidden">
          <Link
            href="/pricing"
            className="inline-flex items-center gap-2 text-body-sm text-terracotta font-medium"
          >
            Compare everything
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
