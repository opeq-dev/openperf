import { describe, expect, it } from "vite-plus/test";

import { checkAvailability } from "./check-availability";

describe("checkAvailability", () => {
  it("should report a successful dependency", async () => {
    expect(await checkAvailability({ check: () => Promise.resolve() })).toBe(true);
  });

  it.each([
    {
      label: "synchronous",
      check: () => {
        throw new Error("offline");
      },
    },
    { label: "asynchronous", check: () => Promise.reject(new Error("offline")) },
  ])("should report a $label failure", async ({ check }) => {
    expect(await checkAvailability({ check })).toBe(false);
  });

  it("should abort a stalled check at the deadline", async () => {
    let signal: AbortSignal | undefined;
    expect(
      await checkAvailability({
        check: (value) => {
          signal = value;
          return new Promise(() => {});
        },
        timeoutMs: 10,
      }),
    ).toBe(false);
    expect(signal?.aborted).toBe(true);
  });
});
