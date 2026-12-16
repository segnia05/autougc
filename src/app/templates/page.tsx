import Link from "next/link";
import { Suspense } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { TEMPLATES_CATALOG } from "@/lib/seo/templatesData";
import { ArrowRight, TrendingUp, Search, Video } from "lucide-react";

const categories = [
  { id: "all", label: "All Templates" },
  { id: "ecommerce", label: "E-Commerce & DTC" },
  { id: "saas", label: "SaaS & Tech" },
  { id: "wellness", label: "Beauty & Health" },
  { id: "mobile", label: "Mobile Apps" },
];

function matchesCategory(slug: string, selectedCategory: string) {
  if (selectedCategory === "ecommerce") return slug === "ecommerce-shopify";
  if (selectedCategory === "saas") return slug === "b2b-saas";
  if (selectedCategory === "wellness") {
    return slug === "skincare-beauty" || slug === "supplements-dtc" || slug === "fitness-gym";
  }
  if (selectedCategory === "mobile") return slug === "mobile-apps";
  return true;
}

export default function TemplatesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  return (
    <Suspense fallback={<p className="px-6 py-16 text-sm">Loading templates.</p>}>
      <TemplatesIndexPage searchParams={searchParams} />
    </Suspense>
  );
}

async function TemplatesIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const params = await searchParams;
  const selectedCategory = params.category || "all";
  const searchQuery = params.q || "";
  const templatesList = Object.values(TEMPLATES_CATALOG);
  const filteredTemplates = templatesList.filter((tpl) => {
    const matchesSearch =
      tpl.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tpl.nicheName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tpl.sampleHook.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch && matchesCategory(tpl.slug, selectedCategory);
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#171717] selection:bg-[#6D5CE7] selection:text-white">
      <Navbar />

      <main id="main-content" tabIndex={-1} className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-24 w-full focus:outline-none">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F1F1EF] text-[#6D5CE7] border border-[#E7E7E4] mb-4 text-xs font-semibold uppercase tracking-wider">
            Proven High-Retention Frameworks
          </div>
          <h1 className="text-3xl sm:text-5xl font-normal tracking-tight font-[family-name:var(--font-display)] text-[#171717] mb-4">
            Tested 9:16 video ad templates for <span className="italic">every industry.</span>
          </h1>
          <p className="text-sm sm:text-base text-[#737373] leading-relaxed">
            Engineered using TikTok and Meta Ads performance data. Tested for 0.8s pattern interrupts and 80%+ hook retention.
          </p>
        </div>

        {/* Filter Controls & Search */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-10 max-w-5xl mx-auto">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={cat.id === "all" ? `/templates?q=${encodeURIComponent(searchQuery)}` : `/templates?category=${cat.id}&q=${encodeURIComponent(searchQuery)}`}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                  selectedCategory === cat.id
                    ? "bg-[#171717] text-white shadow-sm"
                    : "bg-white border border-[#E7E7E4]/70 text-[#737373] hover:text-[#171717] hover:border-[#6D5CE7]"
                }`}
              >
                {cat.label}
              </Link>
            ))}
          </div>
          <form action="/templates" className="relative w-full sm:w-64">
            {selectedCategory !== "all" && <input type="hidden" name="category" value={selectedCategory} />}
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#737373]" />
            <input
              type="search"
              name="q"
              defaultValue={searchQuery}
              placeholder="Search hooks or industries..."
              aria-label="Search templates by hook or industry"
              className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-[#E7E7E4] rounded-full text-[#171717] placeholder-[#737373] focus:outline-none focus:border-[#6D5CE7]"
            />
          </form>
        </div>

        {/* Templates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto mb-20">
          {filteredTemplates.map((template) => (
            <div
              key={template.slug}
              className="flex flex-col justify-between border border-[#E7E7E4]/70 hover:border-[#6D5CE7]/60 transition-all bg-white rounded-3xl p-6 shadow-sm group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#F1F1EF] text-[#6D5CE7]">
                    {template.nicheName}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#6D5CE7]">
                    <TrendingUp className="h-3.5 w-3.5" />
                    <span>{template.benchmarkCtr} CTR</span>
                  </div>
                </div>

                <h3 className="text-base font-bold text-[#171717] group-hover:text-[#6D5CE7] transition-colors mb-4">
                  {template.title}
                </h3>

                {/* Benchmark Metrics Bar */}
                <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-[#F7F7F5] border border-[#E7E7E4]/60 text-xs mb-4">
                  <div>
                    <span className="text-[10px] text-[#737373] block">Avg ROAS:</span>
                    <span className="font-bold text-[#171717]">{template.averageRoas}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#737373] block">Angle:</span>
                    <span className="font-bold text-[#6D5CE7] truncate block">
                      {template.primaryHookAngle}
                    </span>
                  </div>
                </div>

                {/* Sample Hook Box */}
                <div className="p-3 rounded-xl bg-[#F7F7F5] border border-[#E7E7E4]/60 mb-4">
                  <span className="text-[10px] font-semibold text-[#6D5CE7] uppercase tracking-wider block mb-1">
                    Sample Hook (0:00 - 0:03):
                  </span>
                  <p className="text-xs text-[#737373] italic leading-relaxed">
                    &ldquo;{template.sampleHook}&rdquo;
                  </p>
                </div>

                {/* Framework Highlights */}
                <div className="text-[11px] text-[#737373] space-y-1 mb-6">
                  <span className="font-semibold text-[#171717] block">Key Execution:</span>
                  <p className="line-clamp-2 leading-relaxed">
                    {template.frameworkTips[0] ?? ""}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-3 flex items-center gap-2 border-t border-[#E7E7E4]/60">
                <Link
                  href={`/studio?brand=${encodeURIComponent(
                    template.nicheName
                  )}&hook=${encodeURIComponent(template.sampleHook)}&body=${encodeURIComponent(
                    template.sampleBody
                  )}&cta=${encodeURIComponent(template.sampleCta)}`}
                  className="flex-1"
                >
                  <button className="w-full py-2.5 rounded-full bg-[#171717] hover:bg-[#27272A] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer shadow-xs">
                    Use in Studio
                  </button>
                </Link>
                <Link href={`/templates/${template.slug}`}>
                  <button className="p-2.5 rounded-full border border-[#E7E7E4] text-[#6D5CE7] hover:bg-[#F7F7F5] transition-colors cursor-pointer" title="View Full Blueprint">
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA Banner */}
        <div className="rounded-3xl bg-[#F7F7F5] border border-[#E7E7E4]/70 p-8 sm:p-12 text-center max-w-4xl mx-auto shadow-sm">
          <div className="h-10 w-10 rounded-full bg-[#F1F1EF] text-[#6D5CE7] flex items-center justify-center mx-auto mb-4 border border-[#E7E7E4]">
            <Video className="h-5 w-5" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-normal font-[family-name:var(--font-display)] text-[#171717] mb-3">
            Want to generate custom templates from your website?
          </h2>
          <p className="text-xs sm:text-sm text-[#737373] max-w-xl mx-auto mb-6">
            Paste any Shopify, Amazon, or SaaS URL. Our autonomous parser extracts your best hooks and formats them for immediate export.
          </p>
          <Link href="/studio">
            <button className="px-8 py-3.5 rounded-full bg-[#171717] hover:bg-[#27272A] text-white text-xs font-semibold uppercase tracking-widest transition-all shadow-sm cursor-pointer inline-flex items-center gap-2">
              <span>Start Video Ad Generation</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
