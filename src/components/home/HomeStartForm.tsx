import Link from "next/link";

export default function HomeStartForm() {
  return (
    <Link
      href="/library"
      className="inline-flex h-11 items-center justify-center rounded-xl bg-[var(--action-primary)] px-5 text-sm font-medium text-white"
    >
      Browse reaction clips
    </Link>
  );
}
