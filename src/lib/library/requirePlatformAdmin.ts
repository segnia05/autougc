import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth/getAuthContext";
import { isPlatformAdmin } from "@/lib/auth/platformAdmin";

export async function requirePlatformAdmin() {
  const authContext = await getAuthContext();
  if (!authContext) {
    return {
      auth: null,
      response: NextResponse.json({ error: "Authentication required." }, { status: 401 }),
    };
  }
  if (!isPlatformAdmin(authContext.userId)) {
    return {
      auth: null,
      response: NextResponse.json(
        {
          error: "Platform admin access is not enabled for this account.",
          hint: "Set PLATFORM_ADMIN_CLERK_USER_IDS to your Clerk user id.",
        },
        { status: 403 },
      ),
    };
  }
  return { auth: authContext, response: null };
}
