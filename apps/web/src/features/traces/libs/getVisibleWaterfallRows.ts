import type { WaterfallRowData } from "./types";

export const getVisibleWaterfallRows = (
  rows: readonly WaterfallRowData[],
  collapsed: ReadonlySet<string>,
) => {
  const parents = new Map(rows.map((row) => [row.id, row.parentId]));

  const isHidden = (parentId: null | string): boolean =>
    parentId !== null && (collapsed.has(parentId) || isHidden(parents.get(parentId) ?? null));

  return rows.filter((row) => !isHidden(row.parentId));
};
