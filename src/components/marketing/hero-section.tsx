import Link from "next/link";
import { ReactionSeat } from "@/components/marketing/reaction-seat";
import { designFaces } from "@/lib/marketing/designFaces";
import type { HomepageClip } from "@/lib/marketing/homepageClips";

const seats = [
  { key: "topLeft", image: designFaces.topLeft, className: "left-[6%] top-[8%] z-10 h-[168px] w-[124px] -rotate-[8deg]" },
  { key: "bottomLeft", image: designFaces.bottomLeft, className: "bottom-[10%] left-[2%] z-10 h-[150px] w-[124px] -rotate-[6deg]" },
  { key: "topRight", image: designFaces.topRight, className: "right-[4%] top-[6%] z-10 h-[168px] w-[124px] rotate-[8deg]" },
  { key: "bottomRight", image: designFaces.bottomRight, className: "bottom-[8%] right-[0%] z-10 h-[156px] w-[124px] rotate-[7deg]" },
];

export function HeroSection({ clips }: { clips: HomepageClip[] }) {
  const center = clips[0];
  const around = clips.slice(1, 5);
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute -right-10 top-8 h-[560px] w-[58%] rounded-full bg-[radial-gradient(circle_at_40%_40%,rgba(231,182,111,0.14),transparent_62%)]" />
      <div className="relative mx-auto grid max-w-[1440px] items-center gap-8 px-5 py-14 md:px-7 lg:grid-cols-[0.9fr_1.1fr] lg:px-10 lg:py-[72px] xl:px-14">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-[#3A3328] bg-[#17140F] px-3 py-1.5 text-[12px] font-medium text-[#E7B66F]">
            <span className="grid h-4 w-4 place-items-center rounded-sm bg-[#E7B66F] text-[#1A1408]">
              <svg className="ml-px h-2.5 w-2.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
            </span>
            For SaaS, websites, and apps
          </p>
          <h1 className="mt-6 max-w-[680px] text-[42px] font-semibold leading-[1.02] tracking-[-0.035em] text-white sm:text-[56px] lg:text-[62px]">
            Reaction videos to scale your SaaS to $20k a month
          </h1>
          <p className="mt-5 max-w-[460px] text-[16px] leading-7 text-[#B7BDC6]">
            Put your offer on a clip. Export the MP4. Post it.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/library" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#E7B66F] px-6 text-sm font-semibold text-[#1A1408] hover:bg-[#F0C98F]">
              Explore the Library <span aria-hidden="true">→</span>
            </Link>
            <Link href="/#studio" className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#3A4048] bg-[#171A1E] px-6 text-sm font-medium text-white hover:bg-[#1D2126]">
              <span className="grid h-5 w-5 place-items-center rounded-full bg-white/10">
                <svg className="ml-0.5 h-2.5 w-2.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
              </span>
              Watch Demo
            </Link>
          </div>
          <div className="mt-8 flex items-center gap-3">
            <div className="flex -space-x-2">
              {designFaces.avatars.map((src) => (
                <img key={src} src={src} alt="" className="h-8 w-8 rounded-full border-2 border-[#0B0C0E] object-cover" />
              ))}
            </div>
            <p className="text-sm text-[#A4A9B1]">You get the videos. You post them.</p>
          </div>
        </div>

        <div className="relative mx-auto h-[520px] w-full max-w-[680px]">
          {seats.map((seat, index) => {
            const clip = around[index];
            return (
              <ReactionSeat
                key={seat.key}
                image={clip?.posterUrl || seat.image}
                videoUrl={clip?.videoUrl}
                title={clip?.title ?? "Reaction"}
                play="small"
                className={`absolute rounded-[20px] border border-white/10 shadow-[0_18px_40px_rgba(0,0,0,0.5)] ${seat.className}`}
              />
            );
          })}
          <ReactionSeat
            image={center?.posterUrl || designFaces.center}
            videoUrl={center?.videoUrl}
            title={center?.title ?? "Reaction"}
            play="large"
            priority
            className="absolute left-1/2 top-1/2 z-20 h-[340px] w-[230px] -translate-x-1/2 -translate-y-[46%] rounded-[24px] border border-white/15 shadow-[0_30px_70px_rgba(0,0,0,0.55)]"
          />
        </div>
      </div>
    </section>
  );
}
