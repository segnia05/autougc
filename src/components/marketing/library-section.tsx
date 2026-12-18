import Link from "next/link";
import { ReactionSeat } from "@/components/marketing/reaction-seat";
import { designFaces } from "@/lib/marketing/designFaces";
import type { HomepageClip } from "@/lib/marketing/homepageClips";

export function LibrarySection({ clips }: { clips: HomepageClip[] }) {
  return (
    <section className="border-y border-[#272B31] bg-[#0E1013]">
      <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 py-20 md:px-7 lg:grid-cols-[0.78fr_1.22fr] lg:px-10 xl:px-14">
        <div>
          <p className="inline-flex items-center gap-2 text-[13px] font-medium text-[#E7B66F]">▣ Explore the Library</p>
          <h2 className="mt-4 text-[36px] font-semibold leading-[1.08] tracking-tight text-white sm:text-[44px]">The reactions. You post them.</h2>
          <p className="mt-4 text-[16px] leading-7 text-[#A4A9B1]">Pick a clip, put the offer for your product on it, then post the video.</p>
          <Link href="/library" className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-[#111316]">Browse Library <span aria-hidden="true">→</span></Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {designFaces.row.map((image, index) => {
            const clip = clips[index];
            return (
              <Link key={image} href={clip ? `/library/${clip.id}` : "/library"} className="block">
                <ReactionSeat
                  image={clip?.posterUrl || image}
                  videoUrl={clip?.videoUrl}
                  title={clip?.title ?? "Reaction"}
                  play="small"
                  className="aspect-[9/16] rounded-[16px] border border-white/10"
                />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
