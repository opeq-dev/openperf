import { describe, expect, it, vi } from "vite-plus/test";

import { mergeClassName } from "./mergeClassName";

describe("mergeClassName", () => {
  it("should merge static consumer classes with defaults", () => {
    expect(mergeClassName("default-class", "consumer-class")).toBe("default-class consumer-class");
  });

  it("should preserve a stateful className callback", () => {
    const className = vi.fn<(state: { active: boolean }) => string>((state) =>
      state.active ? "active-class" : "idle-class",
    );
    const merged = mergeClassName("default-class", className);
    const resolved = typeof merged === "function" ? merged({ active: true }) : merged;

    expect(resolved).toBe("default-class active-class");
    expect(className).toHaveBeenCalledWith({ active: true });
  });
});
