import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Tikreels library, not this archive",
  description: "These old notes are not the Tikreels product. Reaction videos for SaaS marketing are on the homepage.",
  path: "/blog",
  index: false,
});

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return children;
}
