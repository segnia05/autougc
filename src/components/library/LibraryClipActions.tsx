"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, Sparkles } from "lucide-react";

export function LibraryClipActions({ assetId, entitled }: { assetId: string; entitled: boolean }) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function openStudio() {
    setPending(true);
    setMessage(null);
    const response = await fetch("/api/v1/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sourceAssetId: assetId }),
    });
    const body = await response.json().catch(() => ({}));
    setPending(false);
    if (!response.ok) {
      setMessage(typeof body.error === "string" ? body.error : "Studio could not open this clip.");
      return;
    }
    router.push(`/studio?project=${body.project.id}`);
  }

  return (
    <div className="space-y-4">
      {entitled ? (
        <>
          <button
            type="button"
            onClick={openStudio}
            disabled={pending}
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#1E293B] px-6 text-sm font-semibold text-white hover:bg-[#0F172A] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
          >
            <Sparkles className="h-4 w-4" />
            {pending ? "Opening Studio..." : "Edit in Studio"}
          </button>
          <p className="text-xs text-[#64748B]">
            Create unlimited variations with this clip. Your weekly allowance applies when exporting or publishing.
          </p>
        </>
      ) : (
        <>
          <div className="flex items-start gap-3 p-4 rounded-xl border-2 border-[#FEE2E2] bg-[#FEF2F2]">
            <div className="w-8 h-8 rounded-lg bg-[#EF4444] flex items-center justify-center flex-shrink-0">
              <Lock className="h-4 w-4 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-[#991B1B]">Library Access Required</p>
              <p className="text-xs text-[#7F1D1D] mt-1">
                Purchase Lifetime ($149.99) or Monthly ($50) to unlock this clip and start creating.
              </p>
            </div>
          </div>
          <Link
            href="/pricing"
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#3B82F6] px-6 text-sm font-semibold text-white hover:bg-[#2563EB] transition-all shadow-lg hover:shadow-xl"
          >
            View Pricing Plans
          </Link>
        </>
      )}
      {message ? (
        <p className="text-sm text-[#DC2626] bg-[#FEE2E2] px-4 py-2 rounded-lg" role="alert">
          {message}
        </p>
      ) : null}
    </div>
  );
}
