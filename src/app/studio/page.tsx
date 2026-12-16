"use client";

import { Suspense } from "react";
import { ReactionWorkspace } from "@/components/studio/ReactionWorkspace";

export default function StudioPage() {
  return (
    <Suspense fallback={<p className="px-6 py-16 text-sm">Loading Studio.</p>}>
      <ReactionWorkspace />
    </Suspense>
  );
}
