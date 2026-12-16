import type { Metadata } from "next";
import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { isPlatformAdmin } from "@/lib/auth/platformAdmin";
import { AdminLibraryManager } from "@/components/library/AdminLibraryManager";
import { AdminOperations } from "@/components/library/AdminOperations";

export const metadata: Metadata = {
  title: "Library admin",
  robots: { index: false, follow: false },
};

export default function AdminLibraryPage() {
  return (
    <main className="mx-auto min-h-screen max-w-6xl bg-[var(--bg-canvas)] px-6 py-16 text-[var(--text-primary)]">
      <h1 className="text-3xl font-semibold tracking-tight">Library admin</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
        Add your own reaction videos here. A draft stays private until the measurements and the video file are present. Analytics stays empty until a platform sends numbers back.
      </p>
      <Suspense fallback={<p className="mt-10 text-sm">Loading library admin.</p>}>
        <AdminLibraryAccess />
      </Suspense>
    </main>
  );
}

async function AdminLibraryAccess() {
  const { userId } = await auth();
  if (!isPlatformAdmin(userId)) {
    return (
      <p className="mt-10 text-sm" role="status">
        This account is not a platform admin. Add your Clerk user id to PLATFORM_ADMIN_CLERK_USER_IDS.
      </p>
    );
  }

  return (
    <div className="mt-10 flex flex-col gap-12">
      <AdminOperations />
      <AdminLibraryManager />
    </div>
  );
}
