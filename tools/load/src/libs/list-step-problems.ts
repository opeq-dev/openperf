import { DRAIN_TIMEOUT_MS, LAG_LIMIT_MS } from "../constants";
import type { StepResult } from "../types";

export const listStepProblems = ({
  accepted,
  drainMs,
  dropped,
  errorIntakePeak,
  failed,
  peak,
  shed,
  stored,
}: StepResult): string[] => {
  const missing =
    Math.max(0, accepted.spans - stored.spans.stored) +
    Math.max(0, accepted.logs - stored.logs.stored) +
    Math.max(0, accepted.errors - stored.errors.stored);

  const duplicates =
    stored.spans.stored -
    stored.spans.distinct +
    stored.logs.stored -
    stored.logs.distinct +
    stored.errors.stored -
    stored.errors.distinct;

  return [
    ...(failed > 0 ? [`${failed} requests failed`] : []),
    ...(shed > 0 ? [`${shed} requests shed`] : []),
    ...(dropped > 0 ? [`${dropped} iterations dropped by k6`] : []),
    ...(peak.lagMs > LAG_LIMIT_MS ? [`queue lag reached ${peak.lagMs} ms`] : []),
    ...(errorIntakePeak && errorIntakePeak.lagMs > LAG_LIMIT_MS
      ? [`error intake lag reached ${errorIntakePeak.lagMs} ms`]
      : []),
    ...(drainMs === null ? [`${missing} rows not stored after ${DRAIN_TIMEOUT_MS / 1000} s`] : []),
    ...(duplicates > 0 ? [`${duplicates} duplicate rows`] : []),
  ];
};
