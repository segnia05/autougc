"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function RedirectToStudio() {
  const router = useRouter();
  const params = useSearchParams();

  useEffect(() => {
    const project = params.get("project");
    router.replace(project ? `/studio?project=${project}` : "/studio");
  }, [params, router]);

  return <p className="px-6 py-16 text-sm">Opening Studio.</p>;
}

export default function ReactionStudioRedirect() {
  return (
    <Suspense fallback={<p className="px-6 py-16 text-sm">Opening Studio.</p>}>
      <RedirectToStudio />
    </Suspense>
  );
}
