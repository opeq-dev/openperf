import { describe, expect, it } from "vite-plus/test";

import { toUnixNanos } from "./to-unix-nanos";

describe("toUnixNanos", () => {
  it("should keep microseconds of a current epoch time without float notation", () => {
    expect(toUnixNanos(1_762_000_000_123.456)).toBe("1762000000123456000");
  });
});
