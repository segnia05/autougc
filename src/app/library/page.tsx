import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { LibraryBrowser } from "@/components/library/LibraryBrowser";
import { getAuthContext } from "@/lib/auth/getAuthContext";
import { listPublicCatalog } from "@/lib/library/listPublicCatalog";
import { prisma } from "@/db/client";
import { publicCatalogWhere } from "@/lib/library/catalogPolicy";
import { pageMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/marketing/breadcrumbs";
import { buildBreadcrumbJsonLd } from "@/lib/seo/schema";
import { absoluteUrl } from "@/lib/seo/site";

async function publishedCount(now: Date) {
  return prisma.reactionAsset.count({ where: publicCatalogWhere(now) }).catch(() => 0);
}

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const count = await publishedCount(new Date());
  return pageMetadata({
    title: "Reaction Clips for Your SaaS — Tikreels",
    description: "Browse reaction clips for a SaaS, website, or app. Lifetime opens the launch library. Monthly opens new clips while active.",
    path: "/library",
    index: count > 0,
  });
}

export default function LibraryPage() {
  return (
    <Suspense fallback={<p className="px-6 py-16 text-sm">Loading the library.</p>}>
      <LibraryGate />
    </Suspense>
  );
}

async function LibraryGate() {
  await connection();
  const now = new Date();
  const authContext = await getAuthContext().catch(() => null);
  if (authContext) return <LibraryBrowser />;

  const catalog = await listPublicCatalog({ limit: 48, cursor: null, q: "", category: null, emotion: null, tag: null }, now).catch(() => ({ items: [], nextCursor: null }));
  return (
    <div className="min-h-screen bg-[#0B0C0E] text-[#F5F6F7]">
      <SiteHeader />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd([
        { name: "Home", url: absoluteUrl("/") },
        { name: "Library", url: absoluteUrl("/library") },
      ])) }} />
      <main className="mx-auto w-full max-w-6xl px-6 py-16">
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { label: "Library" }]} />
        <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#E7B66F]">Library</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">Reaction clips for your SaaS.</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-[#A4A9B1]">
          These clips are for marketing a SaaS, a website, or an app. Lifetime opens the launch library. Monthly opens the subscriber library while the plan is active. A release pack opens that batch only. You post the finished video. Playback of the source clip stays behind the plan that includes it.
        </p>
        {catalog.items.length === 0 ? (
          <p className="mt-10 rounded-[16px] border border-[#272B31] bg-[#171A1E] p-8 text-sm text-[#A4A9B1]">Clips show up here after they are published.</p>
        ) : (
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {catalog.items.map((clip) => {
              const access = clip.pool === "launch"
                ? "Opens with Lifetime"
                : clip.pool === "subscriber"
                  ? "Opens with Monthly"
                  : clip.pool === "batch"
                    ? clip.batchTitle || "Opens with a release pack"
                    : "Not in a plan yet";
              return (
                <li key={clip.id}>
                  <Link href={`/library/${clip.id}`} className="block h-full rounded-[16px] border border-[#272B31] bg-[#171A1E] p-5 hover:border-[#E7B66F]">
                    <h2 className="text-lg font-semibold">{clip.title}</h2>
                    {clip.creatorName ? <p className="mt-2 text-sm text-[#F5F6F7]">{clip.creatorName}</p> : null}
                    <p className="mt-3 text-sm text-[#A4A9B1]">{Math.round(clip.durationMs / 1000)}s · {access}</p>
                    {clip.fresh ? <p className="mt-2 text-sm text-[#E7B66F]">New this week</p> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link href="/sign-in" className="inline-flex h-12 items-center justify-center rounded-full bg-[#E7B66F] px-6 text-sm font-semibold text-[#1A1408]">Sign in</Link>
          <Link href="/pricing" className="inline-flex h-12 items-center justify-center rounded-full border border-[#272B31] px-6 text-sm font-medium">See pricing</Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
