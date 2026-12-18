import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { PlanCheckout } from "@/components/billing/PlanCheckout";
import { pageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildPricingJsonLd } from "@/lib/seo/schema";
import { absoluteUrl, siteOrigin } from "@/lib/seo/site";
import { Breadcrumbs } from "@/components/marketing/breadcrumbs";
import { allowanceRules, memberships } from "@/lib/marketing/pricing";

export const metadata = pageMetadata({
  title: "Lifetime $149.99 or Monthly $50 — Tikreels",
  description: "Lifetime is $149.99 once. Monthly is $50. Both include reaction clips, Studio, and a weekly limit for posts.",
  path: "/pricing",
});

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#0B0C0E] text-[#F5F6F7]">
      <SiteHeader />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildPricingJsonLd(siteOrigin())) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd([
        { name: "Home", url: absoluteUrl("/") },
        { name: "Pricing", url: absoluteUrl("/pricing") },
      ])) }} />
      <main className="mx-auto max-w-container px-4 py-16 md:px-6 lg:px-8 lg:py-20">
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { label: "Pricing" }]} />
        <div className="mb-12 flex items-end justify-between gap-6">
          <h1 className="max-w-xl text-[42px] font-semibold leading-tight tracking-tight md:text-[52px]">
            Pay once, or subscribe.
          </h1>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <section id="lifetime" className="rounded-[16px] border border-[#272B31] bg-[#171A1E] p-8">
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#747B85]">Lifetime</p>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-[52px] font-semibold leading-none">$149.99</span>
              <span className="text-sm text-[#A4A9B1]">one-time</span>
            </div>
            <p className="mt-3 text-sm text-[#A4A9B1]">{memberships.lifetime.summary}</p>
            <ul className="mt-6 space-y-3 text-sm text-[#F5F6F7]">
              {memberships.lifetime.points.map((point) => (
                <li key={point} className="flex gap-2">
                  <span className="text-[#E7B66F]" aria-hidden="true">✓</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <PlanCheckout plan="lifetime" className="mt-8 h-12 w-full rounded-full bg-[#E7B66F] text-sm font-semibold text-[#1A1408] disabled:opacity-60">
              Choose Lifetime
            </PlanCheckout>
          </section>
          <section id="monthly" className="relative rounded-[16px] border border-[#E7B66F] bg-[#171A1E] p-8">
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#A4A9B1]">Monthly</p>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-[52px] font-semibold leading-none">$50</span>
              <span className="text-sm text-[#A4A9B1]">per month</span>
            </div>
            <p className="mt-3 text-sm text-[#A4A9B1]">{memberships.monthly.summary}</p>
            <ul className="mt-6 space-y-3 text-sm text-[#F5F6F7]">
              {memberships.monthly.points.map((point) => (
                <li key={point} className="flex gap-2">
                  <span className="text-[#E7B66F]" aria-hidden="true">✓</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <PlanCheckout plan="monthly" className="mt-8 h-12 w-full rounded-full bg-[#E7B66F] text-sm font-semibold text-[#1A1408] disabled:opacity-60">
              Choose Monthly
            </PlanCheckout>
          </section>
        </div>
        <section className="mt-8 rounded-[16px] border border-[#272B31] p-6">
          <h2 className="text-base font-semibold">What counts on both plans</h2>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-[#A4A9B1]">
            {allowanceRules.map((rule) => <li key={rule}>{rule}</li>)}
            <li>If Lifetime and Monthly are both active, the week is 100 videos.</li>
          </ul>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
