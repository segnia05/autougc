"use client";

import { useState, useEffect, type FormEvent } from "react";
import { Search, Shield, Calendar, Package, XCircle, CheckCircle, AlertCircle } from "lucide-react";

type Entitlement = {
  id: string;
  organizationId: string;
  kind: "launch_library" | "subscription_library" | "content_pack";
  status: "active" | "expired" | "refunded";
  provider: string;
  providerEventId: string;
  batchId: string | null;
  batchTitle: string | null;
  periodEndsAt: string | null;
  purchasedAt: string;
  revokedAt: string | null;
};

type SearchResult = {
  organizationId: string;
  entitlements: Entitlement[];
  weeklyAllowance: number;
  weeklyUsed: number;
  weeklyRemaining: number;
  hasAccess: boolean;
  hasLifetime: boolean;
  hasMonthly: boolean;
};

export function AdminEntitlementManager() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResult, setSearchResult] = useState<SearchResult | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [batches, setBatches] = useState<Array<{ id: string; title: string; status: string }>>([]);

  // Load batches for pack grants
  useEffect(() => {
    async function loadBatches() {
      const response = await fetch("/api/v1/admin/library/batches");
      const body = await response.json().catch(() => ({}));
      if (response.ok) {
        setBatches(body.batches ?? []);
      }
    }
    void loadBatches();
  }, []);

  async function searchOrganization(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage(null);
    setSearchResult(null);

    const response = await fetch(`/api/v1/admin/entitlements/search?organizationId=${encodeURIComponent(searchQuery)}`);
    const body = await response.json().catch(() => ({}));

    setLoading(false);

    if (!response.ok) {
      setMessage({ type: "error", text: body.error || "Search failed" });
      return;
    }

    setSearchResult(body);
  }

  async function grantEntitlement(kind: "launch_library" | "subscription_library", batchId?: string) {
    if (!searchQuery) return;

    setLoading(true);
    setMessage(null);

    const response = await fetch("/api/v1/admin/entitlements/grant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        organizationId: searchQuery,
        kind,
        batchId: batchId || null,
        periodEndsAt: kind === "subscription_library" 
          ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
          : null,
      }),
    });

    const body = await response.json().catch(() => ({}));
    setLoading(false);

    if (!response.ok) {
      setMessage({ type: "error", text: body.error || "Grant failed" });
      return;
    }

    setMessage({ type: "success", text: `${kind === "launch_library" ? "Lifetime" : "Monthly"} access granted` });
    
    // Refresh search results
    const form = document.querySelector("form");
    if (form) {
      const submitEvent = new Event("submit", { bubbles: true, cancelable: true });
      form.dispatchEvent(submitEvent);
    }
  }

  async function grantPack(batchId: string) {
    if (!searchQuery) return;

    setLoading(true);
    setMessage(null);

    const response = await fetch("/api/v1/admin/entitlements/grant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        organizationId: searchQuery,
        kind: "content_pack",
        batchId,
      }),
    });

    const body = await response.json().catch(() => ({}));
    setLoading(false);

    if (!response.ok) {
      setMessage({ type: "error", text: body.error || "Pack grant failed" });
      return;
    }

    setMessage({ type: "success", text: "Content pack access granted" });
    
    // Refresh
    const form = document.querySelector("form");
    if (form) {
      const submitEvent = new Event("submit", { bubbles: true, cancelable: true });
      form.dispatchEvent(submitEvent);
    }
  }

  async function revokeEntitlement(entitlementId: string) {
    setLoading(true);
    setMessage(null);

    const response = await fetch(`/api/v1/admin/entitlements/${entitlementId}/revoke`, {
      method: "POST",
    });

    const body = await response.json().catch(() => ({}));
    setLoading(false);

    if (!response.ok) {
      setMessage({ type: "error", text: body.error || "Revoke failed" });
      return;
    }

    setMessage({ type: "success", text: "Entitlement revoked" });
    
    // Refresh
    const form = document.querySelector("form");
    if (form) {
      const submitEvent = new Event("submit", { bubbles: true, cancelable: true });
      form.dispatchEvent(submitEvent);
    }
  }

  return (
    <div className="space-y-8">
      {/* Search Form */}
      <section className="rounded-2xl border-2 border-[#E5EDF4] bg-[#171A1E] p-6">
        <form onSubmit={searchOrganization} className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-[#64748B]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Enter Organization ID (e.g., org_...)"
              className="w-full h-12 pl-10 pr-4 rounded-xl border-2 border-[#E5EDF4] bg-[#171A1E] text-sm focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="h-12 px-6 rounded-xl bg-[#1E293B] text-white text-sm font-semibold hover:bg-[#0F172A] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </form>
      </section>

      {/* Message Banner */}
      {message && (
        <div className={`rounded-2xl border-2 px-6 py-4 flex items-start gap-3 ${
          message.type === "success" 
            ? "border-[#D1FAE5] bg-[#ECFDF5]" 
            : "border-[#FEE2E2] bg-[#FEF2F2]"
        }`}>
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
            message.type === "success" ? "bg-[#10B981]" : "bg-[#EF4444]"
          }`}>
            {message.type === "success" ? (
              <CheckCircle className="h-5 w-5 text-white" />
            ) : (
              <XCircle className="h-5 w-5 text-white" />
            )}
          </div>
          <div>
            <p className={`text-sm font-semibold ${
              message.type === "success" ? "text-[#065F46]" : "text-[#991B1B]"
            }`}>
              {message.type === "success" ? "Success" : "Error"}
            </p>
            <p className={`text-sm mt-1 ${
              message.type === "success" ? "text-[#047857]" : "text-[#7F1D1D]"
            }`}>
              {message.text}
            </p>
          </div>
        </div>
      )}

      {/* Search Results */}
      {searchResult && (
        <>
          {/* Status Summary */}
          <section className="rounded-2xl border-2 border-[#E5EDF4] bg-[#171A1E] p-6">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#0F172A]">
                  Organization: <span className="font-mono text-[#3B82F6]">{searchResult.organizationId}</span>
                </h2>
                <div className="mt-4 flex flex-wrap gap-4">
                  <div className="flex items-center gap-2">
                    {searchResult.hasAccess ? (
                      <CheckCircle className="h-5 w-5 text-[#10B981]" />
                    ) : (
                      <XCircle className="h-5 w-5 text-[#EF4444]" />
                    )}
                    <span className="text-sm font-medium text-[#64748B]">
                      {searchResult.hasAccess ? "Has Access" : "No Access"}
                    </span>
                  </div>
                  {searchResult.hasLifetime && (
                    <div className="flex items-center gap-2">
                      <Shield className="h-5 w-5 text-[#8B5CF6]" />
                      <span className="text-sm font-medium text-[#8B5CF6]">Lifetime</span>
                    </div>
                  )}
                  {searchResult.hasMonthly && (
                    <div className="flex items-center gap-2">
                      <Calendar className="h-5 w-5 text-[#3B82F6]" />
                      <span className="text-sm font-medium text-[#3B82F6]">Monthly</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-[#0F172A]">{searchResult.weeklyAllowance}</p>
                <p className="text-sm text-[#64748B]">videos/week</p>
                <p className="text-xs text-[#64748B] mt-2">
                  {searchResult.weeklyUsed} used · {searchResult.weeklyRemaining} remaining
                </p>
              </div>
            </div>
          </section>

          {/* Grant Actions */}
          <section className="rounded-2xl border-2 border-[#E5EDF4] bg-[#171A1E] p-6">
            <h2 className="text-lg font-bold text-[#0F172A] mb-4">Grant New Entitlement</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <button
                onClick={() => void grantEntitlement("launch_library")}
                disabled={loading || searchResult.hasLifetime}
                className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 border-[#E5EDF4] hover:border-[#8B5CF6] hover:bg-[#F5F3FF] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <Shield className="h-6 w-6 text-[#8B5CF6]" />
                <span className="text-sm font-semibold text-[#0F172A]">Grant Lifetime</span>
                <span className="text-xs text-[#64748B]">$149.99 · 50 videos/week</span>
              </button>

              <button
                onClick={() => void grantEntitlement("subscription_library")}
                disabled={loading || searchResult.hasMonthly}
                className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 border-[#E5EDF4] hover:border-[#3B82F6] hover:bg-[#EFF6FF] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <Calendar className="h-6 w-6 text-[#3B82F6]" />
                <span className="text-sm font-semibold text-[#0F172A]">Grant Monthly</span>
                <span className="text-xs text-[#64748B]">$50/mo · 100 videos/week</span>
              </button>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">Grant Pack</label>
                <select
                  onChange={(e) => {
                    if (e.target.value) {
                      void grantPack(e.target.value);
                      e.target.value = "";
                    }
                  }}
                  disabled={loading}
                  className="h-full px-4 rounded-xl border-2 border-[#E5EDF4] bg-[#171A1E] text-sm focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20 disabled:opacity-50"
                >
                  <option value="">Select batch...</option>
                  {batches.filter(b => b.status === "published").map((batch) => (
                    <option key={batch.id} value={batch.id}>
                      {batch.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Existing Entitlements */}
          <section className="rounded-2xl border-2 border-[#E5EDF4] bg-[#171A1E] p-6">
            <h2 className="text-lg font-bold text-[#0F172A] mb-4">Existing Entitlements</h2>
            {searchResult.entitlements.length === 0 ? (
              <div className="text-center py-8">
                <AlertCircle className="h-12 w-12 text-[#64748B] mx-auto mb-3" />
                <p className="text-sm text-[#64748B]">No entitlements found</p>
              </div>
            ) : (
              <div className="space-y-3">
                {searchResult.entitlements.map((ent) => (
                  <div
                    key={ent.id}
                    className="flex items-start justify-between p-4 rounded-xl border-2 border-[#E5EDF4] hover:border-[#CBD5E1] transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {ent.kind === "launch_library" && <Shield className="h-4 w-4 text-[#8B5CF6]" />}
                        {ent.kind === "subscription_library" && <Calendar className="h-4 w-4 text-[#3B82F6]" />}
                        {ent.kind === "content_pack" && <Package className="h-4 w-4 text-[#10B981]" />}
                        <span className="text-sm font-semibold text-[#0F172A]">
                          {ent.kind === "launch_library" ? "Lifetime Access" 
                            : ent.kind === "subscription_library" ? "Monthly Subscription"
                            : `Content Pack: ${ent.batchTitle}`}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
                          ent.status === "active" ? "bg-[#D1FAE5] text-[#065F46]"
                            : ent.status === "expired" ? "bg-[#FEF3C7] text-[#92400E]"
                            : "bg-[#FEE2E2] text-[#991B1B]"
                        }`}>
                          {ent.status}
                        </span>
                      </div>
                      <div className="text-xs text-[#64748B] space-y-1">
                        <p>Provider: {ent.provider} · Event: {ent.providerEventId}</p>
                        <p>Purchased: {new Date(ent.purchasedAt).toLocaleDateString()}</p>
                        {ent.periodEndsAt && (
                          <p>Expires: {new Date(ent.periodEndsAt).toLocaleDateString()}</p>
                        )}
                        {ent.revokedAt && (
                          <p className="text-[#EF4444]">Revoked: {new Date(ent.revokedAt).toLocaleDateString()}</p>
                        )}
                      </div>
                    </div>
                    {ent.status === "active" && (
                      <button
                        onClick={() => void revokeEntitlement(ent.id)}
                        disabled={loading}
                        className="px-4 py-2 rounded-lg border-2 border-[#FEE2E2] bg-[#FEF2F2] text-sm font-semibold text-[#DC2626] hover:bg-[#FEE2E2] disabled:opacity-50 transition-all"
                      >
                        Revoke
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
