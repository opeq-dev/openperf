import { describe, expect, it } from "vite-plus/test";

import { resolveCodePath } from "./resolve-code-path";

const mappings = [
  { id: "all", stackRoot: "", sourceRoot: "" },
  { id: "app", stackRoot: "/srv/app/", sourceRoot: "services/api" },
  { id: "web", stackRoot: "webpack://web/", sourceRoot: "apps/web/" },
];

describe("resolveCodePath", () => {
  it("should map the file through the mapping with the longest matching stack root", () => {
    expect(resolveCodePath({ mappings, file: "/srv/app/src/orders.ts" })).toEqual({
      mapping: mappings[1],
      path: "services/api/src/orders.ts",
    });
  });

  it("should drop dot segments and duplicate slashes between the roots", () => {
    expect(resolveCodePath({ mappings, file: "webpack://web/./src//cart.tsx" })?.path).toBe(
      "apps/web/src/cart.tsx",
    );
  });

  it("should fall back to the empty stack root for files outside every other root", () => {
    expect(resolveCodePath({ mappings, file: "src/index.ts" })).toEqual({
      mapping: mappings[0],
      path: "src/index.ts",
    });
  });

  it("should map nothing when no stack root matches", () => {
    expect(resolveCodePath({ mappings: mappings.slice(1), file: "/opt/other.ts" })).toBeNull();
  });
});
