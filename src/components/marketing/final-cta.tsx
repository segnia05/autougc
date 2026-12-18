import Link from "next/link";

export function FinalCta() {
  return (
    <section className="px-5 pb-20 md:px-7 lg:px-10 xl:px-14">
      <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-6 rounded-[16px] border border-[#272B31] bg-[#171A1E] px-6 py-8 md:flex-row md:items-center md:px-10">
        <div>
          <h2 className="text-[28px] font-semibold tracking-tight text-[#F5F6F7] sm:text-[34px]">Your hook is ready to post.</h2>
          <p className="mt-2 max-w-lg text-sm leading-6 text-[#A4A9B1]">Pick a clip. Add the offer for your SaaS or app. Export it and post it.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/library" className="inline-flex h-12 items-center justify-center rounded-full bg-[#E7B66F] px-5 text-sm font-semibold text-[#1A1408]">Explore the Library</Link>
          <Link href="/sign-up" className="inline-flex h-12 items-center justify-center rounded-full border border-[#3A4048] px-5 text-sm font-medium text-[#F5F6F7]">Get Started</Link>
        </div>
      </div>
    </section>
  );
}
