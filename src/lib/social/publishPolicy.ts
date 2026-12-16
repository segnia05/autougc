export function platformCanFetchMedia(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    if (host === "localhost" || host === "127.0.0.1" || host === "::1" || host.endsWith(".local")) return false;
    return true;
  } catch {
    return false;
  }
}

export function scheduledTimeIsUsable(value: Date, now = Date.now()): boolean {
  return !Number.isNaN(value.getTime()) && value.getTime() >= now - 60_000;
}

export function publicPublishError(text: string): string {
  return text.replace(/https?:\/\/\S+/g, "[url]").slice(0, 500);
}
