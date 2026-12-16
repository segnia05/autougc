"use client";

import { useEffect, useState, type FormEvent } from "react";

type AssetRow = {
  id: string;
  title: string;
  status: string;
  durationMs: number;
  width: number;
  height: number;
  posterKey: string | null;
  previewKey: string | null;
  originalKey: string | null;
};

export function AdminLibraryManager() {
  const [assets, setAssets] = useState<AssetRow[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [batches, setBatches] = useState<Array<{ id: string; title: string; status: string }>>([]);

  async function refresh() {
    const response = await fetch("/api/v1/admin/library/assets");
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      setMessage(typeof body.error === "string" ? body.error : "The catalog could not be loaded.");
      return;
    }
    setAssets(body.assets ?? []);
    const batchesResponse = await fetch("/api/v1/admin/library/batches");
    const batchesBody = await batchesResponse.json().catch(() => ({}));
    if (batchesResponse.ok) setBatches(batchesBody.batches ?? []);
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refresh();
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  async function createClip(event: FormEvent) {
    event.preventDefault();
    setMessage(null);
    const response = await fetch("/api/v1/admin/library/assets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      setMessage(typeof body.error === "string" ? body.error : "The clip was not created.");
      return;
    }
    setTitle("");
    setSelected(body.asset.id);
    await refresh();
  }

  async function saveMeasurements(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    const form = new FormData(event.currentTarget);
    const pool = String(form.get("pool") || "");
    const emotion = String(form.get("emotion") || "");
    const batchId = String(form.get("batchId") || "");
    const response = await fetch(`/api/v1/admin/library/assets/${selected}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        durationMs: Number(form.get("durationMs")),
        width: Number(form.get("width")),
        height: Number(form.get("height")),
        aspectRatio: form.get("aspectRatio"),
        ...(pool === "launch" || pool === "subscriber" || pool === "batch" ? { pool } : {}),
        ...(emotion ? { primaryEmotionSlug: emotion } : {}),
        ...(batchId ? { batchId } : {}),
      }),
    });
    const body = await response.json().catch(() => ({}));
    setMessage(response.ok ? "Measurements saved." : body.error || "Measurements were not saved.");
    if (response.ok) await refresh();
  }

  async function uploadFile(kind: "poster" | "preview" | "original", file: File) {
    if (!selected) return;
    setMessage(null);
    const signed = await fetch(`/api/v1/admin/library/assets/${selected}/upload`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, contentType: file.type, byteLength: file.size }),
    });
    const signedBody = await signed.json().catch(() => ({}));
    if (!signed.ok || typeof signedBody.uploadUrl !== "string") {
      setMessage(typeof signedBody.error === "string" ? signedBody.error : "Upload could not start.");
      return;
    }
    const put = await fetch(signedBody.uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: file,
    });
    setMessage(put.ok ? "Video uploaded." : "Video upload failed. Check storage CORS and credentials.");
    if (put.ok) await refresh();
  }

  async function publish(action: "publish" | "unpublish" | "archive") {
    if (!selected) return;
    const response = await fetch(`/api/v1/admin/library/assets/${selected}/publish`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const body = await response.json().catch(() => ({}));
    setMessage(typeof body.error === "string" ? body.error : action === "publish" ? "Published." : action === "archive" ? "Archived. Existing projects stay, and this clip leaves the library." : "Unpublished.");
    await refresh();
  }

  const current = assets.find((asset) => asset.id === selected);

  return (
    <div className="grid gap-10 lg:grid-cols-[240px_1fr]">
      <div>
        <form onSubmit={createClip} className="flex flex-col gap-2">
          <label className="text-sm" htmlFor="clip-title">New clip title</label>
          <input id="clip-title" value={title} onChange={(event) => setTitle(event.target.value)} className="rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm" required />
          <button type="submit" className="rounded-xl bg-[var(--text-primary)] px-3 py-2 text-sm text-[var(--bg-canvas)]">Create draft</button>
        </form>
        <ul className="mt-6 space-y-2">
          {assets.map((asset) => (
            <li key={asset.id}>
              <button type="button" onClick={() => setSelected(asset.id)} className="text-left text-sm">
                {asset.title} <span className="text-[var(--text-secondary)]">({asset.status})</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {current ? (
        <div className="space-y-8">
          <p className="text-sm text-[var(--text-secondary)]">
            Video: {current.originalKey ? "stored" : "missing"}
          </p>
          <form onSubmit={saveMeasurements} className="grid gap-3 sm:grid-cols-4">
            <input name="durationMs" type="number" min={1} placeholder="Duration ms" defaultValue={current.durationMs || ""} className="rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm" required />
            <input name="width" type="number" min={1} placeholder="Width" defaultValue={current.width || ""} className="rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm" required />
            <input name="height" type="number" min={1} placeholder="Height" defaultValue={current.height || ""} className="rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm" required />
            <select name="aspectRatio" defaultValue="9:16" className="rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm">
              <option value="9:16">9:16</option>
              <option value="1:1">1:1</option>
              <option value="16:9">16:9</option>
            </select>
            <select name="pool" defaultValue="" className="rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm">
              <option value="">Unclassified</option>
              <option value="launch">Launch library</option>
              <option value="subscriber">Monthly library</option>
              <option value="batch">Content pack</option>
            </select>
            <input name="emotion" placeholder="Emotion slug" className="rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm" />
            <select name="batchId" defaultValue="" className="rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm sm:col-span-2">
              <option value="">No release batch</option>
              {batches.map((batch) => (
                <option key={batch.id} value={batch.id}>{batch.title} ({batch.status})</option>
              ))}
            </select>
            <button type="submit" className="rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm sm:col-span-4">Save measurements</button>
          </form>
          <label className="inline-block cursor-pointer rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm">
            Upload video
            <input className="sr-only" type="file" accept="video/mp4" onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void uploadFile("original", file);
            }} />
          </label>
          <div className="flex gap-3">
            <button type="button" onClick={() => publish("publish")} className="rounded-xl bg-[var(--text-primary)] px-4 py-2 text-sm text-[var(--bg-canvas)]">Publish</button>
            <button type="button" onClick={() => publish("unpublish")} className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-sm">Unpublish</button>
            <button type="button" onClick={() => publish("archive")} className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-sm">Archive</button>
          </div>
        </div>
      ) : (
        <p className="text-sm text-[var(--text-secondary)]">Create a draft, then upload the reaction video.</p>
      )}
      {message ? <p className="text-sm lg:col-span-2" role="status">{message}</p> : null}
    </div>
  );
}
