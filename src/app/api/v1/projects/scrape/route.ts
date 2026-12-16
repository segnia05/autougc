import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { scrapeUrl } from "@/lib/scraper/extractor";
import { analyzeBrandIntelligence } from "@/lib/ai/brandAnalyzer";
import { checkRateLimit, getClientIdentifier, createRateLimitResponse } from "@/lib/security/rateLimit";
import { validateCsrfOrigin } from "@/lib/security/csrf";
import { datadog } from "@/lib/observability/datadog";
import { posthog } from "@/lib/observability/posthog";
import { sentry } from "@/lib/observability/sentry";
import { logger } from "@/lib/observability/logger";

const ScrapeRequestSchema = z.object({
  url: z.string().url("A valid URL is required (e.g. https://yourbrand.com)"),
  organizationId: z.string().min(1).optional(),
  purpose: z.enum(["overlay", "full"]).optional(),
});

export async function POST(request: NextRequest) {
  const startTime = Date.now();
  const requestId = `req_${Math.random().toString(36).substring(2, 10)}`;

  // 1. CSRF Protection
  const csrf = validateCsrfOrigin(request);
  if (!csrf.isValid) {
    datadog.increment("scrape.csrf_blocked", 1);
    return NextResponse.json({ success: false, error: { code: "CSRF_ERROR", message: csrf.error } }, { status: 403 });
  }

  // 2. Sliding-Window Rate Limiting (15 requests/minute per client IP)
  const clientIdentifier = getClientIdentifier(request);
  const rateLimit = checkRateLimit(clientIdentifier, { limit: 15, windowSeconds: 60 });
  if (!rateLimit.success) {
    datadog.increment("scrape.rate_limited", 1);
    return createRateLimitResponse(rateLimit);
  }

  try {
    const rawBody = await request.json().catch(() => null);
    const parsed = ScrapeRequestSchema.safeParse(rawBody);

    if (!parsed.success) {
      datadog.increment("scrape.validation_error", 1);
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid scrape request payload",
            details: parsed.error.format(),
          },
        },
        { status: 400 }
      );
    }

    const { url, purpose } = parsed.data;
    const overlayOnly = purpose === "overlay";
    const scrapedData = await scrapeUrl(url, { brief: overlayOnly });

    const intelligence = overlayOnly
      ? null
      : await analyzeBrandIntelligence({
          brandName: scrapedData.brandName,
          url,
          pageTitle: scrapedData.pageTitle,
          summary: scrapedData.summary,
          headings: scrapedData.headings,
          bodySnippet: scrapedData.bodySnippet,
        });

    const durationMs = Date.now() - startTime;

    // Emit Observability Telemetry
    datadog.timing("scrape.duration", durationMs, { brand: scrapedData.brandName });
    datadog.increment("scrape.success", 1);
    posthog.capture("project_scraped", {
      brandName: scrapedData.brandName,
      url,
      hasLogo: !!scrapedData.assets.find((a) => a.type === "logo"),
      durationMs,
    });
    logger.info(`Successfully scraped brand: ${scrapedData.brandName}`, {
      brandName: scrapedData.brandName,
      url,
      durationMs,
      requestId,
    });

    return NextResponse.json({
      success: true,
      data: {
        projectId: null,
        brandName: intelligence?.brandName || scrapedData.brandName,
        pageTitle: scrapedData.pageTitle,
        summary: scrapedData.summary,
        headings: scrapedData.headings,
        brandColors: scrapedData.brandColors,
        assets: scrapedData.assets,
        screenshotUrl: scrapedData.screenshotUrl,
        targetAudience: intelligence?.targetAudience,
        valueProposition: intelligence?.coreUsp || scrapedData.summary,
        whatItDoes: intelligence?.whatItDoes,
        primaryGoal: intelligence?.primaryGoal,
        category: intelligence?.category,
        competitors: intelligence?.competitors,
      },
      meta: {
        timestamp: new Date().toISOString(),
        requestId,
        durationMs,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to scrape target URL";

    datadog.increment("scrape.error", 1);
    sentry.captureException(error, {
      tags: { route: "/api/v1/projects/scrape" },
      extra: { requestId },
    });
    logger.error("Project scrape failed", error, { requestId });

    return NextResponse.json(
      {
        success: false,
        error: {
          code: "SCRAPE_FAILED",
          message,
        },
      },
      { status: 422 }
    );
  }
}
