import type { TracePropagationTarget } from "../../types";

export interface ShouldPropagateTraceParams {
  targets: readonly TracePropagationTarget[] | undefined;
  url: URL;
}

export const shouldPropagateTrace = ({ targets, url }: ShouldPropagateTraceParams): boolean => {
  if (!targets) {
    return url.origin === location.origin;
  }

  return targets.some((target) => {
    return typeof target === "string" ? url.href.includes(target) : url.href.search(target) !== -1;
  });
};
