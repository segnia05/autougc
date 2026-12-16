import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth/getAuthContext";
import { workspaceHasLibraryAccess } from "@/lib/billing/libraryEntitlement";

export async function GET() {
  const authContext = await getAuthContext();
  if (!authContext) {
    return NextResponse.json({ authenticated: false, active: false });
  }
  const active = await workspaceHasLibraryAccess(authContext.orgId);
  return NextResponse.json({ authenticated: true, active });
}
