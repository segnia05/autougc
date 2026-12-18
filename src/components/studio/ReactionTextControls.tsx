"use client";

import type { ProjectDocument } from "@/lib/library/projectDocument";
import { stampDocument } from "@/lib/library/projectDocument";

const animations = ["none", "fade", "pop", "slide_up"] as const;

export function ReactionTextControls({
  document,
  durationMs,
  selectedId,
  onSelect,
  onChange,
}: {
  document: ProjectDocument;
  durationMs: number;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onChange: (next: ProjectDocument) => void;
}) {
  const elements = document.elements ?? [];
  const captions = document.captions ?? [];
  const duration = Math.max(1, durationMs);
  const selected = elements.find((element) => element.id === selectedId) ?? elements[0] ?? null;

  function commit(next: ProjectDocument) {
    onChange(stampDocument(next));
  }

  function updateElement(id: string, patch: Partial<ProjectDocument["elements"][number]>) {
    commit({
      ...document,
      elements: elements.map((element) => element.id === id ? { ...element, ...patch } : element),
    });
  }

  function setTiming(id: string, startMs: number, endMs: number) {
    const start = Math.max(0, Math.min(Math.round(startMs), duration - 1));
    const end = Math.max(start + 1, Math.min(Math.round(endMs), duration));
    updateElement(id, { startMs: start, endMs: end });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-semibold">Layers</h3>
        <button
          type="button"
          className="h-10 rounded-full bg-[#171717] px-4 text-sm font-semibold text-white"
          onClick={() => {
            const id = crypto.randomUUID();
            onSelect(id);
            commit({
              ...document,
              elements: [
                ...elements,
                {
                  id,
                  type: "text",
                  startMs: 0,
                  endMs: Math.max(1, Math.min(duration, 2000)),
                  position: { x: 0.5, y: 0.42 },
                  content: "New line",
                  animation: "none",
                  style: { fontSize: 64, color: "#FFFFFF", align: "center", weight: "bold" },
                },
              ],
            });
          }}
        >
          Add layer
        </button>
      </div>
      {elements.length === 0 ? <p className="text-sm text-[#737373]">Add a layer. It stays on the clip from the start time to the end time.</p> : null}
      <div className="flex flex-col gap-2">
        {elements.map((element, index) => {
          const active = element.id === selected?.id;
          return (
            <button
              key={element.id}
              type="button"
              onClick={() => onSelect(element.id)}
              className={`rounded-2xl border px-4 py-3 text-left ${active ? "border-[#171717] bg-[#171717] text-white" : "border-[#272B31] bg-[#111316]"}`}
            >
              <span className="block text-sm font-semibold">Layer {index + 1}</span>
              <span className={`mt-1 block truncate text-sm ${active ? "text-white/70" : "text-[#737373]"}`}>{element.content || "Empty"}</span>
            </button>
          );
        })}
      </div>
      {selected ? (
        <div className="rounded-2xl bg-[#111316] p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-sm font-semibold">Timing</p>
            <div className="flex gap-2">
              <button
                type="button"
                className="h-9 rounded-full bg-[#1D2126] px-3 text-sm font-medium"
                onClick={() => {
                  const id = crypto.randomUUID();
                  onSelect(id);
                  commit({
                    ...document,
                    elements: [
                      ...elements,
                      {
                        ...selected,
                        id,
                        position: { x: selected.position.x, y: Math.min(0.94, selected.position.y + 0.08) },
                      },
                    ],
                  });
                }}
              >
                Duplicate
              </button>
              <button
                type="button"
                className="h-9 rounded-full bg-[#1D2126] px-3 text-sm font-medium"
                onClick={() => commit({ ...document, elements: elements.filter((element) => element.id !== selected.id) })}
              >
                Delete
              </button>
            </div>
          </div>
          <div className="relative h-3 rounded-full bg-[#1D2126]">
            <div
              className="absolute top-0 h-3 rounded-full bg-[#E7B66F]"
              style={{
                left: `${(selected.startMs / duration) * 100}%`,
                width: `${Math.max(2, ((selected.endMs - selected.startMs) / duration) * 100)}%`,
              }}
            />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <label className="text-sm">
              Starts
              <input aria-label="Layer start" type="range" min={0} max={duration - 1} value={selected.startMs} onChange={(event) => setTiming(selected.id, Number(event.target.value), selected.endMs)} className="mt-2 w-full accent-[#171717]" />
            </label>
            <label className="text-sm">
              Ends
              <input aria-label="Layer end" type="range" min={1} max={duration} value={selected.endMs} onChange={(event) => setTiming(selected.id, selected.startMs, Number(event.target.value))} className="mt-2 w-full accent-[#171717]" />
            </label>
          </div>
          <p className="mt-2 text-sm text-[#737373]">{(selected.startMs / 1000).toFixed(1)}s to {(selected.endMs / 1000).toFixed(1)}s</p>
          <label className="mt-4 block text-sm font-medium">
            Motion
            <select
              aria-label="Layer motion"
              value={selected.animation ?? "none"}
              onChange={(event) => updateElement(selected.id, { animation: event.target.value as (typeof animations)[number] })}
              className="mt-2 h-11 w-full rounded-xl border border-[#272B31] bg-[#1D2126] px-3 text-sm"
            >
              {animations.map((animation) => <option key={animation} value={animation}>{animation === "slide_up" ? "Slide up" : animation === "none" ? "None" : animation === "fade" ? "Fade" : "Pop"}</option>)}
            </select>
          </label>
        </div>
      ) : null}
      <div className="flex items-center justify-between gap-3 border-t border-[#F1F1EF] pt-4">
        <h3 className="text-base font-semibold">Captions</h3>
        <button
          type="button"
          className="h-10 rounded-full border border-[#272B31] px-4 text-sm font-semibold"
          onClick={() =>
            commit({
              ...document,
              schemaVersion: 2,
              captions: [
                ...captions,
                {
                  id: crypto.randomUUID(),
                  startMs: 0,
                  endMs: Math.max(1, Math.min(duration, 1500)),
                  text: "Caption",
                  position: { x: 0.5, y: 0.82 },
                  style: { fontSize: 36, color: "#FFFFFF", align: "center", weight: "semibold", background: "#111111" },
                },
              ],
            })
          }
        >
          Add caption
        </button>
      </div>
      {captions.map((caption, index) => (
        <div key={caption.id} className="grid gap-2 rounded-2xl border border-[#272B31] p-3">
          <label className="text-sm">
            Caption {index + 1}
            <input
              value={caption.text}
              onChange={(event) => {
                const next = captions.slice();
                const current = next[index];
                if (!current) return;
                next[index] = { ...current, text: event.target.value.slice(0, 280) };
                commit({ ...document, schemaVersion: 2, captions: next });
              }}
              className="mt-2 w-full rounded-xl border border-[#272B31] bg-[#111316] px-3 py-2 text-sm"
            />
          </label>
          <button type="button" className="justify-self-start text-sm text-[#737373] underline" onClick={() => commit({ ...document, schemaVersion: 2, captions: captions.filter((item) => item.id !== caption.id) })}>
            Remove caption
          </button>
        </div>
      ))}
    </div>
  );
}
