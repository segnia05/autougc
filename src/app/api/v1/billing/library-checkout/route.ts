import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth/getAuthContext";
import { createLibraryCheckoutSession } from "@/lib/billing/polarProvider";

export async function POST(request: NextRequest) {
  const authContext = await getAuthContext();
  if (!authContext) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const session = await createLibraryCheckoutSession({
      orgId: authContext.orgId,
      userId: authContext.userId,
      email: authContext.email,
      returnUrl: `${request.nextUrl.origin}/library?checkout=return`,
    });
    return NextResponse.json({
      url: session.checkoutUrl,
      sessionId: session.sessionId,
      message: "Library access is granted only after Polar confirms the payment.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Library checkout is unavailable.";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
