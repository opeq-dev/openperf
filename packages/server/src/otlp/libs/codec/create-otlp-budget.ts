import { OversizedOtlpBodyError } from "./oversized-otlp-body";
import type { OtlpBudget, OtlpLimits } from "./types";

export const createOtlpBudget = (limits: OtlpLimits): OtlpBudget => {
  const used: OtlpLimits = { attributes: 0, records: 0 };

  return {
    take: (kind, count = 1) => {
      used[kind] += count;

      if (used[kind] > limits[kind]) {
        throw new OversizedOtlpBodyError({ kind, limit: limits[kind] });
      }
    },
  };
};
