"use client";

import { useEffect, useState, type FormEvent } from "react";

type Operations = {
  weekKey: string;
  inventory: { byStatus: Record<string, number>; byPool: Record<string, number> };
  batches: Array<{ id: string; slug: string; title: string; status: string; assetCount: number; packConfigured: boolean }>;
  renderFailures: Array<{ id: string; message: string; at: string }>;
  publishFailures: Array<{ id: string; message: string; at: string; platform: string; handle: string }>;
  usage: Array<{ status: string; count: number }>;
  packs: Array<{ organizationId: string; status: string; batchTitle: string }>;
};

function CountGrid({ title, values }: { title: string; values: Record<string, number> }) {
  const entries = Object.entries(values);
  return (
    <section className="rounded-[1.6rem] border border-[#272B31] bg-[#171A1E] p-5">
      <h2 className="text-sm font-semibold">{title}</h2>
      {entries.length === 0 ? <p className="mt-3 text-sm text-[#A4A9B1]">None yet.</p> : null}
      <dl className="mt-4 grid grid-cols-2 gap-3">
        {entries.map(([label, count]) => (
          <div key={label} className="rounded-2xl bg-[#171A1E] px-4 py-3">
            <dt className="text-xs uppercase tracking-[0.12em] text-[#A4A9B1]">{label}</dt>
            <dd className="mt-1 text-2xl font-semibold tracking-tight">{count}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function AdminOperations() {
  const [data, setData] = useState<Operations | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");

  async function load() {
    const response = await fetch("/api/v1/admin/operations");
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      setMessage(typeof body.error === "string" ? body.error : "Operations could not be loaded.");
      return;
    }
    setData(body);
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  async function createBatch(event: FormEvent) {
    event.preventDefault();
    setMessage(null);
    const response = await fetch("/api/v1/admin/library/batches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, slug }),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      setMessage(typeof body.error === "string" ? body.error : "The batch was not created.");
      return;
    }
    setTitle("");
    setSlug("");
    setMessage("Batch created. It stays hidden until you publish it.");
    await load();
  }

  async function publishBatch(id: string) {
    const response = await fetch(`/api/v1/admin/library/batches/${id}/publish`, { method: "POST" });
    const body = await response.json().catch(() => ({}));
    setMessage(response.ok ? "Batch published." : body.error || "The batch was not published.");
    if (response.ok) await load();
  }

  return (
    <div className="flex flex-col gap-6">
      {message ? <p className="rounded-2xl bg-[#F0EEFF] px-4 py-3 text-sm text-[#C53B3B]" role="status">{message}</p> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <CountGrid title="Clips by status" values={data?.inventory.byStatus ?? {}} />
        <CountGrid title="Clips by pool" values={data?.inventory.byPool ?? {}} />
      </div>
      <section className="rounded-[1.6rem] border border-[#272B31] bg-[#171A1E] p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-sm font-semibold">Release batches</h2>
            <p className="mt-1 text-sm text-[#A4A9B1]">A batch stays private until it is published. Pack checkout needs a Polar product on the batch.</p>
          </div>
          <p className="text-sm text-[#A4A9B1]">This week {data?.weekKey ?? "—"} · {data?.usage.map((row) => `${row.count} ${row.status}`).join(", ") || "no allowance rows"}</p>
        </div>
        <form onSubmit={createBatch} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Batch title" className="rounded-xl border border-[#272B31] px-3 py-2 text-sm" required />
          <input value={slug} onChange={(event) => setSlug(event.target.value)} placeholder="2026-12" className="rounded-xl border border-[#272B31] px-3 py-2 text-sm" required />
          <button type="submit" className="rounded-xl bg-[#171717] px-4 py-2 text-sm font-semibold text-white">Create batch</button>
        </form>
        <ul className="mt-4 divide-y divide-[#F1F1EF]">
          {(data?.batches ?? []).map((batch) => (
            <li key={batch.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold">{batch.title}</p>
                <p className="text-sm text-[#A4A9B1]">{batch.slug} · {batch.status} · {batch.assetCount} clips · {batch.packConfigured ? "pack product set" : "no pack product"}</p>
              </div>
              {batch.status === "draft" ? (
                <button type="button" onClick={() => void publishBatch(batch.id)} className="h-10 rounded-full border border-[#272B31] px-4 text-sm font-semibold">Publish batch</button>
              ) : null}
            </li>
          ))}
        </ul>
      </section>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-[1.6rem] border border-[#272B31] bg-[#171A1E] p-5">
          <h2 className="text-sm font-semibold">Failed renders</h2>
          {(data?.renderFailures.length ?? 0) === 0 ? <p className="mt-3 text-sm text-[#A4A9B1]">No failed renders.</p> : null}
          <ul className="mt-3 space-y-3">
            {data?.renderFailures.map((job) => (
              <li key={job.id} className="text-sm leading-relaxed text-[#A4A9B1]">{job.message}</li>
            ))}
          </ul>
        </section>
        <section className="rounded-[1.6rem] border border-[#272B31] bg-[#171A1E] p-5">
          <h2 className="text-sm font-semibold">Failed posts</h2>
          {(data?.publishFailures.length ?? 0) === 0 ? <p className="mt-3 text-sm text-[#A4A9B1]">No failed posts.</p> : null}
          <ul className="mt-3 space-y-3">
            {data?.publishFailures.map((post) => (
              <li key={post.id} className="text-sm leading-relaxed text-[#A4A9B1]">{post.platform} {post.handle}: {post.message}</li>
            ))}
          </ul>
        </section>
      </div>
      <section className="rounded-[1.6rem] border border-[#272B31] bg-[#171A1E] p-5">
        <h2 className="text-sm font-semibold">Content pack purchases</h2>
        <p className="mt-1 text-sm text-[#A4A9B1]">Organization ids only. Payment card details are not stored here.</p>
        {(data?.packs.length ?? 0) === 0 ? <p className="mt-3 text-sm text-[#A4A9B1]">No packs have been purchased.</p> : null}
        <ul className="mt-3 space-y-2">
          {data?.packs.map((pack) => (
            <li key={`${pack.organizationId}-${pack.batchTitle}`} className="text-sm text-[#A4A9B1]">{pack.batchTitle} · {pack.status} · {pack.organizationId}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
