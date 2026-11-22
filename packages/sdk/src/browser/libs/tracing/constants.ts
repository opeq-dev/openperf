import type { RequestOutcome } from "./types";

export const XHR_END_EVENTS: readonly string[] = ["abort", "error", "load", "timeout"];

export const XHR_FAILURE_OUTCOMES: ReadonlyMap<string, RequestOutcome> = new Map([
  ["abort", { aborted: true }],
  ["error", { errorType: "NetworkError" }],
  ["timeout", { errorType: "TimeoutError" }],
]);

export const REQUEST_ACTIVITY_TIMEOUT_MS = 15_000;
