import type { Metadata } from "next";
import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { isPlatformAdmin } from "@/lib/auth/platformAdmin";
import { AdminOperations } from "@/components/library/AdminOperations";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <main className="mx-auto min-h-screen max-w-6xl bg-[#171A1E] px-6 py-16 text-[#F5F6F7]">
      <p className="text-sm text-[#A4A9B1]">Administration</p>
      <h1 className="mt-2 text-4xl font-medium tracking-tight">Overview</h1>
      <p className="mt-3 max-w-xl text-sm leading-6 text-[#A4A9B1]">Library inventory, release batches, and failed jobs. Only numbers that come from the database are shown.</p>
      <Suspense fallback={<p className="mt-10 text-sm">Loading admin.</p>}>
        <AdminGate />
      </Suspense>
    </main>
  );
}

async function AdminGate() {
  const { userId } = await auth();
  if (!isPlatformAdmin(userId)) {
    return <p className="mt-10 text-sm">This account is not a platform admin.</p>;
  }
  return (
    <div className="mt-10 flex flex-col gap-8">
      <Link href="/admin/library" className="text-sm font-medium text-[#E7B66F]">Open the library manager</Link>
      <AdminOperations />
    </div>
  );
}
