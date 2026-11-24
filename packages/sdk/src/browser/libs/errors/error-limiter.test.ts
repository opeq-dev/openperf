import { afterEach, describe, expect, it, setSystemTime, vi } from "bun:test";

import { ErrorLimiter } from "./error-limiter";

describe("ErrorLimiter", () => {
  afterEach(() => {
    setSystemTime();
    vi.useRealTimers();
  });

  it("should admit errors again a minute later when the system clock steps back", async () => {
    vi.useFakeTimers();
    const limiter = new ErrorLimiter();
    Array.from({ length: 100 }, (_, index) => {
      return limiter.admit({ "exception.message": `checkout failed ${index}` });
    });

    setSystemTime(Date.now() - 3_600_000);
    vi.advanceTimersByTime(60_000);
    await Promise.resolve();

    expect(limiter.admit({ "exception.message": "cart failed" })).toBe(true);
  });
});
