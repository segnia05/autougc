export function isProbablyMp4(bytes: Uint8Array): boolean {
  if (bytes.length < 12) return false;
  const marker = String.fromCharCode(bytes[4] ?? 0, bytes[5] ?? 0, bytes[6] ?? 0, bytes[7] ?? 0);
  return marker === "ftyp";
}
