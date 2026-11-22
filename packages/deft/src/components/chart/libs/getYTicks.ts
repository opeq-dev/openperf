import type { ChartContextValue } from "../types";

export const getYTicks = (y: ChartContextValue["y"]) => {
  const [min = 0, max = 0] = y.domain();

  if ("base" in y) {
    if (![min, max].every((value) => Number.isFinite(value) && value > 0)) {
      return [];
    }

    const lower = Math.min(min, max);
    const upper = Math.max(min, max);
    const start = Math.ceil(Math.log10(lower));
    const end = Math.floor(Math.log10(upper));
    const ticks =
      start <= end
        ? Array.from({ length: end - start + 1 }, (_, index) => 10 ** (start + index))
        : y.ticks(2);
    const validTicks = ticks.filter(
      (tick) => Number.isFinite(tick) && tick >= lower && tick <= upper,
    );

    return validTicks.length > 0 ? validTicks : [lower];
  }

  return y.ticks(2).filter((tick) => Number.isFinite(tick));
};
