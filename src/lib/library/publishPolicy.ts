const STORAGE_KEY =
  /^(library-originals|library-previews|library-posters)\/[A-Za-z0-9][A-Za-z0-9._/-]{0,180}$/;

export type LibraryObjectKind = "original" | "preview" | "poster";

export function libraryObjectKind(key: string): LibraryObjectKind | null {
  if (!STORAGE_KEY.test(key) || key.includes("..") || key.includes("//")) return null;
  if (key.startsWith("library-originals/")) return "original";
  if (key.startsWith("library-previews/")) return "preview";
  if (key.startsWith("library-posters/")) return "poster";
  return null;
}

export const LICENSE_SOURCE_TYPES = [
  "owned",
  "commissioned",
  "licensed",
  "generated",
  "other",
] as const;

export type LicenseSourceType = (typeof LICENSE_SOURCE_TYPES)[number];

export type PublishLicenseInput = {
  sourceType: string;
  rightsHolder: string;
  agreementRef: string;
  commercialUse: boolean;
  derivativeUse: boolean;
  redistributionAllowed: boolean;
  expiresAt: Date | null;
};

export type PublishAssetInput = {
  status: string;
  durationMs: number;
  width: number;
  height: number;
  posterKey: string | null;
  previewKey: string | null;
  originalKey: string | null;
  license: PublishLicenseInput | null;
  pool: "launch" | "subscriber" | "batch" | null;
  hasBatch: boolean;
  now: Date;
};

export function publishBlockers(input: PublishAssetInput): string[] {
  const blockers: string[] = [];
  if (input.status === "disputed") {
    blockers.push("A disputed clip cannot be published.");
  }
  if (!input.license) {
    blockers.push("A license record is required.");
    return blockers;
  }
  if (!LICENSE_SOURCE_TYPES.includes(input.license.sourceType as LicenseSourceType)) {
    blockers.push("License source type is not recognized.");
  }
  if (!input.license.rightsHolder.trim()) {
    blockers.push("Rights holder is required.");
  }
  if (!input.license.agreementRef.trim()) {
    blockers.push("License agreement reference is required.");
  }
  if (!input.license.commercialUse) {
    blockers.push("Commercial use must be allowed before publishing.");
  }
  if (!input.license.derivativeUse) {
    blockers.push("Editing permission is required before publishing.");
  }
  if (input.license.redistributionAllowed) {
    blockers.push("Redistribution of the original file is not allowed for this catalog.");
  }
  if (input.license.expiresAt && input.license.expiresAt.getTime() <= input.now.getTime()) {
    blockers.push("The license is expired.");
  }
  if (input.durationMs <= 0 || input.width <= 0 || input.height <= 0) {
    blockers.push("Duration, width, and height must be entered from the file.");
  }
  if (libraryObjectKind(input.originalKey ?? "") !== "original") {
    blockers.push("The reaction video must be stored before publishing.");
  }
  if (!input.pool) {
    blockers.push("Choose Launch library, Monthly library, or a weekly pack.");
  }
  if (input.pool === "batch" && !input.hasBatch) {
    blockers.push("A weekly pack clip must belong to one pack.");
  }
  return blockers;
}
