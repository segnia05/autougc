import { NextRequest, NextResponse } from "next/server";
import { grafana } from "@/lib/observability/grafana";
import { secretsMatch } from "@/lib/security/secretCompare";

export async function GET(request: NextRequest) {
  const configured = process.env.METRICS_TOKEN;
  const provided = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!secretsMatch(provided, configured)) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: "Metrics token required." } },
      { status: 401 }
    );
  }

  return new NextResponse(grafana.render(), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; version=0.0.4; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}

