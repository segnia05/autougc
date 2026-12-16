import { NextResponse } from "next/server";
import { TEMPLATES_CATALOG } from "@/lib/seo/templatesData";

export async function GET() {
  const baseUrl = "https://autougc.ai";

  const tools = [
    "tiktok-hook-generator",
    "instagram-reels-script-generator",
    "ugc-video-cost-calculator",
  ];

  const staticUrls = [
    { loc: `${baseUrl}/`, priority: "1.0", changefreq: "weekly" },
    { loc: `${baseUrl}/pricing`, priority: "0.9", changefreq: "weekly" },
    { loc: `${baseUrl}/library`, priority: "0.8", changefreq: "daily" },
    { loc: `${baseUrl}/templates`, priority: "0.8", changefreq: "weekly" },
    { loc: `${baseUrl}/tools`, priority: "0.8", changefreq: "weekly" },
    { loc: `${baseUrl}/blog`, priority: "0.6", changefreq: "weekly" },
    { loc: `${baseUrl}/brands`, priority: "0.6", changefreq: "monthly" },
    { loc: `${baseUrl}/contact`, priority: "0.4", changefreq: "yearly" },
    { loc: `${baseUrl}/privacy`, priority: "0.2", changefreq: "yearly" },
    { loc: `${baseUrl}/terms`, priority: "0.2", changefreq: "yearly" },
    { loc: `${baseUrl}/cookies`, priority: "0.2", changefreq: "yearly" },
  ];

  const templateUrls = Object.keys(TEMPLATES_CATALOG).map((slug) => ({
    loc: `${baseUrl}/templates/${slug}`,
    priority: "0.8",
    changefreq: "weekly",
  }));

  const toolUrls = tools.map((slug) => ({
    loc: `${baseUrl}/tools/${slug}`,
    priority: "0.8",
    changefreq: "weekly",
  }));

  const allUrls = [...staticUrls, ...templateUrls, ...toolUrls];

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (item) => `  <url>
    <loc>${item.loc}</loc>
    <changefreq>${item.changefreq}</changefreq>
    <priority>${item.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

  return new NextResponse(sitemapXml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=86400, s-maxage=86400, stale-while-revalidate=43200",
    },
  });
}
