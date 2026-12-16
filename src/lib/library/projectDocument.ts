import { z } from "zod";

export const textAnimationSchema = z.enum(["none", "fade", "pop", "slide_up"]);

export const textStyleSchema = z.object({
  fontSize: z.number().min(12).max(200),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  align: z.enum(["left", "center", "right"]),
  weight: z.enum(["regular", "semibold", "bold"]),
  fontFamily: z.enum(["sans", "serif", "mono", "display"]).optional(),
  italic: z.boolean().optional(),
  background: z.string().regex(/^#[0-9A-Fa-f]{6}$/).nullable().optional(),
  shadow: z.boolean().optional(),
  shadowColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
});

const timed = {
  startMs: z.number().int().min(0),
  endMs: z.number().int().min(1),
};

export const textElementSchema = z.object({
  id: z.string().min(1).max(80),
  type: z.literal("text"),
  ...timed,
  position: z.object({
    x: z.number().min(0).max(1),
    y: z.number().min(0).max(1),
  }),
  size: z.object({
    width: z.number().min(0.05).max(1),
    height: z.number().min(0.02).max(1),
  }).optional(),
  animation: textAnimationSchema.optional(),
  content: z.string().max(280),
  style: textStyleSchema,
}).refine((element) => element.endMs > element.startMs, {
  message: "Text must end after it starts.",
});

export const captionCueSchema = z.object({
  id: z.string().min(1).max(80),
  ...timed,
  text: z.string().min(1).max(280),
  position: z.object({
    x: z.number().min(0).max(1),
    y: z.number().min(0).max(1),
  }).optional(),
  style: textStyleSchema,
}).refine((cue) => cue.endMs > cue.startMs, {
  message: "A caption must end after it starts.",
});

export const projectDocumentSchema = z.object({
  schemaVersion: z.union([z.literal(1), z.literal(2)]),
  elements: z.array(textElementSchema).max(20),
  captions: z.array(captionCueSchema).max(40).optional(),
});

export type ProjectDocument = z.infer<typeof projectDocumentSchema>;
export type TextAnimation = z.infer<typeof textAnimationSchema>;

export function emptyProjectDocument(): ProjectDocument {
  return { schemaVersion: 1, elements: [] };
}

export function documentVersion(document: Pick<ProjectDocument, "elements" | "captions" | "schemaVersion">): 1 | 2 {
  const advanced = (document.captions?.length ?? 0) > 0 || document.elements.some((element) => element.animation || element.size);
  return advanced || document.schemaVersion === 2 ? 2 : 1;
}

export function stampDocument(document: ProjectDocument): ProjectDocument {
  const version = documentVersion(document);
  return version === 2
    ? { schemaVersion: 2, elements: document.elements, captions: document.captions ?? [] }
    : { schemaVersion: 1, elements: document.elements };
}

function fitCue(startMs: number, endMs: number, durationMs: number) {
  const endCap = Math.max(1, durationMs);
  const start = Math.min(Math.max(0, startMs), endCap - 1);
  const end = Math.min(Math.max(endMs, start + 1), endCap);
  return { startMs: start, endMs: end };
}

export function fitProjectDocument(document: ProjectDocument, durationMs: number): ProjectDocument {
  return stampDocument({
    schemaVersion: document.schemaVersion,
    elements: document.elements.map((element) => ({ ...element, ...fitCue(element.startMs, element.endMs, durationMs) })),
    captions: (document.captions ?? []).map((caption) => ({ ...caption, ...fitCue(caption.startMs, caption.endMs, durationMs) })),
  });
}
