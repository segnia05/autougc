import type { Metadata } from "next";
import { absoluteUrl, siteOrigin } from "@/lib/seo/site";

export function pageMetadata(input: {
  title: string;
  description: string;
  path: string;
  index?: boolean;
}): Metadata {
  const index = input.index !== false;
  const url = absoluteUrl(input.path);
  return {
    metadataBase: new URL(siteOrigin()),
    title: input.title,
    description: input.description,
    alternates: { canonical: url },
    robots: index ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      title: input.title,
      description: input.description,
      url,
      siteName: "Tikreels",
      type: "website",
      locale: "en_US",
    },
    twitter: {
      card: "summary",
      title: input.title,
      description: input.description,
    },
  };
}
