import type { DataTableColumnMeta } from "./types";

const toTrack = (width: number | string | undefined) => {
  if (width === undefined) {
    return "minmax(0,1fr)";
  }

  return typeof width === "number" ? `${width}px` : width;
};

export const buildGridTemplate = (metas: readonly (DataTableColumnMeta | undefined)[]) => ({
  full: metas.map((meta) => toTrack(meta?.width)).join(" "),
  compact: metas
    .filter((meta) => meta?.priority !== "low")
    .map((meta) => toTrack(meta?.compactWidth ?? meta?.width))
    .join(" "),
});
