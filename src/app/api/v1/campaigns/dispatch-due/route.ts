import { NextRequest, NextResponse } from "next/server";
import { processScheduledPostsOnce } from "@/workers/socialPublisher";
import { checkAndDispatchPrePublishApprovals } from "@/lib/email/approvalEmailDispatcher";
import { secretsMatch } from "@/lib/security/secretCompare";

/**
 * Cron entry for due posts and pre-publish approval email.
 * A shared CRON_SECRET is required in every environment. Browser sessions cannot run it.
 */
export async function POST(request: NextRequest) {
  const configuredSecret = process.env.CRON_SECRET;
  const providedSecret = request.headers.get("x-cron-secret");

  if (!secretsMatch(providedSecret, configuredSecret)) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: "A valid cron secret is required." } },
      { status: 401 }
    );
  }

  try {
    const approvalNotifications = await checkAndDispatchPrePublishApprovals();
    const result = await processScheduledPostsOnce();

    return NextResponse.json({
      success: true,
      approvalsDispatched: approvalNotifications.notifiedCount,
      data: result,
    });
  } catch (error) {
    console.error("Dispatch worker failed", error);
    return NextResponse.json(
      { success: false, error: { code: "DISPATCH_FAILED", message: "The publisher could not finish this run." } },
      { status: 500 }
    );
  }
}
