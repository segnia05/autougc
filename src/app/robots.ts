import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/pricing", "/library", "/templates", "/tools", "/blog", "/brands", "/contact", "/privacy", "/terms", "/cookies", "/retention"],
        disallow: [
          "/api/",
          "/dashboard",
          "/studio",
          "/campaigns",
          "/brand",
          "/analytics",
          "/onboarding",
          "/settings",
          "/sign-in",
          "/sign-up",
          "/sso-callback",
          "/radar",
          "/admin",
        ],
      },
    ],
    sitemap: "https://autougc.ai/sitemap.xml",
    host: "https://autougc.ai",
  };
}
