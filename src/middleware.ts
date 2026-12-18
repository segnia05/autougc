import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { datadog } from "@/lib/observability/datadog";
import { grafana } from "@/lib/observability/grafana";
import { tracer } from "@/lib/observability/tracer";
import { logger } from "@/lib/observability/logger";

const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/sso-callback(.*)",
  "/pricing",
  "/contact(.*)",
  "/templates(.*)",
  "/library(.*)",
  "/tools(.*)",
  "/brands(.*)",
  "/blog(.*)",
  "/privacy",
  "/terms",
  "/cookies(.*)",
  "/retention(.*)",
  "/guides(.*)",
  "/sitemap.xml",
  "/robots.txt",
  "/opengraph-image(.*)",
  "/twitter-image(.*)",
  "/icon(.*)",
  "/apple-icon(.*)",
  "/videos(.*)",
  "/renders(.*)",
  "/images(.*)",
  "/uploads(.*)",
  "/api/v1/projects/scrape",
  "/api/v1/billing/plans",
  "/api/v1/library",
  "/api/v1/library/:id/preview",
  "/api/v1/contact",
  "/api/v1/webhooks(.*)",
  "/api/v1/campaigns/dispatch-due",
  "/api/health(.*)",
  "/api/metrics",
  "/api/auth/dev-login",
]);

const isTokenApprovalRoute = createRouteMatcher(["/api/v1/campaigns/approve"]);

const isProtectedBrowserRoute = createRouteMatcher([
  "/onboarding(.*)",
  "/dashboard(.*)",
  "/campaigns(.*)",
  "/studio(.*)",
  "/projects(.*)",
  "/brand(.*)",
  "/radar(.*)",
  "/analytics(.*)",
  "/settings(.*)",
  "/admin(.*)",
]);

const noindexRoute = createRouteMatcher([
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/sso-callback(.*)",
  "/onboarding(.*)",
  "/dashboard(.*)",
  "/campaigns(.*)",
  "/studio(.*)",
  "/projects(.*)",
  "/brand(.*)",
  "/radar(.*)",
  "/analytics(.*)",
  "/settings(.*)",
  "/admin(.*)",
  "/blog(.*)",
  "/templates(.*)",
  "/tools(.*)",
  "/brands(.*)",
  "/retention(.*)",
  "/api/(.*)",
]);

export default clerkMiddleware(async (auth, request) => {
  const startTime = Date.now();
  const spanContext = tracer.extract(request.headers);
  const path = request.nextUrl.pathname;
  const method = request.method;

  // Record metrics on Prometheus & Datadog
  datadog.increment("http.requests", 1, { method, path });
  grafana.httpRequestsTotal.inc({ method, route: path, status: "received" });

  // Email approval links authenticate with a signed token, not a Clerk session.
  const isPublicApprovalGet =
    request.method === "GET" && isTokenApprovalRoute(request);

  // 1. Protected browser routes require a Clerk session. Cookies and client headers are not credentials.
  if (isProtectedBrowserRoute(request) && !path.startsWith("/brands")) {
    const { userId } = await auth();
    if (!userId) {
      const signInUrl = new URL("/sign-in", request.url);
      const targetPath = request.nextUrl.search
        ? `${request.nextUrl.pathname}${request.nextUrl.search}`
        : request.nextUrl.pathname;
      signInUrl.searchParams.set("redirect_url", targetPath);
      const redirect = NextResponse.redirect(signInUrl);
      redirect.headers.set("X-Robots-Tag", "noindex, nofollow");
      return redirect;
    }
  } else if (!isPublicRoute(request) && !isPublicApprovalGet) {
    await auth.protect();
  }

  const { userId, orgId } = await auth();
  const requestHeaders = new Headers(request.headers);

  // Propagate distributed trace context
  requestHeaders.set("x-request-id", spanContext.traceId);
  requestHeaders.set("x-trace-id", spanContext.traceId);
  requestHeaders.set("x-span-id", spanContext.spanId);
  requestHeaders.set("x-datadog-trace-id", spanContext.traceId);
  requestHeaders.set("traceparent", `00-${spanContext.traceId}-${spanContext.spanId}-01`);

  // Drop any caller-supplied identity headers before the route handler runs.
  requestHeaders.delete("x-user-id");
  requestHeaders.delete("x-organization-id");
  if (userId) {
    requestHeaders.set("x-user-id", userId);
  }
  if (orgId) {
    requestHeaders.set("x-organization-id", orgId);
  }

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  const durationMs = Date.now() - startTime;
  response.headers.set("x-request-id", spanContext.traceId);
  response.headers.set("x-trace-id", spanContext.traceId);
  response.headers.set("x-response-time-ms", durationMs.toString());
  if (noindexRoute(request) || path.startsWith("/api/") || path.startsWith("/admin")) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }

  // Record latency histogram on Prometheus & Datadog
  datadog.timing("http.latency", durationMs, { method, path });
  grafana.httpRequestDurationSeconds.observe(durationMs / 1000, { method, route: path });

  logger.info(`HTTP ${method} ${path} - ${durationMs}ms`, {
    traceId: spanContext.traceId,
    method,
    path,
    durationMs,
    userId: userId || undefined,
    orgId: orgId || undefined,
  });

  return response;
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|mp4|webm)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
