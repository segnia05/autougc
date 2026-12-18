import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Contact Tikreels About a Plan",
  description: "Ask about a plan, a reaction clip, Studio, or posting a video for your SaaS, website, or app.",
  path: "/contact",
});

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
