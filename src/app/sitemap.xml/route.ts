import { NextResponse, connection } from "next/server";
import { absoluteUrl } from "@/lib/seo/site";
import { prisma } from "@/db/client";
import { publicCatalogWhere } from "@/lib/library/catalogPolicy";

const staticPaths = ["/", "/pricing", "/contact", "/terms", "/privacy", "/cookies", "/guides/text-on-a-reaction-clip"];

export async function GET() {
  await connection();
  const now = new Date();
  let clipIds: string[] = [];
  try {
    const rows = await prisma.reactionAsset.findMany({
      where: publicCatalogWhere(now),
      select: { id: true },
      orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
      take: 200,
    });
    clipIds = rows.map((row) => row.id);
  } catch {
    clipIds = [];
  }

  const paths = clipIds.length > 0 ? [...staticPaths, "/library", ...clipIds.map((id) => `/library/${id}`)] : staticPaths;
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths
  .map(
    (path) => `  <url>
    <loc>${absoluteUrl(path)}</loc>
  </url>`
  )
  .join("\n")}
</urlset>`;

  return new NextResponse(sitemapXml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
