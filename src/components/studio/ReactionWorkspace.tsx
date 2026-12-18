"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ReactionPreview } from "@/components/studio/ReactionPreview";
import { ScheduleModal } from "@/components/studio/ScheduleModal";
import type { ProjectDocument } from "@/lib/library/projectDocument";
import { stampDocument } from "@/lib/library/projectDocument";
import { ReactionTextControls } from "@/components/studio/ReactionTextControls";

type ClipCard = {
  id: string;
  title: string;
  durationMs: number;
  aspectRatio: string;
  available?: boolean;
  lockLabel?: string | null;
};

type ProjectState = {
  id: string;
  title: string;
  durationMs: number;
  width: number;
  height: number;
  sourceAssetId: string | null;
  document: ProjectDocument;
};

const defaultStyle = {
  fontSize: 72,
  color: "#FFFFFF",
  align: "center" as const,
  weight: "bold" as const,
  fontFamily: "sans" as const,
  italic: false,
  background: null as string | null,
  shadow: true,
  shadowColor: "#000000",
};

function overlayDocument(text: string, durationMs: number, previous?: ProjectDocument["elements"][number], rest?: ProjectDocument): ProjectDocument {
  const content = text.trim().slice(0, 280);
  const others = (rest?.elements ?? []).filter((element) => element.id !== previous?.id);
  if (!content && !previous) return stampDocument({ schemaVersion: rest?.schemaVersion ?? 1, elements: others, captions: rest?.captions });
  if (!content) return stampDocument({ schemaVersion: rest?.schemaVersion ?? 1, elements: others, captions: rest?.captions });
  return stampDocument({
    schemaVersion: rest?.schemaVersion ?? 1,
    captions: rest?.captions,
    elements: [
      ...others,
      {
        id: previous?.id ?? "overlay",
        type: "text",
        startMs: previous?.startMs ?? 0,
        endMs: previous?.endMs ?? Math.max(1, durationMs),
        position: previous?.position ?? { x: 0.5, y: 0.42 },
        animation: previous?.animation,
        size: previous?.size,
        content,
        style: { ...defaultStyle, ...previous?.style },
      },
    ],
  });
}

function overlayText(document: ProjectDocument): string {
  return document.elements[0]?.content ?? "";
}

export function ReactionWorkspace() {
  const router = useRouter();
  const params = useSearchParams();
  const projectId = params.get("project");
  const assetId = params.get("asset");
  const [tab, setTab] = useState<"script" | "clips">("script");
  const [project, setProject] = useState<ProjectState | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [overlay, setOverlay] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [website, setWebsite] = useState("");
  const [textSource, setTextSource] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<Array<{ hook: string }>>([]);
  const [clips, setClips] = useState<ClipCard[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [exportUrl, setExportUrl] = useState<string | null>(null);
  const [exportVideoId, setExportVideoId] = useState<string | null>(null);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const projectRef = useRef<ProjectState | null>(null);
  const selectedRef = useRef<string | null>(null);
  const past = useRef<ProjectDocument[]>([]);
  const future = useRef<ProjectDocument[]>([]);
  const lastSnapshot = useRef(0);
  const saveChain = useRef(Promise.resolve());
  const saveTimer = useRef<number | null>(null);

  useEffect(() => {
    projectRef.current = project;
  }, [project]);

  useEffect(() => {
    selectedRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    const social = params.get("social");
    const platform = params.get("platform") || "That platform";
    if (social === "unavailable") {
      setMessage(`${platform} posting is not configured, so the account was not connected.`);
    } else if (social === "not_saved") {
      setMessage("The account signed in, but it could not be saved.");
    } else if (social === "limit") {
      setMessage("This plan has no room for another connected account.");
    } else if (params.get("connected") === "true") {
      const handle = params.get("handle");
      setMessage(handle ? `${handle} is connected. Export a video, then schedule it.` : "The account is connected.");
    }
  }, [params]);

  useEffect(() => {
    if (!projectId) return;
    let ignore = false;
    void fetch(`/api/v1/projects/${projectId}`)
      .then(async (response) => {
        const body = await response.json();
        if (ignore || !response.ok) {
          setMessage(body.error || "This project could not be opened.");
          return;
        }
        const loaded = body.project as ProjectState;
        const document =
          (loaded.document?.schemaVersion === 1 || loaded.document?.schemaVersion === 2) && Array.isArray(loaded.document.elements)
            ? loaded.document
            : { schemaVersion: 1 as const, elements: [] };
        setProject({ ...loaded, document });
        setOverlay(overlayText(document));
        setSelectedId(document.elements[0]?.id ?? null);
        if (loaded.sourceAssetId) {
          const preview = await fetch(`/api/v1/library/${loaded.sourceAssetId}/preview`);
          const previewBody = await preview.json().catch(() => ({}));
          if (!ignore) setVideoUrl(typeof previewBody.url === "string" ? previewBody.url : null);
        }
      });
    return () => {
      ignore = true;
    };
  }, [projectId]);

  useEffect(() => {
    if (projectId || !assetId) return;
    let ignore = false;
    setBusy("Opening clip...");
    void fetch("/api/v1/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sourceAssetId: assetId }),
    })
      .then(async (response) => {
        const body = await response.json().catch(() => ({}));
        if (ignore) return;
        setBusy(null);
        if (!response.ok) {
          setMessage(typeof body.error === "string" ? body.error : "Sign in with library access to edit this clip.");
          return;
        }
        router.replace(`/studio?project=${body.project.id}`);
      })
      .catch(() => {
        if (!ignore) {
          setBusy(null);
          setMessage("This clip could not be opened.");
        }
      });
    return () => {
      ignore = true;
    };
  }, [assetId, projectId, router]);

  useEffect(() => {
    let ignore = false;
    void fetch("/api/v1/library?limit=24")
      .then(async (response) => {
        const body = await response.json();
        if (ignore || !response.ok) return;
        setClips(body.items ?? []);
        setNextCursor(body.nextCursor ?? null);
      });
    return () => {
      ignore = true;
    };
  }, []);

  function rememberProject(next: ProjectState | null) {
    projectRef.current = next;
    setProject(next);
  }

  async function persistDocument(document: ProjectDocument, id: string) {
    const response = await fetch(`/api/v1/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ document }),
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      setMessage(body.error || "The text could not be saved.");
      return false;
    }
    return true;
  }

  function enqueueSave(document: ProjectDocument, id: string) {
    const task = saveChain.current.then(() => persistDocument(document, id));
    saveChain.current = task.then(
      () => undefined,
      () => undefined,
    );
    return task;
  }

  function saveDocument(document: ProjectDocument, id: string) {
    const current = projectRef.current;
    if (current && current.id === id) rememberProject({ ...current, document });
    else setProject((existing) => (existing && existing.id === id ? { ...existing, document } : existing));
    return enqueueSave(document, id);
  }

  async function flushSaves() {
    if (saveTimer.current) {
      window.clearTimeout(saveTimer.current);
      saveTimer.current = null;
    }
    const current = projectRef.current;
    if (current) await enqueueSave(current.document, current.id);
    else await saveChain.current;
  }

  function syncHistory() {
    setCanUndo(past.current.length > 0);
    setCanRedo(future.current.length > 0);
  }

  function editDocument(next: ProjectDocument) {
    const current = projectRef.current;
    if (!current) return;
    const now = Date.now();
    if (now - lastSnapshot.current > 400) {
      past.current = [...past.current, current.document].slice(-50);
      future.current = [];
      lastSnapshot.current = now;
      syncHistory();
    }
    const layer = next.elements.find((element) => element.id === selectedRef.current) ?? next.elements[0];
    if (layer) setOverlay(layer.content);
    void saveDocument(next, current.id);
  }

  function undoDocument() {
    const current = projectRef.current;
    const previous = past.current.pop();
    if (!current || !previous) return;
    future.current.push(current.document);
    lastSnapshot.current = Date.now();
    syncHistory();
    setOverlay(previous.elements[0]?.content ?? "");
    void saveDocument(previous, current.id);
  }

  function redoDocument() {
    const current = projectRef.current;
    const next = future.current.pop();
    if (!current || !next) return;
    past.current = [...past.current, current.document].slice(-50);
    lastSnapshot.current = Date.now();
    syncHistory();
    setOverlay(next.elements[0]?.content ?? "");
    void saveDocument(next, current.id);
  }

  function beginGesture() {
    const current = projectRef.current;
    if (!current) return;
    past.current = [...past.current, current.document].slice(-50);
    future.current = [];
    lastSnapshot.current = Date.now();
    syncHistory();
  }

  function placeLayer(id: string, patch: Partial<ProjectDocument["elements"][number]>) {
    const current = projectRef.current;
    if (!current) return;
    const document = stampDocument({
      ...current.document,
      elements: current.document.elements.map((element) => element.id === id ? { ...element, ...patch } : element),
    });
    rememberProject({ ...current, document });
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      saveTimer.current = null;
      const latest = projectRef.current;
      if (latest) void enqueueSave(latest.document, latest.id);
    }, 180);
  }

  function moveOverlay(id: string, x: number, y: number) {
    placeLayer(id, { position: { x, y } });
  }

  function resizeOverlay(id: string, width: number, height: number) {
    placeLayer(id, { size: { width, height } });
  }

  async function saveOverlay(text: string, durationMs: number, id: string, previous?: ProjectDocument["elements"][number]) {
    const document = overlayDocument(text, durationMs, previous, projectRef.current?.document);
    setOverlay(text);
    editDocument(document);
  }

  function updateStyle(patch: Partial<NonNullable<ProjectDocument["elements"][number]["style"]>>) {
    const current = projectRef.current;
    if (!current) return;
    const previous = current.document.elements.find((element) => element.id === selectedRef.current) ?? current.document.elements[0];
    if (!previous) return;
    editDocument(stampDocument({
      ...current.document,
      elements: current.document.elements.map((element) => element.id === previous.id ? { ...element, style: { ...defaultStyle, ...element.style, ...patch } } : element),
    }));
  }

  async function generateFromWebsite() {
    if (!project) return;
    setBusy("Reading the website...");
    setMessage(null);
    setSuggestions([]);
    try {
      const scraped = await fetch("/api/v1/projects/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: website, purpose: "overlay" }),
      });
      const scrapeBody = await scraped.json();
      if (!scraped.ok || !scrapeBody.success) {
        throw new Error(scrapeBody.error?.message || "That page could not be read.");
      }
      const page = scrapeBody.data;
      setBusy("Writing overlay text...");
      const generated = await fetch("/api/v1/scripts/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brandName: page.brandName || "Brand",
          pageTitle: page.pageTitle || page.brandName || "Product",
          summary: page.summary || page.valueProposition || "Product",
          headings: Array.isArray(page.headings) ? page.headings.slice(0, 6) : [],
        }),
      });
      const scriptBody = await generated.json();
      if (!generated.ok || !scriptBody.success) {
        throw new Error(scriptBody.error?.message || "Text could not be written.");
      }
      const scripts = scriptBody.data?.scripts ?? [];
      const source = scriptBody.data?.source === "ai" ? "Written from the website." : "Template text. AI writing is unavailable, so this was not generated by the model.";
      setTextSource(source);
      setSuggestions(scripts.map((script: { hook?: string }) => ({ hook: script.hook || "" })).filter((script: { hook: string }) => script.hook));
      const first = scripts[0]?.hook || "";
      setOverlay(first);
      const target = project.document.elements.find((element) => element.id === selectedRef.current) ?? project.document.elements[0];
      await saveOverlay(first, project.durationMs, project.id, target);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The website could not be used.");
    } finally {
      setBusy(null);
    }
  }

  async function chooseClip(assetId: string) {
    const clip = clips.find((item) => item.id === assetId);
    if (clip?.available === false) {
      setBusy(null);
      setMessage(clip.lockLabel || "This clip is not included in the current plan.");
      return;
    }
    if (!projectId) {
      setBusy("Opening clip...");
      const response = await fetch("/api/v1/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceAssetId: assetId }),
      });
      const body = await response.json().catch(() => ({}));
      setBusy(null);
      if (!response.ok) {
        setMessage(body.error || "This clip could not be opened.");
        return;
      }
      router.replace(`/studio?project=${body.project.id}`);
      return;
    }
    if (!project) return;
    setBusy("Switching clip...");
    await flushSaves();
    const response = await fetch(`/api/v1/projects/${project.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sourceAssetId: assetId }),
    });
    const body = await response.json().catch(() => ({}));
    setBusy(null);
    if (!response.ok) {
      setMessage(body.error || "That clip could not be selected.");
      return;
    }
    const next = body.project as ProjectState;
    rememberProject(next);
    const preview = await fetch(`/api/v1/library/${assetId}/preview`);
    const previewBody = await preview.json().catch(() => ({}));
    setVideoUrl(typeof previewBody.url === "string" ? previewBody.url : null);
  }

  async function exportVideo() {
    const current = projectRef.current;
    if (!current) return;
    setBusy("Saving...");
    setMessage(null);
    setExportUrl(null);
    await flushSaves();
    setBusy("Exporting...");
    const response = await fetch(`/api/v1/projects/${current.id}/export`, { method: "POST" });
    const body = await response.json().catch(() => ({}));
    if (!response.ok || typeof body.jobId !== "string") {
      setBusy(null);
      setMessage(body.error || "Export did not start.");
      return;
    }
    for (let attempt = 0; attempt < 40; attempt += 1) {
      await new Promise((resolve) => window.setTimeout(resolve, 3000));
      const statusResponse = await fetch(`/api/v1/videos/render/status?jobId=${body.jobId}`);
      const statusBody = await statusResponse.json().catch(() => ({}));
      if (statusBody.status === "completed" && statusBody.result?.videoUrl) {
        setExportUrl(statusBody.result.videoUrl);
        setExportVideoId(statusBody.result.videoId || body.videoId || null);
        setBusy(null);
        setMessage("Export ready. This file has no narration.");
        return;
      }
      if (statusBody.status === "failed") {
        setBusy(null);
        setMessage(statusBody.error || "Export failed. The credit was returned.");
        return;
      }
      setBusy(statusBody.status === "rendering" ? "Rendering..." : "Waiting to render...");
    }
    setBusy(null);
    setMessage("The export is still rendering. It will appear in Exports when the file is stored.");
  }

  async function loadMoreClips() {
    if (!nextCursor) return;
    const response = await fetch(`/api/v1/library?limit=24&cursor=${encodeURIComponent(nextCursor)}`);
    const body = await response.json().catch(() => ({}));
    if (!response.ok) return;
    setClips((current) => [...current, ...(body.items ?? [])]);
    setNextCursor(body.nextCursor ?? null);
  }

  const activeLayer = project?.document.elements.find((element) => element.id === selectedId) ?? project?.document.elements[0];

  return (
    <div className="min-h-screen bg-[#0B0C0E] text-[#F5F6F7]">
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-[#272B31] bg-[#111316] px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/projects" className="text-xs text-[#A3A3A3]">Projects</Link>
          <span className="truncate text-sm font-medium">{project?.title || "Studio"}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!exportVideoId}
            onClick={() => setScheduleOpen(true)}
            className="h-9 rounded-full border border-[#272B31] bg-[#171A1E] px-3 text-sm text-[#F5F6F7] disabled:opacity-40"
          >
            Schedule post
          </button>
          <button
            type="button"
            disabled={!project || Boolean(busy)}
            onClick={() => void exportVideo()}
            className="h-9 rounded-full bg-[#E7B66F] px-4 text-sm font-semibold text-[#1A1408] disabled:opacity-40"
          >
            Export video
          </button>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl items-start gap-8 px-4 py-8 lg:grid-cols-[420px_1fr]">
        <div className="mx-auto w-full max-w-[380px] lg:sticky lg:top-24">
          <p className="mb-3 text-center text-[11px] font-semibold text-[#A4A9B1]">Live preview</p>
          <div className="rounded-[2.4rem] border border-[#272B31] bg-[#F7F4EF] p-3 shadow-[0_20px_50px_rgba(24,24,27,0.08)]">
            <div className="aspect-[9/16] overflow-hidden rounded-[1.8rem] bg-black">
              {project ? (
                <ReactionPreview
                  videoUrl={videoUrl ?? ""}
                  durationMs={project.durationMs}
                  width={project.width || 720}
                  height={project.height || 1280}
                  elements={project.document.elements}
                  captions={project.document.captions}
                  selectedId={selectedId}
                  onSelect={setSelectedId}
                  onMove={moveOverlay}
                  onResize={resizeOverlay}
                  onGestureStart={beginGesture}
                  onGestureEnd={() => undefined}
                />
              ) : (
                <p className="p-6 text-sm text-white">Choose a reaction clip to start.</p>
              )}
            </div>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-5">
          <div className="grid grid-cols-2 rounded-2xl bg-[#171A1E] p-1.5 shadow-sm ring-1 ring-[#272B31]">
            {([
              ["script", "Write"],
              ["clips", "Choose clip"],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`h-12 rounded-xl text-sm font-semibold ${tab === id ? "bg-[#E7B66F] text-[#1A1408]" : "text-[#A4A9B1]"}`}
              >
                {label}
              </button>
            ))}
          </div>

          {(busy || message || exportUrl) && (
            <div className="rounded-2xl bg-[#171A1E] px-4 py-3 text-sm shadow-sm ring-1 ring-[#272B31]" role="status">
              {busy ? <p className="font-medium">{busy}</p> : null}
              {message ? <p className="text-[#A4A9B1]">{message}</p> : null}
              {exportUrl ? <a className="mt-1 inline-block font-semibold text-[#E7B66F] underline" href={exportUrl}>Download the video</a> : null}
            </div>
          )}

          {tab === "script" ? (
            <section className="flex flex-col gap-5">
              <div className="rounded-3xl bg-[#171A1E] p-6 text-[#F5F6F7]">
                <h2 className="text-lg font-semibold">From your website</h2>
                <p className="mt-2 text-sm leading-relaxed text-white/70">Paste a product page. Studio writes a line you can edit.</p>
                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <input
                    value={website}
                    onChange={(event) => setWebsite(event.target.value)}
                    placeholder="https://yourproduct.com"
                    className="h-12 flex-1 rounded-xl border border-white/15 bg-[#171A1E]/10 px-4 text-base text-white placeholder:text-white/40"
                  />
                  <button
                    type="button"
                    disabled={!project || !website || Boolean(busy)}
                    onClick={() => void generateFromWebsite()}
                    className="h-12 rounded-xl bg-[#E7B66F] px-5 text-sm font-semibold text-[#1A1408] disabled:opacity-40"
                  >
                    Write the line
                  </button>
                </div>
              </div>

              <div className="rounded-3xl bg-[#171A1E] p-6 shadow-sm ring-1 ring-[#272B31]">
                <div className="mb-4 flex items-end justify-between gap-3">
                  <h2 className="text-lg font-semibold">Text on the video</h2>
                  <div className="flex gap-2">
                    <button type="button" disabled={!canUndo} onClick={undoDocument} className="h-9 rounded-full bg-[#111316] px-3 text-sm font-semibold disabled:opacity-40">Undo</button>
                    <button type="button" disabled={!canRedo} onClick={redoDocument} className="h-9 rounded-full bg-[#111316] px-3 text-sm font-semibold disabled:opacity-40">Redo</button>
                  </div>
                </div>
                <textarea
                  value={activeLayer?.content ?? ""}
                  onChange={(event) => {
                    const value = event.target.value;
                    setOverlay(value);
                    setTextSource("You wrote this.");
                    if (project && activeLayer) void saveOverlay(value, project.durationMs, project.id, activeLayer);
                  }}
                  rows={4}
                  placeholder="Type the line that appears on the clip"
                  className="w-full rounded-2xl border border-[#272B31] bg-[#111316] px-4 py-4 text-base leading-relaxed outline-none focus:border-[#F5F6F7]"
                />
                {textSource ? <p className="mt-3 text-sm text-[#A4A9B1]">{textSource}</p> : null}
                {suggestions.length > 0 ? (
                  <div className="mt-4 grid gap-2">
                    {suggestions.map((suggestion) => (
                      <button
                        key={suggestion.hook}
                        type="button"
                        onClick={() => {
                          setOverlay(suggestion.hook);
                          if (project) {
                            const target = project.document.elements.find((element) => element.id === selectedId) ?? project.document.elements[0];
                            void saveOverlay(suggestion.hook, project.durationMs, project.id, target);
                          }
                        }}
                        className="rounded-2xl border border-[#272B31] px-4 py-3 text-left text-sm leading-relaxed hover:border-[#F5F6F7]"
                      >
                        {suggestion.hook}
                      </button>
                    ))}
                  </div>
                ) : null}

                {project ? (
                <div className="mt-8">
                  <ReactionTextControls
                    document={project.document}
                    durationMs={project.durationMs}
                    selectedId={activeLayer?.id ?? null}
                    onSelect={setSelectedId}
                    onChange={(document) => editDocument(document)}
                  />
                </div>
                ) : null}

                <div className="mt-8 border-t border-[#F1F1EF] pt-6">
                  <h3 className="text-base font-semibold">Look</h3>
                  <p className="mt-1 text-sm text-[#A4A9B1]">Drag the words on the video to move them.</p>
                  <label className="mt-5 block text-sm font-medium">
                    Size · {activeLayer?.style.fontSize ?? 72}
                    <input type="range" min={24} max={160} value={activeLayer?.style.fontSize ?? 72} onChange={(event) => updateStyle({ fontSize: Number(event.target.value) })} className="mt-3 h-2 w-full accent-[#F5F6F7]" />
                  </label>
                  <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {(["sans", "serif", "mono", "display"] as const).map((family) => (
                      <button key={family} type="button" onClick={() => updateStyle({ fontFamily: family })} className={`h-11 rounded-xl text-sm font-medium capitalize ${(activeLayer?.style.fontFamily ?? "sans") === family ? "bg-[#E7B66F] text-[#1A1408]" : "bg-[#111316] text-[#F5F6F7]"}`}>{family}</button>
                    ))}
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {(["regular", "semibold", "bold"] as const).map((weight) => (
                      <button key={weight} type="button" onClick={() => updateStyle({ weight })} className={`h-11 rounded-xl text-sm capitalize ${(activeLayer?.style.weight ?? "bold") === weight ? "bg-[#E7B66F] text-[#1A1408]" : "bg-[#111316]"}`}>{weight}</button>
                    ))}
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {(["left", "center", "right"] as const).map((align) => (
                      <button key={align} type="button" onClick={() => updateStyle({ align })} className={`h-11 rounded-xl text-sm capitalize ${(activeLayer?.style.align ?? "center") === align ? "bg-[#E7B66F] text-[#1A1408]" : "bg-[#111316]"}`}>{align}</button>
                    ))}
                  </div>
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <label className="flex h-14 items-center justify-between rounded-2xl bg-[#111316] px-4 text-sm font-medium">
                      Color
                      <input aria-label="Text color" type="color" value={activeLayer?.style.color ?? "#FFFFFF"} onChange={(event) => updateStyle({ color: event.target.value })} className="h-9 w-12 cursor-pointer rounded-lg border-0 bg-transparent" />
                    </label>
                    <label className="flex h-14 items-center justify-between rounded-2xl bg-[#111316] px-4 text-sm font-medium">
                      Background
                      <input aria-label="Text background" type="color" value={activeLayer?.style.background || "#111111"} onChange={(event) => updateStyle({ background: event.target.value })} className="h-9 w-12 cursor-pointer rounded-lg border-0 bg-transparent" />
                    </label>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={() => updateStyle({ background: null })} className="h-11 rounded-xl bg-[#111316] px-4 text-sm">No background</button>
                    <button type="button" onClick={() => updateStyle({ italic: !(activeLayer?.style.italic ?? false) })} className={`h-11 rounded-xl px-4 text-sm ${(activeLayer?.style.italic ?? false) ? "bg-[#E7B66F] text-[#1A1408]" : "bg-[#111316]"}`}>Italic</button>
                    <button type="button" onClick={() => updateStyle({ shadow: activeLayer?.style.shadow === false })} className={`h-11 rounded-xl px-4 text-sm ${activeLayer?.style.shadow === false ? "bg-[#111316]" : "bg-[#E7B66F] text-[#1A1408]"}`}>Shadow</button>
                    <label className="flex h-11 items-center gap-2 rounded-xl bg-[#111316] px-4 text-sm">
                      Shadow color
                      <input aria-label="Shadow color" type="color" value={activeLayer?.style.shadowColor ?? "#000000"} onChange={(event) => updateStyle({ shadowColor: event.target.value, shadow: true })} className="h-7 w-8 cursor-pointer border-0 bg-transparent" />
                    </label>
                  </div>
                </div>
              </div>
            </section>
          ) : (
            <section className="rounded-3xl bg-[#171A1E] p-6 shadow-sm ring-1 ring-[#272B31]">
              <h2 className="text-lg font-semibold">Choose a clip</h2>
              <p className="mt-1 text-sm text-[#A4A9B1]">The videos already in the library. Tap one to use it.</p>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {clips.map((clip) => {
                  const selected = project?.sourceAssetId === clip.id;
                  return (
                    <li key={clip.id}>
                      <button
                        type="button"
                        onClick={() => void chooseClip(clip.id)}
                        className={`w-full rounded-2xl border px-4 py-4 text-left ${selected ? "border-[#E7B66F] bg-[#E7B66F] text-[#1A1408]" : "border-[#272B31] bg-[#111316]"}`}
                      >
                        <span className="block text-base font-semibold">{clip.title}</span>
                        <span className={`mt-1 block text-sm ${selected ? "text-[#1A1408]/70" : "text-[#A4A9B1]"}`}>{Math.round(clip.durationMs / 1000)}s · {clip.aspectRatio}</span>
                        {clip.available === false ? <span className="mt-3 block text-sm font-semibold">{clip.lockLabel || "Not in a plan yet"}</span> : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
              {clips.length === 0 ? <p className="mt-4 text-sm text-[#A4A9B1]">No clips are published yet.</p> : null}
              {nextCursor ? (
                <button type="button" onClick={() => void loadMoreClips()} className="mt-4 h-11 text-sm font-semibold underline">
                  Show more clips
                </button>
              ) : null}
            </section>
          )}
        </div>
      </main>
      <ScheduleModal
        isOpen={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        defaultCaption={overlay}
        videoId={exportVideoId || undefined}
        returnPath={project ? `/studio?project=${project.id}` : "/studio"}
      />
    </div>
  );
}
