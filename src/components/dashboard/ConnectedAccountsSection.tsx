"use client";

import { Trash2, Share2 } from "lucide-react";

export interface ConnectedSocialAccount {
  id: string;
  platform: "tiktok" | "instagram" | "youtube";
  accountHandle: string;
  accountNickname?: string | null;
  isBurner?: boolean;
  dailyPostLimit?: number;
  createdAt?: string;
}

interface ConnectedAccountsSectionProps {
  accounts: ConnectedSocialAccount[];
  maxAccountsAllowed: number;
  planTier: string;
  onRefreshAccounts: () => void;
  onTriggerUpgrade: (reason: string) => void;
}

export default function ConnectedAccountsSection({
  accounts,
  maxAccountsAllowed,
  planTier,
  onRefreshAccounts,
  onTriggerUpgrade,
}: ConnectedAccountsSectionProps) {
  const isAtCapacity = accounts.length >= maxAccountsAllowed;

  const handleOpenConnect = (targetPlatform: "tiktok" | "instagram") => {
    if (isAtCapacity) {
      onTriggerUpgrade(
        `This workspace can connect ${maxAccountsAllowed} account${maxAccountsAllowed === 1 ? "" : "s"} right now.`
      );
      return;
    }
    const returnTo = `${window.location.pathname}${window.location.search}`;
    window.location.assign(`/api/v1/social/connect/${targetPlatform}?return=${encodeURIComponent(returnTo)}`);
  };

  const handleDisconnect = async (accountId: string) => {
    if (!confirm("Are you sure you want to disconnect this account?")) return;
    try {
      await fetch(`/api/v1/social/accounts?id=${accountId}`, {
        method: "DELETE",
      });
      onRefreshAccounts();
    } catch (err) {
      console.warn("Failed disconnecting account", err);
    }
  };

  return (
    <div className="bg-[#171A1E] border border-[#272B31] rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
      {/* Header & Fleet Capacity Indicator */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#272B31]">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-bold text-[#F5F6F7]">
              Connected Social Accounts
            </h2>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
              isAtCapacity ? "bg-[#F0EEFF] text-[#E7B66F] border border-[#DDD8FB]" : "bg-[#171A1E] text-[#F5F6F7] border border-[#272B31]"
            }`}>
              {accounts.length} / {maxAccountsAllowed} Active
            </span>
          </div>
          <p className="text-xs text-[#A4A9B1]">
            {accounts.length} of {maxAccountsAllowed} accounts on this {planTier} workspace.
          </p>
        </div>

        {/* Quick Connect Action Buttons */}
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => handleOpenConnect("tiktok")}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#171717] hover:bg-black text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
          >
            <TikTokIcon className="w-3.5 h-3.5 text-white" />
            <span>Connect TikTok</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenConnect("instagram")}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#E1306C] to-[#C13584] hover:opacity-95 text-white text-xs font-semibold shadow-2xs transition-opacity cursor-pointer"
          >
            <InstagramIcon className="w-3.5 h-3.5 text-white" />
            <span>Connect Instagram</span>
          </button>
        </div>
      </div>

      {/* Accounts List / Empty State */}
      {accounts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#272B31] bg-[#171A1E]/60 p-8 text-center space-y-3">
          <div className="w-10 h-10 rounded-full bg-[#171A1E] border border-[#272B31] flex items-center justify-center text-[#E7B66F] mx-auto shadow-2xs">
            <Share2 className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-[#F5F6F7]">
              No social accounts connected yet
            </h3>
            <p className="text-xs text-[#A4A9B1] max-w-md mx-auto">
              Connect TikTok or Instagram with the platform sign-in. A typed handle is not a connected account. You can still download an exported video without connecting one.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => handleOpenConnect("tiktok")}
              className="btn-fastlane-black text-xs px-4 py-2"
            >
              Connect TikTok
            </button>
            <button
              type="button"
              onClick={() => handleOpenConnect("instagram")}
              className="px-4 py-2 rounded-full bg-[#E1306C] text-white text-xs font-semibold hover:opacity-90 shadow-2xs cursor-pointer"
            >
              Connect Instagram
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {accounts.map((acc) => {
            const isTikTok = acc.platform === "tiktok";
            return (
              <div
                key={acc.id}
                className="p-4 rounded-2xl border border-[#272B31] bg-[#171A1E]/50 hover:bg-[#171A1E] hover:border-[#E7B66F] transition-all flex flex-col justify-between gap-3 group shadow-2xs"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0 ${
                        isTikTok ? "bg-black" : "bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF]"
                      }`}
                    >
                      {isTikTok ? <TikTokIcon className="w-4 h-4" /> : <InstagramIcon className="w-4 h-4" />}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#F5F6F7] line-clamp-1">
                        {acc.accountHandle}
                      </div>
                      <div className="text-[10px] text-[#A4A9B1] line-clamp-1">
                        {acc.accountNickname || (acc.isBurner ? "Burner Satellite" : "Official Brand")}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDisconnect(acc.id)}
                    aria-label={`Disconnect ${acc.accountHandle}`}
                    className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-[#A4A9B1] hover:text-red-600 hover:bg-red-50 transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center pt-2 border-t border-[#272B31] text-[10px]">
                  <div className="flex items-center gap-1 text-emerald-700 font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span>Connected</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .57.04.84.12V9.32a6.34 6.34 0 0 0-.84-.06 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V9.6a8.28 8.28 0 0 0 4.85 1.57V7.72a4.85 4.85 0 0 1-1.08-1.03z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}