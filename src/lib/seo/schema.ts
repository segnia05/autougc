export interface FaqItem {
  question: string;
  answer: string;
}

export interface VideoMetadata {
  name: string;
  description: string;
  thumbnailUrl: string;
  uploadDate: string;
  contentUrl?: string;
  duration?: string; // ISO 8601 e.g. "PT15S"
}

export function buildHomepageJsonLd(origin: string, faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "Tikreels",
        url: origin,
      },
      {
        "@type": "WebSite",
        name: "Tikreels",
        url: origin,
        description: "Marketing videos for SaaS, website, and app builders working toward $20k in monthly revenue.",
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      },
    ],
  };
}

export function buildPricingJsonLd(origin: string) {
  const url = `${origin}/pricing`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Offer", name: "Lifetime", price: "149.99", priceCurrency: "USD", url, description: "One-time access to the launch library, Studio, and 50 exports or publishes a week." },
      { "@type": "Offer", name: "Monthly", price: "50.00", priceCurrency: "USD", url, description: "Subscriber library and new releases while the plan is active, with 100 exports or publishes a week." },
      { "@type": "Offer", name: "Release pack", price: "30.00", priceCurrency: "USD", url, description: "Unlocks one named release for Lifetime customers. Does not add weekly allowance." },
    ],
  };
}

export function buildFaqJsonLd(faqs: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };
}

export function buildVideoObjectJsonLd(video: VideoMetadata) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: video.name,
    description: video.description,
    thumbnailUrl: [video.thumbnailUrl],
    uploadDate: video.uploadDate,
    duration: video.duration || "PT15S",
    contentUrl: video.contentUrl,
    embedUrl: video.contentUrl,
  };
}

export function buildBreadcrumbJsonLd(
  items: { name: string; url: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
