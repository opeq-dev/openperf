import type { ReplayEvent } from "./types";

export const isReplayEvent = (value: unknown): value is ReplayEvent => {
  return (
    typeof value === "object" &&
    value !== null &&
    "type" in value &&
    typeof value.type === "number" &&
    "timestamp" in value &&
    typeof value.timestamp === "number"
  );
};
