import { faqItems } from "@/lib/marketing/faq";

export function FaqSection() {
  return (
    <section id="faq" className="mx-auto max-w-[860px] px-5 py-20 md:px-7">
      <h2 className="text-[34px] font-semibold tracking-tight text-[#F5F6F7] sm:text-[40px]">Before you buy.</h2>
      <div className="mt-8 border-t border-[#272B31]">
        {faqItems.map((item, index) => (
          <details key={item.question} open={index === 0} className="border-b border-[#272B31]">
            <summary className="cursor-pointer list-none py-4 text-[15px] font-medium text-[#F5F6F7] [&::-webkit-details-marker]:hidden">
              {item.question}
            </summary>
            <p className="pb-4 text-sm leading-6 text-[#A4A9B1]">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
