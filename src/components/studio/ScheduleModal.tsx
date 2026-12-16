"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";

type ConnectedAccount = {
  id: string;
  platform: "tiktok" | "instagram" | "youtube";
  accountHandle: string;
};

function localInputValue(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function errorText(body: unknown): string {
  if (!body || typeof body !== "object") return "The post could not be scheduled.";
  const error = (body as { error?: unknown }).error;
  if (typeof error === "string") return error;
  if (error && typeof error === "object" && "message" in error && typeof (error as { message?: unknown }).message === "string") {
    return (error as { message: string }).message;
  }
  return "The post could not be scheduled.";
}

export function ScheduleModal({
  isOpen,
  onClose,
  defaultCaption,
  videoId,
  returnPath = "/studio",
  onScheduled,
}: {
  isOpen: boolean;
  onClose: () => void;
  defaultCaption: string;
  videoId?: string;
  returnPath?: string;
  onScheduled?: () => void;
}) {
  const [accounts, setAccounts] = useState<ConnectedAccount[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [caption, setCaption] = useState(defaultCaption);
  const [scheduledDateTime, setScheduledDateTime] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    date.setHours(10, 0, 0, 0);
    return localInputValue(date);
  });
  const [loadingAccounts, setLoadingAccounts] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isScheduled, setIsScheduled] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setCaption(defaultCaption);
    setIsScheduled(false);
    setErrorMessage(null);
    setLoadingAccounts(true);
    void fetch("/api/v1/social/accounts")
      .then(async (response) => {
        const body = await response.json().catch(() => ({}));
        if (!response.ok || !Array.isArray(body.accounts)) {
          setAccounts([]);
          setErrorMessage(errorText(body));
          return;
        }
        const next = body.accounts as ConnectedAccount[];
        setAccounts(next);
        setSelectedId(next[0]?.id ?? null);
      })
      .catch(() => setErrorMessage("Connected accounts could not be loaded."))
      .finally(() => setLoadingAccounts(false));
  }, [defaultCaption, isOpen]);

  async function schedule() {
    if (!videoId) {
      setErrorMessage("Export the video before scheduling it.");
      return;
    }
    if (!selectedId) {
      setErrorMessage("Connect an account before scheduling.");
      return;
    }
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const response = await fetch("/api/v1/social/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          videoId,
          socialAccountIds: [selectedId],
          scheduledFor: new Date(scheduledDateTime).toISOString(),
          caption,
          requireApproval: false,
          hookAngle: "reaction",
        }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok || body.success === false) {
        throw new Error(errorText(body));
      }
      setIsScheduled(true);
      onScheduled?.();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "The post could not be scheduled.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!isSubmitting) onClose();
      }}
      title="Schedule post"
      description="This keeps the exported video for the time you choose. It is not posted yet."
      maxWidth="lg"
    >
      {isScheduled ? (
        <div className="py-8 text-center">
          <h4 className="text-base font-bold text-[#171717]">Saved on the schedule</h4>
          <p className="mx-auto mt-2 max-w-sm text-sm text-[#737373]">This export has not been posted.</p>
          <button type="button" onClick={onClose} className="mt-6 h-11 rounded-full bg-[#171717] px-5 text-sm font-semibold text-white">
            Close
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-5 py-2">
          {errorMessage ? <p className="rounded-2xl bg-[#F0EEFF] px-4 py-3 text-sm text-[#C53B3B]">{errorMessage}</p> : null}
          {!videoId ? <p className="text-sm text-[#737373]">Export the video before scheduling it.</p> : null}

          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#171717]">Account</p>
            {loadingAccounts ? <p className="text-sm text-[#737373]">Loading accounts...</p> : null}
            {!loadingAccounts && accounts.length === 0 ? (
              <div className="rounded-2xl bg-[#F7F7F5] p-4 text-sm text-[#737373]">
                <p>No account is connected.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(["tiktok", "instagram"] as const).map((platform) => (
                    <a
                      key={platform}
                      href={`/api/v1/social/connect/${platform}?return=${encodeURIComponent(returnPath)}`}
                      className="inline-flex h-11 items-center rounded-full bg-[#171717] px-4 text-sm font-semibold text-white"
                    >
                      Connect {platform === "tiktok" ? "TikTok" : "Instagram"}
                    </a>
                  ))}
                </div>
              </div>
            ) : null}
            {accounts.map((account) => (
              <button
                key={account.id}
                type="button"
                onClick={() => setSelectedId(account.id)}
                className={`h-12 rounded-2xl border px-4 text-left text-sm font-semibold ${selectedId === account.id ? "border-[#171717] bg-[#171717] text-white" : "border-[#E7E7E4] bg-white"}`}
              >
                {account.platform} · {account.accountHandle}
              </button>
            ))}
          </div>

          <label className="flex flex-col gap-2 text-xs font-semibold uppercase tracking-wider text-[#171717]">
            Time
            <input
              type="datetime-local"
              value={scheduledDateTime}
              onChange={(event) => setScheduledDateTime(event.target.value)}
              className="h-12 rounded-2xl border border-[#E7E7E4] bg-[#F7F7F5] px-3 text-sm normal-case text-[#171717]"
            />
          </label>

          <label className="flex flex-col gap-2 text-xs font-semibold uppercase tracking-wider text-[#171717]">
            Caption
            <textarea
              value={caption}
              onChange={(event) => setCaption(event.target.value)}
              rows={4}
              maxLength={2200}
              className="rounded-2xl border border-[#E7E7E4] bg-[#F7F7F5] p-3 text-sm normal-case text-[#171717]"
            />
          </label>

          <div className="flex justify-end gap-3 border-t border-[#E7E7E4] pt-3">
            <button type="button" onClick={onClose} disabled={isSubmitting} className="h-11 rounded-full px-4 text-sm font-semibold">
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void schedule()}
              disabled={isSubmitting || !videoId || !selectedId}
              className="h-11 rounded-full bg-[#171717] px-5 text-sm font-semibold text-white disabled:opacity-40"
            >
              {isSubmitting ? "Saving..." : "Schedule post"}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
