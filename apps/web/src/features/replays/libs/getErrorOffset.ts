import type { ReplayDetail, ReplayError } from "@/libs/api";

import type { ReplayMark } from "./types";

interface GetErrorOffsetParams {
  error: Pick<ReplayError, "projectId" | "timestamp" | "traceId">;
  marks: readonly ReplayMark[];
  replay: Pick<ReplayDetail, "projectId" | "startedAt">;
}

export const getErrorOffset = ({ error, marks, replay }: GetErrorOffsetParams): number => {
  const offsetMs = Math.max(0, Date.parse(error.timestamp) - Date.parse(replay.startedAt));

  if (error.projectId === replay.projectId || !error.traceId) {
    return offsetMs;
  }

  return (
    marks
      .filter((mark) => mark.request?.traceId === error.traceId)
      .toSorted((left, right) => {
        return Math.abs(left.offsetMs - offsetMs) - Math.abs(right.offsetMs - offsetMs);
      })[0]?.offsetMs ?? offsetMs
  );
};
