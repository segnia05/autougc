import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthContext } from "@/lib/auth/getAuthContext";
import { prisma } from "@/db/client";
import { commercialProfile } from "@/lib/billing/commercialLedger";
import { createPackCheckoutSession } from "@/lib/billing/polarProvider";
import { checkRateLimit, createRateLimitResponse } from "@/lib/security/rateLimit";

const schema = z.object({ batchId: z.string().uuid() });

export async function POST(request: NextRequest) {
  const authContext = await getAuthContext(request);
  if (!authContext) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const checkoutLimit = checkRateLimit(`checkout:${authContext.orgId}`, { limit: 10, windowSeconds: 3600 });
  if (!checkoutLimit.success) return createRateLimitResponse(checkoutLimit);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Choose a release batch." }, { status: 400 });

  const profile = await commercialProfile(authContext.orgId);
  if (!profile.launch) {
    return NextResponse.json({ error: "Content packs are for Lifetime customers." }, { status: 403 });
  }
  if (profile.packIds.has(parsed.data.batchId)) {
    return NextResponse.json({ error: "This workspace already owns that pack." }, { status: 409 });
  }
  const batch = await prisma.releaseBatch.findFirst({
    where: { id: parsed.data.batchId, status: "published" },
    select: { id: true, polarProductId: true },
  });
  if (!batch?.polarProductId) {
    return NextResponse.json({ error: "This pack is not available for checkout." }, { status: 503 });
  }
  try {
    const session = await createPackCheckoutSession({
      orgId: authContext.orgId,
      userId: authContext.userId,
      email: authContext.email,
      productId: batch.polarProductId,
      batchId: batch.id,
      returnUrl: `${request.nextUrl.origin}/dashboard?billing=return`,
    });
    return NextResponse.json({ url: session.checkoutUrl, provider: "polar", batchId: batch.id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Pack checkout is not available.";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
