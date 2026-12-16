/**
 * Pricing Page
 * 
 * Clear explanation of membership tiers, release packs, and allowance system
 */

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-surface-page">
      <PublicHeader />
      
      <main>
        {/* Header */}
        <section className="section-spacing">
          <div className="container-content text-center">
            <h1 className="heading-1 mb-4">Choose how you access Tikreels</h1>
            <p className="text-h4 text-text-secondary font-normal max-w-3xl mx-auto">
              Select recurring access or a one-time lifetime option. Both include full Studio editing and weekly allowance.
            </p>
          </div>
        </section>

        {/* Membership Plans */}
        <section className="pb-section">
          <div className="container-content">
            <div className="grid lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
              {/* Lifetime */}
              <Card hover className="relative">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle>Lifetime</CardTitle>
                      <CardDescription>One-time payment</CardDescription>
                    </div>
                    <Badge variant="lifetime">Popular</Badge>
                  </div>
                  <div className="mt-4">
                    <div className="text-h1 text-brand-primary font-semibold">
                      $149.99
                    </div>
                    <p className="text-small text-text-secondary mt-1">
                      Pay once, access forever
                    </p>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <svg
                        className="w-5 h-5 text-success mt-0.5 flex-shrink-0"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      <span className="text-body">
                        <strong>Permanent access</strong> to 3,000+ reaction videos from the launch library
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <svg
                        className="w-5 h-5 text-success mt-0.5 flex-shrink-0"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      <span className="text-body">
                        <strong>50 weekly exports/publishes</strong> (shared allowance)
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <svg
                        className="w-5 h-5 text-success mt-0.5 flex-shrink-0"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      <span className="text-body">
                        Full Studio editing with text overlays
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <svg
                        className="w-5 h-5 text-success mt-0.5 flex-shrink-0"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      <span className="text-body">
                        Optional $30 release packs for new content
                      </span>
                    </li>
                  </ul>
                </CardContent>
                
                <CardFooter>
                  <Button variant="primary" size="lg" fullWidth>
                    Get lifetime access
                  </Button>
                </CardFooter>
              </Card>

              {/* Monthly */}
              <Card hover>
                <CardHeader>
                  <div>
                    <CardTitle>Monthly</CardTitle>
                    <CardDescription>Recurring subscription</CardDescription>
                  </div>
                  <div className="mt-4">
                    <div className="text-h1 text-brand-primary font-semibold">
                      $50
                      <span className="text-h3 text-text-secondary font-normal">/month</span>
                    </div>
                    <p className="text-small text-text-secondary mt-1">
                      Cancel anytime
                    </p>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <svg
                        className="w-5 h-5 text-success mt-0.5 flex-shrink-0"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      <span className="text-body">
                        <strong>Access to 1,500+ videos</strong> while subscription is active
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <svg
                        className="w-5 h-5 text-success mt-0.5 flex-shrink-0"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      <span className="text-body">
                        <strong>100 weekly exports/publishes</strong> (shared allowance)
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <svg
                        className="w-5 h-5 text-success mt-0.5 flex-shrink-0"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      <span className="text-body">
                        Full Studio editing with text overlays
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <svg
                        className="w-5 h-5 text-success mt-0.5 flex-shrink-0"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      <span className="text-body">
                        Access to new videos while active
                      </span>
                    </li>
                  </ul>
                </CardContent>
                
                <CardFooter>
                  <Button variant="secondary" size="lg" fullWidth>
                    Get monthly access
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </div>
        </section>

        {/* Release Packs */}
        <section className="section-spacing bg-surface-default">
          <div className="container-content">
            <div className="text-center mb-12">
              <h2 className="heading-2 mb-4">Release packs</h2>
              <p className="text-h4 text-text-secondary font-normal max-w-2xl mx-auto">
                Unlock additional content collections with one-time purchases
              </p>
            </div>

            <Card className="max-w-3xl mx-auto">
              <CardContent className="py-8 space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-brand-primary/10 flex items-center justify-center flex-shrink-0">
                    <svg
                      className="w-6 h-6 text-brand-primary"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                      />
                    </svg>
                  </div>
                  <div className="flex-1 space-y-4">
                    <div>
                      <h3 className="heading-3 mb-2">$30 per pack</h3>
                      <p className="text-body text-text-secondary">
                        Each release pack permanently unlocks all videos in that collection. Purchase only the packs you need.
                      </p>
                    </div>
                    <ul className="space-y-2">
                      <li className="flex items-start gap-2 text-body">
                        <svg
                          className="w-5 h-5 text-success mt-0.5 flex-shrink-0"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        <span>Permanent access to all videos in the pack</span>
                      </li>
                      <li className="flex items-start gap-2 text-body">
                        <svg
                          className="w-5 h-5 text-success mt-0.5 flex-shrink-0"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        <span>No automatic renewal</span>
                      </li>
                      <li className="flex items-start gap-2 text-body">
                        <svg
                          className="w-5 h-5 text-success mt-0.5 flex-shrink-0"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        <span>Works with both Lifetime and Monthly plans</span>
                      </li>
                    </ul>
                    <div className="pt-4">
                      <Link
                        href="/library"
                        className="text-body text-brand-primary hover:text-brand-primary-hover font-medium transition-colors"
                      >
                        Browse available packs →
                      </Link>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Allowance Explanation */}
        <section className="section-spacing">
          <div className="container-content">
            <div className="text-center mb-12">
              <h2 className="heading-2 mb-4">Weekly allowance explained</h2>
              <p className="text-h4 text-text-secondary font-normal max-w-2xl mx-auto">
                Downloads and publishing share one weekly allowance
              </p>
            </div>

            <div className="max-w-3xl mx-auto space-y-6">
              <Card>
                <CardContent className="py-6 space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center flex-shrink-0 mt-1">
                      <span className="text-success font-semibold">✓</span>
                    </div>
                    <div>
                      <h3 className="heading-4 mb-2">What uses allowance</h3>
                      <ul className="space-y-1 text-body text-text-secondary">
                        <li>• Downloading a finished video</li>
                        <li>• Publishing directly to a connected platform</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="py-6 space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-info/10 flex items-center justify-center flex-shrink-0 mt-1">
                      <span className="text-info font-semibold">i</span>
                    </div>
                    <div>
                      <h3 className="heading-4 mb-2">What doesn't use allowance</h3>
                      <ul className="space-y-1 text-body text-text-secondary">
                        <li>• Browsing and previewing videos</li>
                        <li>• Editing and saving projects</li>
                        <li>• Failed exports or publishing attempts</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-brand-primary/5 border-brand-primary/20">
                <CardContent className="py-6">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-brand-primary flex items-center justify-center flex-shrink-0 mt-1">
                      <svg
                        className="w-5 h-5 text-white"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 10V3L4 14h7v7l9-11h-7z"
                        />
                      </svg>
                    </div>
                    <div>
                      <h3 className="heading-4 mb-2">Shared allowance</h3>
                      <p className="text-body">
                        Exporting a video and then publishing the same output to multiple platforms counts as <strong>one allowance usage</strong>, not multiple.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="section-spacing bg-surface-default">
          <div className="container-content text-center">
            <h2 className="heading-2 mb-4">Ready to choose your plan?</h2>
            <p className="text-h4 text-text-secondary font-normal max-w-2xl mx-auto mb-8">
              Start creating customized reaction videos today
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="primary" size="lg">
                Get started
              </Button>
              <Button variant="secondary" size="lg" asChild>
                <Link href="/library">Browse library first</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
