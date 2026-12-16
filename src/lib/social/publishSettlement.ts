export type ReservationState = "reserved" | "committed" | "released" | "none";

export function tokenNeedsRefresh(expiresAt: Date | null, now: Date): boolean {
  if (!expiresAt) return false;
  return expiresAt.getTime() - now.getTime() <= 5 * 60 * 1000;
}

export function httpsPostUrl(value: unknown): string | null {
  return typeof value === "string" && value.startsWith("https://") ? value : null;
}

export function instagramContainerStatus(body: unknown): "ready" | "wait" | "failed" {
  const code = body && typeof body === "object" && "status_code" in body
    ? (body as { status_code?: unknown }).status_code
    : undefined;
  if (code === "FINISHED") return "ready";
  if (code === "ERROR" || code === "EXPIRED") return "failed";
  return "wait";
}

export function settlePublish(input: {
  accepted: boolean;
  platformPostId?: string | null;
  postUrl?: string | null;
  reservation: ReservationState;
}): {
  publishStatus: "published" | "failed";
  platformPostId: string | null;
  postUrl: string | null;
  commit: boolean;
  release: boolean;
} {
  const platformPostId = input.accepted && input.platformPostId ? input.platformPostId : null;
  if (platformPostId) {
    return {
      publishStatus: "published",
      platformPostId,
      postUrl: httpsPostUrl(input.postUrl),
      commit: input.reservation === "reserved",
      release: false,
    };
  }
  return {
    publishStatus: "failed",
    platformPostId: null,
    postUrl: null,
    commit: false,
    release: input.reservation === "reserved",
  };
}
