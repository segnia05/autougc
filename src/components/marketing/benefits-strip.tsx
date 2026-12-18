const items = [
  { title: "Reaction clip library", body: "Clips for marketing a SaaS, a website, or an app. Your plan decides which ones open." },
  { title: "SaaS offer in Studio", body: "Type the offer, place it on the clip, and set when it appears. There is no voice track." },
  { title: "Export the marketing MP4", body: "The render finishes as a file you can download and post." },
  { title: "Post the video", body: "Publish it yourself, or schedule TikTok or Instagram when that account is connected." },
];

export function BenefitsStrip() {
  return (
    <section className="border-y border-[#272B31] bg-[#0E1013]">
      <div className="mx-auto grid max-w-[1440px] gap-6 px-5 py-7 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:px-10 xl:px-14">
        {items.map((item, index) => (
          <div key={item.title} className={`lg:px-6 ${index > 0 ? "lg:border-l lg:border-[#272B31]" : ""}`}>
            <h2 className="text-[14px] font-semibold text-white">{item.title}</h2>
            <p className="mt-1 text-[13px] leading-5 text-[#A4A9B1]">{item.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
