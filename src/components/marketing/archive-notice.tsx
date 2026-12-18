import Link from "next/link";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";

export function ArchiveNotice() {
  return (
    <div className="flex min-h-screen flex-col bg-[#0B0C0E] text-[#F5F6F7]">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6 py-20">
        <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#E7B66F]">Tikreels</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">Reaction videos for SaaS marketing</h1>
        <p className="mt-4 text-sm leading-7 text-[#A4A9B1]">
          This address is not part of the product. Tikreels is where a SaaS, website, or app builder picks a reaction clip, adds an offer, and posts the video.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/" className="inline-flex h-12 items-center justify-center rounded-full bg-[#E7B66F] px-6 text-sm font-semibold text-[#1A1408]">Go to Tikreels</Link>
          <Link href="/pricing" className="inline-flex h-12 items-center justify-center rounded-full border border-[#272B31] px-6 text-sm font-medium">See plans</Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
