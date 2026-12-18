import { NextRequest, NextResponse } from "next/server";

/** The old credit renderer is retired. Reaction exports use the weekly allowance. */
export async function POST(_request: NextRequest) {
  return NextResponse.json(
    { error: "Credit renders are retired. Export a reaction project from Studio." },
    { status: 410 },
  );
}
