import type { InboundFilter } from "@openperf/shared";
import type { StackFrame } from "@openperf/stacktrace";
import { isBrowserExtensionFile } from "@openperf/stacktrace/javascript";

import { NOISE_MESSAGE_PATTERNS } from "./constants";
import type { NormalizedError } from "./extract-error";

export interface IsNoiseErrorParams {
  error: Pick<NormalizedError, "message" | "platform">;
  frames: readonly StackFrame[];
  inboundFilters: readonly InboundFilter[];
}

export const isNoiseError = ({ error, frames, inboundFilters }: IsNoiseErrorParams) => {
  return (
    error.platform === "browser" &&
    ((inboundFilters.includes("known_noise") &&
      NOISE_MESSAGE_PATTERNS.some((pattern) => pattern.test(error.message))) ||
      (inboundFilters.includes("browser_extensions") &&
        isBrowserExtensionFile(frames[0]?.file ?? "")))
  );
};
