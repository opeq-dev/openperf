import type { ReplayDetail } from "@/libs/api";

import { getErrorOffset } from "./getErrorOffset";
import type { ReplayMark } from "./types";

interface MergeErrorMarksParams {
  marks: readonly ReplayMark[];
  replay: Pick<ReplayDetail, "errors" | "projectId" | "startedAt">;
}

export const mergeErrorMarks = ({ marks, replay }: MergeErrorMarksParams): ReplayMark[] => {
  return [
    ...marks,
    ...replay.errors
      .filter((error) => error.projectId !== replay.projectId)
      .map((error, index): ReplayMark => {
        return {
          id: -1 - index,
          kind: "error",
          label: `${error.type}: ${error.message}`,
          level: "error",
          offsetMs: getErrorOffset({ error, marks, replay }),
        };
      }),
  ].toSorted((left, right) => left.offsetMs - right.offsetMs);
};
