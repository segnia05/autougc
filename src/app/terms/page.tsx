import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Tikreels Terms of Service",
  description: "Rules for using reaction clips to market a SaaS or app, including the weekly limit and refunds.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#0B0C0E] text-[#F5F6F7]">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 pt-16 pb-24 w-full">
        <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#E7B66F]">Terms</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">Terms of service.</h1>
        <p className="mt-3 text-sm text-[#A4A9B1]">Last updated December 18, 2026.</p>

        <div className="mt-10 space-y-8 rounded-[16px] border border-[#272B31] bg-[#171A1E] p-8 text-sm leading-7 text-[#A4A9B1]">
          <section>
            <h2 className="text-base font-semibold text-[#F5F6F7]">The service</h2>
            <p className="mt-2">Tikreels gives people marketing a SaaS, a website, or an app a library of reaction clips and a Studio for the words on the clip. You export a vertical video and post it. Tikreels does not add a voice track.</p>
          </section>
          <section>
            <h2 className="text-base font-semibold text-[#F5F6F7]">Plans</h2>
            <p className="mt-2">Lifetime is $149.99 once and opens the launch library as clips are published, with 50 exports or publishes a week. Monthly is $50 and opens the subscriber library while the plan is active, with 100 a week. If both are active, the allowance is 100. A $30 release pack is for Lifetime customers, unlocks that release only, and does not add weekly uses.</p>
          </section>
          <section>
            <h2 className="text-base font-semibold text-[#F5F6F7]">Allowance</h2>
            <p className="mt-2">Browsing, previewing, editing, and saving do not use the allowance. An export uses one. Publishing that same finished file does not use a second. A failed render or publish returns the use. The week resets Monday at 00:00 UTC. Opening checkout does not grant a plan. A plan is granted only after a verified payment event.</p>
          </section>
          <section>
            <h2 className="text-base font-semibold text-[#F5F6F7]">Refunds</h2>
            <p className="mt-2">A refund ends future access to the library. Videos you already exported, and allowance uses already committed, stay as they are.</p>
          </section>
          <section>
            <h2 className="text-base font-semibold text-[#F5F6F7]">Posting</h2>
            <p className="mt-2">You can download the MP4. Scheduling inside Tikreels works for a connected TikTok or Instagram account when that connection is configured and the file has a public URL. YouTube posting from Tikreels is not available.</p>
          </section>
          <section>
            <h2 className="text-base font-semibold text-[#F5F6F7]">Your content</h2>
            <p className="mt-2">You are responsible for the words you place on a clip and for the accounts you connect. Do not use Tikreels for unlawful, misleading, or abusive content.</p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
