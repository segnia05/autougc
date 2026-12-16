export type InventoryRow = { status: string; pool: string | null; count: number };

export function inventorySummary(rows: InventoryRow[]) {
  const byStatus: Record<string, number> = {};
  const byPool: Record<string, number> = {};
  for (const row of rows) {
    byStatus[row.status] = (byStatus[row.status] ?? 0) + row.count;
    const pool = row.pool ?? "unclassified";
    byPool[pool] = (byPool[pool] ?? 0) + row.count;
  }
  return { byStatus, byPool };
}

export function operationFailure(input: { id: string; message: string | null }) {
  return {
    id: input.id,
    message: (input.message || "No error was stored.").replace(/https?:\/\/\S+/g, "[url]").slice(0, 240),
  };
}
