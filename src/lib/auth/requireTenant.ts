import { NextResponse } from "next/server";
import { AuthContext, getAuthContext, TenantAccessError } from "@/lib/auth/getAuthContext";

export function unauthorizedResponse(message = "Authentication required.") {
  return NextResponse.json(
    { success: false, error: { code: "UNAUTHORIZED", message } },
    { status: 401 }
  );
}

export function forbiddenResponse(message = "You do not have access to this resource.") {
  return NextResponse.json(
    { success: false, error: { code: "FORBIDDEN", message } },
    { status: 403 }
  );
}

export async function requireTenant(request?: Request): Promise<AuthContext | NextResponse> {
  try {
    const authContext = await getAuthContext(request);
    if (!authContext) {
      return unauthorizedResponse();
    }
    return authContext;
  } catch (error) {
    if (error instanceof TenantAccessError) {
      return forbiddenResponse(error.message);
    }
    throw error;
  }
}

export function isTenantContext(value: AuthContext | NextResponse): value is AuthContext {
  return !(value instanceof NextResponse);
}

const ROLE_RANK: Record<AuthContext["role"], number> = {
  viewer: 0,
  editor: 1,
  admin: 2,
  owner: 3,
};

export function hasRole(auth: AuthContext, minimum: AuthContext["role"]): boolean {
  return ROLE_RANK[auth.role] >= ROLE_RANK[minimum];
}
