import { afterEach, describe, expect, it, vi } from "bun:test";

import { getBun } from "./get-bun";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("getBun", () => {
  it("should return the global Bun runtime when running under Bun", () => {
    expect(getBun().version).toBe(Bun.version);
  });

  it("should throw when the Bun runtime is not available", () => {
    vi.spyOn(Reflect, "get").mockReturnValueOnce(undefined);

    expect(() => getBun()).toThrow("Bun is not available in this runtime.");
  });
});
