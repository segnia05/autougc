"use client";

import { useEffect, useState, type FormEvent } from "react";

type AssetRow = {
  id: string;
  title: string;
  creatorName: string;
  status: string;
  pool: "launch" | "subscriber" | "batch" | null;
  durationMs: number;
  width: number;
  height: number;
  originalKey: string | null;
  category: { slug: string; name: string } | null;
  batchLinks: Array<{ batchId: string; batch: { title: string } }>;
};

type BatchRow = { id: string; title: string; status: string };

function slugify(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
}

const fieldClass = "rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm";

export function AdminLibraryManager() {
  const [assets, setAssets] = useState<AssetRow[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [batches, setBatches] = useState<BatchRow[]>([]);
  const [placement, setPlacement] = useState<"launch" | "subscriber" | "batch">("launch");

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

  async function ensurePack(form: FormData): Promise<string | null> {
    const existing = String(form.get("batchId") || "");
    if (existing) return existing;
    const packTitle = String(form.get("packTitle") || "").trim();
    const slug = slugify(packTitle);
    if (!packTitle || !slug) {
      setMessage("Name the weekly pack, or choose one that already exists.");
      return null;
    }
    const response = await fetch("/api/v1/admin/library/batches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: packTitle, slug }),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok || typeof body.batch?.id !== "string") {
      setMessage(typeof body.error === "string" ? body.error : "The weekly pack was not created.");
      return null;
    }
    return body.batch.id;
  }

  async function createClip(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title") || "").trim();
    const creatorName = String(form.get("creatorName") || "").trim();
    const categoryName = String(form.get("categoryName") || "").trim();
    const categorySlug = slugify(categoryName);
    const pool = String(form.get("pool") || "");
    if (!categorySlug) {
      setMessage("Enter a reaction category.");
      return;
    }
    const batchId = pool === "batch" ? await ensurePack(form) : undefined;
    if (pool === "batch" && !batchId) return;
    const response = await fetch("/api/v1/admin/library/assets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        creatorName,
        categoryName,
        categorySlug,
        pool,
        ...(batchId ? { batchId } : {}),
      }),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      setMessage(typeof body.error === "string" ? body.error : "The clip was not created.");
      return;
    }
    event.currentTarget.reset();
    setPlacement("launch");
    setSelected(body.asset.id);
    setMessage("Draft created. Upload the video, then publish.");
    await refresh();
  }

  async function saveDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    const form = new FormData(event.currentTarget);
    const pool = String(form.get("pool") || "");
    const categoryName = String(form.get("categoryName") || "").trim();
    const categorySlug = slugify(categoryName);
    const batchId = pool === "batch" ? await ensurePack(form) : undefined;
    if (pool === "batch" && !batchId) return;
    const response = await fetch(`/api/v1/admin/library/assets/${selected}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        creatorName: String(form.get("creatorName") || "").trim(),
        durationMs: Number(form.get("durationMs")),
        width: Number(form.get("width")),
        height: Number(form.get("height")),
        aspectRatio: form.get("aspectRatio"),
        ...(categoryName && categorySlug ? { categoryName, categorySlug } : {}),
        ...(pool === "launch" || pool === "subscriber" || pool === "batch" ? { pool } : { pool: null }),
        ...(batchId ? { batchId } : {}),
      }),
    });
    const body = await response.json().catch(() => ({}));
    setMessage(response.ok ? "Clip details saved." : body.error || "Clip details were not saved.");
    if (response.ok) await refresh();
  }

  async function uploadFile(file: File) {
    if (!selected) return;
    setMessage(null);
    const signed = await fetch(`/api/v1/admin/library/assets/${selected}/upload`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "original", contentType: file.type, byteLength: file.size }),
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
    setMessage(typeof body.error === "string" ? body.error : action === "publish" ? "Published." : action === "archive" ? "Archived." : "Unpublished.");
    await refresh();
  }

  const current = assets.find((asset) => asset.id === selected);
  const placeLabel = (pool: AssetRow["pool"]) =>
    pool === "launch" ? "Launch library" : pool === "subscriber" ? "Monthly library" : pool === "batch" ? "Weekly pack" : "Unclassified";

  return (
    <div className="grid gap-10 lg:grid-cols-[280px_1fr]">
      <div>
        <form onSubmit={createClip} className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold">Add a clip</h2>
          <label className="text-sm" htmlFor="clip-title">Title</label>
          <input id="clip-title" name="title" className={fieldClass} required maxLength={140} />
          <label className="text-sm" htmlFor="clip-creator">Creator name</label>
          <input id="clip-creator" name="creatorName" className={fieldClass} required maxLength={80} />
          <label className="text-sm" htmlFor="clip-category">Reaction category</label>
          <input id="clip-category" name="categoryName" className={fieldClass} required maxLength={80} placeholder="Shocked" />
          <label className="text-sm" htmlFor="clip-pool">Library</label>
          <select id="clip-pool" name="pool" value={placement} onChange={(event) => setPlacement(event.target.value as typeof placement)} className={fieldClass}>
            <option value="launch">Launch library, included with Lifetime</option>
            <option value="subscriber">Monthly library</option>
            <option value="batch">Weekly pack</option>
          </select>
          {placement === "batch" ? (
            <>
              <label className="text-sm" htmlFor="clip-pack">Existing pack</label>
              <select id="clip-pack" name="batchId" defaultValue="" className={fieldClass}>
                <option value="">Create a new pack</option>
                {batches.map((batch) => (
                  <option key={batch.id} value={batch.id}>{batch.title} ({batch.status})</option>
                ))}
              </select>
              <label className="text-sm" htmlFor="clip-pack-name">New pack name</label>
              <input id="clip-pack-name" name="packTitle" className={fieldClass} placeholder="Week of Dec 22" />
            </>
          ) : null}
          <button type="submit" className="rounded-xl bg-[var(--text-primary)] px-3 py-2 text-sm text-[var(--bg-canvas)]">Create draft</button>
        </form>
        <ul className="mt-6 space-y-2">
          {assets.map((asset) => (
            <li key={asset.id}>
              <button type="button" onClick={() => setSelected(asset.id)} className="text-left text-sm">
                {asset.title} <span className="text-[var(--text-secondary)]">({asset.status}, {placeLabel(asset.pool)})</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {current ? (
        <div className="space-y-8">
          <p className="text-sm text-[var(--text-secondary)]">
            {current.creatorName || "No creator name"} · {current.category?.name || "No category"} · Video: {current.originalKey ? "stored" : "missing"}
          </p>
          <form key={current.id} onSubmit={saveDetails} className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm sm:col-span-2">
              Creator name
              <input name="creatorName" defaultValue={current.creatorName} className={`${fieldClass} mt-1 w-full`} required maxLength={80} />
            </label>
            <label className="text-sm sm:col-span-2">
              Reaction category
              <input name="categoryName" defaultValue={current.category?.name ?? ""} className={`${fieldClass} mt-1 w-full`} maxLength={80} />
            </label>
            <input name="durationMs" type="number" min={1} placeholder="Duration ms" defaultValue={current.durationMs || ""} className={fieldClass} required />
            <input name="width" type="number" min={1} placeholder="Width" defaultValue={current.width || ""} className={fieldClass} required />
            <input name="height" type="number" min={1} placeholder="Height" defaultValue={current.height || ""} className={fieldClass} required />
            <select name="aspectRatio" defaultValue="9:16" className={fieldClass}>
              <option value="9:16">9:16</option>
              <option value="1:1">1:1</option>
              <option value="16:9">16:9</option>
            </select>
            <label className="text-sm sm:col-span-2">
              Library
              <select name="pool" defaultValue={current.pool ?? ""} className={`${fieldClass} mt-1 w-full`}>
                <option value="">Unclassified</option>
                <option value="launch">Launch library, included with Lifetime</option>
                <option value="subscriber">Monthly library</option>
                <option value="batch">Weekly pack</option>
              </select>
            </label>
            <select name="batchId" defaultValue={current.batchLinks[0]?.batchId ?? ""} className={`${fieldClass} sm:col-span-2`}>
              <option value="">Create a new pack below</option>
              {batches.map((batch) => (
                <option key={batch.id} value={batch.id}>{batch.title} ({batch.status})</option>
              ))}
            </select>
            <input name="packTitle" placeholder="New pack name, if needed" className={`${fieldClass} sm:col-span-2`} />
            <button type="submit" className="rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm sm:col-span-2">Save details</button>
          </form>
          <label className="inline-block cursor-pointer rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm">
            Upload video
            <input className="sr-only" type="file" accept="video/mp4" onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void uploadFile(file);
            }} />
          </label>
          <div className="flex gap-3">
            <button type="button" onClick={() => publish("publish")} className="rounded-xl bg-[var(--text-primary)] px-4 py-2 text-sm text-[var(--bg-canvas)]">Publish</button>
            <button type="button" onClick={() => publish("unpublish")} className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-sm">Unpublish</button>
            <button type="button" onClick={() => publish("archive")} className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-sm">Archive</button>
          </div>
        </div>
      ) : (
        <p className="text-sm text-[var(--text-secondary)]">Add a clip with its title, creator, category, and library. Then upload the video.</p>
      )}
      {message ? <p className="text-sm lg:col-span-2" role="status">{message}</p> : null}
    </div>
  );
}
