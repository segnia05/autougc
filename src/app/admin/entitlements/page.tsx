import type { Metadata } from "next";
import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { isPlatformAdmin } from "@/lib/auth/platformAdmin";
import { AdminEntitlementManager } from "@/components/admin/AdminEntitlementManager";

export const metadata: Metadata = {
  title: "Entitlement Admin",
  robots: { index: false, follow: false },
};

export default function AdminEntitlementsPage() {
  return (
    <main className="mx-auto min-h-screen max-w-7xl bg-[#171A1E] px-6 py-16 text-[#0F172A]">
      <div className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight">Entitlement Management</h1>
        <p className="mt-3 max-w-3xl text-lg text-[#64748B]">
          View and manage user entitlements. Grant Lifetime, Monthly, or Pack access. Revoke access or handle refunds.
        </p>
      </div>
      <Suspense fallback={<LoadingSkeleton />}>
        <AdminEntitlementAccess />
      </Suspense>
    </main>
  );
}

async function AdminEntitlementAccess() {
  const { userId } = await auth();
  if (!isPlatformAdmin(userId)) {
    return (
      <div className="rounded-2xl border-2 border-[#FEE2E2] bg-[#FEF2F2] px-6 py-4">
        <p className="text-sm font-semibold text-[#991B1B]">Access Denied</p>
        <p className="text-sm text-[#7F1D1D] mt-1">
          This account is not a platform admin. Add your Clerk user ID to PLATFORM_ADMIN_CLERK_USER_IDS.
        </p>
      </div>
    );
  }

  return <AdminEntitlementManager />;
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-32 bg-[#F1F5F9] rounded-2xl" />
      <div className="h-96 bg-[#F1F5F9] rounded-2xl" />
    </div>
  );
}
