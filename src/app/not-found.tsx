import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B0C0E] px-6 text-[#F5F6F7]">
      <div className="w-full max-w-md rounded-[16px] border border-[#272B31] bg-[#171A1E] p-8 text-center">
        <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#E7B66F]">404</p>
        <h1 className="mt-3 text-2xl font-semibold">This page is not here</h1>
        <p className="mt-3 text-sm leading-6 text-[#A4A9B1]">
          The address does not match a Tikreels page.
        </p>
        <Link href="/" className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-[#E7B66F] px-6 text-sm font-semibold text-[#1A1408]">
          Back to Tikreels
        </Link>
      </div>
    </div>
  );
}
