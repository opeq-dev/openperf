import type { ReplayDetail } from "@/libs/api";

import { getErrorOffset } from "./getErrorOffset";
import type { ReplayEntry, ReplayEntryCategory, ReplayMark, ReplayMarkKind } from "./types";

interface BuildReplayEntriesParams {
  marks: readonly ReplayMark[];
  replay: Pick<ReplayDetail, "errors" | "logs" | "projectId" | "startedAt">;
}

const MARK_CATEGORIES: Partial<Record<ReplayMarkKind, ReplayEntryCategory>> = {
  console: "console",
  request: "requests",
};

export const buildReplayEntries = ({ marks, replay }: BuildReplayEntriesParams): ReplayEntry[] => {
  return [
    ...marks.flatMap((mark): ReplayEntry[] => {
      const category = MARK_CATEGORIES[mark.kind];

      return category
        ? [{ category, id: `mark:${mark.id}`, kind: "mark", mark, offsetMs: mark.offsetMs }]
        : [];
    }),
    ...replay.errors.map((error): ReplayEntry => {
      return {
        category: "errors",
        error,
        id: `error:${error.id}`,
        kind: "error",
        offsetMs: getErrorOffset({ error, marks, replay }),
      };
    }),
    ...replay.logs.map((log): ReplayEntry => {
      return {
        category: "logs",
        id: `log:${log.id}`,
        kind: "log",
        log,
        offsetMs: Math.max(0, Date.parse(log.timestamp) - Date.parse(replay.startedAt)),
      };
    }),
  ].toSorted((left, right) => left.offsetMs - right.offsetMs);
};
