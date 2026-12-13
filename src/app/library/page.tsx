import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { 
  Search, 
  Filter, 
  Play, 
  Lock,
  CheckCircle2,
  Sparkles,
  TrendingUp,
  Grid3x3,
  ArrowRight
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { listPublicCatalog } from "@/lib/library/listPublicCatalog";
import { parseCatalogPage } from "@/lib/library/catalogPolicy";
import { prisma } from "@/db/client";
import { getAuthContext } from "@/lib/auth/getAuthContext";
import { isPlatformAdmin } from "@/lib/auth/platformAdmin";
import { publicCatalogWhere } from "@/lib/library/catalogPolicy";
import { EntitlementService } from "@/lib/services/EntitlementService";

export const metadata: Metadata = {
  title: "Reaction Library · AutoUGC",
  description: "Browse 3,000+ expressive reaction clips. Filter by category, emotion, and tag to find the perfect moment for your content.",
};

export default function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cursor?: string; category?: string; emotion?: string; tag?: string; checkout?: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-[#F8FAFB] via-white to-[#F8FAFB] text-[#0F172A]">
      <Navbar />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="border-b border-[#E5EDF4] bg-white">
          <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
            <div className="text-center">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#EFF6FF] to-[#DBEAFE] px-5 py-2.5 text-xs font-bold tracking-wider text-[#1E40AF] border border-[#BFDBFE]/50 shadow-sm mb-6">
                <Grid3x3 className="h-3.5 w-3.5" />
                <span>3,000+ REACTION CLIPS</span>
              </div>
              
              {/* Headline */}
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                Find the Perfect
                <br />
                <span className="text-[#3B82F6]">Reaction</span>
              </h1>
              
              {/* Subheadline */}
              <p className="mt-4 text-lg text-[#475569] max-w-2xl mx-auto">
                Explore expressive moments for every mood and situation. Filter by category, emotion, or search to discover your next viral clip.
              </p>
            </div>
          </div>
        </section>

        {/* Search & Filter Section */}
        <section className="border-b border-[#E5EDF4] bg-white sticky top-0 z-20 shadow-sm">
          <div className="mx-auto max-w-7xl px-6 py-6 lg:px-8">
            <Suspense fallback={<SearchFormSkeleton />}>
              <LibrarySearchForm searchParams={searchParams} />
            </Suspense>
          </div>
        </section>

        {/* Catalog Grid */}
        <section className="bg-gradient-to-b from-white to-[#F8FAFB] py-12">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <Suspense fallback={<CatalogSkeleton />}>
              <LibraryCatalog searchParams={searchParams} />
            </Suspense>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
}

function SearchFormSkeleton() {
  return (
    <div className="flex flex-col gap-3 sm:flex-row animate-pulse">
      <div className="flex-1 h-12 bg-[#F1F5F9] rounded-xl" />
      <div className="w-full sm:w-40 h-12 bg-[#F1F5F9] rounded-xl" />
      <div className="w-full sm:w-32 h-12 bg-[#F1F5F9] rounded-xl" />
      <div className="w-full sm:w-32 h-12 bg-[#F1F5F9] rounded-xl" />
      <div className="w-full sm:w-28 h-12 bg-[#3B82F6] rounded-xl" />
    </div>
  );
}

function CatalogSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-[9/16] bg-[#E5EDF4] rounded-2xl" />
          <div className="mt-4 space-y-3">
            <div className="h-4 bg-[#E5EDF4] rounded w-3/4" />
            <div className="h-3 bg-[#E5EDF4] rounded w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

async function LibrarySearchForm({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cursor?: string; category?: string; emotion?: string; tag?: string; checkout?: string }>;
}) {
  await connection();
  const now = new Date();
  const params = await searchParams;
  const query = parseCatalogPage(new URLSearchParams({
    q: params.q ?? "",
    cursor: params.cursor ?? "",
    category: params.category ?? "",
    emotion: params.emotion ?? "",
    tag: params.tag ?? "",
  }));

  let categories: Array<{ slug: string; name: string }> = [];
  try {
    categories = await prisma.assetCategory.findMany({
      where: { assets: { some: publicCatalogWhere(now) } },
      select: { slug: true, name: true },
      orderBy: { name: "asc" },
      take: 100,
    });
  } catch {
    categories = [];
  }

  return (
    <form className="flex flex-col gap-3 sm:flex-row" action="/library">
      {/* Search Input */}
      <div className="flex-1 relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-[#64748B]" />
        <input
          name="q"
          defaultValue={query.q}
          placeholder="Search title or description..."
          className="w-full h-12 pl-10 pr-4 rounded-xl border-2 border-[#E5EDF4] bg-white text-sm focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 transition-colors"
          aria-label="Search clips"
        />
      </div>

      {/* Category Select */}
      <div className="relative">
        <select
          name="category"
          defaultValue={query.category ?? ""}
          className="h-12 pl-4 pr-10 rounded-xl border-2 border-[#E5EDF4] bg-white text-sm font-medium focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 transition-colors appearance-none cursor-pointer min-w-[160px]"
          aria-label="Filter by category"
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category.slug} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
        <Filter className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B] pointer-events-none" />
      </div>

      {/* Emotion Input */}
      <input 
        name="emotion" 
        defaultValue={query.emotion ?? ""} 
        placeholder="Emotion..." 
        className="h-12 px-4 rounded-xl border-2 border-[#E5EDF4] bg-white text-sm focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 transition-colors min-w-[130px]"
        aria-label="Filter by emotion"
      />

      {/* Tag Input */}
      <input 
        name="tag" 
        defaultValue={query.tag ?? ""} 
        placeholder="Tag..." 
        className="h-12 px-4 rounded-xl border-2 border-[#E5EDF4] bg-white text-sm focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 transition-colors min-w-[130px]"
        aria-label="Filter by tag"
      />

      {/* Search Button */}
      <button 
        type="submit" 
        className="h-12 px-6 rounded-xl bg-[#1E293B] text-white text-sm font-semibold hover:bg-[#0F172A] transition-all shadow-lg hover:shadow-xl inline-flex items-center justify-center gap-2"
      >
        <Search className="h-4 w-4" />
        Search
      </button>
    </form>
  );
}

async function LibraryCatalog({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cursor?: string; category?: string; emotion?: string; tag?: string; checkout?: string }>;
}) {
  await connection();
  const now = new Date();
  const params = await searchParams;
  const query = parseCatalogPage(new URLSearchParams({
    q: params.q ?? "",
    cursor: params.cursor ?? "",
    category: params.category ?? "",
    emotion: params.emotion ?? "",
    tag: params.tag ?? "",
  }));

  let items: Awaited<ReturnType<typeof listPublicCatalog>>["items"] = [];
  let nextCursor: string | null = null;
  let unavailable = false;
  try {
    const page = await listPublicCatalog(query, now);
    items = page.items;
    nextCursor = page.nextCursor;
  } catch {
    unavailable = true;
  }

  const nextParams = new URLSearchParams();
  if (query.q) nextParams.set("q", query.q);
  if (query.category) nextParams.set("category", query.category);
  if (query.emotion) nextParams.set("emotion", query.emotion);
  if (query.tag) nextParams.set("tag", query.tag);
  if (nextCursor) nextParams.set("cursor", nextCursor);

  const authContext = await getAuthContext().catch(() => null);
  const entitlementCheck = authContext 
    ? await EntitlementService.getEntitlementCheck(authContext.orgId).catch(() => null)
    : null;
  const admin = authContext ? isPlatformAdmin(authContext.userId) : false;

  return (
    <>
      {/* Checkout Return Notice */}
      {params.checkout === "return" ? (
        <div className="mb-8 rounded-2xl border-2 border-[#FEF3C7] bg-[#FFFBEB] px-6 py-4 flex items-start gap-3" role="status">
          <div className="w-8 h-8 rounded-lg bg-[#FCD34D] flex items-center justify-center flex-shrink-0">
            <Sparkles className="h-5 w-5 text-[#92400E]" />
          </div>
          <div>
            <p className="font-semibold text-[#92400E] text-sm">Payment Processing</p>
            <p className="text-sm text-[#78350F] mt-1">
              Access will appear after Polar confirms your payment. This usually takes a few minutes.
            </p>
          </div>
        </div>
      ) : null}

      {/* Entitlement Status Banner */}
      {authContext && entitlementCheck && (
        <div className="mb-8">
          {entitlementCheck.hasAccess ? (
            <div className="rounded-2xl border-2 border-[#D1FAE5] bg-[#ECFDF5] px-6 py-4 flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#10B981] flex items-center justify-center flex-shrink-0">
                <CheckCircle2 className="h-5 w-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-[#065F46] text-sm">
                  {entitlementCheck.hasLifetime ? "Lifetime Access" : entitlementCheck.hasMonthly ? "Monthly Subscription Active" : "Library Access Active"}
                </p>
                <p className="text-sm text-[#047857] mt-1">
                  <span className="font-semibold">{entitlementCheck.weeklyAllowance} videos per week</span>
                  {" · "}
                  {entitlementCheck.weeklyUsed > 0 ? (
                    <span>{entitlementCheck.weeklyRemaining} remaining this week</span>
                  ) : (
                    <span>Full allowance available</span>
                  )}
                </p>
              </div>
              {!entitlementCheck.hasLifetime && !entitlementCheck.hasMonthly && (
                <Link 
                  href="/pricing" 
                  className="text-xs font-semibold text-[#047857] hover:text-[#065F46] underline self-center"
                >
                  Upgrade Plan
                </Link>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border-2 border-[#FEE2E2] bg-[#FEF2F2] px-6 py-4 flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#EF4444] flex items-center justify-center flex-shrink-0">
                <Lock className="h-5 w-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-[#991B1B] text-sm">No Active Plan</p>
                <p className="text-sm text-[#7F1D1D] mt-1">
                  Purchase Lifetime ($149.99) or Monthly ($50) to unlock 3,000+ reaction clips and start creating.
                </p>
              </div>
              <Link 
                href="/pricing" 
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#DC2626] text-white text-xs font-semibold hover:bg-[#B91C1C] transition-all self-center"
              >
                View Plans
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Active Filters Display */}
      {(query.q || query.category || query.emotion || query.tag) && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-[#64748B]">Active filters:</span>
          {query.q && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#EFF6FF] text-xs font-semibold text-[#1E40AF]">
              Search: {query.q}
            </span>
          )}
          {query.category && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#EFF6FF] text-xs font-semibold text-[#1E40AF]">
              Category: {query.category}
            </span>
          )}
          {query.emotion && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#EFF6FF] text-xs font-semibold text-[#1E40AF]">
              Emotion: {query.emotion}
            </span>
          )}
          {query.tag && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#EFF6FF] text-xs font-semibold text-[#1E40AF]">
              Tag: {query.tag}
            </span>
          )}
          <Link 
            href="/library" 
            className="text-xs text-[#64748B] hover:text-[#3B82F6] underline ml-2"
          >
            Clear all
          </Link>
        </div>
      )}

      {/* Error State */}
      {unavailable ? (
        <div className="text-center py-16">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#FEE2E2] mb-4">
            <TrendingUp className="h-8 w-8 text-[#DC2626]" />
          </div>
          <h3 className="text-xl font-bold text-[#0F172A] mb-2">Database Unavailable</h3>
          <p className="text-sm text-[#64748B] max-w-md mx-auto">
            The catalog database is not ready. Please try again in a few moments.
          </p>
        </div>
      ) : items.length === 0 ? (
        // Empty State
        <div className="text-center py-16">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#EFF6FF] mb-4">
            <Search className="h-8 w-8 text-[#3B82F6]" />
          </div>
          <h3 className="text-xl font-bold text-[#0F172A] mb-2">No Clips Found</h3>
          <p className="text-sm text-[#64748B] max-w-md mx-auto mb-6">
            {query.q || query.category || query.emotion || query.tag 
              ? "Try adjusting your search filters or browse all clips."
              : "No clips are published yet. Check back soon!"}
          </p>
          {(query.q || query.category || query.emotion || query.tag) && (
            <Link 
              href="/library" 
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#1E293B] text-white text-sm font-semibold hover:bg-[#0F172A] transition-all"
            >
              View All Clips
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      ) : (
        <>
          {/* Results Count */}
          <div className="mb-6 flex items-center justify-between">
            <p className="text-sm text-[#64748B]">
              Showing <span className="font-semibold text-[#0F172A]">{items.length}</span> clips
            </p>
          </div>

          {/* Clip Grid */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((item) => {
              // Determine access using EntitlementService
              let available = admin; // Admins always have access
              
              if (!available && entitlementCheck) {
                if (item.pool === "launch") {
                  // Launch library requires Lifetime or Legacy library access
                  available = entitlementCheck.hasLifetime || entitlementCheck.legacyLibrary;
                } else if (item.pool === "subscriber") {
                  // Subscriber library requires Lifetime or Monthly access
                  available = entitlementCheck.hasLifetime || entitlementCheck.hasMonthly;
                } else if (item.pool === "batch" && item.batchIds.length > 0) {
                  // Batch content requires specific content pack
                  available = item.batchIds.some((batchId) => 
                    entitlementCheck.contentPacks.some((pack) => pack.batchId === batchId)
                  );
                }
              }
              
              const accessInfo = available
                ? { label: "Edit in Studio", icon: CheckCircle2, color: "text-[#10B981]", locked: false }
                : item.pool === "launch"
                  ? { label: "Lifetime Plan Required", icon: Lock, color: "text-[#F59E0B]", locked: true }
                  : item.pool === "subscriber"
                    ? { label: "Monthly Plan Required", icon: Lock, color: "text-[#F59E0B]", locked: true }
                    : item.pool === "batch"
                      ? { label: "Content Pack Required", icon: Lock, color: "text-[#F59E0B]", locked: true }
                      : { label: "Not Available Yet", icon: Lock, color: "text-[#64748B]", locked: true };

              return (
                <article key={item.id} className="group">
                  <Link 
                    href={`/library/${item.id}`}
                    className="block overflow-hidden rounded-2xl border-2 border-[#E5EDF4] bg-white transition-all duration-300 hover:border-[#3B82F6] hover:shadow-xl"
                  >
                    {/* Video Thumbnail */}
                    <div className="aspect-[9/16] bg-gradient-to-br from-[#1E293B] to-[#334155] relative overflow-hidden">
                      {/* Play Overlay */}
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
                          <Play className="h-8 w-8 text-white ml-1" />
                        </div>
                      </div>
                      
                      {/* Lock Badge (if locked) */}
                      {accessInfo.locked && (
                        <div className="absolute top-3 right-3 w-10 h-10 rounded-full bg-black/60 backdrop-blur flex items-center justify-center">
                          <Lock className="h-5 w-5 text-white" />
                        </div>
                      )}
                    </div>

                    {/* Clip Info */}
                    <div className="p-4">
                      <h3 className="font-bold text-[#0F172A] text-sm line-clamp-2 mb-2 group-hover:text-[#3B82F6] transition-colors">
                        {item.title}
                      </h3>
                      
                      {/* Category & Emotion */}
                      <p className="text-xs text-[#64748B] mb-3">
                        {item.category?.name ?? "Uncategorized"}
                        {item.emotion && (
                          <span className="text-[#3B82F6]"> · {item.emotion.name}</span>
                        )}
                      </p>

                      {/* Access Status */}
                      <div className={`flex items-center gap-2 text-xs font-semibold ${accessInfo.color}`}>
                        <accessInfo.icon className="h-4 w-4" />
                        {accessInfo.label}
                      </div>
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>

          {/* Pagination */}
          {nextCursor && (
            <div className="mt-12 text-center">
              <Link 
                href={`/library?${nextParams.toString()}`}
                className="inline-flex items-center gap-2 px-8 py-4 rounded-xl border-2 border-[#E5EDF4] bg-white text-[#0F172A] font-semibold hover:border-[#3B82F6] hover:bg-[#F8FAFB] transition-all"
              >
                Load More Clips
                <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          )}
        </>
      )}
    </>
  );
}
