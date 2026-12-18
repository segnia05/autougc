import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Export a saved Studio project with POST /api/v1/projects/{projectId}/export." },
    { status: 410 },
  );
}
