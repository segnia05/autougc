const FALLBACK_ORIGIN = "https://autougc.ai";

export function siteOrigin(): string {
  const raw = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/$/, "");
  if (!raw || !/^https:\/\/[a-z0-9.-]+$/i.test(raw) || raw.includes("yourdomain.com")) {
    return FALLBACK_ORIGIN;
  }
  return raw;
}

export function absoluteUrl(path: string): string {
  return new URL(path, siteOrigin()).toString();
}
