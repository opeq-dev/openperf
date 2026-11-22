import { afterEach, describe, expect, it, vi } from "vite-plus/test";

import { getNowMs } from "./get-now-ms";

const HOUR_MS = 3_600_000;

describe("getNowMs", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should follow the wall clock after the monotonic clock stood still during sleep", () => {
    vi.spyOn(performance, "now").mockReturnValue(5000);
    vi.spyOn(Date, "now").mockReturnValue(performance.timeOrigin + 5000 + 8 * HOUR_MS);

    expect(getNowMs()).toBe(performance.timeOrigin + 5000 + 8 * HOUR_MS);
  });

  it("should measure time with sub-millisecond precision while the clocks agree", () => {
    const now = vi.spyOn(performance, "now").mockReturnValue(1000);
    vi.spyOn(Date, "now").mockReturnValue(performance.timeOrigin + 1000);
    const startMs = getNowMs();

    now.mockReturnValue(1000.25);

    expect(getNowMs() - startMs).toBeCloseTo(0.25);
  });
});
