"use client";

import { useEffect } from "react";

export default function GlobalError({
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
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-[#0B0C0E] p-6 text-[#F5F6F7]">
        <div className="w-full max-w-md rounded-[16px] border border-[#272B31] bg-[#171A1E] p-8 text-center">
          <h1 className="text-2xl font-semibold">Tikreels could not start this view</h1>
          <p className="mt-3 text-sm leading-6 text-[#A4A9B1]">Reload the page. Your saved projects are not changed by this error.</p>
          {error.digest ? <p className="mt-3 text-xs text-[#747B85]">Reference {error.digest}</p> : null}
          <button type="button" onClick={() => reset()} className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-[#E7B66F] px-6 text-sm font-semibold text-[#1A1408]">
            Reload
          </button>
        </div>
      </body>
    </html>
  );
}
