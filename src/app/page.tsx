import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { SiteHeader } from "@/components/marketing/site-header";
import { HeroSection } from "@/components/marketing/hero-section";
import { BenefitsStrip } from "@/components/marketing/benefits-strip";
import { StudioSection } from "@/components/marketing/studio-section";
import { LibrarySection } from "@/components/marketing/library-section";
import { SharingSection } from "@/components/marketing/sharing-section";
import { PricingSection } from "@/components/marketing/pricing-section";
import { FaqSection } from "@/components/marketing/faq-section";
import { FinalCta } from "@/components/marketing/final-cta";
import { SiteFooter } from "@/components/marketing/site-footer";
import { faqItems } from "@/lib/marketing/faq";
import { listHomepageClips, type HomepageClip } from "@/lib/marketing/homepageClips";
import { pageMetadata } from "@/lib/seo/metadata";
import { buildHomepageJsonLd } from "@/lib/seo/schema";
import { siteOrigin } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Reaction Videos to Scale a SaaS to $20k — Tikreels",
  description: "Post reaction videos for your SaaS, website, or app. Add your offer and export an MP4. Lifetime is $149.99. Monthly is $50. For a path to $20k a month.",
  path: "/",
});

async function HomeContent() {
  await connection();
  let clips: HomepageClip[] = [];
  try {
    clips = await listHomepageClips(5, new Date());
  } catch {
    clips = [];
  }

  return (
    <main>
      <HeroSection clips={clips} />
      <BenefitsStrip />
      <StudioSection clip={clips[0]} />
      <LibrarySection clips={clips} />
      <SharingSection />
      <PricingSection />
      <FaqSection />
      <FinalCta />
    </main>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0B0C0E] text-[#F5F6F7]">
      <SiteHeader />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildHomepageJsonLd(siteOrigin(), [...faqItems])) }}
      />
      <Suspense fallback={<div className="min-h-[70vh] bg-[#0B0C0E]" />}>
        <HomeContent />
      </Suspense>
      <SiteFooter />
    </div>
  );
}
