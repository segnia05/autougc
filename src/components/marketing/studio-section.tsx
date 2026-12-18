import Link from "next/link";
import { ReactionSeat } from "@/components/marketing/reaction-seat";
import { designFaces } from "@/lib/marketing/designFaces";
import type { HomepageClip } from "@/lib/marketing/homepageClips";

const controls = ["Add custom text", "Choose a font", "Adjust size and color", "Position the line", "Preview the clip", "Export the video"];

export function StudioSection({ clip }: { clip?: HomepageClip }) {
  return (
    <section id="studio" className="mx-auto grid max-w-[1440px] items-center gap-12 px-5 py-20 md:px-7 lg:grid-cols-[1.15fr_0.85fr] lg:px-10 lg:py-24 xl:px-14">
      <div className="rounded-[22px] border border-[#2A2F36] bg-[#14171B] p-3 shadow-[0_24px_50px_rgba(0,0,0,0.28)]">
        <div className="grid gap-3 lg:grid-cols-[150px_1fr_190px]">
          <aside className="rounded-[16px] bg-[#101216] p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-white">
              <span className="grid h-6 w-6 place-items-center rounded-md bg-[#E7B66F] text-[#1A1408]">
                <svg className="ml-0.5 h-3 w-3" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
              </span>
              Tikreels
            </p>
            <p className="mt-6 rounded-lg bg-[#1D2126] px-3 py-2 text-[13px] text-[#E7B66F]">Studio</p>
            <p className="mt-2 px-3 py-2 text-[13px] text-[#8B939E]">Library</p>
          </aside>
          <div className="flex items-center justify-center rounded-[16px] bg-[#0B0C0E] py-6">
            <div className="relative h-[300px] w-[176px] overflow-hidden rounded-[16px]">
              <ReactionSeat image={clip?.posterUrl || designFaces.studio} videoUrl={clip?.videoUrl} title={clip?.title ?? "Studio preview"} play="none" className="h-full w-full" />
              <p className="pointer-events-none absolute bottom-8 left-1/2 w-[84%] -translate-x-1/2 rounded-md bg-[#E7B66F] px-2 py-1 text-center text-[13px] font-bold text-[#1A1408]">This is crazy!</p>
            </div>
          </div>
          <aside className="rounded-[16px] bg-[#101216] p-4">
            <p className="text-xs text-[#A4A9B1]">Text Style</p>
            <p className="mt-3 flex items-center justify-between rounded-lg border border-[#2A2F36] px-3 py-2 text-sm text-white">Sans <span className="text-[#747B85]">▾</span></p>
            <div className="mt-4 flex gap-2">
              {["#F5F6F7", "#E7B66F", "#7EB6FF", "#E27676", "#62B58A"].map((color) => (
                <span key={color} className="h-5 w-5 rounded-full border border-white/10" style={{ background: color }} />
              ))}
            </div>
            <div className="mt-4 h-1.5 rounded-full bg-[#2A2F36]"><div className="h-full w-2/3 rounded-full bg-[#E7B66F]" /></div>
            <p className="mt-8 rounded-full bg-[#E7B66F] py-2.5 text-center text-sm font-semibold text-[#1A1408]">Export Video</p>
          </aside>
        </div>
      </div>
      <div>
        <p className="inline-flex items-center gap-2 text-[13px] font-medium text-[#E7B66F]"><span>✦</span> Powerful Studio</p>
        <h2 className="mt-4 text-[36px] font-semibold leading-[1.08] tracking-tight text-white sm:text-[44px]">Your offer goes on the clip.</h2>
        <p className="mt-4 text-[16px] leading-7 text-[#A4A9B1]">Write the line for your SaaS or app, place it on the clip, and export a video you can post.</p>
        <ul className="mt-6 space-y-2.5 text-sm text-white">
          {controls.map((item) => <li key={item} className="flex gap-2"><span className="text-[#E7B66F]">✓</span>{item}</li>)}
        </ul>
        <Link href="/studio" className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-[#E7B66F] px-6 text-sm font-semibold text-[#1A1408] hover:bg-[#F0C98F]">Try Studio <span aria-hidden="true">→</span></Link>
        <Link href="/guides/text-on-a-reaction-clip" className="mt-4 block text-sm font-medium text-[#E7B66F] hover:text-[#F0C98F]">How the text controls work</Link>
      </div>
    </section>
  );
}
