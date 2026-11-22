import { ARCHIVED_TTL_MS, CLOSED_TTL_TIERS, LIST_MAX_TTL_MS, LIST_TTL_TIERS } from "./constants";
import { getQueryWindow } from "./get-query-window";
import type { EffectiveWindow, WindowMode } from "./types";

interface GetEffectiveWindowParams {
  from: string;
  mode?: undefined | WindowMode;
  now?: Date | undefined;
  to: string;
}

export const getEffectiveWindow = ({
  from,
  to,
  now = new Date(),
  mode = "buckets",
}: GetEffectiveWindowParams): EffectiveWindow => {
  const window = getQueryWindow({ from, to, now, mode });

  if (!window.live) {
    return {
      from: window.from,
      to: window.to,
      ttlMs:
        CLOSED_TTL_TIERS.find((tier) => window.ageMs <= tier.maxAgeMs)?.ttlMs ?? ARCHIVED_TTL_MS,
    };
  }

  return {
    from: window.from,
    to: window.to,
    ttlMs:
      mode === "list"
        ? Math.min(
            window.stepMs,
            LIST_TTL_TIERS.find((tier) => window.stepMs <= tier.maxStepMs)?.ttlMs ??
              LIST_MAX_TTL_MS,
          )
        : window.stepMs,
  };
};
