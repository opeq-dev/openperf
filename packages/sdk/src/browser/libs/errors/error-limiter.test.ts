import { afterEach, describe, expect, it, vi } from "vite-plus/test";

import { ErrorLimiter } from "./error-limiter";

describe("ErrorLimiter", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("should admit errors again a minute later when the system clock steps back", async () => {
    vi.useFakeTimers();
    const limiter = new ErrorLimiter();
    Array.from({ length: 100 }, (_, index) => {
      return limiter.admit({ "exception.message": `checkout failed ${index}` });
    });

    vi.setSystemTime(Date.now() - 3_600_000);
    await vi.advanceTimersByTimeAsync(60_000);

    expect(limiter.admit({ "exception.message": "cart failed" })).toBe(true);
  });
});
