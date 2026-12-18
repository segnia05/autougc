import Link from "next/link";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { pageMetadata } from "@/lib/seo/metadata";
import { absoluteUrl } from "@/lib/seo/site";
import { Breadcrumbs } from "@/components/marketing/breadcrumbs";
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from "@/lib/seo/schema";

const steps = [
  {
    title: "Open a clip your plan includes",
    body: "In Studio, use Choose clip. The list is published reaction clips. A clip outside the current plan is marked and cannot be edited. Lifetime opens the launch library. Monthly opens the subscriber library while the plan is active. A release pack opens that batch only.",
  },
  {
    title: "Write the line",
    body: "The field is Text on the video. Type the words that should appear on the picture. You can paste a page address and ask Studio to draft a line. If that page cannot be read, type the line yourself. The draft is text you can change. Studio does not speak it.",
  },
  {
    title: "Move it on the preview",
    body: "Drag the words on the live preview. The preview is the vertical frame you will export.",
  },
  {
    title: "Set the look",
    body: "Size runs from 24 to 160. Fonts are Sans, Serif, Mono, and Display. Weight is regular, semibold, or bold. Alignment is left, center, or right. You can set the text color, a background color, or no background, plus italic, a shadow, and the shadow color.",
  },
  {
    title: "Set when the line is on screen",
    body: "Add layer creates another line. Duplicate and Delete are on the selected layer. Starts and Ends set the moment it appears and the moment it leaves, in seconds. Motion is None, Fade, Pop, or Slide up.",
  },
  {
    title: "Add a caption only if you want a second text line",
    body: "Captions are another text layer with their own start and end. They are words on the picture. They are not a voice track and not an automatic transcript.",
  },
  {
    title: "Export the MP4",
    body: "Export video queues a render. When it finishes, the file can be downloaded. The finished file has no narration. One finished export uses one weekly allowance. Publishing that same file does not use a second. A failed render returns the use. The week resets Monday at 00:00 UTC.",
  },
];

const questions = [
  {
    question: "Does Studio speak the line?",
    answer: "No. The words stay text on the clip. The export has no narration.",
  },
  {
    question: "Does editing use the weekly allowance?",
    answer: "No. Browsing, previewing, editing, and saving do not. A finished export does.",
  },
  {
    question: "Can Tikreels post the file to YouTube?",
    answer: "No. You can download the MP4. Scheduling inside Tikreels is for a connected TikTok or Instagram account when that connection is available.",
  },
];

const howTo = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "Add a SaaS offer to a reaction video",
  description: "Use Tikreels Studio to put the offer for a SaaS, website, or app on a reaction clip, then export an MP4 you can post.",
  url: absoluteUrl("/guides/text-on-a-reaction-clip"),
  step: steps.map((step, index) => ({
    "@type": "HowToStep",
    position: index + 1,
    name: step.title,
    text: step.body,
  })),
};

export const metadata = pageMetadata({
  title: "Add Your Offer to a Reaction — Tikreels",
  description: "Put your SaaS or app offer on a reaction clip, then export an MP4. Studio adds text only. It does not add a voice.",
  path: "/guides/text-on-a-reaction-clip",
});

export default function TextOnAReactionClipPage() {
  return (
    <div className="min-h-screen bg-[#0B0C0E] text-[#F5F6F7]">
      <SiteHeader />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howTo) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildFaqJsonLd([...questions])) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd([
        { name: "Home", url: absoluteUrl("/") },
        { name: "Put your line on a reaction clip", url: absoluteUrl("/guides/text-on-a-reaction-clip") },
      ])) }} />
      <main className="mx-auto w-full max-w-3xl px-6 py-16">
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { label: "Add a SaaS offer" }]} />
        <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#E7B66F]">Studio</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">Add your offer to a reaction.</h1>
        <p className="mt-4 text-sm leading-7 text-[#A4A9B1]">
          For marketing a SaaS, a website, or an app. Studio places your offer on a clip from the library and exports a vertical MP4 you can post. This is not a face recording, and it does not add a voice.
        </p>
        <ol className="mt-10 space-y-6">
          {steps.map((step, index) => (
            <li key={step.title} className="rounded-[16px] border border-[#272B31] bg-[#171A1E] p-6">
              <h2 className="text-lg font-semibold">
                <span className="mr-2 text-[#E7B66F]">{index + 1}.</span>
                {step.title}
              </h2>
              <p className="mt-3 text-sm leading-7 text-[#A4A9B1]">{step.body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link href="/studio" className="inline-flex h-12 items-center justify-center rounded-full bg-[#E7B66F] px-6 text-sm font-semibold text-[#1A1408]">Open Studio</Link>
          <Link href="/pricing" className="inline-flex h-12 items-center justify-center rounded-full border border-[#272B31] px-6 text-sm font-medium">See pricing</Link>
        </div>
        <section className="mt-14">
          <h2 className="text-2xl font-semibold">Questions</h2>
          <div className="mt-4 border-t border-[#272B31]">
            {questions.map((item) => (
              <details key={item.question} className="border-b border-[#272B31] py-4">
                <summary className="cursor-pointer text-[15px] font-medium">{item.question}</summary>
                <p className="mt-3 text-sm leading-7 text-[#A4A9B1]">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
        <p className="mt-10 text-sm text-[#A4A9B1]">
          What a published clip allows is on the <Link href="/terms" className="text-[#E7B66F]">terms</Link>. The original catalog file is not a raw download.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
