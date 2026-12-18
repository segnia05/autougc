"use client";

import { useState } from "react";

export function PlanCheckout({
  plan,
  children,
  className,
}: {
  plan: "lifetime" | "monthly";
  children: string;
  className: string;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function start() {
    setPending(true);
    setMessage(null);
    const response = await fetch("/api/v1/billing/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planTier: plan }),
    });
    const body = await response.json().catch(() => ({}));
    if (response.status === 401) {
      window.location.href = `/sign-in?redirect_url=${encodeURIComponent("/pricing")}`;
      return;
    }
    if (!response.ok || typeof body.url !== "string") {
      setMessage(typeof body.error === "string" ? body.error : "Checkout is not available yet.");
      setPending(false);
      return;
    }
    window.location.assign(body.url);
  }

  return (
    <div>
      <button type="button" onClick={() => void start()} disabled={pending} className={className}>
        {pending ? "Opening checkout" : children}
      </button>
      {message ? <p className="mt-3 text-sm leading-5 text-[#7F1D1D]" role="status">{message}</p> : null}
    </div>
  );
}
