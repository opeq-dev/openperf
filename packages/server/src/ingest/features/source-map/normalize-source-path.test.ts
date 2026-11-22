import { describe, expect, it } from "vite-plus/test";

import { normalizeSourcePath } from "./normalize-source-path";

describe("normalizeSourcePath", () => {
  it.each([
    ["webpack://app/./src/cart.ts", "src/cart.ts"],
    ["webpack:///src/cart.ts", "src/cart.ts"],
    ["../../src/cart.ts", "src/cart.ts"],
    ["./src//cart.ts", "src/cart.ts"],
    ["../node_modules/react/index.js", "node_modules/react/index.js"],
    ["src/a/../../b.ts", "b.ts"],
    ["webpack://app/src/../lib/cart.ts", "lib/cart.ts"],
  ])("should turn %s into a path inside the project", (source, path) => {
    expect(normalizeSourcePath(source)).toBe(path);
  });
});
