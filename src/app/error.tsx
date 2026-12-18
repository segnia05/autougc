"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B0C0E] px-6 text-[#F5F6F7]">
      <div className="w-full max-w-md rounded-[16px] border border-[#272B31] bg-[#171A1E] p-8 text-center">
        <h1 className="text-2xl font-semibold">This page could not load</h1>
        <p className="mt-3 text-sm leading-6 text-[#A4A9B1]">
          Try the page again. If it keeps failing, go back to the library.
        </p>
        {error.digest ? <p className="mt-3 text-xs text-[#747B85]">Reference {error.digest}</p> : null}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button type="button" onClick={() => reset()} className="inline-flex h-11 items-center justify-center rounded-full bg-[#E7B66F] px-6 text-sm font-semibold text-[#1A1408]">
            Try again
          </button>
          <Link href="/library" className="inline-flex h-11 items-center justify-center rounded-full border border-[#272B31] px-6 text-sm font-medium text-[#F5F6F7]">
            Library
          </Link>
        </div>
      </div>
    </div>
  );
}
