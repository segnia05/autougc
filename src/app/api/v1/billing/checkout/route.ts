import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthContext } from "@/lib/auth/getAuthContext";
import { createOfferCheckoutSession } from "@/lib/billing/polarProvider";
import { checkRateLimit, createRateLimitResponse } from "@/lib/security/rateLimit";

const CheckoutRequestSchema = z.object({
  planId: z.enum(["lifetime", "monthly", "starter", "growth", "scale"]).optional(),
  planTier: z.enum(["lifetime", "monthly", "starter", "growth", "scale"]).optional(),
}).refine((data) => data.planId || data.planTier, {
  message: "Either planId or planTier must be provided",
});

export async function POST(request: NextRequest) {
  try {
    const authContext = await getAuthContext(request);
    if (!authContext) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const orgId = authContext.orgId;
    const checkoutLimit = checkRateLimit(`checkout:${orgId}`, { limit: 10, windowSeconds: 3600 });
    if (!checkoutLimit.success) return createRateLimitResponse(checkoutLimit);

    const body = await request.json().catch(() => ({}));
    const parsed = CheckoutRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid plan selection", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const selectedTier = parsed.data.planTier || parsed.data.planId;
    const origin = request.nextUrl.origin;
    if (selectedTier === "lifetime" || selectedTier === "monthly") {
      try {
        const session = await createOfferCheckoutSession({
          orgId,
          userId: authContext.userId,
          email: authContext.email,
          offer: selectedTier,
          returnUrl: `${origin}/dashboard?billing=return`,
        });
        return NextResponse.json({ url: session.checkoutUrl, sessionId: session.sessionId, provider: "polar", planTier: selectedTier });
      } catch (error) {
        const message = error instanceof Error ? error.message : "Checkout is not available.";
        return NextResponse.json({ error: message }, { status: 503 });
      }
    }
    if (selectedTier === "starter" || selectedTier === "growth" || selectedTier === "scale") {
      return NextResponse.json({ error: "Starter, Growth, and Scale are no longer sold. Choose Lifetime or Monthly." }, { status: 410 });
    }
    if (!selectedTier) {
      return NextResponse.json({ error: "Invalid plan selection" }, { status: 400 });
    }
    return NextResponse.json({ error: "Choose Lifetime or Monthly." }, { status: 400 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to initiate checkout session";
    console.error("Checkout route error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
