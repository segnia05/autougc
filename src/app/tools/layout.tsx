import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Tikreels reaction videos, not these tools",
  description: "These old utilities are not the Tikreels product. Post reaction videos for a SaaS or app from the library.",
  path: "/tools",
  index: false,
});

export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
