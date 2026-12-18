import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Tikreels reaction videos, not these templates",
  description: "These old template pages are not the Tikreels library. SaaS marketing videos are on the homepage.",
  path: "/templates",
  index: false,
});

export default function TemplatesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
