import { NextRequest, NextResponse } from "next/server";

/** Billing is Polar-only. This route does not grant credits. */
export async function POST(_request: NextRequest) {
  return NextResponse.json(
    { error: "Stripe billing is not enabled. Checkout uses Polar." },
    { status: 410 }
  );
}
