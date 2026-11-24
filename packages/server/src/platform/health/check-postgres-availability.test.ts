import { describe, expect, it, vi } from "bun:test";

import { checkPostgresAvailability } from "./check-postgres-availability";

describe("checkPostgresAvailability", () => {
  it("should cancel a stalled query when its deadline expires", async () => {
    vi.useFakeTimers();
    try {
      const query = Promise.withResolvers<unknown>();
      const cancel = vi.fn<() => void>(() => query.reject(new Error("cancelled")));
      const pending = checkPostgresAvailability(() => Object.assign(query.promise, { cancel }));
      vi.advanceTimersByTime(2000);
      expect(await pending).toBe(false);
      expect(cancel).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });
});
